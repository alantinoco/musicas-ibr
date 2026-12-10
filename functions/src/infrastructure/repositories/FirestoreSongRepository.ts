import type { DocumentData, Firestore } from 'firebase-admin/firestore';
import { SongEntity, type SongStanzaProps, type StanzaType } from '../../domain/entities/SongEntity';
import type { ISongRepository } from '../../domain/interfaces/ISongRepository';
import { getAdminFirestore } from '../firebaseAdmin';

export class FirestoreSongRepository implements ISongRepository {
  private readonly db: Firestore;

  public constructor(db?: Firestore) {
    this.db = db ?? getAdminFirestore();
  }

  public async save(song: SongEntity): Promise<SongEntity> {
    await this.db.collection('songs').doc(song.code).set({
      code: song.code,
      title: song.title,
      key: song.key,
      stanzas: song.stanzas,
      chordsUrl: song.chordsUrl,
      mediaUrl: song.mediaUrl,
      updatedAt: song.updatedAt,
      updatedBy: song.updatedBy,
    });

    return song;
  }

  public async findByCode(code: string): Promise<SongEntity | null> {
    const snapshot = await this.db.collection('songs').doc(code).get();
    if (!snapshot.exists) {
      return null;
    }

    const data: DocumentData = snapshot.data() ?? {};
    const rawStanzas: unknown[] = Array.isArray(data.stanzas) ? data.stanzas : [];
    const stanzas: SongStanzaProps[] = rawStanzas
      .filter((item: unknown): item is Record<string, unknown> => typeof item === 'object' && item !== null)
      .map(
        (item: Record<string, unknown>): SongStanzaProps => ({
          type: (typeof item.type === 'string' ? item.type : 'verse') as StanzaType,
          lines: Array.isArray(item.lines)
            ? item.lines.filter((line: unknown): line is string => typeof line === 'string')
            : [],
        }),
      );

    return new SongEntity({
      code: typeof data.code === 'string' ? data.code : snapshot.id,
      title: typeof data.title === 'string' ? data.title : '',
      key: typeof data.key === 'string' ? data.key : '',
      stanzas,
      chordsUrl: typeof data.chordsUrl === 'string' ? data.chordsUrl : '',
      mediaUrl: typeof data.mediaUrl === 'string' ? data.mediaUrl : '',
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
      updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : '',
    });
  }
}
