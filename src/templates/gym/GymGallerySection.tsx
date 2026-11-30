import type { GalleryOffer } from '@/types/business';

export function GymGallerySection({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter((entry) => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  const comparisons = gallery.filter((entry) => entry.is_active && entry.type === 'before_after' && (entry.image_url || entry.secondary_image_url));
  if (!photos.length && !comparisons.length) return null;

  return (
    <section className="space-y-4 pt-8" aria-label="Inside the club">
      <h2 className="px-5 [font-family:var(--gym-heading)] text-3xl font-semibold uppercase sm:px-7">Inside the club</h2>
      {photos.length > 0 && <div role="region" aria-label="Facility gallery" tabIndex={0} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-7">
        {photos.map(({ id, title, image_url }) => (
          <figure key={id} className="relative w-[min(72vw,17rem)] shrink-0 snap-start overflow-hidden border border-white/10 bg-[#17191D]">
            <img src={image_url ?? undefined} alt={title ?? 'Gym facility'} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            {title && <figcaption className="absolute inset-x-0 bottom-0 bg-black/85 px-2.5 py-2 text-xs font-medium text-white">{title}</figcaption>}
          </figure>
        ))}
      </div>}
      {comparisons.map(({ id, title, subtitle, image_url, secondary_image_url }) => (
        <figure key={id} className="mx-5 space-y-2 border border-white/10 bg-[#17191D] p-3 sm:mx-7">
          <div className={`grid gap-2 ${image_url && secondary_image_url ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {([{ photo: image_url, label: 'Before' }, { photo: secondary_image_url, label: 'After' }] as const).map(({ photo, label }) => photo && (
              <div key={label} className="relative">
                <img src={photo} alt={title ? `${title}: ${label}` : label} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <span className="absolute bottom-2 left-2 bg-black/90 px-2 py-1 text-xs font-medium text-white">{label}</span>
              </div>
            ))}
          </div>
          {(title || subtitle) && <figcaption className="text-xs text-[#C0C3C8]">{[title, subtitle].filter(Boolean).join(' · ')}</figcaption>}
        </figure>
      ))}
    </section>
  );
}
