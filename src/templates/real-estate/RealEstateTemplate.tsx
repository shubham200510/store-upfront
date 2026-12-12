import { StorefrontHeader } from '../StorefrontHeader';
import { Search } from 'lucide-react';
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { SlidingTabs } from '@/components/animations/SlidingTabs';
import { FloatingActionBar } from '@/components/shared/FloatingActionBar';
import { ReviewFeedbackCard } from '@/components/shared/ReviewFeedbackCard';
import { resolveThemePreset } from '@/config/themePresets';
import type { Business, GalleryOffer, Item } from '@/types/business';
import type { TemplateProps, TrackEventFn } from '@/types/template';
import { HomeLoanEmiCard } from './HomeLoanEmiCard';
import { PropertyShowcaseCard, getPropertyTags } from './PropertyShowcaseCard';
import { RealEstateHero } from './RealEstateHero';
import { SiteVisitDrawer } from './SiteVisitDrawer';
import type { InquiryPurpose, SiteVisitSelection } from './SiteVisitDrawer';

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const portfolioAnchor = (id: string) => `property-portfolio-${id}`;

function ProjectGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter(entry => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-3 pt-6">
      <h2 className="px-4 [font-family:var(--estate-heading)] text-2xl font-bold sm:px-6">Project Walkthrough &amp; Interiors</h2>
      <div role="region" aria-label="Project and interior gallery" tabIndex={0}
        className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-1 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-6">
        {photos.map(({ id, image_url, title }) => <figure key={id} className="w-[min(75vw,17rem)] shrink-0 snap-start">
          <img src={image_url ?? undefined} alt={title ?? 'Project or interior'} loading="lazy"
            className="aspect-[3/2] w-full rounded-lg border border-[#E5E2DC] bg-stone-200 object-cover" />
          {title && <figcaption className="mt-1.5 text-xs text-[var(--estate-muted)]">{title}</figcaption>}
        </figure>)}
      </div>
    </section>
  );
}

