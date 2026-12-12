import { policies, updated, platform, brand, supportEmail, supportPhone } from '../src/config/legal.ts';
import { policyText } from '../src/config/policyText.ts';
import type { Plugin } from 'vite';
import { DEMO_STOREFRONTS } from '../src/fixtures/storefronts/index.ts';
import { getSeoMeta, getStorefrontSeo, homeSeo, SITE_ORIGIN } from '../src/shared/lib/pageSeo.ts';
import type { PageSeo } from '../src/shared/lib/pageSeo.ts';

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
      for (const { path, title, description } of policies) {
        const seo = {title: title+' | '+brand, description, url: SITE_ORIGIN+'/'+path};
        const sections = policyText[path].map(([heading, body]) =>
          '<h2>'+escapeHtml(heading)+'</h2><p>'+escapeHtml(body)+'</p>').join('');
        const details = [brand, platform.legalName, platform.address, supportEmail, '+91 '+supportPhone, platform.hours,
          'Grievance Officer', platform.officer, platform.officerEmail, platform.officerPhone, platform.gstin].filter(Boolean).join(' · ');
        const fallback = '<noscript><main><h1>'+escapeHtml(title)+'</h1><p>Last Updated: '+updated+'</p>'+
          sections+'<address>'+escapeHtml(details)+'</address></main></noscript>';
        this.emitFile({ type:'asset', fileName:path+'.html',
          source:replaceSeo(storefrontHtml, seo, true).replace('</body>', () => fallback+'</body>') });
      }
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
