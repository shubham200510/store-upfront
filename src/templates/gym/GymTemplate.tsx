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
import type { Business } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { FreeTrialBanner } from './FreeTrialBanner';
import { GymGallerySection } from './GymGallerySection';
import { GymHero } from './GymHero';
import { GymInquiryDrawer } from './GymInquiryDrawer';
import type { GymInquiryMode } from './GymInquiryDrawer';
import { getProgramTags, MembershipCard } from './MembershipCard';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const anchorId = (id: string) => `gym-section-${id}`;

function GymFooter({ business }: { business: Business }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const hours = days.flatMap((day) => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, value: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  if (!address && !hours.length) return null;

  return (
    <footer className="space-y-3 border-t border-white/10 px-5 pt-5 sm:px-7">
      <h2 className="[font-family:var(--gym-heading)] text-2xl font-semibold uppercase">Visit the club</h2>
      {address && <address className="text-sm not-italic text-[var(--gym-muted)]">{address}</address>}
      {hours.length > 0 && <div className="text-xs text-[var(--gym-muted)]">
        <p className="mb-2 font-semibold">Opening hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, value }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function GymTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('gym', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeSection, setActiveSection] = useState('');
  const [inquiry, setInquiry] = useState<GymInquiryMode | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const active = sections.filter((section) => section.is_active);
  const catalog = active.flatMap((section) => section.items);
  const tags = [...new Set(catalog.flatMap((item) => getProgramTags(item.metadata)))];
  const filters = [
    { id: 'all', label: 'All' },
    ...(catalog.some((item) => item.is_bestseller) ? [{ id: 'popular', label: 'Popular' }] : []),
    ...tags.map((tag) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const query = search.trim().toLowerCase();
  const visible = active.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const itemTags = getProgramTags(item.metadata);
      const matches = filter === 'all' || (filter === 'popular' ? item.is_bestseller : itemTags.includes(filter.slice(4)));
      return matches && (!query || [item.name, item.description, section.title, ...itemTags]
        .some((value) => value?.toLowerCase().includes(query)));
    }),
  })).filter((section) => section.items.length > 0);
  const activeTab = visible.some((section) => section.id === activeSection) ? activeSection : visible[0]?.id ?? '';
  const style = {
    '--gym-paper': theme.background, '--gym-surface': theme.surface, '--gym-muted': theme.mutedText,
    '--gym-heading': theme.headingFont, color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  function selectSection(id: string) {
    setActiveSection(id);
    const target = document.getElementById(anchorId(id));
    if (!target) return;
    window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - (bar.current?.offsetHeight ?? 0),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--gym-paper)] pb-28 [color-scheme:dark] sm:border-x sm:border-white/10" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <GymHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={bar} className="sticky top-0 z-20 bg-[var(--gym-paper)]">
        <div className="px-5 pt-3">
          <label className="flex min-w-0 items-center gap-2 border border-[#676D76] bg-[var(--gym-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[#A3E635]">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--gym-muted)]" />
            <span className="sr-only">Search programs</span>
            <input type="search" placeholder="Search plans, PT, HIIT..." value={search} onChange={(event) => setSearch(event.target.value)}
              className="min-h-11 w-full min-w-0 bg-transparent text-base placeholder:text-sm placeholder:text-[var(--gym-muted)] focus:outline-none" />
          </label>
        </div>
        {filters.length > 1 && <div role="group" aria-label="Quick filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 py-2">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap border border-[#676D76] px-3 text-xs font-semibold aria-pressed:border-[#A3E635] aria-pressed:bg-[#26351A] aria-pressed:text-[#E4FFB9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#A3E635]">{label}</button>)}
        </div>}
        <SlidingTabs tabs={visible.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTab} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--gym-paper)] text-inherit" />
      </div>
      <div className="px-5 py-4 sm:px-7">
        {!visible.length && <p role="status" className="py-8 [font-family:var(--gym-heading)] text-2xl font-semibold uppercase">No matching programs</p>}
        {visible.map((section) => (
          <section key={section.id} id={anchorId(section.id)} className="border-b border-white/10 py-5 last:border-b-0">
            <ScrollReveal>
              <h2 className="[font-family:var(--gym-heading)] text-3xl font-semibold uppercase leading-tight">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--gym-muted)]">{section.subtitle}</p>}
              <ul aria-label={section.title} className="mt-3 space-y-2">
                {section.items.map((item) => <MembershipCard key={item.id} item={item} cart={cart} />)}
              </ul>
            </ScrollReveal>
          </section>
        ))}
      </div>
      <FreeTrialBanner onClaim={() => setInquiry('trial')} />
      <GymGallerySection gallery={gallery} />
      <div className="px-5 py-5 sm:px-7"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} theme="dark" /></div>
      <GymFooter business={business} />
      <FloatingActionBar business={business} onTrackEvent={onTrackEvent} theme="dark" primaryAction={{
        type: 'cart',
        label: cart.totalItems ? `Inquire (${cart.totalItems}) · ${formatINR(cart.subtotal)}` : 'Book Free Trial',
        onClick: () => setInquiry(cart.totalItems ? 'plans' : 'trial'),
      }} />
      <GymInquiryDrawer mode={inquiry} business={business} cart={cart} onTrackEvent={onTrackEvent} onClose={() => setInquiry(null)} />
    </main>
  );
}
