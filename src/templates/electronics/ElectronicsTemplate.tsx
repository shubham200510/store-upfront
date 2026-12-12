import { StorefrontHeader } from '../StorefrontHeader';
import { Search } from 'lucide-react';
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { SlidingTabs } from '@/components/animations/SlidingTabs';
import { FloatingActionBar } from '@/components/shared/FloatingActionBar';
import { ReviewFeedbackCard } from '@/components/shared/ReviewFeedbackCard';
import { resolveThemePreset } from '@/config/themePresets';
import { formatINR } from '@/lib/format';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import type { Business, GalleryOffer } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { getElectronicsTags, ElectronicsProductCard } from './ElectronicsProductCard';
import { ElectronicsInquiryDrawer } from './ElectronicsInquiryDrawer';
import { ElectronicsHero } from './ElectronicsHero';
import { ProductSpecsSheet } from './ProductSpecsSheet';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const anchor = (id: string) => `electronics-section-${id}`;

function ElectronicsGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter((entry) => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-3 pt-7" aria-label="Inside the showroom">
      <h2 className="px-5 [font-family:var(--electronics-heading)] text-2xl font-bold sm:px-7">Inside the showroom</h2>
      <div role="region" aria-label="Showroom gallery" tabIndex={0} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-7">
        {photos.map(({ id, image_url, title }) => (
          <figure key={id} className="w-[min(70vw,16rem)] shrink-0 snap-start">
            <img src={image_url ?? undefined} alt={title ?? 'Inside the showroom'} loading="lazy" className="aspect-[3/2] w-full border border-[var(--electronics-border)] bg-slate-100 object-cover" />
            {title && <figcaption className="mt-1 text-xs text-[var(--electronics-muted)]">{title}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

function ElectronicsFooter({ business, onTrackEvent }: { business: Business; onTrackEvent: TemplateProps['onTrackEvent'] }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const hours = days.flatMap((day) => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, value: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  const phone = business.phone?.trim() ?? '';
  const digits = phone.replace(/\D/g, '');
  const tel = digits ? `tel:${phone.startsWith('+') ? '+' : ''}${digits}` : null;
  if (!address && !hours.length && !tel) return null;

  return (
    <footer className="space-y-3 border-t border-[var(--electronics-border)] px-5 pt-5 sm:px-7">
      <h2 className="[font-family:var(--electronics-heading)] text-2xl font-bold">Visit the showroom</h2>
      {address && <address className="text-sm not-italic text-[var(--electronics-muted)]">{address}</address>}
      {tel && <a href={tel} onClick={() => onTrackEvent('call_click')} className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-800 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{phone}</a>}
      {hours.length > 0 && <div className="text-xs text-[var(--electronics-muted)]">
        <p className="mb-2 font-semibold">Opening hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, value }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function ElectronicsTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('electronics', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeSection, setActiveSection] = useState('');
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [activeVariants, setActiveVariants] = useState<Record<string, string>>({});
  const [detailId, setDetailId] = useState<string>();
  const bar = useRef<HTMLDivElement>(null);

  const active = sections.filter((section) => section.is_active);
  const catalog = active.flatMap((section) => section.items);
  const detail = catalog.find((item) => item.id === detailId);
  const tagCounts = new Map<string, number>();
  for (const item of catalog) {
    for (const tag of getElectronicsTags(item.metadata)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const tags = [...tagCounts].filter(([, count]) => count > 1).map(([tag]) => tag);
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'top-picks', label: 'Top Picks' },
    ...tags.map((tag) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const query = search.trim().toLowerCase();
  const visible = active.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const itemTags = getElectronicsTags(item.metadata);
      const productOptions = item.metadata.variants?.map((option) => option.name) ?? [];
      const matchesFilter = filter === 'all' || (filter === 'top-picks' ? item.is_bestseller : itemTags.includes(filter.slice(4)));
      return matchesFilter && (!query || [item.name, item.description, section.title, ...itemTags, ...productOptions]
        .some((value) => value?.toLowerCase().includes(query)));
    }),
  })).filter((section) => section.items.length > 0);
  const activeTab = visible.some((section) => section.id === activeSection) ? activeSection : visible[0]?.id ?? '';
  const style = {
    '--electronics-paper': theme.background, '--electronics-surface': theme.surface, '--electronics-border': theme.border,
    '--electronics-muted': theme.mutedText, '--electronics-heading': theme.headingFont, '--electronics-accent': theme.accent,
    color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  const phone = normalizeIndianPhone(business.whatsapp_number);
  const priceInquiry = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(`Hello ${business.name}, could you share your best price and current stock?`)}`
    : null;
  const primaryAction = cart.totalItems > 0 ? {
    type: 'cart' as const,
    label: `Inquire (${cart.totalItems}) · ${formatINR(cart.subtotal)}`,
    onClick: () => setInquiryOpen(true),
  } : priceInquiry ? { type: 'whatsapp' as const, label: 'Ask Best Price on WhatsApp', href: priceInquiry } : undefined;

  function selectVariant(itemId: string, variantId: string) {
    setActiveVariants((previous) => ({ ...previous, [itemId]: variantId }));
  }

  function selectSection(id: string) {
    setActiveSection(id);
    const target = document.getElementById(anchor(id));
    if (!target) return;
    window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - (bar.current?.offsetHeight ?? 0),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--electronics-paper)] pb-28 sm:border-x sm:border-[var(--electronics-border)]" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <ElectronicsHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={bar} className="sticky top-0 z-20 bg-[var(--electronics-paper)]">
        <div className="px-5 pt-3">
          <label className="flex min-w-0 items-center gap-2 rounded-sm border border-[var(--electronics-border)] bg-[var(--electronics-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--electronics-muted)]" />
            <span className="sr-only">Search electronics</span>
            <input type="search" placeholder="Search phones, laptops, earbuds, chargers..." value={search} onChange={(event) => setSearch(event.target.value)}
              className="min-h-11 w-full min-w-0 bg-transparent text-base placeholder:text-sm focus:outline-none" />
          </label>
        </div>
        <div role="group" aria-label="Quick filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 py-2">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-[var(--electronics-border)] px-3 text-xs font-semibold aria-pressed:border-[var(--electronics-accent)] aria-pressed:bg-[#E9EFFB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">{label}</button>)}
        </div>
        <SlidingTabs tabs={visible.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTab} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--electronics-paper)] text-inherit" />
      </div>
      <div className="px-5 py-3 sm:px-7">
        {!visible.length && <p role="status" className="py-8 [font-family:var(--electronics-heading)] text-2xl font-bold">No matching products</p>}
        {visible.map((section) => (
          <section key={section.id} id={anchor(section.id)} className="py-5">
            <ScrollReveal>
              <h2 className="[font-family:var(--electronics-heading)] text-xl font-bold leading-tight">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--electronics-muted)]">{section.subtitle}</p>}
              <ul aria-label={section.title} className="mt-4 space-y-3">
                {section.items.map((item) => <ElectronicsProductCard key={item.id} item={item} cart={cart} variantId={activeVariants[item.id]}
                  onVariantChange={(variantId) => selectVariant(item.id, variantId)} onOpen={() => setDetailId(item.id)} />)}
              </ul>
            </ScrollReveal>
          </section>
        ))}
      </div>
      <ElectronicsGallery gallery={gallery} />
      <div className="px-5 py-5 sm:px-7"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <ElectronicsFooter business={business} onTrackEvent={onTrackEvent} />
      <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={primaryAction} />
      {detail && <ProductSpecsSheet key={detail.id} item={detail} cart={cart} variantId={activeVariants[detail.id]}
        onVariantChange={(variantId) => selectVariant(detail.id, variantId)} onClose={() => setDetailId(undefined)} />}
      <ElectronicsInquiryDrawer business={business} cart={cart} onTrackEvent={onTrackEvent} isOpen={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </main>
  );
}
