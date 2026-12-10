import React from 'react';
import { Link } from 'react-router-dom';

export interface AdminNavTabViewProps {
  id: string;
  label: string;
  href: string;
  isActive: boolean;
}

export interface AdminLayoutPresenterProps {
  userEmail: string;
  tabs: AdminNavTabViewProps[];
  onSignOut: () => void;
  children: React.ReactNode;
}

export function AdminLayoutPresenter(props: AdminLayoutPresenterProps): React.JSX.Element {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#18181B]">
      <header className="sticky top-0 z-20 border-b border-[#E4E4E7] bg-[#FFFFFF]/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 pt-4 pb-3">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold tracking-wider text-[#DC2626] uppercase">
                Painel Administrativo • IBR
              </span>
              <p className="text-xs text-[#52525B]">{props.userEmail}</p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1.5 text-xs font-semibold text-[#18181B] transition-colors hover:border-[#DC2626]"
              >
                Ver App
              </Link>
              <button
                type="button"
                onClick={props.onSignOut}
                className="rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1.5 text-xs font-semibold text-[#52525B] transition-colors hover:border-[#DC2626] hover:text-[#18181B]"
              >
                Sair
              </button>
            </div>
          </div>

          <nav className="grid grid-cols-3 gap-2" aria-label="Menu administrativo">
            {props.tabs.map((tab) => (
              <Link
                key={tab.id}
                to={tab.href}
                className={
                  tab.isActive
                    ? 'rounded-lg bg-[#DC2626] py-2 text-center text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C]'
                    : 'rounded-lg border border-[#E4E4E7] bg-[#F4F4F5] py-2 text-center text-sm font-medium text-[#52525B] transition-colors hover:text-[#18181B]'
                }
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">{props.children}</main>
    </div>
  );
}
