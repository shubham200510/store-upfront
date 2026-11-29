import { Camera, MapPin } from 'lucide-react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

interface CafeHeroProps {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}

const heroLink = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/45 bg-[#231815]/65 px-3 text-xs font-semibold text-white hover:bg-[#231815] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function secureLink(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function CafeHero({ data: { business, offers }, onTrackEvent }: CafeHeroProps) {
  const location = business.city?.trim() || business.address?.trim();
  const maps = secureLink(business.google_maps_url);
  const instagram = secureLink(business.instagram_url);
  const banners = offers.filter((offer) => (
    offer.is_active && offer.type === 'offer_banner' && (offer.title || offer.subtitle || offer.image_url)
  ));

  return (
    <>
      <header className="relative isolate grid min-h-80 grid-rows-[auto_1fr] overflow-hidden bg-[#231815] text-[#FAF6F0] sm:min-h-[23rem]">
        {business.cover_image_url && (
          <img
            src={business.cover_image_url}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(35,24,21,0.48)_0%,rgba(35,24,21,0.12)_32%,rgba(35,24,21,0.95)_100%)]" />
        <div aria-hidden="true" className="film-grain-overlay" />

        <div className="relative flex flex-wrap items-start justify-between gap-2 px-5 pt-5">
          {location && (
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/40 bg-[#231815]/75 px-3 py-1.5 text-xs font-medium">
              <MapPin size={13} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{location}</span>
            </span>
          )}
          <div className="ml-auto max-w-full"><OpenStatusBadge timings={business.timings} /></div>
        </div>

        <div className="relative self-end px-5 pb-6 pt-12 sm:px-7 sm:pb-7">
          <div className="flex items-center gap-3">
            {business.logo_url && (
              <img
                src={business.logo_url}
                alt=""
                width={48}
                height={48}
                className="size-12 shrink-0 rounded-full border border-white/50 bg-[#FAF6F0] object-contain"
              />
            )}
            <h1 className="min-w-0 [overflow-wrap:anywhere] [font-family:var(--cafe-heading)] text-[clamp(2.65rem,11vw,4rem)] font-bold leading-[0.95] tracking-tight">
              {business.name}
            </h1>
          </div>
          {business.tagline && (
            <p className="mt-3 max-w-[35ch] text-sm leading-relaxed text-[#FFF4E6]">{business.tagline}</p>
          )}
          {(maps || instagram) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {maps && (
                <a href={maps} target="_blank" rel="noopener noreferrer" className={heroLink} onClick={() => onTrackEvent('maps_click')}>
                  <MapPin size={14} aria-hidden="true" /> Directions
                </a>
              )}
              {instagram && (
                <a href={instagram} target="_blank" rel="noopener noreferrer" className={heroLink}>
                  <Camera size={14} aria-hidden="true" /> Instagram
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      {banners.length > 0 && (
        <aside aria-label="Offers" className="divide-y divide-[#B45309]/20 border-b border-[#B45309]/35 bg-[#F5E1D0] text-[#452719]">
          {banners.map((offer) => (
            <div key={offer.id} className="flex items-center gap-3 px-5 py-3 sm:px-7">
              {offer.image_url && (
                <img src={offer.image_url} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-md object-cover" />
              )}
              <div className="min-w-0">
                {offer.title && <p className="[font-family:var(--cafe-heading)] text-lg font-bold leading-tight">{offer.title}</p>}
                {offer.subtitle && <p className="mt-0.5 text-xs leading-relaxed">{offer.subtitle}</p>}
              </div>
            </div>
          ))}
        </aside>
      )}
    </>
  );
}
