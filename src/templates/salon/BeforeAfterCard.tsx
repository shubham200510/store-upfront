import { useState } from 'react';
import type { GalleryOffer } from '@/types/business';

const sideLabel = 'pointer-events-none absolute top-3 rounded-sm bg-[#251F1C]/85 px-2 py-1 text-[11px] font-medium text-white';

function Comparison({ before, after, title }: { before: string; after: string; title: string | null }) {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative isolate aspect-[4/3] overflow-hidden rounded-sm bg-[var(--salon-surface)] focus-within:ring-2 focus-within:ring-[var(--salon-accent)] focus-within:ring-offset-2">
      <img src={before} alt="Before styling" loading="lazy" draggable={false} className="absolute inset-0 size-full object-cover" />
      <img src={after} alt="After styling" loading="lazy" draggable={false} className="absolute inset-0 size-full object-cover"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }} />
      <span aria-hidden="true" className={`${sideLabel} left-3`}>Before</span>
      <span aria-hidden="true" className={`${sideLabel} right-3`}>After</span>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${position}%` }}>
        <span className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-stone-300 bg-white text-sm text-stone-900">↔</span>
      </div>
      <input type="range" min={0} max={100} value={position} onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
        aria-label={title ? `Compare before and after: ${title}` : 'Compare before and after'}
        aria-valuetext={`${position}% before, ${100 - position}% after`}
        className="absolute inset-0 z-10 m-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}

export function BeforeAfterCard({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const comparisons = gallery.filter((entry) => entry.is_active && entry.type === 'before_after' && (entry.image_url || entry.secondary_image_url));
  const photos = gallery.filter((entry) => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (comparisons.length === 0 && photos.length === 0) return null;

  return (
    <section aria-label="Studio lookbook" className="space-y-5 border-t border-[var(--salon-border)] py-7">
      <h2 className="px-6 [font-family:var(--salon-heading)] text-4xl font-semibold leading-none">Studio lookbook</h2>
      {comparisons.map(({ id, image_url, secondary_image_url, title, subtitle }) => (
        <figure key={id} className="mx-6 space-y-2">
          {image_url && secondary_image_url ? <Comparison before={image_url} after={secondary_image_url} title={title} /> : (
            <img src={image_url ?? secondary_image_url ?? undefined} alt={title ?? 'Styling photo'} loading="lazy" className="aspect-[4/3] w-full rounded-sm object-cover" />
          )}
          {(title || subtitle) && (
            <figcaption className="text-xs leading-relaxed text-[var(--salon-muted)]">
              {title && <span className="block font-semibold">{title}</span>}
              {subtitle}
            </figcaption>
          )}
        </figure>
      ))}
      {photos.length > 0 && (
        <div role="region" aria-label="Studio photos" tabIndex={0} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2">
          {photos.map(({ id, image_url, title }) => (
            <figure key={id} className="w-[min(68vw,16rem)] shrink-0 snap-start">
              <img src={image_url ?? undefined} alt={title ?? 'Studio interior'} loading="lazy" className="aspect-[4/3] w-full rounded-sm object-cover" />
              {title && <figcaption className="mt-1 text-xs text-[var(--salon-muted)]">{title}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
