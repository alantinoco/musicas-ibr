import React from 'react';

export interface AdminMembersPresenterProps {
  displayName: string;
  email: string;
  password: string;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  onDisplayNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
}

export function AdminMembersPresenter(props: AdminMembersPresenterProps): React.JSX.Element {
  return (
    <section className="rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-5">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-[#18181B]">Criar Acesso para Membro</h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Cadastre um novo usuário e senha para outros integrantes da equipe administrativa.
        </p>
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
        <div>
          <label htmlFor="member-name" className="mb-1.5 block text-sm font-semibold text-[#18181B]">
            Nome do membro (opcional)
          </label>
          <input
            id="member-name"
            type="text"
            value={props.displayName}
            onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
              props.onDisplayNameChange(event.target.value)
            }
            placeholder="Ex.: Maria (Ministério de Louvor)"
            className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-base text-[#18181B] placeholder-[#52525B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="member-email" className="mb-1.5 block text-sm font-semibold text-[#18181B]">
            E-mail de acesso
          </label>
          <input
            id="member-email"
            type="email"
            required
            value={props.email}
            onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
              props.onEmailChange(event.target.value)
            }
            placeholder="membro@igreja.org"
            className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-base text-[#18181B] placeholder-[#52525B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="member-password"
            className="mb-1.5 block text-sm font-semibold text-[#18181B]"
          >
            Senha inicial (mínimo 6 caracteres)
          </label>
          <input
            id="member-password"
            type="password"
            required
            minLength={6}
            value={props.password}
            onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
              props.onPasswordChange(event.target.value)
            }
            placeholder="••••••••"
            className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-base text-[#18181B] placeholder-[#52525B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={props.loading}
          className="rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
        >
          {props.loading ? 'Criando acesso...' : 'Criar acesso'}
        </button>
      </form>
    </section>
  );
}
