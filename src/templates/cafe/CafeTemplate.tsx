import { StorefrontHeader } from '../StorefrontHeader';
import { Search } from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { SlidingTabs } from '@/components/animations/SlidingTabs';
import { FloatingActionBar } from '@/components/shared/FloatingActionBar';
import { ReviewFeedbackCard } from '@/components/shared/ReviewFeedbackCard';
import { resolveThemePreset } from '@/config/themePresets';
import { formatINR } from '@/lib/format';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { CafeGalleryStrip } from './CafeGalleryStrip';
import { CafeHero } from './CafeHero';
import { MenuItemCard } from './MenuItemCard';
import { WhatsAppCartDrawer } from './WhatsAppCartDrawer';

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const sectionId = (id: string) => `menu-section-${id}`;

function CafeFooter({ business }: { business: Business }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const hours: { first: string; last: string; value: string }[] = [];
  let previousDay = -2;

  weekdays.forEach((day, dayIndex) => {
    const timing = business.timings.hours?.[day];
    if (timing === undefined) return;

    const label = day.charAt(0).toUpperCase() + day.slice(1, 3);
    const value = timing === null ? 'Closed' : `${timing.open}–${timing.close}`;
    const previous = hours.at(-1);
    if (previous && previous.value === value && previousDay === dayIndex - 1) {
      previous.last = label;
    } else {
      hours.push({ first: label, last: label, value });
    }
    previousDay = dayIndex;
  });

  if (!address && hours.length === 0) return null;

  return (
    <footer className="space-y-3 border-t border-[var(--cafe-border)] px-5 pt-5 sm:px-7">
      <h2 className="[font-family:var(--cafe-heading)] text-2xl font-bold">Visit us</h2>
      {address && <address className="text-sm not-italic text-[var(--cafe-muted)]">{address}</address>}
      {hours.length > 0 && (
        <div className="space-y-1 text-xs text-[var(--cafe-muted)]">
          <p className="font-semibold">Opening hours (IST)</p>
          <dl className="grid max-w-52 grid-cols-[1fr_auto] gap-x-5 gap-y-1 tabular-nums">
            {hours.map(({ first, last, value }) => (
              <div key={first} className="contents">
                <dt>{first === last ? first : `${first}–${last}`}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </footer>
  );
}

export default function CafeTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('cafe', business.theme_config);
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedSection, setSelectedSection] = useState('');
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  const query = search.trim().toLowerCase();
  const visibleSections = sections
    .filter((section) => section.is_active)
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => (
        (!vegOnly || item.is_veg === true)
        && (!query || [item.name, item.description, section.title].some((value) => value?.toLowerCase().includes(query)))
      )),
    }))
    .filter((section) => section.items.length > 0);
  const activeTabId = visibleSections.find((section) => section.id === selectedSection)?.id
    ?? visibleSections[0]?.id ?? '';

  const storefrontStyle = {
    '--cafe-paper': theme.background,
    '--cafe-surface': theme.surface,
    '--cafe-border': theme.border,
    '--cafe-muted': theme.mutedText,
    '--cafe-accent': theme.accent,
    '--cafe-heading': theme.headingFont,
    color: theme.text,
    fontFamily: theme.bodyFont,
  } as CSSProperties;

  const phone = normalizeIndianPhone(business.whatsapp_number);
  const primaryAction = cart.totalItems > 0 ? {
    type: 'cart' as const,
    label: `View Order (${cart.totalItems}) · ${formatINR(cart.subtotal)}`,
    onClick: () => setDrawerOpen(true),
  } : phone ? {
    type: 'whatsapp' as const,
    label: 'Book Table / WhatsApp',
    href: buildWhatsAppBookingUrl({
      businessName: business.name,
      phone,
      serviceNames: ['Table reservation'],
      customerName: '',
    }),
  } : undefined;

  function selectSection(id: string) {
    setSelectedSection(id);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(sectionId(id))?.scrollIntoView({
      block: 'start',
      behavior: reducedMotion ? 'instant' : 'smooth',
    });
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--cafe-paper)] pb-28 sm:border-x sm:border-[var(--cafe-border)]" style={storefrontStyle}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <CafeHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>

      <div className="sticky top-0 z-20 border-b border-[var(--cafe-border)] bg-[var(--cafe-paper)]">
        <div className="flex items-center gap-2 px-4 pt-3 pb-1 sm:px-6">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-[var(--cafe-border)] bg-[var(--cafe-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1">
            <Search size={17} aria-hidden="true" className="shrink-0 text-[var(--cafe-muted)]" />
            <span className="sr-only">Search menu</span>
            <input
              type="search"
              placeholder="Search coffee, snacks..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-h-11 min-w-0 w-full bg-transparent text-base placeholder:text-sm placeholder:text-[var(--cafe-muted)] focus:outline-none"
            />
          </label>
          <button
            type="button"
            aria-pressed={vegOnly}
            onClick={() => setVegOnly((current) => !current)}
            className="min-h-11 shrink-0 rounded-full border border-[#52664E] px-3 text-xs font-semibold text-[#394D36] hover:bg-[#EEF0E7] aria-pressed:bg-[#394D36] aria-pressed:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Pure Veg
          </button>
        </div>
        <SlidingTabs
          tabs={visibleSections.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTabId}
          onSelect={selectSection}
          accentColor={theme.accent}
          surfaceClassName="bg-[var(--cafe-paper)] text-inherit"
        />
      </div>

      <div className="px-5 py-5 sm:px-7">
        {visibleSections.length === 0 && (
          <div className="py-8" role="status"><p className="[font-family:var(--cafe-heading)] text-2xl font-bold">No matching items</p></div>
        )}
        {visibleSections.map((section) => (
          <section key={section.id} id={sectionId(section.id)} className="scroll-mt-32 border-b border-[var(--cafe-border)] py-5 last:border-b-0 first:pt-1">
            <ScrollReveal>
              <h2 className="[font-family:var(--cafe-heading)] text-3xl font-bold leading-tight">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--cafe-muted)]">{section.subtitle}</p>}
              <ul className="mt-2">
                {section.items.map((item) => <MenuItemCard key={item.id} item={item} cart={cart} />)}
              </ul>
            </ScrollReveal>
          </section>
        ))}
      </div>

      <CafeGalleryStrip gallery={gallery} />
      <div className="px-5 py-5 sm:px-7"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <CafeFooter business={business} />
      <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={primaryAction} />
      <WhatsAppCartDrawer
        business={business}
        cart={cart}
        onTrackEvent={onTrackEvent}
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </main>
  );
}
