import { readDirectory } from '@/data/agency';
import { useEffect, useState } from 'react';
import { supabase } from '@/data/supabase';
import { BUSINESS_CATEGORY_LABELS } from '@/types/business';
import type { DirectoryPage } from '@/types/console';

export function pagedTab(tab: string) {
  return tab !== 'settings';
}
export function useAgencyDirectory(tab: string, search: string, revision: number) {
  const [filter, setFilter] = useState(
    tab === 'dispatch'
      ? 'Dispatch'
      : tab === 'setup'
        ? 'Pending setup'
        : tab === 'billing'
          ? 'Renewing soon'
          : 'All',
  );
  const [cursor, setCursor] = useState({ search, filter, page: 0 });
  const page = cursor.search === search && cursor.filter === filter ? cursor.page : 0;
  const [result, setResult] = useState<DirectoryPage>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const db = supabase;
    if (!db || !pagedTab(tab)) return;
    const controller = new AbortController();
    setError(false);
    const timeout = setTimeout(
      async () => {
        const categories = Object.entries(BUSINESS_CATEGORY_LABELS)
          .filter(([, label]) => label.toLowerCase().includes(search.trim().toLowerCase()))
          .map(([key]) => key);
        const response = await readDirectory(search, categories, filter, page, tab)
          .abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        if (response.error) {
          setError(true);
          return;
        }
        setResult(response.data);
      },
      search ? 220 : 0,
    );
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, page, filter, tab, revision]);
  return { result, error, filter, setFilter, setPage: (page: number) => setCursor({ search, filter, page }) };
}
