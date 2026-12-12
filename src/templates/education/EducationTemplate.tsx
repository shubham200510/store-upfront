import { StorefrontHeader } from '../StorefrontHeader';
import { Search } from 'lucide-react';
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { SlidingTabs } from '@/components/animations/SlidingTabs';
import { FloatingActionBar } from '@/components/shared/FloatingActionBar';
import { ReviewFeedbackCard } from '@/components/shared/ReviewFeedbackCard';
import { resolveThemePreset } from '@/config/themePresets';
import type { Business, GalleryOffer } from '@/types/business';
import type { TemplateProps, TrackEventFn } from '@/types/template';
import { AdmissionDemoDrawer } from './AdmissionDemoDrawer';
import type { DemoSelection } from './AdmissionDemoDrawer';
import { CourseProspectusCard, getCourseTags } from './CourseProspectusCard';
import { EducationHeader } from './EducationHeader';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const streamAnchor = (id: string) => `education-stream-${id}`;

function CampusGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter(entry => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-3 pt-6">
      <h2 className="px-4 [font-family:var(--edu-heading)] text-xl font-extrabold sm:px-6">Campus &amp; classroom</h2>
      <div role="region" aria-label="Campus and classroom gallery" tabIndex={0}
        className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-1 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-6">
        {photos.map(({ id, image_url, title }) => <figure key={id} className="w-[min(72vw,16rem)] shrink-0 snap-start">
          <img src={image_url ?? undefined} alt={title ?? 'Campus or classroom'} loading="lazy"
            className="aspect-[3/2] w-full rounded-lg border border-slate-200 bg-slate-100 object-cover" />
          {title && <figcaption className="mt-1.5 text-xs text-[var(--edu-muted)]">{title}</figcaption>}
        </figure>)}
      </div>
    </section>
  );
}

