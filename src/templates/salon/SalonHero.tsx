import { Camera, MapPin } from 'lucide-react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

function httpsUrl(value: string | null) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

const linkClass = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/50 px-3 text-xs font-medium hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

export function SalonHero({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const location = business.city?.trim() || business.address?.trim();
  const maps = httpsUrl(business.google_maps_url);
  const instagram = httpsUrl(business.instagram_url);
  const banners = offers.filter((entry) => entry.is_active && entry.type === 'offer_banner' && (entry.title || entry.subtitle || entry.image_url));

  return (
    <>
      <header className="relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#28201E] text-[#FBF9F7]">
        {business.cover_image_url && (
          <img src={business.cover_image_url} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        )}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(28,25,23,.24),transparent_28%,rgba(28,25,23,.91)_100%)]" />
        <div aria-hidden="true" className="film-grain-overlay" />
        <div className="relative flex flex-wrap items-start justify-between gap-2 px-5 pt-5">
          {location && (
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/35 bg-[#28201E]/75 px-3 py-1.5 text-xs">
              <MapPin size={13} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{location}</span>
            </span>
          )}
          <div className="ml-auto max-w-full"><OpenStatusBadge timings={business.timings} /></div>
        </div>
        <div className="relative px-6 pb-7 pt-16">
          {business.logo_url && <img src={business.logo_url} alt="" width={44} height={44} className="mb-3 size-11 rounded-full border border-white/50 bg-[#FBF9F7] object-contain" />}
          <h1 className="[font-family:var(--salon-heading)] [overflow-wrap:anywhere] text-[clamp(3rem,12.5vw,4.5rem)] font-semibold leading-[0.88] tracking-tight">{business.name}</h1>
          {business.tagline && <p className="mt-3 [font-family:var(--salon-heading)] text-xl italic leading-snug text-[#FBF0E4]">{business.tagline}</p>}
          {(maps || instagram) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className={linkClass} onClick={() => onTrackEvent('maps_click')}><MapPin size={14} aria-hidden="true" /> Directions</a>}
              {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={linkClass}><Camera size={14} aria-hidden="true" /> Instagram</a>}
            </div>
          )}
        </div>
      </header>
      {banners.length > 0 && (
        <aside aria-label="Offers" className="divide-y divide-[#D8C5AE] border-b border-[#D8C5AE] bg-[#F3E8DB] text-[#3C2D25]">
          {banners.map((entry) => (
            <div key={entry.id} className="flex items-center gap-3 px-6 py-4">
              {entry.image_url && <img src={entry.image_url} alt="" loading="lazy" width={44} height={44} className="size-11 shrink-0 rounded-sm object-cover" />}
              <div className="min-w-0">
                {entry.title && <p className="[font-family:var(--salon-heading)] text-xl font-bold leading-tight">{entry.title}</p>}
                {entry.subtitle && <p className="mt-0.5 text-xs leading-relaxed">{entry.subtitle}</p>}
              </div>
            </div>
          ))}
        </aside>
      )}
    </>
  );
}
