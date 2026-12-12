import { policies } from '../../config/legal.ts';
/**
 * Top-level routes that a storefront slug must never shadow. Keep this list in sync with
 * src/App.tsx and with the `businesses_slug_not_reserved` constraint in supabase/migrations.
 */
export const RESERVED_SLUGS = [
  'api', 'assets', 'login', 'manage', 'r', 'reset-password', 'signup', 'super-admin',
  ...policies.map(page=>page.path), 'privacy', 'terms',
] as const;

const reserved: ReadonlySet<string> = new Set(RESERVED_SLUGS);

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isReservedSlug(slug: string): boolean {
  return reserved.has(slug);
}

/** Returns a user-facing message when the slug cannot be used, otherwise null. */
export function slugProblem(slug: string): string | null {
  if (!SLUG_PATTERN.test(slug)) return 'Use lowercase letters, numbers, and single hyphens for the slug.';
  if (slug.length < 3 || slug.length > 60) return 'The slug must be 3 to 60 characters long.';
  if (isReservedSlug(slug)) return 'Choose a slug that does not use a reserved route.';
  return null;
}
