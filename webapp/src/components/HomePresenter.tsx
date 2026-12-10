import React from 'react';
import { Link } from 'react-router-dom';
import type { ServiceViewProps, SongListItemViewProps } from '../types/models';

export interface HomePresenterProps {
  activeTab: 'service' | 'search';
  onSelectTab: (tab: 'service' | 'search') => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onClearSearch: () => void;
  serviceLoading: boolean;
  serviceError: string | null;
  onRetryService: () => void;
  service: ServiceViewProps | null;
  songsLoading: boolean;
  songsError: string | null;
  onRetrySongs: () => void;
  songs: SongListItemViewProps[];
}

export function HomePresenter(props: HomePresenterProps): React.JSX.Element {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#18181B]">
      <header className="sticky top-0 z-20 border-b border-[#E4E4E7] bg-[#FFFFFF]/95 backdrop-blur">
        <div className="mx-auto max-w-2xl px-4 pt-4 pb-3">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold tracking-wider text-[#DC2626] uppercase">
                Ministério de Música • IBR
              </span>
              <h1 className="text-xl font-bold text-[#18181B]">Louvores &amp; Escala</h1>
            </div>
            <Link
              to="/admin"
              className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1.5 text-xs font-semibold text-[#52525B] transition-colors hover:border-[#DC2626] hover:text-[#18181B]"
            >
              Admin
            </Link>
          </div>

          <div className="relative mb-3">
            <input
              type="search"
              value={props.searchQuery}
              onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
                props.onSearchQueryChange(event.target.value)
              }
              placeholder="Buscar louvor por número ou título..."
              aria-label="Buscar louvor por número ou título"
              className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] py-2.5 pr-10 pl-3.5 text-base text-[#18181B] placeholder-[#52525B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
            />
            {props.searchQuery ? (
              <button
                type="button"
                onClick={props.onClearSearch}
                aria-label="Limpar busca"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md px-2 py-1 text-sm font-medium text-[#52525B] hover:text-[#18181B]"
              >
                ✕
              </button>
            ) : null}
          </div>

          <nav className="grid grid-cols-2 gap-2" aria-label="Navegação principal">
            <button
              type="button"
              onClick={(): void => props.onSelectTab('service')}
              className={
                props.activeTab === 'service'
                  ? 'rounded-lg bg-[#DC2626] py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C]'
                  : 'rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] py-2 text-sm font-medium text-[#52525B] transition-colors hover:text-[#18181B]'
              }
            >
              Escala do Culto
            </button>
            <button
              type="button"
              onClick={(): void => props.onSelectTab('search')}
              className={
                props.activeTab === 'search'
                  ? 'rounded-lg bg-[#DC2626] py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C]'
                  : 'rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] py-2 text-sm font-medium text-[#52525B] transition-colors hover:text-[#18181B]'
              }
            >
              Todos os Louvores
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-5">
        {props.activeTab === 'service' ? (
          <section aria-label="Culto mais recente">
            {props.serviceLoading ? (
              <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center text-base text-[#52525B]">
                Carregando escala do culto...
              </div>
            ) : props.serviceError ? (
              <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center">
                <p className="mb-4 text-base text-[#18181B]">{props.serviceError}</p>
                <button
                  type="button"
                  onClick={props.onRetryService}
                  className="rounded-xl bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#B91C1C]"
                >
                  Tentar novamente
                </button>
              </div>
            ) : props.service ? (
              <div>
                <div className="mb-4 rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-4">
                  <p className="text-xs font-semibold tracking-wide text-[#52525B] uppercase">
                    {props.service.formattedDate}
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-[#18181B]">
                    {props.service.title}
                  </h2>
                </div>

                {props.service.hasContent ? (
                  <div className="mb-4 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-4 text-[17px] leading-relaxed whitespace-pre-line text-[#18181B]">
                    {props.service.content}
                  </div>
                ) : null}

                {props.service.items.length > 0 ? (
                  <ol className="space-y-2.5">
                    {props.service.items.map((item) => (
                      <li key={`${item.orderLabel}-${item.code}`}>
                        <Link
                          to={item.href}
                          className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-3.5 shadow-2xs transition-colors hover:border-[#DC2626] active:bg-[#F4F4F5]"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] text-xs font-bold text-[#52525B]">
                            {item.orderLabel}
                          </span>
                          <span className="shrink-0 rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-bold text-[#FFFFFF]">
                            #{item.code}
                          </span>
                          <span className="min-w-0 flex-1 text-base font-semibold text-[#18181B]">
                            {item.title}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                ) : !props.service.hasContent ? (
                  <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center text-base text-[#52525B]">
                    Nenhum louvor adicionado a este culto ainda.
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center">
                <p className="text-base font-medium text-[#18181B]">
                  Nenhum culto cadastrado ainda
                </p>
                <p className="mt-1 text-sm text-[#52525B]">
                  Use a busca acima ou acesse a aba &ldquo;Todos os Louvores&rdquo; para consultar o repertório.
                </p>
              </div>
            )}
          </section>
        ) : (
          <section aria-label="Repertório de louvores">
            {props.songsLoading ? (
              <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center text-base text-[#52525B]">
                Carregando repertório de louvores...
              </div>
            ) : props.songsError ? (
              <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center">
                <p className="mb-4 text-base text-[#18181B]">{props.songsError}</p>
                <button
                  type="button"
                  onClick={props.onRetrySongs}
                  className="rounded-xl bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#B91C1C]"
                >
                  Tentar novamente
                </button>
              </div>
            ) : props.songs.length === 0 ? (
              <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center text-base text-[#52525B]">
                Nenhum louvor encontrado para a busca informada.
              </div>
            ) : (
              <ul className="space-y-2">
                {props.songs.map((song) => (
                  <li key={song.id}>
                    <Link
                      to={song.href}
                      className="flex items-center gap-3 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] p-3.5 transition-colors hover:border-[#DC2626] active:bg-[#F4F4F5]"
                    >
                      <span className="shrink-0 rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-bold text-[#FFFFFF]">
                        #{song.code}
                      </span>
                      <span className="min-w-0 flex-1 text-base font-medium text-[#18181B]">
                        {song.title}
                      </span>
                      {song.isPending ? (
                        <span className="shrink-0 rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 text-xs font-medium text-[#52525B]">
                          Sem letra
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
