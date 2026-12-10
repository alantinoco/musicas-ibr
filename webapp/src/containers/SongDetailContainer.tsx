import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adaptSongToDetailView } from '../adapters/songAdapters';
import { SongDetailPresenter } from '../components/SongDetailPresenter';
import { fetchSongById } from '../services/firestoreClient';
import type { SongDetailViewProps } from '../types/models';

export function SongDetailContainer(): React.JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [songView, setSongView] = useState<SongDetailViewProps | null>(null);
  const [showInlineChords, setShowInlineChords] = useState<boolean>(true);

  const loadSong = useCallback(async (): Promise<void> => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const songDto = await fetchSongById(id);
      if (!songDto) {
        setNotFound(true);
        setSongView(null);
      } else {
        setSongView(adaptSongToDetailView(songDto));
      }
    } catch {
      setError('Não foi possível carregar este louvor. Verifique sua conexão e tente novamente.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect((): void => {
    window.scrollTo(0, 0);
    void loadSong();
  }, [loadSong]);

  const handleBack = useCallback((): void => {
    const historyIdx: unknown = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof historyIdx === 'number' && historyIdx > 0) {
      void navigate(-1);
    } else {
      void navigate('/', { replace: true });
    }
  }, [navigate]);

  const handleToggleInlineChords = useCallback((): void => {
    setShowInlineChords((current: boolean): boolean => !current);
  }, []);

  return (
    <SongDetailPresenter
      loading={loading}
      error={error}
      notFound={notFound}
      song={songView}
      showInlineChords={showInlineChords}
      onToggleInlineChords={handleToggleInlineChords}
      onBack={handleBack}
      onRetry={(): void => {
        void loadSong();
      }}
    />
  );
}
