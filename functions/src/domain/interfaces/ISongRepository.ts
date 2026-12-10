import type { SongEntity } from '../entities/SongEntity';

export interface ISongRepository {
  save(song: SongEntity): Promise<SongEntity>;
  findByCode(code: string): Promise<SongEntity | null>;
}
