import { publicCatalog, supabase } from './supabase';

export function client() {
  if (!supabase) throw new Error('The Supabase connection settings are invalid.');
  return supabase;
}

type ApiResult<T> = { data: T | null; error: { message: string; code?: string } | null };

export function readResult<T>({ data, error }: ApiResult<T>): T {
  if (error?.code === '23505') throw new Error('That slug is already in use.');
  if (error || data === null) throw new Error(error?.message ?? 'The requested record is unavailable.');
  return data;
}

export async function fetchRows<T>(readPage: (offset: number, last: number) => PromiseLike<ApiResult<T[]>>) {
  const rows: T[] = [];
  const pageSize = 500;
  while (true) {
    const result = await readPage(rows.length, rows.length + pageSize - 1);
    if (rows.length > 0 && result.error?.code === 'PGRST103') return rows;
    const page = readResult(result);
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}

export function guest() {
  if (!publicCatalog) throw new Error('The storefront connection is misconfigured.');
  return publicCatalog;
}
