import { describe, expect, it } from 'vitest';
import {
  formatStanzasToEditorText,
  parseEditorTextToStanzas,
  sanitizeRedirectPath,
  suggestNextSongCode,
} from '../adapters/adminAdapters';
import type { SongDTO, SongStanzaDTO } from '../types/models';

describe('adminAdapters', (): void => {
  it('round-trips ChordPro stanzas to editor text and back preserving section types', (): void => {
    const stanzas: SongStanzaDTO[] = [
      { type: 'intro', lines: ['[Am] [G/B] [C]'] },
      { type: 'verse', lines: ['Graças eu Te d[C]ou, Pai [G/B]', 'Pelo pr[C]eço [D]que pa[G]gou'] },
      { type: 'chorus', lines: ['[G]Digno é o Se[D/F#]nhor'] },
    ];

    const editorText: string = formatStanzasToEditorText(stanzas);
    expect(editorText).toContain('{intro}\n[Am] [G/B] [C]');
    expect(editorText).toContain('{chorus}\n[G]Digno é o Se[D/F#]nhor');

    const parsed: SongStanzaDTO[] = parseEditorTextToStanzas(editorText);
    expect(parsed).toEqual(stanzas);
  });

  it('suggests the next sequential numeric code from existing songs', (): void => {
    const songs: SongDTO[] = [
      { id: '1', code: '1', title: 'A', key: '', stanzas: [], chordsUrl: '', mediaUrl: '' },
      { id: '581', code: '581', title: 'B', key: '', stanzas: [], chordsUrl: '', mediaUrl: '' },
      { id: '42', code: '42', title: 'C', key: '', stanzas: [], chordsUrl: '', mediaUrl: '' },
    ];
    expect(suggestNextSongCode(songs)).toBe('582');
    expect(suggestNextSongCode([])).toBe('1');
  });

  it('sanitizes login redirect targets against open redirects and login loops', (): void => {
    expect(sanitizeRedirectPath('/admin/cultos')).toBe('/admin/cultos');
    expect(sanitizeRedirectPath('https://evil.example.com')).toBe('/admin/louvores');
    expect(sanitizeRedirectPath('//evil.example.com')).toBe('/admin/louvores');
    expect(sanitizeRedirectPath('/admin/login')).toBe('/admin/louvores');
    expect(sanitizeRedirectPath(null)).toBe('/admin/louvores');
  });
});
