import React from 'react';
import type { SongDetailViewProps } from '../types/models';

export interface SongDetailPresenterProps {
  loading: boolean;
  error: string | null;
  notFound: boolean;
  song: SongDetailViewProps | null;
  onBack: () => void;
  onRetry: () => void;
}

export function SongDetailPresenter(props: SongDetailPresenterProps): React.JSX.Element {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#18181B]">
      <header className="sticky top-0 z-20 border-b border-[#E4E4E7] bg-[#FFFFFF]/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={props.onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-2 text-sm font-semibold text-[#18181B] transition-colors hover:border-[#DC2626]"
          >
            ← Voltar
          </button>

          {props.song ? (
            <span className="rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-bold text-[#FFFFFF]">
              Louvor #{props.song.code}
            </span>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        {props.loading ? (
          <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center text-base text-[#52525B]">
            Carregando louvor...
          </div>
        ) : props.error ? (
          <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center">
            <p className="mb-4 text-base text-[#18181B]">{props.error}</p>
            <button
              type="button"
              onClick={props.onRetry}
              className="rounded-xl bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#B91C1C]"
            >
              Tentar novamente
            </button>
          </div>
        ) : props.notFound || !props.song ? (
          <div className="rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-6 text-center">
            <p className="text-base font-semibold text-[#18181B]">Louvor não encontrado</p>
            <p className="mt-1 text-sm text-[#52525B]">
              Verifique o código do louvor ou volte para a lista principal.
            </p>
          </div>
        ) : (
          <article>
            <div className="mb-6 border-b border-[#E4E4E7] pb-5">
              <div className="mb-2">
                <span className="inline-block rounded-md bg-[#DC2626] px-2.5 py-1 text-xs font-bold text-[#FFFFFF]">
                  #{props.song.code}
                </span>
              </div>
              <h1 className="text-2xl leading-snug font-bold text-[#18181B]">{props.song.title}</h1>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {props.song.hasChords ? (
                  <a
                    href={props.song.chordsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C]"
                  >
                    Abrir cifra no Cifra Club ↗
                  </a>
                ) : null}

                {props.song.hasMedia ? (
                  <a
                    href={props.song.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-4 py-2.5 text-sm font-medium text-[#52525B] transition-colors hover:text-[#18181B]"
                  >
                    Ouvir referência ↗
                  </a>
                ) : null}
              </div>
            </div>

            <div className="text-[18px] text-[#18181B]">
              {props.song.stanzas.length === 0 ? (
                <p className="text-base text-[#52525B]">Letra não disponível.</p>
              ) : (
                props.song.stanzas.map((stanza: string, index: number) => (
                  <div
                    key={index}
                    className="mb-5 whitespace-pre-line leading-relaxed last:mb-0"
                  >
                    {stanza}
                  </div>
                ))
              )}
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
