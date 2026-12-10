import type { SongStanzaProps } from '../entities/SongEntity';

export interface CrawlSongInputDTO {
  url: string;
  requestedByUid: string;
}

export interface CrawledSongOutputDTO {
  source: 'cifraclub' | 'bananacifras';
  title: string;
  key: string;
  stanzas: SongStanzaProps[];
  chordsUrl: string;
}

export interface SaveSongInputDTO {
  code: string;
  title: string;
  key: string;
  stanzas: SongStanzaProps[];
  chordsUrl: string;
  mediaUrl: string;
  requestedByUid: string;
}

export interface SongOutputDTO {
  code: string;
  title: string;
  key: string;
  stanzas: SongStanzaProps[];
  chordsUrl: string;
  mediaUrl: string;
  updatedAt: string;
}
