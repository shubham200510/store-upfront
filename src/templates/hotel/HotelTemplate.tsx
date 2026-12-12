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
import type { Business, GalleryOffer } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { getAmenityTags, RoomSuiteCard } from './RoomSuiteCard';
import { StayBookingDrawer } from './StayBookingDrawer';
import { HotelHero } from './HotelHero';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const anchor = (id: string) => `hotel-section-${id}`;

function PropertyGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter((entry) => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-3 pt-7" aria-label="Around the property">
      <h2 className="px-5 [font-family:var(--hotel-heading)] text-2xl font-bold sm:px-7">Around the property</h2>
      <div role="region" aria-label="Property gallery" tabIndex={0} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-7">
        {photos.map(({ id, image_url, title }) => (
          <figure key={id} className="w-[min(70vw,16rem)] shrink-0 snap-start">
            <img src={image_url ?? undefined} alt={title ?? 'Around the property'} loading="lazy" className="aspect-[3/2] w-full border border-[var(--hotel-border)] bg-[#EBE1D3] object-cover" />
            {title && <figcaption className="mt-1 text-xs text-[var(--hotel-muted)]">{title}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

function PropertyFooter({ business }: { business: Business }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const hours = days.flatMap((day) => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, value: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  if (!address && !hours.length) return null;

  return (
    <footer className="space-y-3 border-t border-[var(--hotel-border)] px-5 pt-5 sm:px-7">
      <h2 className="[font-family:var(--hotel-heading)] text-2xl font-bold">Find the property</h2>
      {address && <address className="text-sm not-italic text-[var(--hotel-muted)]">{address}</address>}
      {hours.length > 0 && <div className="text-xs text-[var(--hotel-muted)]">
        <p className="mb-2 font-semibold">Reception hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, value }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function HotelTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('hotel', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeSection, setActiveSection] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  const active = sections.filter((section) => section.is_active);
  const catalog = active.flatMap((section) => section.items);
  const tagCounts = new Map<string, number>();
  for (const item of catalog) {
    for (const tag of getAmenityTags(item.metadata)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const tags = [...tagCounts].filter(([, count]) => count > 1).map(([tag]) => tag);
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'signature', label: 'Signature' },
    ...tags.map((tag) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const query = search.trim().toLowerCase();
  const visible = active.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const itemTags = getAmenityTags(item.metadata);
      const ratePlans = item.metadata.variants?.map((plan) => plan.name) ?? [];
      const matchesFilter = filter === 'all' || (filter === 'signature' ? item.is_bestseller : itemTags.includes(filter.slice(4)));
      return matchesFilter && (!query || [item.name, item.description, section.title, ...itemTags, ...ratePlans]
        .some((value) => value?.toLowerCase().includes(query)));
    }),
  })).filter((section) => section.items.length > 0);
  const activeTab = visible.some((section) => section.id === activeSection) ? activeSection : visible[0]?.id ?? '';
  const style = {
    '--hotel-paper': theme.background, '--hotel-surface': theme.surface, '--hotel-border': theme.border,
    '--hotel-muted': theme.mutedText, '--hotel-heading': theme.headingFont, '--hotel-accent': theme.accent,
    color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  const primaryAction = {
    type: 'cart' as const,
    label: cart.totalItems > 0 ? `Reserve (${cart.totalItems}) · ${formatINR(cart.subtotal)}` : 'Book Direct Stay',
    onClick: () => setBookingOpen(true),
  };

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
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--hotel-paper)] pb-28 sm:border-x sm:border-[var(--hotel-border)]" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <HotelHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={bar} className="sticky top-0 z-20 bg-[var(--hotel-paper)]">
        <div className="px-5 pt-3">
          <label className="flex min-w-0 items-center gap-2 rounded-sm border border-[var(--hotel-border)] bg-[var(--hotel-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--hotel-muted)]" />
            <span className="sr-only">Search stays</span>
            <input type="search" placeholder="Search suites, balcony, breakfast..." value={search} onChange={(event) => setSearch(event.target.value)}
              className="min-h-11 w-full min-w-0 bg-transparent text-base placeholder:text-sm focus:outline-none" />
          </label>
        </div>
        <div role="group" aria-label="Quick filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 py-2">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-[var(--hotel-border)] px-3 text-xs font-semibold aria-pressed:border-[var(--hotel-accent)] aria-pressed:bg-[#F2E8D9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">{label}</button>)}
        </div>
        <SlidingTabs tabs={visible.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTab} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--hotel-paper)] text-inherit" />
      </div>
      <div className="px-5 py-3 sm:px-7">
        {!visible.length && <p role="status" className="py-8 [font-family:var(--hotel-heading)] text-2xl font-bold">No matches for your search</p>}
        {visible.map((section) => (
          <section key={section.id} id={anchor(section.id)} className="py-5">
            <ScrollReveal>
              <h2 className="[font-family:var(--hotel-heading)] text-3xl font-bold leading-tight">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--hotel-muted)]">{section.subtitle}</p>}
              <ul aria-label={section.title} className="mt-4 space-y-5">
                {section.items.map((item) => <RoomSuiteCard key={item.id} item={item} cart={cart} />)}
              </ul>
            </ScrollReveal>
          </section>
        ))}
      </div>
      <PropertyGallery gallery={gallery} />
      <div className="px-5 py-5 sm:px-7"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <PropertyFooter business={business} />
      <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={primaryAction} />
      <StayBookingDrawer business={business} cart={cart} onTrackEvent={onTrackEvent} isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </main>
  );
}