function CampusFooter({ business, onTrackEvent }: { business: Business; onTrackEvent: TrackEventFn }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const phone = business.phone?.trim() ?? '';
  const digits = phone.replace(/\D/g, '');
  const hours = days.flatMap(day => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, label: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  if (!address && !digits && hours.length === 0) return null;

  return (
    <footer className="space-y-2 px-4 pt-2 sm:px-6">
      <h2 className="[font-family:var(--edu-heading)] text-xl font-extrabold">Visit the campus</h2>
      {address && <address className="text-sm not-italic text-[var(--edu-muted)]">{address}</address>}
      {digits && <a href={`tel:${phone.startsWith('+') ? '+' : ''}${digits}`} onClick={() => onTrackEvent('call_click')}
        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--edu-accent)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
        Counseling desk <span className="tabular-nums">{phone}</span>
      </a>}
      {hours.length > 0 && <div className="text-xs text-[var(--edu-muted)]">
        <p className="mb-2 font-semibold">Office hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, label }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{label}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function EducationTemplate({ data, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('education', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [streamId, setStreamId] = useState('');
  const [booking, setBooking] = useState<DemoSelection | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  const active = sections.filter(section => section.is_active);
  const courses = active.flatMap(section => section.items);
  const tagCounts = new Map<string, number>();
  for (const item of courses) {
    for (const tag of getCourseTags(item.metadata)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'popular', label: 'Popular' },
    ...[...tagCounts].filter(([tag, count]) => count > 1 && !['all', 'popular'].includes(tag.toLowerCase()))
      .map(([tag]) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const activeFilter = filters.some(option => option.id === filter) ? filter : 'all';
  const query = search.trim().toLowerCase();
  const streams = active.map(section => ({
    ...section,
    items: section.items.filter(item => {
      const tags = getCourseTags(item.metadata);
      const matchesFilter = activeFilter === 'all' || (activeFilter === 'popular' ? item.is_bestseller : tags.includes(activeFilter.slice(4)));
      const variants = item.metadata.variants?.map(variant => variant.name) ?? [];
      return matchesFilter && [item.name, item.description, section.title, section.subtitle, ...tags, ...variants]
        .some(value => value?.toLowerCase().includes(query));
    }),
  })).filter(section => section.items.length > 0);
  const selectedStream = streams.some(section => section.id === streamId) ? streamId : streams[0]?.id ?? '';
  const style = {
    '--edu-paper': theme.background, '--edu-surface': theme.surface, '--edu-border': theme.border, '--edu-muted': theme.mutedText,
    '--edu-heading': theme.headingFont, '--edu-accent': theme.accent, color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  function selectStream(id: string) {
    setStreamId(id);
    const target = document.getElementById(streamAnchor(id));
    if (target) window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - (bar.current?.offsetHeight ?? 0),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--edu-paper)] pb-28 sm:border-x sm:border-[var(--edu-border)]" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <EducationHeader data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={bar} className="sticky top-0 z-20 border-b border-[var(--edu-border)] bg-[var(--edu-paper)]">
        <div className="px-4 pt-3 sm:px-6">
          <label className="flex items-center gap-2 rounded-md border border-slate-300 bg-[var(--edu-surface)] px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-blue-700">
            <Search size={17} aria-hidden="true" className="shrink-0 text-slate-500" />
            <span className="sr-only">Search courses</span>
            <input type="search" placeholder="Search JEE, NEET, Class 10, coding..." value={search} onChange={event => setSearch(event.target.value)}
              className="min-h-11 min-w-0 flex-1 bg-transparent text-base placeholder:text-xs focus:outline-none" />
          </label>
        </div>
        <div role="group" aria-label="Course filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 py-2 sm:px-6">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={activeFilter === id} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-slate-300 px-3 text-xs font-semibold aria-pressed:border-[var(--edu-accent)] aria-pressed:bg-blue-50 aria-pressed:text-blue-900 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2">{label}</button>)}
        </div>
        <SlidingTabs tabs={streams.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={selectedStream} onSelect={selectStream} accentColor={theme.accent} surfaceClassName="bg-[var(--edu-paper)] !border-b-0 text-inherit" />
      </div>
      <div className="px-4 sm:px-6">
        {streams.length === 0 && <div role="status" className="py-8">
          <h2 className="[font-family:var(--edu-heading)] text-lg font-bold">No matching courses</h2>
          {courses.length > 0 && <p className="mt-1 text-sm text-[var(--edu-muted)]">Try a different search or choose All.</p>}
        </div>}
        {streams.map(section => <section key={section.id} id={streamAnchor(section.id)} className="border-b border-slate-200 py-5 last:border-b-0">
          <ScrollReveal>
            <h2 className="[font-family:var(--edu-heading)] text-xl font-extrabold leading-tight tracking-tight">{section.title}</h2>
            {section.subtitle && <p className="mt-1 text-xs leading-relaxed text-[var(--edu-muted)]">{section.subtitle}</p>}
            <ul aria-label={section.title} className="mt-3 space-y-3">
              {section.items.map(item => <CourseProspectusCard key={item.id} item={item}
                onSelectCourse={(selected, variantName) => setBooking({ courseId: selected.id, variantName })} />)}
            </ul>
          </ScrollReveal>
        </section>)}
      </div>
      <CampusGallery gallery={gallery} />
      <div className="px-4 py-5 sm:px-6"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <CampusFooter business={business} onTrackEvent={onTrackEvent} />
      <div className="[&_nav>button]:border-[var(--edu-accent)] [&_nav>button]:bg-[var(--edu-accent)] [&_nav>button:hover]:brightness-90 [&_nav>button>svg]:hidden">
        <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={{
          type: 'cart', label: 'Book Free Demo Class', onClick: () => setBooking({ courseId: '' }),
        }} />
      </div>
      <AdmissionDemoDrawer business={business} courses={courses.filter(item => item.in_stock)} selection={booking} onSelect={setBooking}
        onClose={() => setBooking(null)} onTrackEvent={onTrackEvent} />
    </main>
  );
}
