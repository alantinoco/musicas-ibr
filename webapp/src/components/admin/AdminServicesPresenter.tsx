import React from 'react';

export interface AdminServicesPresenterProps {
  content: string;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  onContentChange: (value: string) => void;
  onSubmit: () => void;
}

export function AdminServicesPresenter(props: AdminServicesPresenterProps): React.JSX.Element {
  return (
    <section className="rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-5">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-[#18181B]">Adicionar Culto</h1>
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
          props.onSubmit();
        }}
        className="space-y-4"
      >
        <textarea
          id="service-content"
          rows={10}
          required
          aria-label="Conteúdo do culto"
          value={props.content}
          onChange={(event: React.ChangeEvent<HTMLTextAreaElement>): void =>
            props.onContentChange(event.target.value)
          }
          placeholder="Digite aqui a ordem ou informações do culto..."
          className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] p-3.5 text-base leading-relaxed text-[#18181B] placeholder-[#52525B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
        />

        <button
          type="submit"
          disabled={props.loading}
          className="rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
        >
          {props.loading ? 'Salvando...' : 'Salvar Culto'}
        </button>
      </form>
    </section>
  );
}
