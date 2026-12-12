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
import { getBarTags, BarMenuItemCard } from './BarMenuItemCard';
import { BarDrawer } from './BarDrawer';
import type { BarDrawerMode } from './BarDrawer';
import { BarHero } from './BarHero';
import { TableBookingCard } from './TableBookingCard';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const anchor = (id: string) => `bar-section-${id}`;

function BarGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter((entry) => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-3 pt-7" aria-label="Inside the lounge">
      <h2 className="px-5 [font-family:var(--bar-heading)] text-2xl font-bold sm:px-7">Inside the lounge</h2>
      <div role="region" aria-label="Lounge gallery" tabIndex={0} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-7">
        {photos.map(({ id, image_url, title }) => (
          <figure key={id} className="w-[min(70vw,16rem)] shrink-0 snap-start">
            <img src={image_url ?? undefined} alt={title ?? 'Inside the lounge'} loading="lazy" className="aspect-[3/2] w-full border border-white/10 rounded-lg bg-[var(--bar-surface)] object-cover" />
            {title && <figcaption className="mt-1 text-xs text-[var(--bar-muted)]">{title}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

function BarFooter({ business, onTrackEvent }: { business: Business; onTrackEvent: TemplateProps['onTrackEvent'] }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const hours = days.flatMap((day) => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, value: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  const phone = business.phone?.trim() ?? '';
  const digits = phone.replace(/\D/g, '');
  const tel = digits ? `tel:${phone.startsWith('+') ? '+' : ''}${digits}` : null;

  return (
    <footer className="space-y-3 border-t border-white/10 px-5 pt-5 sm:px-7">
      <h2 className="[font-family:var(--bar-heading)] text-2xl font-bold">Visit the lounge</h2>
      {address && <address className="text-sm not-italic text-[var(--bar-muted)]">{address}</address>}
      {tel && <a href={tel} onClick={() => onTrackEvent('call_click')} className="inline-flex min-h-11 items-center text-sm font-semibold text-[var(--bar-accent)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{phone}</a>}
      {hours.length > 0 && <div className="text-xs text-[var(--bar-muted)]">
        <p className="mb-2 font-semibold">Opening hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, value }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
      <p className="text-xs leading-relaxed text-[var(--bar-muted)]">Please drink responsibly. Alcohol service is subject to local age requirements.</p>
    </footer>
  );
}

export default function BarTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('bar', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeSection, setActiveSection] = useState('');
  const [drawer, setDrawer] = useState<BarDrawerMode | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  const active = sections.filter((section) => section.is_active);
  const catalog = active.flatMap((section) => section.items);
  const tagCounts = new Map<string, number>();
  for (const item of catalog) {
    for (const tag of getBarTags(item.metadata)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const featuredFilters = [
    { id: 'all', label: 'All' },
    { id: 'signature', label: 'Signature' },
    { id: 'pure-veg', label: 'Pure Veg' },
  ];
  const extraFilters = [...tagCounts]
    .filter(([tag, count]) => count > 1 && !featuredFilters.some(({ label }) => label.toLowerCase() === tag.toLowerCase()))
    .map(([tag]) => ({ id: `tag:${tag}`, label: tag }));
  const filters = [...featuredFilters, ...extraFilters];
  const query = search.trim().toLowerCase();
  const visible = active.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const itemTags = getBarTags(item.metadata);
      const portionNames = item.metadata.variants?.map((option) => option.name) ?? [];
      const matchesFilter = filter === 'all'
        || (filter === 'signature' && item.is_bestseller)
        || (filter === 'pure-veg' && item.is_veg === true)
        || (filter.startsWith('tag:') && itemTags.includes(filter.slice(4)));
      return matchesFilter && (!query || [item.name, item.description, section.title, ...itemTags, ...portionNames]
        .some((value) => value?.toLowerCase().includes(query)));
    }),
  })).filter((section) => section.items.length > 0);
  const activeTab = visible.some((section) => section.id === activeSection) ? activeSection : visible[0]?.id ?? '';
  const style = {
    '--bar-paper': theme.background, '--bar-surface': theme.surface,
    '--bar-muted': theme.mutedText, '--bar-heading': theme.headingFont, '--bar-accent': theme.accent,
    color: business.theme_config.text?.trim() ? theme.text : '#F5F2EB', fontFamily: theme.bodyFont,
  } as CSSProperties;

  const primaryAction = {
    type: 'cart' as const,
    label: cart.totalItems > 0 ? `View Tab (${cart.totalItems}) · ${formatINR(cart.subtotal)}` : 'Reserve Table',
    onClick: () => setDrawer(cart.totalItems > 0 ? 'tab' : 'reservation'),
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
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--bar-paper)] pb-28 [color-scheme:dark] sm:border-x sm:border-white/10" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <BarHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={bar} className="sticky top-0 z-20 bg-[var(--bar-paper)]">
        <div className="px-5 pt-3">
          <label className="flex min-w-0 items-center gap-2 rounded-lg border border-[#877567] bg-[var(--bar-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[var(--bar-accent)]">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--bar-muted)]" />
            <span className="sr-only">Search lounge menu</span>
            <input type="search" placeholder="Search cocktails, tapas, mocktails..." value={search} onChange={(event) => setSearch(event.target.value)}
              className="min-h-12 w-full min-w-0 bg-transparent text-base placeholder:text-sm placeholder:text-[var(--bar-muted)] focus:outline-none" />
          </label>
        </div>
        <div role="group" aria-label="Quick filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 py-2">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-[#877567] px-3 text-xs font-semibold aria-pressed:border-[var(--bar-accent)] aria-pressed:bg-[#362819] aria-pressed:text-[#F6D9A2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--bar-accent)]">{label}</button>)}
        </div>
        <SlidingTabs tabs={visible.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTab} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--bar-paper)] text-inherit [&_button[aria-pressed=true]]:ring-1 [&_button[aria-pressed=true]]:ring-inset [&_button[aria-pressed=true]]:ring-[var(--bar-accent)] [&_button:focus-visible]:outline-[var(--bar-accent)]" />
      </div>
      <div className="px-5 py-3 sm:px-7">
        {!visible.length && <p role="status" className="py-8 [font-family:var(--bar-heading)] text-2xl font-bold">No matching menu items</p>}
        {visible.map((section) => (
          <section key={section.id} id={anchor(section.id)} className="py-4">
            <ScrollReveal>
              <h2 className="[font-family:var(--bar-heading)] text-2xl font-bold leading-tight">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--bar-muted)]">{section.subtitle}</p>}
              <ul aria-label={section.title} className="mt-3 space-y-2.5">
                {section.items.map((item) => <BarMenuItemCard key={item.id} item={item} cart={cart} />)}
              </ul>
            </ScrollReveal>
          </section>
        ))}
      </div>
      <TableBookingCard onOpen={() => setDrawer('reservation')} />
      <BarGallery gallery={gallery} />
      <div className="px-5 py-5 [&_a:not([href^='https://wa.me/'])]:bg-[var(--bar-accent)] [&_a:not([href^='https://wa.me/']):hover]:bg-[#E0B875] [&_a:focus-visible]:outline-[var(--bar-accent)] sm:px-7">
        <ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} theme="dark" />
      </div>
      <BarFooter business={business} onTrackEvent={onTrackEvent} />
      <div className="[&>nav]:bg-[var(--bar-surface)] [&_button]:border-[var(--bar-accent)] [&_button]:bg-[var(--bar-accent)] [&_button:hover]:bg-[#E0B875] [&_button:focus-visible]:outline-[var(--bar-accent)]">
        <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={primaryAction} theme="dark" />
      </div>
      <BarDrawer business={business} cart={cart} onTrackEvent={onTrackEvent} mode={drawer} onClose={() => setDrawer(null)} />
    </main>
  );
}
