import { describe, expect, it } from 'vitest';
import {
  adaptServiceToView,
  adaptSongToDetailView,
  filterAndSortSongs,
  formatServiceDate,
  splitLyricsIntoStanzas,
} from '../adapters/songAdapters';
import type { ServiceDTO, SongDTO } from '../types/models';

describe('songAdapters', (): void => {
  it('preserves line breaks inside stanzas and splits on blank lines', (): void => {
    const rawLyrics: string =
      'Graças eu Te dou, Pai\nPelo preço que pagou\n\nPelos cravos em Tuas mãos\r\nGraças eu Te dou';
    const stanzas: string[] = splitLyricsIntoStanzas(rawLyrics);

    expect(stanzas).toEqual([
      'Graças eu Te dou, Pai\nPelo preço que pagou',
      'Pelos cravos em Tuas mãos\r\nGraças eu Te dou',
    ]);
  });

  it('sorts songs numerically by code and filters accent-insensitively', (): void => {
    const sampleSongs: SongDTO[] = [
      { id: '10', code: '10', title: 'Canção da Vida', lyrics: '', chordsUrl: '', mediaUrl: '' },
      { id: '2', code: '2', title: 'A Ele a Glória', lyrics: '', chordsUrl: '', mediaUrl: '' },
      { id: '1', code: '1', title: 'Digno é o Senhor', lyrics: '', chordsUrl: '', mediaUrl: '' },
    ];

    const sortedAll = filterAndSortSongs(sampleSongs, '');
    expect(sortedAll.map((item) => item.code)).toEqual(['1', '2', '10']);

    const byAccentlessTitle = filterAndSortSongs(sampleSongs, 'gloria');
    expect(byAccentlessTitle).toHaveLength(1);
    expect(byAccentlessTitle[0]?.code).toBe('2');

    const byCode = filterAndSortSongs(sampleSongs, '10');
    expect(byCode).toHaveLength(1);
    expect(byCode[0]?.id).toBe('10');
  });

  it('orders service items ascending by order and formats YYYY-MM-DD date', (): void => {
    const service: ServiceDTO = {
      id: 'srv-1',
      date: '2026-12-06',
      title: 'Culto da Noite',
      items: [
        { order: 2, songId: '4', code: '4', title: 'A Ele a Glória' },
        { order: 1, songId: '1', code: '1', title: 'Digno é o Senhor' },
      ],
    };

    const view = adaptServiceToView(service);
    expect(view.formattedDate).toBe('06/12/2026');
    expect(view.items.map((item) => item.orderLabel)).toEqual(['1º', '2º']);
    expect(view.items[0]?.href).toBe('/louvor/1');
  });

  it('adapts song detail flags for optional chordsUrl and mediaUrl', (): void => {
    const song: SongDTO = {
      id: '1',
      code: '1',
      title: 'Digno é o Senhor',
      lyrics: 'Estrofe 1\nLinha 2',
      chordsUrl: 'https://www.cifraclub.com.br/aline-barros/digno-o-senhor--/',
      mediaUrl: '',
    };

    const detail = adaptSongToDetailView(song);
    expect(detail.hasChords).toBe(true);
    expect(detail.hasMedia).toBe(false);
    expect(detail.stanzas).toEqual(['Estrofe 1\nLinha 2']);
    expect(formatServiceDate('2026-05-01')).toBe('01/05/2026');
  });
});
