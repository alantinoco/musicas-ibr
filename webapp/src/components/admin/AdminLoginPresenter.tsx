import React from 'react';
import { Link } from 'react-router-dom';

export interface AdminLoginPresenterProps {
  email: string;
  password: string;
  loading: boolean;
  error: string | null;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: () => void;
}

export function AdminLoginPresenter(props: AdminLoginPresenterProps): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F4F4F5] px-4 py-10 text-[#18181B]">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-6 shadow-xs">
        <div className="mb-6">
          <span className="text-xs font-semibold tracking-wider text-[#DC2626] uppercase">
            Ministério de Música • IBR
          </span>
          <h1 className="mt-1 text-2xl font-bold text-[#18181B]">Acesso Administrativo</h1>
          <p className="mt-1 text-sm text-[#52525B]">
            Entre com seu e-mail e senha para gerenciar louvores, escalas e membros.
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

        <form
          onSubmit={(event: React.FormEvent<HTMLFormElement>): void => {
            event.preventDefault();
            props.onSubmit();
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-semibold text-[#18181B]">
              E-mail
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={props.email}
              onChange={(event: React.ChangeEvent<HTMLInputElement>): void =>
                props.onEmailChange(event.target.value)
              }
              placeholder="voce@igreja.org"
              className="w-full rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2.5 text-base text-[#18181B] placeholder-[#52525B] focus:border-[#DC2626] focus:bg-[#FFFFFF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-semibold text-[#18181B]"
            >
              Senha
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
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
            className="w-full rounded-xl bg-[#DC2626] py-3 text-base font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
          >
            {props.loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E4E4E7] pt-4 text-center">
          <Link to="/" className="text-sm font-medium text-[#52525B] hover:text-[#18181B]">
            ← Voltar para a tela de louvores
          </Link>
        </div>
      </div>
    </div>
  );
}
