import { Camera, MapPin } from 'lucide-react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const pill = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/60 bg-[#0D0E10]/80 px-3 text-xs font-semibold hover:bg-[#17191D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]';

function safeLink(value: string | null): string | null {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

export function GymHero({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const location = business.city?.trim() || business.address?.trim();
  const maps = safeLink(business.google_maps_url);
  const instagram = safeLink(business.instagram_url);
  const banners = offers.filter((offer) => offer.is_active && offer.type === 'offer_banner' && (offer.title || offer.subtitle || offer.image_url));

  return (
    <>
      <header className="relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#0D0E10] text-[#F5F5F4]">
        {business.cover_image_url && <img src={business.cover_image_url} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,14,16,.38),rgba(13,14,16,.48)_32%,rgba(13,14,16,.96)_100%)]" />
        <div aria-hidden="true" className="film-grain-overlay" />
        <div className="relative flex flex-wrap items-start justify-between gap-2 px-5 pt-5">
          {location && <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/35 bg-[#0D0E10]/85 px-3 py-1.5 text-xs">
            <MapPin size={13} aria-hidden="true" className="shrink-0" /><span className="truncate">{location}</span>
          </span>}
          <div className="ml-auto max-w-full"><OpenStatusBadge timings={business.timings} theme="dark" /></div>
        </div>
        <div className="relative border-l-2 border-[#A3E635] px-5 pb-1 sm:px-7 mx-5 mb-7 mt-14">
          {business.logo_url && <img src={business.logo_url} alt="" width={40} height={40} className="mb-3 size-10 rounded-sm border border-white/40 bg-white object-contain" />}
          <h1 className="[font-family:var(--gym-heading)] [overflow-wrap:anywhere] text-[clamp(2.8rem,12vw,4.75rem)] font-bold uppercase leading-[0.98] tracking-tight">{business.name}</h1>
          {business.tagline && <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#E4E4E3]">{business.tagline}</p>}
          {(maps || instagram) && <div className="mt-3 flex flex-wrap gap-2">
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className={pill} onClick={() => onTrackEvent('maps_click')}><MapPin size={14} aria-hidden="true" /> Gym Location</a>}
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={pill}><Camera size={14} aria-hidden="true" /> Instagram</a>}
          </div>}
        </div>
      </header>
      {banners.length > 0 && (
        <aside aria-label="Joining offers" className="divide-y divide-white/10 border-y border-[#A3E635]/55 bg-[#1A2114] text-[#F5F5F4]">
          {banners.map(({ id, title, subtitle, image_url }) => (
            <div key={id} className="flex items-center gap-3 px-5 py-3 sm:px-7">
              {image_url && <img src={image_url} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0 object-cover" />}
              <div className="min-w-0">
                {title && <p className="[font-family:var(--gym-heading)] text-xl font-semibold uppercase leading-tight text-[#C3F47C]">{title}</p>}
                {subtitle && <p className="mt-1 text-xs leading-relaxed">{subtitle}</p>}
              </div>
            </div>
          ))}
        </aside>
      )}
    </>
  );
}
