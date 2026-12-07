import type {
  ServiceDTO,
  ServiceItemDTO,
  ServiceItemViewProps,
  ServiceViewProps,
  SongDetailViewProps,
  SongDTO,
  SongListItemViewProps,
} from '../types/models';

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function splitLyricsIntoStanzas(lyrics: string): string[] {
  const trimmed: string = lyrics.trim();
  if (!trimmed) {
    return [];
  }
  return trimmed.split(/\r?\n\s*\r?\n/);
}

export function formatServiceDate(isoDate: string): string {
  const match: RegExpMatchArray | null = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return isoDate;
  }
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function compareSongsByCode(first: SongDTO, second: SongDTO): number {
  const firstNum: number = Number.parseInt(first.code, 10);
  const secondNum: number = Number.parseInt(second.code, 10);

  if (!Number.isNaN(firstNum) && !Number.isNaN(secondNum) && firstNum !== secondNum) {
    return firstNum - secondNum;
  }
  return first.code.localeCompare(second.code, 'pt-BR', { numeric: true });
}

export function filterAndSortSongs(songs: SongDTO[], rawQuery: string): SongListItemViewProps[] {
  const normalizedQuery: string = normalizeSearchText(rawQuery);
  const sorted: SongDTO[] = [...songs].sort(compareSongsByCode);

  const filtered: SongDTO[] = normalizedQuery
    ? sorted.filter((song: SongDTO): boolean => {
        const codeNormalized: string = normalizeSearchText(song.code);
        const titleNormalized: string = normalizeSearchText(song.title);
        return codeNormalized.includes(normalizedQuery) || titleNormalized.includes(normalizedQuery);
      })
    : sorted;

  return filtered.map(
    (song: SongDTO): SongListItemViewProps => ({
      id: song.id,
      code: song.code,
      title: song.title,
      href: `/louvor/${encodeURIComponent(song.id)}`,
    }),
  );
}

export function adaptServiceToView(service: ServiceDTO): ServiceViewProps {
  const sortedItems: ServiceItemDTO[] = [...service.items].sort(
    (first: ServiceItemDTO, second: ServiceItemDTO): number => first.order - second.order,
  );

  const items: ServiceItemViewProps[] = sortedItems.map(
    (item: ServiceItemDTO): ServiceItemViewProps => ({
      orderLabel: `${item.order}º`,
      code: item.code,
      title: item.title,
      href: `/louvor/${encodeURIComponent(item.songId)}`,
    }),
  );

  return {
    title: service.title || 'Culto',
    formattedDate: formatServiceDate(service.date),
    items,
  };
}

export function adaptSongToDetailView(song: SongDTO): SongDetailViewProps {
  const chordsUrl: string = song.chordsUrl.trim();
  const mediaUrl: string = song.mediaUrl.trim();

  return {
    code: song.code,
    title: song.title,
    stanzas: splitLyricsIntoStanzas(song.lyrics),
    hasChords: chordsUrl.length > 0,
    chordsUrl,
    hasMedia: mediaUrl.length > 0,
    mediaUrl,
  };
}
