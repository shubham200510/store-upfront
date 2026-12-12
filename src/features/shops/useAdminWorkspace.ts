import { useEffect, useState } from 'react';
import { fetchBusinessWorkspace } from '@/data/adminApi';
import type { BusinessWorkspace } from '@/data/adminApi';

type WorkspaceResult = { id: string; workspace: BusinessWorkspace } | { id: string; error: string };

export function useAdminWorkspace(businessId?: string) {
  const [result, setResult] = useState<WorkspaceResult>();

  useEffect(() => {
    if (!businessId) return;

    let current = true;
    void fetchBusinessWorkspace(businessId).then(
      (workspace) => { if (current) setResult({ id: businessId, workspace }); },
      (error: unknown) => {
        if (current) setResult({ id: businessId, error: error instanceof Error ? error.message : 'The workspace is unavailable.' });
      },
    );
    return () => { current = false; };
  }, [businessId]);

  function updateWorkspace(update: (previous: BusinessWorkspace) => BusinessWorkspace) {
    setResult((previous) => previous && previous.id === businessId && 'workspace' in previous
      ? { ...previous, workspace: update(previous.workspace) }
      : previous);
  }

  const active = result?.id === businessId ? result : undefined;
  return {
    workspace: active && 'workspace' in active ? active.workspace : undefined,
    error: active && 'error' in active ? active.error : undefined,
    loading: Boolean(businessId && !active),
    updateWorkspace,
  };
}
