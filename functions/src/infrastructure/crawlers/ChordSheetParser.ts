import type { SongStanzaProps, StanzaType } from '../../domain/entities/SongEntity';

interface PositionedChord {
  col: number;
  chord: string;
}

const VALID_CHORD_REGEX =
  /^[A-G][#b]?(?:m|maj|min|dim|aug|sus|add|M|º|°|\+|-|[0-9()/#bA-G])*$/;

const TAB_LINE_REGEX = /^[eEBGDA]\|[-0-9hpb/\\~x\s|]+$/;
const REPEAT_NOISE_REGEX = /^\(?[0-9]+x\)?$/i;

export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_match: string, hex: string): string =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#([0-9]+);/g, (_match: string, dec: string): string =>
      String.fromCodePoint(Number.parseInt(dec, 10)),
    );
}

export function stripHtmlTags(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]+>/g, ''));
}

export function isValidChordToken(token: string): boolean {
  const trimmed: string = token.trim();
  if (trimmed.length === 0 || trimmed.length > 18) {
    return false;
  }
  return VALID_CHORD_REGEX.test(trimmed);
}

function classifySectionLabel(rawLabel: string): StanzaType | null {
  const normalized: string = rawLabel
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  if (isValidChordToken(rawLabel.trim())) {
    return null;
  }

  if (normalized.includes('intro')) {
    return 'intro';
  }
  if (normalized.includes('refrao') || normalized.includes('coro') || normalized.includes('chorus')) {
    return 'chorus';
  }
  if (normalized.includes('ponte') || normalized.includes('bridge')) {
    return 'bridge';
  }
  if (normalized.includes('final') || normalized.includes('outro')) {
    return 'outro';
  }
  if (
    normalized.includes('solo') ||
    normalized.includes('instrumental') ||
    normalized.includes('interludio') ||
    normalized.includes('passagem')
  ) {
    return 'instrumental';
  }
  if (
    normalized.includes('parte') ||
    normalized.includes('verso') ||
    normalized.includes('estrofe') ||
    normalized.includes('pre-refrao')
  ) {
    return 'verse';
  }

  return null;
}

function extractTaggedChordsFromHtmlLine(htmlLine: string): {
  isChordOnlyLine: boolean;
  chords: PositionedChord[];
} {
  const tokenRegex = /<(b|span)\b[^>]*>([\s\S]*?)<\/\1>|<[^>]+>|([^<]+)/gi;
  const chords: PositionedChord[] = [];
  let visibleCol = 0;
  let hasOutsideWords = false;

  for (const match of htmlLine.matchAll(tokenRegex)) {
    const tagContent: string | undefined = match[2];
    const plainChunk: string | undefined = match[3];

    if (tagContent !== undefined) {
      const cleanChord: string = stripHtmlTags(tagContent).trim();
      if (isValidChordToken(cleanChord)) {
        chords.push({ col: visibleCol, chord: cleanChord });
      } else if (cleanChord.length > 0 && !REPEAT_NOISE_REGEX.test(cleanChord)) {
        hasOutsideWords = true;
      }
      visibleCol += cleanChord.length;
    } else if (plainChunk !== undefined) {
      const decoded: string = decodeHtmlEntities(plainChunk);
      const nonSpaceTokens: string[] = decoded
        .trim()
        .split(/\s+/)
        .filter((t: string): boolean => t.length > 0 && !REPEAT_NOISE_REGEX.test(t) && t !== '|' && t !== '/');
      if (nonSpaceTokens.length > 0) {
        hasOutsideWords = true;
      }
      visibleCol += decoded.length;
    }
  }

  return {
    isChordOnlyLine: chords.length > 0 && !hasOutsideWords,
    chords,
  };
}

function extractPlainChordsFromTextLine(textLine: string): {
  isChordOnlyLine: boolean;
  chords: PositionedChord[];
} {
  const trimmed: string = textLine.trim();
  if (!trimmed) {
    return { isChordOnlyLine: false, chords: [] };
  }

  const tokenMatches = [...textLine.matchAll(/\S+/g)];
  const chords: PositionedChord[] = [];

  for (const match of tokenMatches) {
    const token: string = match[0];
    if (REPEAT_NOISE_REGEX.test(token) || token === '|' || token === '/') {
      continue;
    }
    if (!isValidChordToken(token)) {
      return { isChordOnlyLine: false, chords: [] };
    }
    chords.push({ col: match.index ?? 0, chord: token });
  }

  return {
    isChordOnlyLine: chords.length > 0,
    chords,
  };
}

export function mergeChordsWithLyricLine(chords: PositionedChord[], rawLyricLine: string): string {
  const leadingSpaces: number = rawLyricLine.length - rawLyricLine.trimStart().length;
  const lyric: string = rawLyricLine.trim();

  if (chords.length === 0) {
    return lyric;
  }

  const inLineChords: PositionedChord[] = [];
  const trailingChords: string[] = [];

  for (const item of chords) {
    const relCol: number = Math.max(0, item.col - leadingSpaces);
    if (relCol >= lyric.length) {
      trailingChords.push(`[${item.chord}]`);
    } else {
      inLineChords.push({ col: relCol, chord: item.chord });
    }
  }

  let result = '';
  let cursor = 0;

  for (const item of inLineChords) {
    if (item.col > cursor) {
      result += lyric.slice(cursor, item.col);
      cursor = item.col;
    } else if (result.endsWith(']')) {
      result += ' ';
    }
    result += `[${item.chord}]`;
  }

  result += lyric.slice(cursor);

  if (trailingChords.length > 0) {
    result = `${result} ${trailingChords.join(' ')}`.trim();
  }

  return result;
}

