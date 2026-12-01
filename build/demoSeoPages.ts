import type { Plugin } from 'vite';
import { DEMO_STOREFRONTS } from '../src/lib/demoData.ts';
import { getSeoMeta, getStorefrontSeo, homeSeo } from '../src/lib/pageSeo.ts';
import type { PageSeo } from '../src/lib/pageSeo.ts';

const seoBlock = /<!-- page-seo:start -->[\s\S]*?<!-- page-seo:end -->/;
const homeNoscriptBlock = /[ \t]*<!-- home-noscript:start -->[\s\S]*?<!-- home-noscript:end -->\r?\n?/;

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function replaceSeo(html: string, seo: PageSeo, includeCanonical: boolean) {
  if (!seoBlock.test(html)) throw new Error('Missing SEO placeholder in index.html.');

  const tags = [`    <title>${escapeHtml(seo.title)}</title>`];
  for (const [attribute, key, content] of getSeoMeta(seo)) {
    if (content) tags.push(`    <meta data-page-seo ${attribute}="${key}" content="${escapeHtml(content)}" />`);
  }
  if (seo.url && includeCanonical) {
    tags.push(`    <link data-page-seo rel="canonical" href="${escapeHtml(seo.url)}" />`);
  }
  if (seo.structuredData) {
    const json = JSON.stringify(seo.structuredData).replaceAll('<', '\\u003c');
    tags.push(`    <script data-page-seo type="application/ld+json">${json}</script>`);
  }

  return html.replace(seoBlock, () => ['<!-- page-seo:start -->', ...tags, '    <!-- page-seo:end -->'].join('\n'));
}

export function demoSeoPages(): Plugin {
  return {
    name: 'storeupfront-demo-seo',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const entry = bundle['index.html'];
      if (!entry || entry.type !== 'asset') throw new Error('Missing built index.html.');
      const html = typeof entry.source === 'string' ? entry.source : new TextDecoder().decode(entry.source);

      // The same entry is also the fallback for dynamically loaded tenants.
      entry.source = replaceSeo(html, homeSeo, false);
      const storefrontHtml = html.replace(homeNoscriptBlock, '');
      for (const { business } of Object.values(DEMO_STOREFRONTS)) {
        if (!business.is_active) continue;
        this.emitFile({
          type: 'asset',
          fileName: `${business.slug}.html`,
          source: replaceSeo(storefrontHtml, getStorefrontSeo(business), true),
        });
      }
    },
  };
}
