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
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/lib/whatsapp';
import type { Business, GalleryOffer } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { BulkOrderBanner } from './BulkOrderBanner';
import { getMithaiTags, MithaiItemCard } from './MithaiItemCard';
import { SweetShopCartDrawer } from './SweetShopCartDrawer';
import { SweetShopHero } from './SweetShopHero';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const anchor = (id: string) => `mithai-section-${id}`;

function ShopGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter((entry) => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-3 pt-7" aria-label="From the counter">
      <h2 className="px-5 [font-family:var(--mithai-heading)] text-3xl font-bold sm:px-7">From the counter</h2>
      <div role="region" aria-label="Mithai gallery" tabIndex={0} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-7">
        {photos.map(({ id, image_url, title }) => (
          <figure key={id} className="w-[min(66vw,16rem)] shrink-0 snap-start">
            <img src={image_url ?? undefined} alt={title ?? 'Mithai from the shop'} loading="lazy" className="aspect-[4/3] w-full rounded-sm object-cover" />
            {title && <figcaption className="mt-1 text-xs text-[var(--mithai-muted)]">{title}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

function ShopFooter({ business }: { business: Business }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const hours = days.flatMap((day) => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, value: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  if (!address && !hours.length) return null;

  return (
    <footer className="space-y-3 border-t border-[var(--mithai-border)] px-5 pt-5 sm:px-7">
      <h2 className="[font-family:var(--mithai-heading)] text-2xl font-bold">Visit the shop</h2>
      {address && <address className="text-sm not-italic text-[var(--mithai-muted)]">{address}</address>}
      {hours.length > 0 && <div className="text-xs text-[var(--mithai-muted)]">
        <p className="mb-2 font-semibold">Opening hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, value }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function SweetShopTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('sweet_shop', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeSection, setActiveSection] = useState('');
  const [boxOpen, setBoxOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  const active = sections.filter((section) => section.is_active);
  const catalog = active.flatMap((section) => section.items);
  const tags = [...new Set(catalog.flatMap((item) => getMithaiTags(item.metadata)))];
  const filters = [
    { id: 'all', label: 'All' },
    ...(catalog.some((item) => item.is_bestseller) ? [{ id: 'bestsellers', label: 'Bestsellers' }] : []),
    ...tags.map((tag) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const query = search.trim().toLowerCase();
  const visible = active.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const itemTags = getMithaiTags(item.metadata);
      const matchesFilter = filter === 'all' || (filter === 'bestsellers' ? item.is_bestseller : itemTags.includes(filter.slice(4)));
      return matchesFilter && (!query || [item.name, item.description, section.title, ...itemTags]
        .some((value) => value?.toLowerCase().includes(query)));
    }),
  })).filter((section) => section.items.length > 0);
  const activeTab = visible.some((section) => section.id === activeSection) ? activeSection : visible[0]?.id ?? '';
  const style = {
    '--mithai-paper': theme.background, '--mithai-surface': theme.surface, '--mithai-border': theme.border,
    '--mithai-muted': theme.mutedText, '--mithai-heading': theme.headingFont,
    color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  const phone = normalizeIndianPhone(business.whatsapp_number);
  const primaryAction = cart.totalItems > 0 ? {
    type: 'cart' as const, label: `View Box (${cart.totalItems}) · ${formatINR(cart.subtotal)}`, onClick: () => setBoxOpen(true),
  } : phone ? {
    type: 'whatsapp' as const, label: 'Order on WhatsApp',
    href: buildWhatsAppBookingUrl({
      businessName: business.name, phone, customerName: '', serviceNames: [],
      note: 'I would like to ask about today’s mithai selection and place an order.',
    }),
  } : undefined;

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
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--mithai-paper)] pb-28 sm:border-x sm:border-[var(--mithai-border)]" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <SweetShopHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={bar} className="sticky top-0 z-20 bg-[var(--mithai-paper)]">
        <div className="px-5 pt-3">
          <label className="flex min-w-0 items-center gap-2 rounded-sm border border-[var(--mithai-border)] bg-white/70 px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--mithai-muted)]" />
            <span className="sr-only">Search mithai</span>
            <input type="search" placeholder="Search kaju katli, gift boxes..." value={search} onChange={(event) => setSearch(event.target.value)}
              className="min-h-11 w-full min-w-0 bg-transparent text-base placeholder:text-sm focus:outline-none" />
          </label>
        </div>
        {filters.length > 1 && <div role="group" aria-label="Quick filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 py-2">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-[var(--mithai-border)] px-3 text-xs font-semibold aria-pressed:border-[#6B1D2B] aria-pressed:bg-[#F9E3DE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">{label}</button>)}
        </div>}
        <SlidingTabs tabs={visible.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTab} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--mithai-paper)] text-inherit" />
      </div>
      <div className="px-5 py-3 sm:px-7">
        {!visible.length && <p role="status" className="py-8 [font-family:var(--mithai-heading)] text-2xl font-bold">No matching items</p>}
        {visible.map((section) => (
          <section key={section.id} id={anchor(section.id)} className="border-b border-[var(--mithai-border)] py-5 last:border-b-0">
            <ScrollReveal>
              <h2 className="[font-family:var(--mithai-heading)] text-3xl font-bold leading-tight">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--mithai-muted)]">{section.subtitle}</p>}
            </ScrollReveal>
            <ul className="mt-2">{section.items.map((item) => <MithaiItemCard key={item.id} item={item} cart={cart} />)}</ul>
          </section>
        ))}
      </div>
      <BulkOrderBanner business={business} onTrackEvent={onTrackEvent} />
      <ShopGallery gallery={gallery} />
      <div className="px-5 py-5 sm:px-7"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <ShopFooter business={business} />
      <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={primaryAction} />
      <SweetShopCartDrawer business={business} cart={cart} onTrackEvent={onTrackEvent} isOpen={boxOpen} onClose={() => setBoxOpen(false)} />
    </main>
  );
}
