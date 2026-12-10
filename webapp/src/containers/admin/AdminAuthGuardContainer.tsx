import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AdminLayoutPresenter,
  type AdminNavTabViewProps,
} from '../../components/admin/AdminLayoutPresenter';
import { signOutUser, subscribeToAuthChanges } from '../../services/authClient';
import type { AuthSessionDTO } from '../../types/models';

export function AdminAuthGuardContainer(): React.JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();

  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [session, setSession] = useState<AuthSessionDTO | null>(null);

  useEffect((): (() => void) => {
    const unsubscribe = subscribeToAuthChanges((nextSession: AuthSessionDTO | null): void => {
      setSession(nextSession);
      setCheckingAuth(false);
    });
    return unsubscribe;
  }, []);

  const handleSignOut = useCallback(async (): Promise<void> => {
    await signOutUser();
    void navigate('/admin/login', { replace: true });
  }, [navigate]);

  const tabs: AdminNavTabViewProps[] = useMemo(
    (): AdminNavTabViewProps[] => [
      {
        id: 'songs',
        label: 'Louvores',
        href: '/admin/louvores',
        isActive: location.pathname.startsWith('/admin/louvores'),
      },
      {
        id: 'services',
        label: 'Cultos',
        href: '/admin/cultos',
        isActive: location.pathname.startsWith('/admin/cultos'),
      },
      {
        id: 'members',
        label: 'Membros',
        href: '/admin/membros',
        isActive: location.pathname.startsWith('/admin/membros'),
      },
    ],
    [location.pathname],
  );

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFFFF] p-6 text-base text-[#52525B]">
        Verificando autenticação...
      </div>
    );
  }

  if (!session) {
    const targetPath: string = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/admin/login?redirect=${encodeURIComponent(targetPath)}`}
        replace
      />
    );
  }

  return (
    <AdminLayoutPresenter
      userEmail={session.email}
      tabs={tabs}
      onSignOut={(): void => {
        void handleSignOut();
      }}
    >
      <Outlet />
    </AdminLayoutPresenter>
  );
}
