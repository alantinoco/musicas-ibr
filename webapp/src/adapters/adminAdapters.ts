import type {
  AdminSongOptionViewProps,
  SongDTO,
  SongStanzaDTO,
  StanzaType,
} from '../types/models';
import { compareSongsByCode, normalizeSearchText } from './songAdapters';

const DIRECTIVE_TO_STANZA_TYPE: Readonly<Record<string, StanzaType>> = {
  verse: 'verse',
  verso: 'verse',
  estrofe: 'verse',
  chorus: 'chorus',
  refrao: 'chorus',
  coro: 'chorus',
  bridge: 'bridge',
  ponte: 'bridge',
  intro: 'intro',
  introducao: 'intro',
  outro: 'outro',
  final: 'outro',
  instrumental: 'instrumental',
  solo: 'instrumental',
};

export function formatStanzasToEditorText(stanzas: SongStanzaDTO[]): string {
  return stanzas
    .map((stanza: SongStanzaDTO): string => {
      const body: string = stanza.lines.join('\n');
      if (stanza.type === 'verse') {
        return body;
      }
      return `{${stanza.type}}\n${body}`;
    })
    .join('\n\n');
}

export function parseEditorTextToStanzas(editorText: string): SongStanzaDTO[] {
  const trimmed: string = editorText.trim();
  if (!trimmed) {
    return [];
  }

  return trimmed
    .split(/\r?\n\s*\r?\n/)
    .map((rawBlock: string): SongStanzaDTO => {
      const rawLines: string[] = rawBlock
        .split(/\r?\n/)
        .map((line: string): string => line.trim())
        .filter((line: string): boolean => line.length > 0);

      if (rawLines.length === 0) {
        return { type: 'verse', lines: [] };
      }

      const firstLine: string = rawLines[0];
      const directiveMatch: RegExpMatchArray | null = firstLine.match(/^\{([a-zA-ZÀ-ÿ-]+)\}$/);

      if (directiveMatch) {
        const key: string = normalizeSearchText(directiveMatch[1]);
        const mappedType: StanzaType = DIRECTIVE_TO_STANZA_TYPE[key] ?? 'verse';
        return {
          type: mappedType,
          lines: rawLines.slice(1),
        };
      }

      return {
        type: 'verse',
        lines: rawLines,
      };
    })
    .filter((stanza: SongStanzaDTO): boolean => stanza.lines.length > 0);
}

export function adaptSongsToAdminOptions(
  songs: SongDTO[],
  filterQuery: string,
): AdminSongOptionViewProps[] {
  const normalizedFilter: string = normalizeSearchText(filterQuery);
  const sorted: SongDTO[] = [...songs].sort(compareSongsByCode);

  const filtered: SongDTO[] = normalizedFilter
    ? sorted.filter(
        (song: SongDTO): boolean =>
          normalizeSearchText(song.code).includes(normalizedFilter) ||
          normalizeSearchText(song.title).includes(normalizedFilter),
      )
    : sorted;

  return filtered.map(
    (song: SongDTO): AdminSongOptionViewProps => ({
      code: song.code,
      label: `#${song.code} — ${song.title}`,
    }),
  );
}

export function suggestNextSongCode(songs: SongDTO[]): string {
  let maxCode = 0;
  for (const song of songs) {
    const parsed: number = Number.parseInt(song.code, 10);
    if (!Number.isNaN(parsed) && parsed > maxCode) {
      maxCode = parsed;
    }
  }
  return String(maxCode + 1);
}

// Prevents open-redirect vulnerabilities by allowing only internal relative routes.
export function sanitizeRedirectPath(rawRedirect: string | null, fallbackPath = '/admin/louvores'): string {
  if (!rawRedirect || !rawRedirect.startsWith('/') || rawRedirect.startsWith('//')) {
    return fallbackPath;
  }
  if (rawRedirect.startsWith('/admin/login')) {
    return fallbackPath;
  }
  return rawRedirect;
}
