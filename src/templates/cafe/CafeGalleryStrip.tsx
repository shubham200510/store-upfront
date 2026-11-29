import type { GalleryOffer } from '@/types/business';

export function CafeGalleryStrip({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter((entry) => entry.type === 'gallery_photo' && entry.is_active && entry.image_url);
  if (photos.length === 0) return null;

  return (
    <section aria-label="The Vibe" className="border-t border-[var(--cafe-border)] pt-6">
      <h2 className="px-5 [font-family:var(--cafe-heading)] text-3xl font-bold sm:px-7">The Vibe</h2>
      <div
        role="region"
        aria-label="Café gallery photos"
        tabIndex={0}
        className="no-scrollbar mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-7"
      >
        {photos.map(({ id, image_url, title }) => (
          <figure key={id} className="relative aspect-[4/3] w-[min(68vw,17rem)] shrink-0 snap-center overflow-hidden rounded-lg bg-[var(--cafe-surface)] first:snap-start last:snap-end">
            {image_url && (
              <img src={image_url} alt={title ?? 'Café ambience'} loading="lazy" className="size-full object-cover" />
            )}
            {title && (
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#231815] to-transparent px-3 pb-2.5 pt-8 text-xs font-medium text-white">
                {title}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  );
}
