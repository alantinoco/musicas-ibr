import React, { useCallback, useState } from 'react';
import { AdminMembersPresenter } from '../../components/admin/AdminMembersPresenter';
import { requestCreateMember } from '../../services/adminApiClient';

export function AdminMembersContainer(): React.JSX.Element {
  const [displayName, setDisplayName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const created = await requestCreateMember({
        displayName,
        email,
        password,
      });
      setSuccessMessage(`Acesso criado com sucesso para ${created.email}.`);
      setDisplayName('');
      setEmail('');
      setPassword('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar o acesso.');
    } finally {
      setLoading(false);
    }
  }, [displayName, email, password]);

  return (
    <AdminMembersPresenter
      displayName={displayName}
      email={email}
      password={password}
      loading={loading}
      error={error}
      successMessage={successMessage}
      onDisplayNameChange={setDisplayName}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmit={(): void => {
        void handleSubmit();
      }}
    />
  );
}
