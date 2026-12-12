import { LiveQueue } from '@/components/queue/LiveQueue';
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
import { getPharmacyTags, PharmacyItemRow } from './PharmacyItemRow';
import { ChemistOrderDrawer } from './ChemistOrderDrawer';
import { ChemistHero } from './ChemistHero';
import { PrescriptionUploadBanner } from './PrescriptionUploadBanner';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const anchor = (id: string) => `chemist-section-${id}`;

function PharmacyGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter((entry) => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-3 pt-7" aria-label="Inside the pharmacy">
      <h2 className="px-5 [font-family:var(--chemist-heading)] text-2xl font-bold sm:px-7">Inside the pharmacy</h2>
      <div role="region" aria-label="Pharmacy gallery" tabIndex={0} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-7">
        {photos.map(({ id, image_url, title }) => (
          <figure key={id} className="w-[min(70vw,16rem)] shrink-0 snap-start">
            <img src={image_url ?? undefined} alt={title ?? 'Inside the pharmacy'} loading="lazy" className="aspect-[3/2] w-full border border-[var(--chemist-border)] rounded-lg bg-[#E6F2EC] object-cover" />
            {title && <figcaption className="mt-1 text-xs text-[var(--chemist-muted)]">{title}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

function PharmacyFooter({ business, onTrackEvent }: { business: Business; onTrackEvent: TemplateProps['onTrackEvent'] }) {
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
    <footer className="space-y-3 border-t border-[var(--chemist-border)] px-5 pt-5 sm:px-7">
      <h2 className="[font-family:var(--chemist-heading)] text-2xl font-bold">Visit the pharmacy</h2>
      {address && <address className="text-sm not-italic text-[var(--chemist-muted)]">{address}</address>}
      {tel && <a href={tel} onClick={() => onTrackEvent('call_click')} className="inline-flex min-h-11 items-center text-sm font-semibold text-emerald-800 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{phone}</a>}
      {hours.length > 0 && <div className="text-xs text-[var(--chemist-muted)]">
        <p className="mb-2 font-semibold">Opening hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, value }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function ChemistTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('chemist', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeSection, setActiveSection] = useState('');
  const [orderOpen, setOrderOpen] = useState(false);
  const [attachPrescription, setAttachPrescription] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  const active = sections.filter((section) => section.is_active);
  const catalog = active.flatMap((section) => section.items);
  const tagCounts = new Map<string, number>();
  for (const item of catalog) {
    for (const tag of getPharmacyTags(item.metadata)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const tags = [...tagCounts].filter(([, count]) => count > 1).map(([tag]) => tag);
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'essential', label: 'Essential' },
    ...tags.map((tag) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const query = search.trim().toLowerCase();
  const visible = active.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const itemTags = getPharmacyTags(item.metadata);
      const packNames = item.metadata.variants?.map((option) => option.name) ?? [];
      const matchesFilter = filter === 'all' || (filter === 'essential' ? item.is_bestseller : itemTags.includes(filter.slice(4)));
      return matchesFilter && (!query || [item.name, item.description, section.title, ...itemTags, ...packNames]
        .some((value) => value?.toLowerCase().includes(query)));
    }),
  })).filter((section) => section.items.length > 0);
  const activeTab = visible.some((section) => section.id === activeSection) ? activeSection : visible[0]?.id ?? '';
  const style = {
    '--chemist-paper': theme.background, '--chemist-surface': theme.surface, '--chemist-border': theme.border,
    '--chemist-muted': theme.mutedText, '--chemist-heading': theme.headingFont, '--chemist-accent': theme.accent,
    color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  function openOrder(mode: 'cart' | 'prescription') {
    setAttachPrescription(mode === 'prescription');
    setOrderOpen(true);
  }

  const primaryAction = {
    type: 'cart' as const,
    label: cart.totalItems > 0 ? `View Order (${cart.totalItems}) · ${formatINR(cart.subtotal)}` : 'Send Prescription',
    onClick: () => openOrder(cart.totalItems > 0 ? 'cart' : 'prescription'),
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
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--chemist-paper)] pb-28 sm:border-x sm:border-[var(--chemist-border)]" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <ChemistHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      {data.revision && <LiveQueue key={business.id} data={data} cart={cart} />}
      <PrescriptionUploadBanner onOpen={() => openOrder('prescription')} />
      <div ref={bar} className="sticky top-0 z-20 bg-[var(--chemist-paper)]">
        <div className="px-5 pt-3">
          <label className="flex min-w-0 items-center gap-2 rounded-lg border border-[#B9DCD0] bg-white px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--chemist-muted)]" />
            <span className="sr-only">Search pharmacy products</span>
            <input type="search" placeholder="Search thermometer, ORS, bandages, vitamin..." value={search} onChange={(event) => setSearch(event.target.value)}
              className="min-h-12 w-full min-w-0 bg-transparent text-base placeholder:text-sm focus:outline-none" />
          </label>
        </div>
        <div role="group" aria-label="Quick filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 py-2">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-[var(--chemist-border)] px-3 text-xs font-semibold aria-pressed:border-[var(--chemist-accent)] aria-pressed:bg-[#E5F4EB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">{label}</button>)}
        </div>
        <SlidingTabs tabs={visible.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTab} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--chemist-paper)] text-inherit" />
      </div>
      <div className="px-5 py-3 sm:px-7">
        {!visible.length && <p role="status" className="py-8 [font-family:var(--chemist-heading)] text-2xl font-bold">No matching products</p>}
        {visible.map((section) => (
          <section key={section.id} id={anchor(section.id)} className="py-4">
            <ScrollReveal>
              <h2 className="[font-family:var(--chemist-heading)] text-2xl font-bold leading-tight">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--chemist-muted)]">{section.subtitle}</p>}
              <ul aria-label={section.title} className="mt-3 divide-y divide-[var(--chemist-border)] border-y border-[var(--chemist-border)] bg-[var(--chemist-surface)] px-2 sm:px-3">
                {section.items.map((item) => <PharmacyItemRow key={item.id} item={item} cart={cart} />)}
              </ul>
            </ScrollReveal>
          </section>
        ))}
      </div>
      <PharmacyGallery gallery={gallery} />
      <div className="px-5 py-5 sm:px-7"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <PharmacyFooter business={business} onTrackEvent={onTrackEvent} />
      <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={primaryAction} />
      <ChemistOrderDrawer business={business} cart={cart} onTrackEvent={onTrackEvent} isOpen={orderOpen}
        attachPrescription={attachPrescription} onPrescriptionChange={setAttachPrescription} onClose={() => setOrderOpen(false)} />
    </main>
  );
}
