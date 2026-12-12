import { StorefrontHeader } from '../StorefrontHeader';
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { FloatingActionBar } from '@/components/shared/FloatingActionBar';
import { ReviewFeedbackCard } from '@/components/shared/ReviewFeedbackCard';
import { resolveThemePreset } from '@/config/themePresets';
import type { Business, GalleryOffer, Item } from '@/types/business';
import type { TemplateProps, TrackEventFn } from '@/types/template';
import { DryCleanerHeader } from './DryCleanerHeader';
import { PickupSchedulerCard } from './PickupSchedulerCard';
import { RateCardList } from './RateCardList';

const views = [
  { id: 'pickup', label: 'Book Doorstep Pickup' },
  { id: 'rates', label: 'Rate Card' },
] as const;
type View = (typeof views)[number]['id'];

interface PickupNote {
  text: string;
  items: readonly Pick<Item, 'id' | 'name'>[];
}

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

function FacilityGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter(entry => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-2 pt-5">
      <h2 className="px-4 [font-family:var(--laundry-heading)] text-lg font-bold sm:px-6">Inside the laundry</h2>
      <div role="region" aria-label="Laundry gallery" tabIndex={0}
        className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-1 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-6">
        {photos.map(({ id, image_url, title }) => <figure key={id} className="w-[min(72vw,16rem)] shrink-0 snap-start">
          <img src={image_url ?? undefined} alt={title ?? 'Laundry facility'} loading="lazy"
            className="aspect-[3/2] w-full rounded-lg border border-slate-200 bg-slate-100 object-cover" />
          {title && <figcaption className="mt-1 text-xs text-[var(--laundry-muted)]">{title}</figcaption>}
        </figure>)}
      </div>
    </section>
  );
}

function LaundryFooter({ business, onTrackEvent }: { business: Business; onTrackEvent: TrackEventFn }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const phone = business.phone?.trim() ?? '';
  const digits = phone.replace(/\D/g, '');
  const hours = weekdays.flatMap(day => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, label: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  if (!address && !digits && !hours.length) return null;

  return (
    <footer className="space-y-2 border-t border-slate-200 px-4 pt-4 sm:px-6">
      <h2 className="[font-family:var(--laundry-heading)] text-lg font-bold">Visit the laundry</h2>
      {address && <address className="text-sm not-italic text-[var(--laundry-muted)]">{address}</address>}
      {digits && <a href={`tel:${phone.startsWith('+') ? '+' : ''}${digits}`} onClick={() => onTrackEvent('call_click')}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-sky-800 underline underline-offset-4 focus-visible:outline focus-visible:outline-2">{phone}</a>}
      {hours.length > 0 && <div className="text-xs text-[var(--laundry-muted)]">
        <p className="mb-2 font-semibold">Opening hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-3 gap-y-1 tabular-nums">
          {hours.map(({ day, label }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{label}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function DryCleanerTemplate({ data, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('dry_cleaner', business.theme_config);
  const [view, setView] = useState<View>('pickup');
  const [notes, setNotes] = useState<PickupNote>({ text: '', items: [] });
  const switcher = useRef<HTMLDivElement>(null);
  const style = {
    '--laundry-paper': theme.background, '--laundry-surface': theme.surface, '--laundry-border': theme.border,
    '--laundry-muted': theme.mutedText, '--laundry-heading': theme.headingFont, '--laundry-accent': theme.accent,
    color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  function selectView(id: View, reveal = false) {
    setView(id);
    if (reveal) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      switcher.current?.querySelector<HTMLButtonElement>(`[data-view="${id}"]`)?.focus({ preventScroll: true });
      switcher.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
    }
  }

  function editNote(text: string) {
    const lines = text.split('\n').map(line => line.trim());
    setNotes(previous => ({ text, items: previous.items.filter(item => lines.includes(item.name)) }));
  }

  function toggleNote(item: Item) {
    const name = item.name.replace(/\s+/g, ' ').trim();
    setNotes(previous => {
      const lines = previous.text.split('\n');
      if (previous.items.some(entry => entry.id === item.id)) {
        const items = previous.items.filter(entry => entry.id !== item.id);
        const text = items.some(entry => entry.name === name) ? previous.text : lines.filter(line => line.trim() !== name).join('\n');
        return { items, text };
      }
      const text = lines.some(line => line.trim() === name) ? previous.text : [previous.text.trimEnd(), name].filter(Boolean).join('\n');
      return { items: [...previous.items, { id: item.id, name }], text };
    });
  }

  const dockView = view === 'pickup' ? 'rates' : 'pickup';
  return (
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--laundry-paper)] pb-28 sm:border-x sm:border-slate-200" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <DryCleanerHeader data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={switcher} className="scroll-mt-3 px-4 py-3 sm:px-6">
        <div role="group" aria-label="Laundry view" className="grid grid-cols-[1.35fr_1fr] gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1">
          {views.map(({ id, label }) => <button key={id} type="button" data-view={id} aria-pressed={view === id} aria-controls={`laundry-${id}`}
            onClick={() => selectView(id)} className="flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 text-center text-xs font-bold text-slate-700 aria-pressed:border-sky-300 aria-pressed:bg-white aria-pressed:text-sky-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700">
            {label}
            {id === 'pickup' && notes.items.length > 0 && <span className="rounded-full bg-sky-100 px-1.5 py-0.5 text-[10px] text-sky-900">
              {notes.items.length}<span className="sr-only"> noted garments</span>
            </span>}
          </button>)}
        </div>
      </div>
      <ScrollReveal className="px-4 sm:px-6">
        <div id="laundry-pickup" hidden={view !== 'pickup'}>
          <PickupSchedulerCard business={business} note={notes.text} onNoteChange={editNote} onTrackEvent={onTrackEvent} />
        </div>
        <div id="laundry-rates" hidden={view !== 'rates'}>
          <RateCardList sections={sections} notedIds={new Set(notes.items.map(item => item.id))} onToggle={toggleNote}
            onBookPickup={() => selectView('pickup', true)} />
        </div>
      </ScrollReveal>
      <FacilityGallery gallery={gallery} />
      <div className="px-4 py-4 sm:px-6"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <LaundryFooter business={business} onTrackEvent={onTrackEvent} />
      <div className="[&_nav>button]:border-sky-700 [&_nav>button]:bg-sky-700 [&_nav>button:hover]:bg-sky-800 [&_nav>button>svg]:hidden">
        <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={{
          type: 'cart', label: view === 'pickup' ? 'View Rate Card' : 'Book Pickup Now', onClick: () => selectView(dockView, true),
        }} />
      </div>
    </main>
  );
}
