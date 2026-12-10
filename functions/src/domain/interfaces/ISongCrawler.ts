import type { CrawledSongOutputDTO } from '../dtos/SongDTO';

export type HttpHtmlFetcher = (url: string) => Promise<{ status: number; html: string }>;

export interface ISongCrawler {
  canHandle(hostname: string): boolean;
  crawl(url: string): Promise<CrawledSongOutputDTO>;
}