export function parsePreBlockToChordProStanzas(rawPreHtml: string): SongStanzaProps[] {
  const sanitizedHtml: string = rawPreHtml
    .replace(/<span[^>]*class=["'][^"']*tablatura[^"']*["'][^>]*>[\s\S]*?<\/span>/gi, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?div[^>]*>/gi, '');

  const rawLines: string[] = sanitizedHtml.replace(/\r\n/g, '\n').split('\n');

  const stanzas: SongStanzaProps[] = [];
  let currentType: StanzaType = 'verse';
  let currentLines: string[] = [];

  const flushStanza = (): void => {
    if (currentLines.length > 0) {
      stanzas.push({ type: currentType, lines: currentLines });
      currentLines = [];
      currentType = 'verse';
    }
  };

  const inspectLine = (
    htmlLine: string,
  ): {
    isEmpty: boolean;
    isTab: boolean;
    sectionType: StanzaType | null;
    remainderHtml: string;
    isChordLine: boolean;
    chords: PositionedChord[];
    plainText: string;
  } => {
    const plainFull: string = stripHtmlTags(htmlLine);
    const trimmedPlain: string = plainFull.trim();

    if (trimmedPlain.length === 0) {
      return {
        isEmpty: true,
        isTab: false,
        sectionType: null,
        remainderHtml: '',
        isChordLine: false,
        chords: [],
        plainText: '',
      };
    }

    if (TAB_LINE_REGEX.test(trimmedPlain)) {
      return {
        isEmpty: false,
        isTab: true,
        sectionType: null,
        remainderHtml: '',
        isChordLine: false,
        chords: [],
        plainText: trimmedPlain,
      };
    }

    const bracketPrefixMatch: RegExpMatchArray | null = htmlLine.match(/^\s*\[([^\]]+)\]\s*([\s\S]*)$/);
    if (bracketPrefixMatch) {
      const labelPlain: string = stripHtmlTags(bracketPrefixMatch[1]);
      const detectedSection: StanzaType | null = classifySectionLabel(labelPlain);
      if (detectedSection !== null) {
        return {
          isEmpty: false,
          isTab: false,
          sectionType: detectedSection,
          remainderHtml: bracketPrefixMatch[2] ?? '',
          isChordLine: false,
          chords: [],
          plainText: stripHtmlTags(bracketPrefixMatch[2] ?? '').trim(),
        };
      }
    }

    const tagged = extractTaggedChordsFromHtmlLine(htmlLine);
    if (tagged.isChordOnlyLine) {
      return {
        isEmpty: false,
        isTab: false,
        sectionType: null,
        remainderHtml: htmlLine,
        isChordLine: true,
        chords: tagged.chords,
        plainText: plainFull,
      };
    }

    const hasHtmlTags: boolean = /<[^>]+>/.test(htmlLine);
    if (!hasHtmlTags) {
      const plainChords = extractPlainChordsFromTextLine(plainFull);
      if (plainChords.isChordOnlyLine) {
        return {
          isEmpty: false,
          isTab: false,
          sectionType: null,
          remainderHtml: htmlLine,
          isChordLine: true,
          chords: plainChords.chords,
          plainText: plainFull,
        };
      }
    }

    return {
      isEmpty: false,
      isTab: false,
      sectionType: null,
      remainderHtml: htmlLine,
      isChordLine: false,
      chords: [],
      plainText: plainFull,
    };
  };

  let index = 0;
  while (index < rawLines.length) {
    const info = inspectLine(rawLines[index]);

    if (info.isTab) {
      index += 1;
      continue;
    }

    if (info.isEmpty) {
      flushStanza();
      index += 1;
      continue;
    }

    if (info.sectionType !== null) {
      flushStanza();
      currentType = info.sectionType;

      if (info.remainderHtml.trim().length > 0) {
        const remTagged = extractTaggedChordsFromHtmlLine(info.remainderHtml);
        const remPlain = extractPlainChordsFromTextLine(stripHtmlTags(info.remainderHtml));
        const inlineChords: PositionedChord[] = remTagged.isChordOnlyLine
          ? remTagged.chords
          : remPlain.isChordOnlyLine
            ? remPlain.chords
            : [];

        if (inlineChords.length > 0) {
          currentLines.push(inlineChords.map((c: PositionedChord): string => `[${c.chord}]`).join(' '));
        } else if (info.plainText.length > 0) {
          currentLines.push(info.plainText);
        }
      }

      index += 1;
      continue;
    }

    if (info.isChordLine) {
      const nextRaw: string | undefined = rawLines[index + 1];
      if (nextRaw !== undefined) {
        const nextInfo = inspectLine(nextRaw);
        if (
          !nextInfo.isEmpty &&
          !nextInfo.isTab &&
          nextInfo.sectionType === null &&
          !nextInfo.isChordLine
        ) {
          currentLines.push(mergeChordsWithLyricLine(info.chords, nextInfo.plainText));
          index += 2;
          continue;
        }
      }

      currentLines.push(info.chords.map((c: PositionedChord): string => `[${c.chord}]`).join(' '));
      index += 1;
      continue;
    }

    currentLines.push(info.plainText.trim());
    index += 1;
  }

  flushStanza();
  return stanzas;
}
