import type { BusinessCategory } from '@/types/business';

export const categoryLabels = {
  cafe: 'Café & Restaurant',
  salon: 'Salon',
  sweet_shop: 'Sweet Shop',
  cosmetics: 'Cosmetics',
  gym: 'Gym',
} satisfies Record<BusinessCategory, string>;

export const categories = Object.keys(categoryLabels) as BusinessCategory[];
export const fieldClass = 'min-h-11 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-base font-normal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-700';
export const buttonClass = 'inline-flex min-h-11 items-center justify-center rounded-md border border-stone-300 bg-white px-3 py-2 text-center text-sm font-semibold hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50';
export const primaryClass = 'inline-flex min-h-11 items-center justify-center rounded-md border border-stone-900 bg-stone-900 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-stone-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 disabled:cursor-not-allowed disabled:opacity-50';

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

export function formText(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export function formUrl(form: FormData, key: string): string | null {
  const value = formText(form, key);
  if (!value) return null;

  const link = URL.canParse(value) ? new URL(value) : null;
  if (link?.protocol !== 'https:' || link.username || link.password) {
    throw new Error('Enter an HTTPS URL for each link or image.');
  }
  return link.href;
}

export function nextSortOrder(rows: readonly { sort_order: number }[]): number {
  return rows.reduce((maximum, row) => Math.max(maximum, row.sort_order), -1) + 1;
}

export function saveRow<Row extends { id: string }>(rows: readonly Row[], row: Row): Row[] {
  return rows.some((current) => current.id === row.id)
    ? rows.map((current) => current.id === row.id ? row : current)
    : [...rows, row];
}
