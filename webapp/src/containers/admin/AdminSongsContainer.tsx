import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adaptSongsToAdminOptions,
  formatStanzasToEditorText,
  parseEditorTextToStanzas,
  suggestNextSongCode,
} from '../../adapters/adminAdapters';
import { AdminSongsPresenter } from '../../components/admin/AdminSongsPresenter';
import { requestCrawlSong, requestSaveSong } from '../../services/adminApiClient';
import { fetchAllSongs } from '../../services/firestoreClient';
import type { AdminSongOptionViewProps, SongDTO } from '../../types/models';

export function AdminSongsContainer(): React.JSX.Element {
  const [allSongs, setAllSongs] = useState<SongDTO[]>([]);
  const [songsLoading, setSongsLoading] = useState<boolean>(true);
  const [songFilterQuery, setSongFilterQuery] = useState<string>('');
  const [selectedSongCode, setSelectedSongCode] = useState<string>('');

  const [crawlUrl, setCrawlUrl] = useState<string>('');
  const [crawling, setCrawling] = useState<boolean>(false);

  const [code, setCode] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [musicalKey, setMusicalKey] = useState<string>('');
  const [chordsUrl, setChordsUrl] = useState<string>('');
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [stanzasEditorText, setStanzasEditorText] = useState<string>('');

  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadSongsList = useCallback(async (keepSelectedCode?: string): Promise<void> => {
    setSongsLoading(true);
    try {
      const songs = await fetchAllSongs();
      setAllSongs(songs);
      if (!keepSelectedCode) {
        setCode((prev: string): string => (prev ? prev : suggestNextSongCode(songs)));
      }
    } catch {
      // Non-fatal: admin can still create/import songs even if listing fails initially
    } finally {
      setSongsLoading(false);
    }
  }, []);

  useEffect((): void => {
    void loadSongsList();
  }, [loadSongsList]);

  const handleSelectExistingSong = useCallback(
    (targetCode: string): void => {
      setSelectedSongCode(targetCode);
      setError(null);
      setSuccessMessage(null);

      if (!targetCode) {
        return;
      }

      const found: SongDTO | undefined = allSongs.find(
        (song: SongDTO): boolean => song.code === targetCode,
      );
      if (!found) {
        return;
      }

      setCode(found.code);
      setTitle(found.title);
      setMusicalKey(found.key);
      setChordsUrl(found.chordsUrl);
      setCrawlUrl(found.chordsUrl);
      setMediaUrl(found.mediaUrl);
      setStanzasEditorText(formatStanzasToEditorText(found.stanzas));
    },
    [allSongs],
  );

  const handleStartNewSong = useCallback((): void => {
    setSelectedSongCode('');
    setCode(suggestNextSongCode(allSongs));
    setTitle('');
    setMusicalKey('');
    setChordsUrl('');
    setCrawlUrl('');
    setMediaUrl('');
    setStanzasEditorText('');
    setError(null);
    setSuccessMessage(null);
  }, [allSongs]);

  const handleCrawlSubmit = useCallback(async (): Promise<void> => {
    const trimmedUrl: string = crawlUrl.trim();
    if (!trimmedUrl) {
      setError('Cole um link do CifraClub ou BananaCifras para importar.');
      return;
    }

    setCrawling(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const crawled = await requestCrawlSong(trimmedUrl);
      if (!title.trim() || !selectedSongCode) {
        setTitle(crawled.title);
      }
      if (crawled.key) {
        setMusicalKey(crawled.key);
      }
      setChordsUrl(crawled.chordsUrl);
      setStanzasEditorText(formatStanzasToEditorText(crawled.stanzas));
      setSuccessMessage(
        'Versos e cifras importados com sucesso! Revise os dados abaixo e clique em Salvar Louvor.',
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao importar a cifra.');
    } finally {
      setCrawling(false);
    }
  }, [crawlUrl, selectedSongCode, title]);

  const handleSaveSubmit = useCallback(async (): Promise<void> => {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const stanzas = parseEditorTextToStanzas(stanzasEditorText);
      const trimmedCode: string = code.trim();

      await requestSaveSong({
        code: trimmedCode,
        title,
        key: musicalKey,
        stanzas,
        chordsUrl,
        mediaUrl,
      });

      setSelectedSongCode(trimmedCode);
      setSuccessMessage(`Louvor #${trimmedCode} salvo com sucesso!`);
      await loadSongsList(trimmedCode);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o louvor.');
    } finally {
      setSaving(false);
    }
  }, [chordsUrl, code, loadSongsList, mediaUrl, musicalKey, stanzasEditorText, title]);

  const songOptions: AdminSongOptionViewProps[] = useMemo(
    (): AdminSongOptionViewProps[] => adaptSongsToAdminOptions(allSongs, songFilterQuery),
    [allSongs, songFilterQuery],
  );

  return (
    <AdminSongsPresenter
      isEditMode={selectedSongCode.length > 0}
      songsLoading={songsLoading}
      songFilterQuery={songFilterQuery}
      songOptions={songOptions}
      selectedSongCode={selectedSongCode}
      crawlUrl={crawlUrl}
      crawling={crawling}
      code={code}
      title={title}
      musicalKey={musicalKey}
      chordsUrl={chordsUrl}
      mediaUrl={mediaUrl}
      stanzasEditorText={stanzasEditorText}
      saving={saving}
      error={error}
      successMessage={successMessage}
      onSongFilterQueryChange={setSongFilterQuery}
      onSelectExistingSong={handleSelectExistingSong}
      onStartNewSong={handleStartNewSong}
      onCrawlUrlChange={setCrawlUrl}
      onCrawlSubmit={(): void => {
        void handleCrawlSubmit();
      }}
      onCodeChange={setCode}
      onTitleChange={setTitle}
      onMusicalKeyChange={setMusicalKey}
      onChordsUrlChange={setChordsUrl}
      onMediaUrlChange={setMediaUrl}
      onStanzasEditorTextChange={setStanzasEditorText}
      onSaveSubmit={(): void => {
        void handleSaveSubmit();
      }}
    />
  );
}
