import { describe, expect, it } from 'vitest';
import {
  adaptServiceToView,
  adaptSongToDetailView,
  filterAndSortSongs,
  formatServiceDate,
  parseChordProLine,
  splitLegacyLyricsIntoStanzas,
} from '../adapters/songAdapters';
import type { ServiceDTO, SongDTO } from '../types/models';

describe('songAdapters (ChordPro & stanzas)', (): void => {
  it('splits legacy plain lyrics into stanzas and returns empty array for TBD', (): void => {
    const rawLyrics =
      '\u200BGraças eu Te dou, Pai\nPelo preço que pagou\n\nPelos cravos em Tuas mãos\r\nGraças eu Te dou';
    const stanzas = splitLegacyLyricsIntoStanzas(rawLyrics);

    expect(stanzas).toEqual([
      {
        type: 'verse',
        lines: ['Graças eu Te dou, Pai', 'Pelo preço que pagou'],
      },
      {
        type: 'verse',
        lines: ['Pelos cravos em Tuas mãos', 'Graças eu Te dou'],
      },
    ]);

    expect(splitLegacyLyricsIntoStanzas('TBD')).toEqual([]);
    expect(splitLegacyLyricsIntoStanzas('   ')).toEqual([]);
  });

  it('parses ChordPro lines including trailing preparation chords and instrumental lines', (): void => {
    const parsed = parseChordProLine('[G]Graças eu Te [D/F#]dou, Pai [Em7] [D]');
    expect(parsed.hasChords).toBe(true);
    expect(parsed.isInstrumentalOnly).toBe(false);
    expect(parsed.plainText).toBe('Graças eu Te dou, Pai');
    expect(parsed.segments).toEqual([
      { chord: 'G', text: 'Graças eu Te ' },
      { chord: 'D/F#', text: 'dou, Pai ' },
      { chord: 'Em7', text: ' ' },
      { chord: 'D', text: '' },
    ]);

    const instrumental = parseChordProLine('[G] [D/F#] [Em7] [C9]');
    expect(instrumental.hasChords).toBe(true);
    expect(instrumental.isInstrumentalOnly).toBe(true);
    expect(instrumental.plainText).toBe('');
  });

  it('sorts songs numerically by code, flags pending songs, and filters accent-insensitively', (): void => {
    const sampleSongs: SongDTO[] = [
      {
        id: '10',
        code: '10',
        title: 'Canção da Vida',
        key: '',
        stanzas: [],
        chordsUrl: '',
        mediaUrl: '',
      },
      {
        id: '2',
        code: '2',
        title: 'A Ele a Glória',
        key: 'G',
        stanzas: [{ type: 'verse', lines: ['Porque Dele e por Ele'] }],
        chordsUrl: '',
        mediaUrl: '',
      },
      {
        id: '1',
        code: '1',
        title: 'Digno é o Senhor',
        key: '',
        stanzas: [{ type: 'verse', lines: ['Graças eu Te dou, Pai'] }],
        chordsUrl: '',
        mediaUrl: '',
      },
    ];

    const sortedAll = filterAndSortSongs(sampleSongs, '');
    expect(sortedAll.map((item) => item.code)).toEqual(['1', '2', '10']);
    expect(sortedAll[2]?.isPending).toBe(true);
    expect(sortedAll[0]?.isPending).toBe(false);

    const byAccentlessTitle = filterAndSortSongs(sampleSongs, 'gloria');
    expect(byAccentlessTitle).toHaveLength(1);
    expect(byAccentlessTitle[0]?.code).toBe('2');
  });

  it('orders service items ascending by order and adapts song detail flags', (): void => {
    const service: ServiceDTO = {
      id: 'srv-1',
      date: '2026-12-06',
      title: 'Culto da Noite',
      content: 'Abertura e Oração',
      items: [
        { order: 2, songId: '4', code: '4', title: 'A Ele a Glória' },
        { order: 1, songId: '1', code: '1', title: 'Digno é o Senhor' },
      ],
    };

    const view = adaptServiceToView(service);
    expect(view.formattedDate).toBe('06/12/2026');
    expect(view.hasContent).toBe(true);
    expect(view.content).toBe('Abertura e Oração');
    expect(view.items.map((item) => item.orderLabel)).toEqual(['1º', '2º']);

    const song: SongDTO = {
      id: '1',
      code: '1',
      title: 'Digno é o Senhor',
      key: 'G',
      stanzas: [{ type: 'verse', lines: ['[G]Graças eu Te [D/F#]dou, Pai'] }],
      chordsUrl: 'https://www.cifraclub.com.br/aline-barros/digno-o-senhor--/',
      mediaUrl: '',
    };

    const detail = adaptSongToDetailView(song);
    expect(detail.hasMusicalKey).toBe(true);
    expect(detail.musicalKey).toBe('G');
    expect(detail.hasInlineChords).toBe(true);
    expect(detail.hasChordsUrl).toBe(true);
    expect(detail.hasMediaUrl).toBe(false);
    expect(formatServiceDate('2026-05-01')).toBe('01/05/2026');
  });
});
