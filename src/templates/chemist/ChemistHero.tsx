import { Camera, MapPin } from 'lucide-react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const pill = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/60 bg-black/20 px-3 text-xs font-semibold hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function httpsLink(value: string | null) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

export function ChemistHero({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const location = business.city?.trim() || business.address?.trim();
  const maps = httpsLink(business.google_maps_url);
  const instagram = httpsLink(business.instagram_url);
  const banners = offers.filter((offer) => offer.type === 'offer_banner' && offer.is_active && (offer.title || offer.subtitle || offer.image_url));

  return (
    <>
      <header className="relative isolate flex min-h-[270px] flex-col justify-between overflow-hidden bg-[#112A24] text-white">
        {business.cover_image_url && <img src={business.cover_image_url} alt="" fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[center_45%]" />}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,42,36,.58),transparent_25%,rgba(17,42,36,.57)_55%,rgba(17,42,36,.97)_100%)]" />
        <div aria-hidden="true" className="film-grain-overlay" />
        <div className="relative flex flex-wrap items-start justify-between gap-2 px-5 pt-4 sm:px-7">
          {location && <span className="max-w-full rounded-full border border-white/45 bg-[#112A24]/80 px-3 py-1.5 text-xs font-semibold [overflow-wrap:anywhere]">{location}</span>}
          <div className="ml-auto max-w-full"><OpenStatusBadge timings={business.timings} /></div>
        </div>
        <div className="relative mx-5 mb-4 mt-9 sm:mx-7">
          {business.logo_url && <img src={business.logo_url} width={34} height={34} alt=""
            className="mb-2 size-[34px] rounded-md bg-white object-contain" />}
          <h1 className="max-w-[19ch] [font-family:var(--chemist-heading)] text-[clamp(1.85rem,8.3vw,2.65rem)] font-bold leading-[1.05] tracking-tight [overflow-wrap:anywhere]">{business.name}</h1>
          {business.tagline && <p className="mt-2 max-w-[38ch] text-sm leading-snug text-emerald-50">{business.tagline}</p>}
          {(maps || instagram) && <div className="mt-2.5 flex flex-wrap gap-2">
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('maps_click')} className={pill}>
              <MapPin size={14} aria-hidden="true" /> Store Directions
            </a>}
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={pill}><Camera size={14} aria-hidden="true" /> Instagram</a>}
          </div>}
        </div>
      </header>
      {banners.length > 0 && <aside aria-label="Pharmacy offers" className="divide-y divide-emerald-800/15 border-y border-emerald-700/25 bg-[#E5F4EB] text-[#13513D]">
        {banners.map(({ id, title, subtitle, image_url }) => (
          <div key={id} className="flex items-center gap-3.5 px-5 py-3 sm:px-7">
            {image_url && <img src={image_url} width={48} height={48} alt={title ? '' : 'Pharmacy offer'} loading="lazy" className="size-12 shrink-0 object-cover" />}
            <div className="min-w-0">
              {title && <p className="[font-family:var(--chemist-heading)] text-sm font-bold leading-tight">{title}</p>}
              {subtitle && <p className="mt-1 text-xs leading-relaxed">{subtitle}</p>}
            </div>
          </div>
        ))}
      </aside>}
    </>
  );
}
