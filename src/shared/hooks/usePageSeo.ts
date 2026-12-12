import { useEffect } from 'react';
import { getSeoMeta } from '@/shared/lib/pageSeo';
import type { PageSeo } from '@/shared/lib/pageSeo';

export function usePageSeo(seo?: PageSeo) {
  useEffect(() => {
    if (!seo) return;

    const { title, url, structuredData } = seo;

    const { head } = document;
    const previousTitle = document.title;
    const fallback = Array.from(head.querySelectorAll('[data-page-seo]'));
    const next = document.createDocumentFragment();
    for (const [attribute, key, value] of getSeoMeta(seo)) {
      if (!value) continue;
      const tag = document.createElement('meta');
      tag.setAttribute('data-page-seo', '');
      tag.setAttribute(attribute, key);
      tag.content = value;
      next.append(tag);
    }

    if (url) {
      const canonical = document.createElement('link');
      canonical.setAttribute('data-page-seo', '');
      canonical.rel = 'canonical';
      canonical.href = url;
      next.append(canonical);
    }

    if (structuredData) {
      const script = document.createElement('script');
      script.setAttribute('data-page-seo', '');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      next.append(script);
    }

    const current = Array.from(next.childNodes);
    document.title = title;
    fallback.forEach(tag => tag.remove());
    head.append(next);

    return () => {
      current.forEach(tag => tag.parentNode?.removeChild(tag));
      head.append(...fallback);
      document.title = previousTitle;
    };
  }, [seo]);
}
