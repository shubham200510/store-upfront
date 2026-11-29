import { Camera, MapPin } from 'lucide-react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const pillClass = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/60 px-3 text-xs font-semibold hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function safeLink(value: string | null): string | null {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

export function CosmeticsHero({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const location = business.city?.trim() || business.address?.trim();
  const maps = safeLink(business.google_maps_url);
  const instagram = safeLink(business.instagram_url);
  const banners = offers.filter((offer) => offer.is_active && offer.type === 'offer_banner' && (offer.title || offer.subtitle || offer.image_url));

  return (
    <>
      <header className="relative isolate flex min-h-[330px] flex-col justify-between overflow-hidden bg-[#242020] text-white">
        {business.cover_image_url && <img src={business.cover_image_url} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,.28),transparent_28%,rgba(17,17,17,.91)_100%)]" />
        <div aria-hidden="true" className="film-grain-overlay" />
        <div className="relative flex flex-wrap items-start justify-between gap-2 px-4 pt-4 sm:px-6">
          {location && <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/40 bg-[#111111]/75 px-3 py-1.5 text-xs">
            <MapPin size={13} aria-hidden="true" className="shrink-0" /><span className="truncate">{location}</span>
          </span>}
          <div className="ml-auto max-w-full"><OpenStatusBadge timings={business.timings} /></div>
        </div>
        <div className="relative px-5 pb-6 pt-16 sm:px-7">
          {business.logo_url && <img src={business.logo_url} alt="" width={40} height={40} className="mb-3 size-10 rounded-sm border border-white/50 bg-white object-contain" />}
          <h1 className="[font-family:var(--beauty-heading)] [overflow-wrap:anywhere] text-[clamp(3.25rem,13vw,4.75rem)] font-semibold leading-[0.88] tracking-tight">{business.name}</h1>
          {business.tagline && <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#F9F1F2]">{business.tagline}</p>}
          {(maps || instagram) && <div className="mt-3 flex flex-wrap gap-2">
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className={pillClass} onClick={() => onTrackEvent('maps_click')}><MapPin size={14} aria-hidden="true" /> Store Directions</a>}
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={pillClass}><Camera size={14} aria-hidden="true" /> Instagram</a>}
          </div>}
        </div>
      </header>
      {banners.length > 0 && (
        <aside aria-label="Offers" className="divide-y divide-[#EBDDE0] border-b border-[#EBDDE0] bg-[#FAEFF1] text-[#492A31]">
          {banners.map(({ id, title, subtitle, image_url }) => (
            <div key={id} className="flex items-center gap-3 px-5 py-3 sm:px-7">
              {image_url && <img src={image_url} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0 rounded-sm object-cover" />}
              <div className="min-w-0">
                {title && <p className="[font-family:var(--beauty-heading)] text-2xl font-bold leading-none">{title}</p>}
                {subtitle && <p className="mt-1 text-xs leading-relaxed">{subtitle}</p>}
              </div>
            </div>
          ))}
        </aside>
      )}
    </>
  );
}
