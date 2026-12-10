import type {
  CrawledSongPayloadDTO,
  CreatedMemberDTO,
  CreateMemberRequestDTO,
  SaveSongRequestDTO,
} from '../types/models';
import { getCurrentIdToken } from './authClient';
import { invalidateSongsCache } from './firestoreClient';

const ADMIN_API_BASE_URL: string = (
  (import.meta.env.VITE_ADMIN_API_BASE_URL as string | undefined) ?? '/api/admin'
).replace(/\/$/, '');

interface ApiEnvelope<T> {
  data?: T;
  error?: {
    code?: string;
    message?: string;
  };
}

async function sendAuthenticatedPost<TResponse>(
  path: string,
  payload: unknown,
): Promise<TResponse> {
  const idToken: string = await getCurrentIdToken();

  const response: Response = await fetch(`${ADMIN_API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });

  let parsedBody: ApiEnvelope<TResponse> | null = null;
  try {
    parsedBody = (await response.json()) as ApiEnvelope<TResponse>;
  } catch {
    parsedBody = null;
  }

  if (!response.ok || !parsedBody?.data) {
    const message: string =
      parsedBody?.error?.message ??
      `Falha ao comunicar com o servidor administrativo (HTTP ${response.status}).`;
    throw new Error(message);
  }

  return parsedBody.data;
}

export async function requestCreateMember(
  input: CreateMemberRequestDTO,
): Promise<CreatedMemberDTO> {
  return sendAuthenticatedPost<CreatedMemberDTO>('/members', input);
}

export async function requestCrawlSong(url: string): Promise<CrawledSongPayloadDTO> {
  return sendAuthenticatedPost<CrawledSongPayloadDTO>('/songs/crawl', { url });
}

export async function requestSaveSong(input: SaveSongRequestDTO): Promise<void> {
  await sendAuthenticatedPost<unknown>('/songs', input);
  invalidateSongsCache();
}

export async function requestCreateService(content: string): Promise<void> {
  await sendAuthenticatedPost<unknown>('/services', { content });
}
