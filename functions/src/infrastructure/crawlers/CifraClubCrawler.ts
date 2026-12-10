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

export class CifraClubCrawler implements ISongCrawler {
  private readonly fetcher: HttpHtmlFetcher;

  public constructor(fetcher: HttpHtmlFetcher = defaultHttpFetcher) {
    this.fetcher = fetcher;
  }

  public canHandle(hostname: string): boolean {
    const lower: string = hostname.toLowerCase();
    return lower === 'cifraclub.com.br' || lower.endsWith('.cifraclub.com.br') || lower === 'cifraclub.com';
  }

  public async crawl(url: string): Promise<CrawledSongOutputDTO> {
    const { status, html } = await this.fetcher(url);

    if (status === 403 || /just a moment\.\.\./i.test(html)) {
      throw new DomainError(
        'CRAWLER_BLOCKED',
        'O CifraClub bloqueou a requisição automatizada (proteção anti-bot).',
        502,
      );
    }

    if (status < 200 || status >= 300) {
      throw new DomainError(
        'EXTERNAL_SOURCE_ERROR',
        `Falha ao acessar a página do CifraClub (HTTP ${status}).`,
        502,
      );
    }

    const preMatch: RegExpMatchArray | null = html.match(/<pre[^>]*>([\s\S]*?)<\/pre>/i);
    if (!preMatch) {
      throw new DomainError(
        'EXTERNAL_SOURCE_ERROR',
        'Não foi possível localizar a cifra (<pre>) na página do CifraClub.',
        422,
      );
    }

    const title: string = this.extractTitle(html);
    const key: string = this.extractMusicalKey(html);
    const stanzas = parsePreBlockToChordProStanzas(preMatch[1]);

    if (stanzas.length === 0) {
      throw new DomainError(
        'EXTERNAL_SOURCE_ERROR',
        'A página do CifraClub não contém estrofes válidas para importação.',
        422,
      );
    }

    return {
      source: 'cifraclub',
      title,
      key,
      stanzas,
      chordsUrl: url.trim(),
    };
  }

  private extractTitle(html: string): string {
    const ogTitleMatch: RegExpMatchArray | null =
      html.match(/property=["']og:title["'][^>]*content=["']([^"']+)["']/i) ??
      html.match(/content=["']([^"']+)["'][^>]*property=["']og:title["']/i);

    if (ogTitleMatch?.[1]) {
      return decodeHtmlEntities(ogTitleMatch[1])
        .replace(/\s*-\s*Cifra\s*Club\s*$/i, '')
        .trim();
    }

    const titleTagMatch: RegExpMatchArray | null = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (titleTagMatch?.[1]) {
      return stripHtmlTags(titleTagMatch[1])
        .replace(/\s*-\s*Cifra\s*Club\s*$/i, '')
        .trim();
    }

    const h1Match: RegExpMatchArray | null = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    return h1Match?.[1] ? stripHtmlTags(h1Match[1]).replace(/\s+/g, ' ').trim() : '';
  }

  private extractMusicalKey(html: string): string {
    // Modern CifraClub UI renders key between "Diminuir tom" and "Aumentar tom" buttons
    const modernKeyMatch: RegExpMatchArray | null = html.match(
      /aria-label=["']Diminuir tom["'][\s\S]{0,600}?<p[^>]*>([^<]+)<\/p>[\s\S]{0,300}?aria-label=["']Aumentar tom["']/i,
    );
    if (modernKeyMatch?.[1]) {
      const candidate: string = stripHtmlTags(modernKeyMatch[1]).trim();
      if (isValidChordToken(candidate)) {
        return candidate;
      }
    }

    // Legacy CifraClub markup (#cifra_tom)
    const legacyKeyMatch: RegExpMatchArray | null = html.match(
      /id=["']cifra_tom["'][\s\S]{0,200}?<a[^>]*>([^<]+)<\/a>/i,
    );
    if (legacyKeyMatch?.[1]) {
      const candidate: string = stripHtmlTags(legacyKeyMatch[1]).trim();
      if (isValidChordToken(candidate)) {
        return candidate;
      }
    }

    return '';
  }
}
