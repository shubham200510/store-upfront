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
import type { Business, ItemMetadata } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { BeforeAfterCard } from './BeforeAfterCard';
import { SalonBookingDrawer } from './SalonBookingDrawer';
import { SalonHero } from './SalonHero';
import { genderLabels, ServiceItemRow } from './ServiceItemRow';

type Gender = NonNullable<ItemMetadata['gender']>;
const genders: readonly Gender[] = ['women', 'men', 'unisex'];
const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const anchorId = (id: string) => `salon-service-section-${id}`;

function SalonFooter({ business }: { business: Business }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const hours = days.flatMap((day) => {
    const timing = business.timings.hours?.[day];
    if (timing === undefined) return [];
    return [{ day, value: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });

  if (!address && !hours.length) return null;
  return (
    <footer className="space-y-3 border-t border-[var(--salon-border)] px-6 pt-6">
      <h2 className="[font-family:var(--salon-heading)] text-3xl font-semibold">Visit the studio</h2>
      {address && <address className="text-sm not-italic text-[var(--salon-muted)]">{address}</address>}
      {hours.length > 0 && (
        <div className="text-xs text-[var(--salon-muted)]">
          <p className="mb-2 font-semibold">Opening hours (IST)</p>
          <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
            {hours.map(({ day, value }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      )}
    </footer>
  );
}

export default function SalonTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('salon', business.theme_config);
  const [search, setSearch] = useState('');
  const [gender, setGender] = useState<Gender | 'all'>('all');
  const [sectionId, setSectionId] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const filters = useRef<HTMLDivElement>(null);

  const activeSections = sections.filter((section) => section.is_active);
  const availableGenders = genders.filter((option) =>
    activeSections.some(({ items }) => items.some((item) => item.metadata.gender === option)));
  const query = search.trim().toLowerCase();
  const visibleSections = activeSections.map((section) => ({
    ...section,
    items: section.items.filter((item) => (
      (gender === 'all' || item.metadata.gender === gender)
      && (!query || [item.name, item.description, section.title].some((value) => value?.toLowerCase().includes(query)))
    )),
  })).filter((section) => section.items.length > 0);
  const activeTab = visibleSections.some(({ id }) => id === sectionId) ? sectionId : visibleSections[0]?.id ?? '';
  const style = {
    '--salon-paper': theme.background,
    '--salon-surface': theme.surface,
    '--salon-border': theme.border,
    '--salon-muted': theme.mutedText,
    '--salon-accent': theme.accent,
    '--salon-heading': theme.headingFont,
    color: theme.text,
    fontFamily: theme.bodyFont,
  } as CSSProperties;

  function selectSection(id: string) {
    setSectionId(id);
    const target = document.getElementById(anchorId(id));
    if (!target) return;
    window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - (filters.current?.offsetHeight ?? 0),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--salon-paper)] pb-28 sm:border-x sm:border-[var(--salon-border)]" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <SalonHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      {data.revision && <LiveQueue key={business.id} data={data} cart={cart} />}
      <div ref={filters} className="sticky top-0 z-20 bg-[var(--salon-paper)]">
        <div className="px-5 pt-3">
          <label className="flex min-w-0 items-center gap-2 rounded-sm border border-[var(--salon-border)] bg-[var(--salon-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--salon-muted)]" />
            <span className="sr-only">Search services</span>
            <input type="search" placeholder="Search services…" value={search} onChange={(event) => setSearch(event.target.value)}
              className="min-h-11 w-full min-w-0 bg-transparent text-base placeholder:text-sm focus:outline-none" />
          </label>
        </div>
        {availableGenders.length > 0 && (
          <div role="group" aria-label="Filter by gender" className="flex flex-wrap gap-1.5 px-5 pt-2">
            {(['all', ...availableGenders] as const).map((option) => (
              <button key={option} type="button" aria-pressed={gender === option} onClick={() => setGender(option)}
                className="min-h-10 rounded-full border border-[var(--salon-border)] px-3 text-xs font-medium aria-pressed:border-[var(--salon-accent)] aria-pressed:bg-[#EADCCB] aria-pressed:text-[#3C2D25] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                {option === 'all' ? 'All' : genderLabels[option]}
              </button>
            ))}
          </div>
        )}
        <SlidingTabs tabs={visibleSections.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTab} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--salon-paper)] text-inherit" />
      </div>
      <div className="px-6 py-3">
        {visibleSections.length === 0 && <p role="status" className="py-8 [font-family:var(--salon-heading)] text-2xl font-semibold">No matching services</p>}
        {visibleSections.map((section) => (
          <section key={section.id} id={anchorId(section.id)} className="border-b border-[var(--salon-border)] py-5 last:border-b-0">
            <ScrollReveal>
              <h2 className="[font-family:var(--salon-heading)] text-4xl font-semibold leading-none">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--salon-muted)]">{section.subtitle}</p>}
            </ScrollReveal>
            <ul className="mt-2">{section.items.map((item) => <ServiceItemRow key={item.id} item={item} cart={cart} />)}</ul>
          </section>
        ))}
      </div>
      <BeforeAfterCard gallery={gallery} />
      <div className="px-6 pb-6"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <SalonFooter business={business} />
      <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={{
        type: 'cart',
        label: cart.totalItems ? `Book ${cart.totalItems} ${cart.totalItems === 1 ? 'Service' : 'Services'} · ${formatINR(cart.subtotal)}` : 'Book Appointment',
        onClick: () => setBookingOpen(true),
      }} />
      <SalonBookingDrawer business={business} cart={cart} onTrackEvent={onTrackEvent} isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
    </main>
  );
}
