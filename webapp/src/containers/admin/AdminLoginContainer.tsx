import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { sanitizeRedirectPath } from '../../adapters/adminAdapters';
import { AdminLoginPresenter } from '../../components/admin/AdminLoginPresenter';
import { signInWithEmail, subscribeToAuthChanges } from '../../services/authClient';
import type { AuthSessionDTO } from '../../types/models';

export function AdminLoginContainer(): React.JSX.Element {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const targetRoute: string = sanitizeRedirectPath(searchParams.get('redirect'));

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect((): (() => void) => {
    const unsubscribe = subscribeToAuthChanges((session: AuthSessionDTO | null): void => {
      if (session) {
        void navigate(targetRoute, { replace: true });
      }
    });
    return unsubscribe;
  }, [navigate, targetRoute]);

  const handleSubmit = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmail({ email, password });
      void navigate(targetRoute, { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Falha ao realizar login.');
    } finally {
      setLoading(false);
    }
  }, [email, password, navigate, targetRoute]);

  return (
    <AdminLoginPresenter
      email={email}
      password={password}
      loading={loading}
      error={error}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={(): void => {
        void handleSubmit();
      }}
    />
  );
}
