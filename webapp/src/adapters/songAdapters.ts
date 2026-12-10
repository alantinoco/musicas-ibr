import type {
  ChordSegmentViewProps,
  ServiceDTO,
  ServiceItemDTO,
  ServiceItemViewProps,
  ServiceViewProps,
  SongDetailViewProps,
  SongDTO,
  SongLineViewProps,
  SongListItemViewProps,
  SongStanzaDTO,
  SongStanzaViewProps,
} from '../types/models';

const CHORD_TOKEN_REGEX = /\[([^\]]+)\]/g;

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function splitLegacyLyricsIntoStanzas(lyrics: string): SongStanzaDTO[] {
  const cleaned: string = lyrics.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  if (!cleaned || cleaned.toUpperCase() === 'TBD') {
    return [];
  }

  return cleaned
    .split(/\r?\n\s*\r?\n/)
    .map((block: string): SongStanzaDTO => ({
      type: 'verse',
      lines: block
        .split(/\r?\n/)
        .map((line: string): string => line.trim())
        .filter((line: string): boolean => line.length > 0),
    }))
    .filter((stanza: SongStanzaDTO): boolean => stanza.lines.length > 0);
}

export function parseChordProLine(rawLine: string): SongLineViewProps {
  const segments: ChordSegmentViewProps[] = [];
  let cursor = 0;
  let pendingChord: string | null = null;
  let hasChords = false;

  for (const match of rawLine.matchAll(CHORD_TOKEN_REGEX)) {
    const matchIndex: number = match.index ?? 0;
    const textBefore: string = rawLine.slice(cursor, matchIndex);

    if (pendingChord !== null || textBefore.length > 0) {
      segments.push({
        chord: pendingChord,
        text: textBefore,
      });
    }

    pendingChord = match[1].trim();
    hasChords = true;
    cursor = matchIndex + match[0].length;
  }

  const remainingText: string = rawLine.slice(cursor);
  if (pendingChord !== null || remainingText.length > 0 || segments.length === 0) {
    segments.push({
      chord: pendingChord,
      text: remainingText,
    });
  }

  const plainText: string = rawLine.replace(CHORD_TOKEN_REGEX, '').replace(/\s{2,}/g, ' ').trim();
  const isInstrumentalOnly: boolean = hasChords && plainText.length === 0;

  return {
    plainText,
    hasChords,
    isInstrumentalOnly,
    segments,
  };
}

export function formatServiceDate(isoDate: string): string {
  const match: RegExpMatchArray | null = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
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
      isPending: song.stanzas.length === 0,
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

  const trimmedContent: string = (service.content ?? '').trim();

  return {
    title: service.title || 'Culto',
    formattedDate: formatServiceDate(service.date),
    hasContent: trimmedContent.length > 0,
    content: trimmedContent,
    items,
  };
}

export function adaptSongToDetailView(song: SongDTO): SongDetailViewProps {
  const chordsUrl: string = song.chordsUrl.trim();
  const mediaUrl: string = song.mediaUrl.trim();
  const musicalKey: string = song.key.trim();

  const adaptedStanzas: SongStanzaViewProps[] = song.stanzas.map(
    (stanza: SongStanzaDTO): SongStanzaViewProps => ({
      type: stanza.type,
      lines: stanza.lines.map(parseChordProLine),
    }),
  );

  const hasInlineChords: boolean = adaptedStanzas.some((stanza: SongStanzaViewProps): boolean =>
    stanza.lines.some((line: SongLineViewProps): boolean => line.hasChords),
  );

  return {
    code: song.code,
    title: song.title,
    musicalKey,
    hasMusicalKey: musicalKey.length > 0,
    hasInlineChords,
    stanzas: adaptedStanzas,
    hasChordsUrl: chordsUrl.length > 0,
    chordsUrl,
    hasMediaUrl: mediaUrl.length > 0,
    mediaUrl,
  };
}
