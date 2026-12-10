import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';
import { splitLegacyLyricsIntoStanzas } from '../adapters/songAdapters';
import { getFirestoreDb } from '../lib/firebase';
import type { ServiceDTO, ServiceItemDTO, SongDTO, SongStanzaDTO, StanzaType } from '../types/models';

const VALID_STANZA_TYPES: ReadonlySet<string> = new Set<StanzaType>([
  'verse',
  'chorus',
  'bridge',
  'intro',
  'outro',
  'instrumental',
]);

function mapRawStanza(raw: unknown): SongStanzaDTO | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const record = raw as Record<string, unknown>;
  const rawType: string = typeof record.type === 'string' ? record.type : 'verse';
  const type: StanzaType = VALID_STANZA_TYPES.has(rawType) ? (rawType as StanzaType) : 'verse';
  const rawLines: unknown[] = Array.isArray(record.lines) ? record.lines : [];
  const lines: string[] = rawLines
    .filter((line: unknown): line is string => typeof line === 'string')
    .map((line: string): string => line.trim())
    .filter((line: string): boolean => line.length > 0);

  if (lines.length === 0) {
    return null;
  }

  return { type, lines };
}

function mapDocumentToSongDTO(id: string, data: DocumentData): SongDTO {
  let stanzas: SongStanzaDTO[] = [];

  if (Array.isArray(data.stanzas)) {
    stanzas = data.stanzas
      .map(mapRawStanza)
      .filter((item: SongStanzaDTO | null): item is SongStanzaDTO => item !== null);
  } else if (typeof data.lyrics === 'string') {
    stanzas = splitLegacyLyricsIntoStanzas(data.lyrics);
  }

  return {
    id,
    code: typeof data.code === 'string' && data.code.length > 0 ? data.code : id,
    title: typeof data.title === 'string' ? data.title : '',
    key: typeof data.key === 'string' ? data.key : '',
    stanzas,
    chordsUrl: typeof data.chordsUrl === 'string' ? data.chordsUrl : '',
    mediaUrl: typeof data.mediaUrl === 'string' ? data.mediaUrl : '',
  };
}

function mapRawServiceItem(raw: unknown, fallbackIndex: number): ServiceItemDTO {
  const record: Record<string, unknown> =
    typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const songId: string = typeof record.songId === 'string' ? record.songId : '';
  return {
    order: typeof record.order === 'number' ? record.order : fallbackIndex + 1,
    songId,
    code: typeof record.code === 'string' && record.code.length > 0 ? record.code : songId,
    title: typeof record.title === 'string' ? record.title : '',
  };
}

let cachedAllSongs: SongDTO[] | null = null;

export function invalidateSongsCache(): void {
  cachedAllSongs = null;
}

export async function fetchLatestService(): Promise<ServiceDTO | null> {
  const db: Firestore = getFirestoreDb();
  const servicesQuery = query(collection(db, 'services'), orderBy('date', 'desc'), limit(1));
  const snapshot = await getDocs(servicesQuery);

  if (snapshot.empty) {
    return null;
  }

  const serviceDoc = snapshot.docs[0];
  const data: DocumentData = serviceDoc.data();
  const rawItems: unknown[] = Array.isArray(data.items) ? data.items : [];

  return {
    id: serviceDoc.id,
    date: typeof data.date === 'string' ? data.date : '',
    title: typeof data.title === 'string' && data.title.trim().length > 0 ? data.title : 'Culto',
    content: typeof data.content === 'string' ? data.content : '',
    items: rawItems.map((item: unknown, index: number): ServiceItemDTO => mapRawServiceItem(item, index)),
  };
}

export async function fetchAllSongs(): Promise<SongDTO[]> {
  if (cachedAllSongs !== null) {
    return cachedAllSongs;
  }

  const db: Firestore = getFirestoreDb();
  const snapshot = await getDocs(collection(db, 'songs'));
  const songs: SongDTO[] = snapshot.docs.map((songDoc) =>
    mapDocumentToSongDTO(songDoc.id, songDoc.data()),
  );

  cachedAllSongs = songs;
  return songs;
}

export async function fetchSongById(songId: string): Promise<SongDTO | null> {
  if (cachedAllSongs !== null) {
    const found: SongDTO | undefined = cachedAllSongs.find(
      (song: SongDTO): boolean => song.id === songId,
    );
    if (found) {
      return found;
    }
  }

  const db: Firestore = getFirestoreDb();
  const docRef = doc(db, 'songs', songId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return mapDocumentToSongDTO(docSnap.id, docSnap.data());
}