function OfficeFooter({ business, onTrackEvent }: { business: Business; onTrackEvent: TrackEventFn }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const phone = business.phone?.trim() ?? '';
  const digits = phone.replace(/\D/g, '');
  const hours = weekdays.flatMap(day => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, label: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  if (!address && !digits && hours.length === 0) return null;

  return (
    <footer className="space-y-2 px-4 pt-2 sm:px-6">
      <h2 className="[font-family:var(--estate-heading)] text-2xl font-bold">Visit the advisory office</h2>
      {address && <address className="text-sm not-italic text-[var(--estate-muted)]">{address}</address>}
      {digits && <a href={`tel:${phone.startsWith('+') ? '+' : ''}${digits}`} onClick={() => onTrackEvent('call_click')}
        className="inline-flex min-h-11 flex-wrap items-center gap-x-1 text-sm font-semibold text-[#70491E] underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
        Property advisory <span className="tabular-nums">{phone}</span>
      </a>}
      {hours.length > 0 && <div className="text-xs text-[var(--estate-muted)]">
        <p className="mb-2 font-semibold">Office hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, label }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{label}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function RealEstateTemplate({ data, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('real_estate', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeSection, setActiveSection] = useState('');
  const [inquiry, setInquiry] = useState<SiteVisitSelection | null>(null);
  const controls = useRef<HTMLDivElement>(null);

  const active = sections.filter(section => section.is_active);
  const properties = active.flatMap(section => section.items);
  const tagCounts = new Map<string, number>();
  for (const item of properties) {
    for (const tag of getPropertyTags(item.metadata)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'featured', label: 'Featured' },
    ...[...tagCounts].filter(([tag, count]) => count > 1 && !['all', 'featured'].includes(tag.toLowerCase()))
      .map(([tag]) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const activeFilter = filters.some(option => option.id === filter) ? filter : 'all';
  const query = search.trim().toLowerCase();
  const visible = active.map(section => ({
    ...section,
    items: section.items.filter(item => {
      const tags = getPropertyTags(item.metadata);
      const matchesFilter = activeFilter === 'all' || (activeFilter === 'featured' ? item.is_bestseller : tags.includes(activeFilter.slice(4)));
      const configurations = item.metadata.variants?.map(option => option.name) ?? [];
      return matchesFilter && [item.name, item.description, section.title, ...tags, ...configurations]
        .some(value => value?.toLowerCase().includes(query));
    }),
  })).filter(section => section.items.length > 0);
  const selectedSection = visible.some(section => section.id === activeSection) ? activeSection : visible[0]?.id ?? '';
  const style = {
    '--estate-paper': theme.background, '--estate-surface': theme.surface, '--estate-muted': theme.mutedText,
    '--estate-heading': theme.headingFont, '--estate-accent': theme.accent, color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  function selectSection(id: string) {
    setActiveSection(id);
    const target = document.getElementById(portfolioAnchor(id));
    if (target) window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - (controls.current?.offsetHeight ?? 0),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  function selectProperty(item: Item, purpose: InquiryPurpose, variantName?: string) {
    setInquiry({ propertyId: item.id, purpose, variantName });
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--estate-paper)] pb-28 sm:border-x sm:border-[#E5E2DC]" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <RealEstateHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={controls} className="sticky top-0 z-20 border-b border-[#E5E2DC] bg-[var(--estate-paper)]">
        <div className="px-4 pt-3 sm:px-6">
          <label className="flex items-center gap-2 rounded-md border border-[#D8D2C7] bg-[var(--estate-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[#805628]">
            <Search size={17} aria-hidden="true" className="shrink-0 text-stone-500" />
            <span className="sr-only">Search properties</span>
            <input type="search" placeholder="Search 2 BHK, 3 BHK, villa, RERA, location..." value={search} onChange={event => setSearch(event.target.value)}
              className="min-h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-xs focus:outline-none" />
          </label>
        </div>
        <div role="group" aria-label="Property filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 py-2 sm:px-6">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={id === activeFilter} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-stone-300 px-3 text-xs font-semibold aria-pressed:border-[var(--estate-accent)] aria-pressed:bg-[#F7EEE1] aria-pressed:text-[#583D1F] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2">{label}</button>)}
        </div>
        <SlidingTabs tabs={visible.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={selectedSection} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--estate-paper)] !border-b-0 text-inherit" />
      </div>
      <div className="px-4 sm:px-6">
        {visible.length === 0 && <div role="status" className="py-7">
          <h2 className="[font-family:var(--estate-heading)] text-xl font-bold">No matching properties</h2>
          {properties.length > 0 && <p className="mt-1 text-sm text-[var(--estate-muted)]">Try another configuration, locality, or filter.</p>}
        </div>}
        {visible.map(section => <section key={section.id} id={portfolioAnchor(section.id)} className="border-b border-[#E5E2DC] py-5 last:border-b-0">
          <ScrollReveal>
            <h2 className="[font-family:var(--estate-heading)] text-[1.65rem] font-bold leading-tight tracking-tight">{section.title}</h2>
            {section.subtitle && <p className="mt-1.5 text-xs leading-relaxed text-[var(--estate-muted)]">{section.subtitle}</p>}
            <ul aria-label={section.title} className="mt-3 space-y-4">
              {section.items.map(item => <PropertyShowcaseCard key={item.id} item={item} onInquiry={selectProperty} />)}
            </ul>
          </ScrollReveal>
        </section>)}
      </div>
      <div className="px-4 pt-4 sm:px-6"><HomeLoanEmiCard onEnquire={note => setInquiry({ purpose: 'Home Loan Assistance', note })} /></div>
      <ProjectGallery gallery={gallery} />
      <div className="px-4 py-5 sm:px-6"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <OfficeFooter business={business} onTrackEvent={onTrackEvent} />
      <div className="[&_nav]:bg-[var(--estate-paper)] [&_nav>button]:border-[#3B2B20] [&_nav>button]:bg-[#3B2B20] [&_nav>button:hover]:bg-[#553B29] [&_nav>button>svg]:hidden">
        <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={{
          type: 'cart', label: 'Book Private Site Visit', onClick: () => setInquiry({ purpose: 'Site Visit' }),
        }} />
      </div>
      <SiteVisitDrawer business={business} properties={properties.filter(item => item.in_stock)} selection={inquiry} onSelect={setInquiry}
        onClose={() => setInquiry(null)} onTrackEvent={onTrackEvent} />
    </main>
  );
}
