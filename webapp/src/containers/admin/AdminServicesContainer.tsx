import React, { useCallback, useState } from 'react';
import { AdminServicesPresenter } from '../../components/admin/AdminServicesPresenter';
import { requestCreateService } from '../../services/adminApiClient';

export function AdminServicesContainer(): React.JSX.Element {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await requestCreateService(content);
      setSuccessMessage('Culto salvo com sucesso!');
      setContent('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar o culto.');
    } finally {
      setLoading(false);
    }
  }, [content]);

  return (
    <AdminServicesPresenter
      content={content}
      loading={loading}
      error={error}
      successMessage={successMessage}
      onContentChange={setContent}
      onSubmit={(): void => {
        void handleSubmit();
      }}
    />
  );
}
