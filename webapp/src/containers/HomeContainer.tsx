import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { adaptServiceToView, filterAndSortSongs } from '../adapters/songAdapters';
import { HomePresenter } from '../components/HomePresenter';
import { fetchAllSongs, fetchLatestService } from '../services/firestoreClient';
import type { ServiceViewProps, SongDTO, SongListItemViewProps } from '../types/models';

export function HomeContainer(): React.JSX.Element {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab: 'service' | 'search' =
    searchParams.get('tab') === 'search' || Boolean(searchParams.get('q')) ? 'search' : 'service';
  const initialQuery: string = searchParams.get('q') ?? '';

  const [activeTab, setActiveTab] = useState<'service' | 'search'>(initialTab);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);

  const [serviceLoading, setServiceLoading] = useState<boolean>(true);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [serviceView, setServiceView] = useState<ServiceViewProps | null>(null);

  const [songsLoaded, setSongsLoaded] = useState<boolean>(false);
  const [songsLoading, setSongsLoading] = useState<boolean>(false);
  const [songsError, setSongsError] = useState<string | null>(null);
  const [allSongs, setAllSongs] = useState<SongDTO[]>([]);

  const syncUrlParams = useCallback(
    (nextTab: 'service' | 'search', nextQuery: string): void => {
      const params = new URLSearchParams();
      if (nextTab === 'search') {
        params.set('tab', 'search');
      }
      if (nextQuery.trim().length > 0) {
        params.set('q', nextQuery);
      }
      setSearchParams(params, { replace: true });
    },
    [setSearchParams],
  );

  const loadLatestService = useCallback(async (): Promise<void> => {
    setServiceLoading(true);
    setServiceError(null);
    try {
      const latest = await fetchLatestService();
      setServiceView(latest ? adaptServiceToView(latest) : null);
    } catch {
      setServiceError(
        'Não foi possível carregar a escala do culto. Verifique sua conexão e tente novamente.',
      );
    } finally {
      setServiceLoading(false);
    }
  }, []);

  const loadAllSongs = useCallback(async (): Promise<void> => {
    setSongsLoading(true);
    setSongsError(null);
    try {
      const songs = await fetchAllSongs();
      setAllSongs(songs);
      setSongsLoaded(true);
    } catch {
      setSongsError(
        'Não foi possível carregar a lista de louvores. Verifique sua conexão e tente novamente.',
      );
    } finally {
      setSongsLoading(false);
    }
  }, []);

  useEffect((): void => {
    void loadLatestService();
  }, [loadLatestService]);

  useEffect((): void => {
    if (activeTab === 'search' && !songsLoaded && !songsLoading && !songsError) {
      void loadAllSongs();
    }
  }, [activeTab, songsLoaded, songsLoading, songsError, loadAllSongs]);

  const handleSelectTab = useCallback(
    (tab: 'service' | 'search'): void => {
      setActiveTab(tab);
      syncUrlParams(tab, searchQuery);
    },
    [searchQuery, syncUrlParams],
  );

  const handleSearchQueryChange = useCallback(
    (query: string): void => {
      setSearchQuery(query);
      const targetTab: 'service' | 'search' = query.trim().length > 0 ? 'search' : activeTab;
      if (targetTab !== activeTab) {
        setActiveTab(targetTab);
      }
      syncUrlParams(targetTab, query);
    },
    [activeTab, syncUrlParams],
  );

  const handleClearSearch = useCallback((): void => {
    setSearchQuery('');
    syncUrlParams(activeTab, '');
  }, [activeTab, syncUrlParams]);

  const filteredSongs: SongListItemViewProps[] = useMemo(
    (): SongListItemViewProps[] => filterAndSortSongs(allSongs, searchQuery),
    [allSongs, searchQuery],
  );

  return (
    <HomePresenter
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      searchQuery={searchQuery}
      onSearchQueryChange={handleSearchQueryChange}
      onClearSearch={handleClearSearch}
      serviceLoading={serviceLoading}
      serviceError={serviceError}
      onRetryService={(): void => {
        void loadLatestService();
      }}
      service={serviceView}
      songsLoading={songsLoading}
      songsError={songsError}
      onRetrySongs={(): void => {
        void loadAllSongs();
      }}
      songs={filteredSongs}
    />
  );
}
