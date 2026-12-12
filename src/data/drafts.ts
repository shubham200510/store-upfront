import { client } from './query';

interface MenuDraft {
  items: { section: string; name: string; price: number | null }[];
  incomplete: boolean;
}

export function draftMenu(businessId: string, source: { photo: string } | { text: string }) {
  return client().functions.invoke<MenuDraft>('catalog-draft', { body: { businessId, mode: 'menu', ...source } });
}

export function draftDescription(businessId: string, name: string) {
  return client().functions.invoke<{ draft: string }>('catalog-draft', { body: { businessId, name } });
}

export function draftPoster(businessId: string, itemId: string, language: string) {
  return client().functions.invoke<{ draft: string }>('catalog-draft', {
    body: { businessId, mode: 'poster', itemId, language },
  });
}
