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
import { getFirestoreDb } from '../lib/firebase';
import type { ServiceDTO, ServiceItemDTO, SongDTO } from '../types/models';

function mapDocumentToSongDTO(id: string, data: DocumentData): SongDTO {
  return {
    id,
    code: typeof data.code === 'string' && data.code.length > 0 ? data.code : id,
    title: typeof data.title === 'string' ? data.title : '',
    lyrics: typeof data.lyrics === 'string' ? data.lyrics : '',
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
    title: typeof data.title === 'string' ? data.title : 'Culto',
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
