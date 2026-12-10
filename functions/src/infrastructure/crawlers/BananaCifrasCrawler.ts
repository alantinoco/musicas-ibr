import type { CrawledSongOutputDTO } from '../../domain/dtos/SongDTO';
import { DomainError } from '../../domain/errors/DomainError';
import type { HttpHtmlFetcher, ISongCrawler } from '../../domain/interfaces/ISongCrawler';
import {
  decodeHtmlEntities,
  isValidChordToken,
  parsePreBlockToChordProStanzas,
  stripHtmlTags,
} from './ChordSheetParser';

const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

async function defaultHttpFetcher(url: string): Promise<{ status: number; html: string }> {
  const response: Response = await fetch(url, {
    headers: { 'User-Agent': DEFAULT_USER_AGENT },
  });
  const html: string = await response.text();
  return { status: response.status, html };
}

export class BananaCifrasCrawler implements ISongCrawler {
  private readonly fetcher: HttpHtmlFetcher;

  public constructor(fetcher: HttpHtmlFetcher = defaultHttpFetcher) {
    this.fetcher = fetcher;
  }

  public canHandle(hostname: string): boolean {
    const lower: string = hostname.toLowerCase();
    return (
      lower === 'bananacifras.com' ||
      lower.endsWith('.bananacifras.com') ||
      lower === 'bananacifras.com.br' ||
      lower.endsWith('.bananacifras.com.br')
    );
  }

  public async crawl(url: string): Promise<CrawledSongOutputDTO> {
    const { status, html } = await this.fetcher(url);

    // Explicitly surface anti-bot / Cloudflare Turnstile blocks without attempting to bypass them
    if (
      status === 403 ||
      /<title[^>]*>\s*Just a moment\.\.\.\s*<\/title>/i.test(html) ||
      html.includes('cf-turnstile') ||
      html.includes('_cf_chl_opt')
    ) {
      throw new DomainError(
        'CRAWLER_BLOCKED',
        'O BananaCifras bloqueou o acesso automatizado com desafio anti-bot (Cloudflare). Use um link do CifraClub ou cole/edite os versos manualmente abaixo.',
        502,
      );
    }

    if (status < 200 || status >= 300) {
      throw new DomainError(
        'EXTERNAL_SOURCE_ERROR',
        `Falha ao acessar a página do BananaCifras (HTTP ${status}).`,
        502,
      );
    }

    const chordBlockHtml: string | null = this.extractChordContainerHtml(html);
    if (!chordBlockHtml) {
      throw new DomainError(
        'EXTERNAL_SOURCE_ERROR',
        'Não foi possível localizar o bloco da cifra na página do BananaCifras.',
        422,
      );
    }

    const title: string = this.extractTitle(html);
    const key: string = this.extractMusicalKey(html);
    const stanzas = parsePreBlockToChordProStanzas(chordBlockHtml);

    if (stanzas.length === 0) {
      throw new DomainError(
        'EXTERNAL_SOURCE_ERROR',
        'A página do BananaCifras não contém estrofes válidas para importação.',
        422,
      );
    }

    return {
      source: 'bananacifras',
      title,
      key,
      stanzas,
      chordsUrl: url.trim(),
    };
  }

  private extractChordContainerHtml(html: string): string | null {
    const preMatch: RegExpMatchArray | null = html.match(/<pre[^>]*>([\s\S]*?)<\/pre>/i);
    if (preMatch?.[1]) {
      return preMatch[1];
    }

    const divMatch: RegExpMatchArray | null = html.match(
      /<div[^>]*class=["'][^"']*(?:cifra-content|chord-sheet|cifra_cnt)[^"']*["'][^>]*>([\s\S]*?)<\/div>/i,
    );
    return divMatch?.[1] ?? null;
  }

  private extractTitle(html: string): string {
    const ogTitleMatch: RegExpMatchArray | null =
      html.match(/property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ??
      html.match(/content=["']([^"']+)["'][^>]*property=["']og:title["']/i);

    if (ogTitleMatch?.[1]) {
      return decodeHtmlEntities(ogTitleMatch[1])
        .replace(/\s*[-|]\s*Banana\s*Cifras.*$/i, '')
        .trim();
    }

    const titleTagMatch: RegExpMatchArray | null = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (titleTagMatch?.[1]) {
      return stripHtmlTags(titleTagMatch[1])
        .replace(/\s*[-|]\s*Banana\s*Cifras.*$/i, '')
        .trim();
    }

    const h1Match: RegExpMatchArray | null = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    return h1Match?.[1] ? stripHtmlTags(h1Match[1]).replace(/\s+/g, ' ').trim() : '';
  }

  private extractMusicalKey(html: string): string {
    const tomMatch: RegExpMatchArray | null = html.match(
      /Tom:\s*(?:<[^>]+>\s*)*([A-G][#b]?m?)\b/i,
    );
    if (tomMatch?.[1] && isValidChordToken(tomMatch[1])) {
      return tomMatch[1].trim();
    }
    return '';
  }
}
