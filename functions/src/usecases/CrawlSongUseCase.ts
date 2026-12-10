import type { CrawledSongOutputDTO, CrawlSongInputDTO } from '../domain/dtos/SongDTO';
import { DomainError } from '../domain/errors/DomainError';
import type { ISongCrawler } from '../domain/interfaces/ISongCrawler';
import { withTelemetrySpan } from '../observability/telemetry';

export class CrawlSongUseCase {
  private readonly crawlers: readonly ISongCrawler[];

  public constructor(crawlers: readonly ISongCrawler[]) {
    this.crawlers = crawlers;
  }

  public async execute(input: CrawlSongInputDTO): Promise<CrawledSongOutputDTO> {
    return withTelemetrySpan(
      'CrawlSongUseCase.execute',
      { requestedByUid: input.requestedByUid },
      async (span): Promise<CrawledSongOutputDTO> => {
        const rawUrl: string = input.url.trim();
        if (!rawUrl) {
          throw new DomainError('VALIDATION_ERROR', 'Informe a URL da cifra.', 400);
        }

        let parsedUrl: URL;
        try {
          parsedUrl = new URL(rawUrl);
        } catch {
          throw new DomainError('VALIDATION_ERROR', 'A URL informada é inválida.', 400);
        }

        if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
          throw new DomainError('VALIDATION_ERROR', 'A URL deve utilizar http ou https.', 400);
        }

        span.setAttribute('crawler.hostname', parsedUrl.hostname);

        const matchingCrawler: ISongCrawler | undefined = this.crawlers.find(
          (crawler: ISongCrawler): boolean => crawler.canHandle(parsedUrl.hostname),
        );

        if (!matchingCrawler) {
          throw new DomainError(
            'VALIDATION_ERROR',
            'Fonte não suportada. Utilize um link do CifraClub ou do BananaCifras.',
            400,
          );
        }

        return matchingCrawler.crawl(parsedUrl.toString());
      },
    );
  }
}
