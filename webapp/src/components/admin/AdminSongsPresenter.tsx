import React from 'react';
import type { AdminSongOptionViewProps } from '../../types/models';

export interface AdminSongsPresenterProps {
  isEditMode: boolean;
  songsLoading: boolean;
  songFilterQuery: string;
  songOptions: AdminSongOptionViewProps[];
  selectedSongCode: string;
  crawlUrl: string;
  crawling: boolean;
  code: string;
  title: string;
  musicalKey: string;
  chordsUrl: string;
  mediaUrl: string;
  stanzasEditorText: string;
  saving: boolean;
  error: string | null;
  successMessage: string | null;
  onSongFilterQueryChange: (value: string) => void;
  onSelectExistingSong: (code: string) => void;
  onStartNewSong: () => void;
  onCrawlUrlChange: (value: string) => void;
  onCrawlSubmit: () => void;
  onCodeChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onMusicalKeyChange: (value: string) => void;
  onChordsUrlChange: (value: string) => void;
  onMediaUrlChange: (value: string) => void;
  onStanzasEditorTextChange: (value: string) => void;
  onSaveSubmit: () => void;
}

export function AdminSongsPresenter(props: AdminSongsPresenterProps): React.JSX.Element {
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#18181B]">Selecionar Louvor</h2>
            <p className="text-xs text-[#52525B]">
              Escolha um louvor para editar ou clique em &ldquo;+ Novo Louvor&rdquo;.
            </p>
          </div>
          <button
            type="button"
            onClick={props.onStartNewSong}
            className="rounded-lg bg-[#DC2626] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C]"
          >
            + Novo Louvor
          </button>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <input
            type="search"
            value={props.songFilterQuery}
            onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
              props.onSongFilterQueryChange(event.target.value)
            }
            placeholder="Filtrar por código ou título..."
            className="w-full rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#18181B] placeholder-[#52525B] focus:border-[#DC2626] focus:outline-none"
          />

          <select
            value={props.selectedSongCode}
            disabled={props.songsLoading}
            onChange={(event: React.ChangeEvent<HTMLSelectElement>): void =>
              props.onSelectExistingSong(event.target.value)
            }
            aria-label="Selecionar louvor existente para edição"
            className="w-full rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#18181B] focus:border-[#DC2626] focus:outline-none"
          >
            <option value="">
              {props.songsLoading ? 'Carregando louvores...' : '— Selecionar para editar —'}
            </option>
            {props.songOptions.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-[#18181B]">
            Importar Versos e Cifras por Link (Crawler)
          </h2>
          <p className="mt-0.5 text-xs text-[#52525B]">
            Cole um link do <strong>CifraClub</strong> ou do <strong>BananaCifras</strong> para extrair automaticamente título, tom, versos e cifras no formato ChordPro.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={props.crawlUrl}
            onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
              props.onCrawlUrlChange(event.target.value)
            }
            placeholder="https://www.cifraclub.com.br/artista/musica/"
            className="min-w-0 flex-1 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-sm text-[#18181B] placeholder-[#52525B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
          />
          <button
            type="button"
            disabled={props.crawling}
            onClick={props.onCrawlSubmit}
            className="shrink-0 rounded-xl bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
          >
            {props.crawling ? 'Importando...' : 'Importar do Link'}
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-5">
        <div className="mb-4">
          <h1 className="text-xl font-bold text-[#18181B]">
            {props.isEditMode ? `Editar Louvor #${props.code}` : 'Cadastrar Novo Louvor'}
          </h1>
        </div>

        {props.error ? (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/10 px-4 py-3 text-sm font-medium text-[#B91C1C]"
          >
            {props.error}
          </div>
        ) : null}

        {props.successMessage ? (
          <div
            role="status"
            className="mb-4 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-4 py-3 text-sm font-semibold text-[#18181B]"
          >
            {props.successMessage}
          </div>
        ) : null}

        <form
          onSubmit={(event: React.FormEvent<HTMLFormElement>): void => {
            event.preventDefault();
            props.onSaveSubmit();
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="song-code" className="mb-1.5 block text-sm font-semibold text-[#18181B]">
                Código (#)
              </label>
              <input
                id="song-code"
                type="text"
                required
                value={props.code}
                onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
                  props.onCodeChange(event.target.value)
                }
                placeholder="Ex.: 200"
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-base text-[#18181B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="song-title"
                className="mb-1.5 block text-sm font-semibold text-[#18181B]"
              >
                Título e Artista
              </label>
              <input
                id="song-title"
                type="text"
                required
                value={props.title}
                onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
                  props.onTitleChange(event.target.value)
                }
                placeholder="Ex.: Digno é o Senhor - Aline Barros"
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-base text-[#18181B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="song-key" className="mb-1.5 block text-sm font-semibold text-[#18181B]">
                Tom
              </label>
              <input
                id="song-key"
                type="text"
                value={props.musicalKey}
                onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
                  props.onMusicalKeyChange(event.target.value)
                }
                placeholder="Ex.: G"
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-base text-[#18181B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="song-chords-url"
                className="mb-1.5 block text-sm font-semibold text-[#18181B]"
              >
                Link da Cifra (opcional)
              </label>
              <input
                id="song-chords-url"
                type="url"
                value={props.chordsUrl}
                onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
                  props.onChordsUrlChange(event.target.value)
                }
                placeholder="https://www.cifraclub.com.br/..."
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="song-media-url"
                className="mb-1.5 block text-sm font-semibold text-[#18181B]"
              >
                Link de Mídia / YouTube (opcional)
              </label>
              <input
                id="song-media-url"
                type="url"
                value={props.mediaUrl}
                onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
                  props.onMediaUrlChange(event.target.value)
                }
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-sm text-[#18181B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="song-stanzas-editor"
              className="mb-1.5 block text-sm font-semibold text-[#18181B]"
            >
              Versos e Cifras (ChordPro — separe estrofes com linha em branco)
            </label>
            <textarea
              id="song-stanzas-editor"
              rows={14}
              value={props.stanzasEditorText}
              onChange={(event: React.ChangeEvent<HTMLTextAreaElement>): void =>
                props.onStanzasEditorTextChange(event.target.value)
              }
              placeholder={'{intro}\n[Am] [G/B] [C]\n\nGraças eu Te d[C]ou, Pai [G/B]\nPelo pr[C]eço [D]que pa[G]gou'}
              className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-3.5 font-mono text-sm leading-relaxed text-[#18181B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={props.saving}
            className="rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
          >
            {props.saving ? 'Salvando louvor...' : 'Salvar Louvor'}
          </button>
        </form>
      </section>
    </div>
  );
}
