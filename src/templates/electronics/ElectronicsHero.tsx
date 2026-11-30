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

export function ElectronicsHero({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const location = business.city?.trim() || business.address?.trim();
  const maps = httpsLink(business.google_maps_url);
  const instagram = httpsLink(business.instagram_url);
  const banners = offers.filter((offer) => offer.type === 'offer_banner' && offer.is_active && (offer.title || offer.subtitle || offer.image_url));

  return (
    <>
      <header className="relative isolate flex min-h-[320px] flex-col justify-between overflow-hidden bg-[#111317] text-white">
        {business.cover_image_url && <img src={business.cover_image_url} alt="" fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[center_52%]" />}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,19,23,.64),transparent_32%,rgba(17,19,23,.42)_52%,rgba(17,19,23,.97)_100%)]" />
        <div aria-hidden="true" className="film-grain-overlay" />
        <div className="relative flex flex-wrap items-start justify-between gap-2 px-6 pt-4 sm:px-8">
          {location && <span className="max-w-full rounded-full border border-white/45 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold [overflow-wrap:anywhere]">{location}</span>}
          <div className="ml-auto max-w-full"><OpenStatusBadge timings={business.timings} /></div>
        </div>
        <div className="relative mx-6 mb-6 mt-20 sm:mx-8">
          {business.logo_url && <img src={business.logo_url} width={34} height={34} alt=""
            className="mb-2 size-[34px] rounded-full bg-white object-contain" />}
          <h1 className="max-w-[20ch] [font-family:var(--electronics-heading)] text-[clamp(2rem,9vw,3.2rem)] font-bold leading-[1.05] tracking-[-0.025em] [overflow-wrap:anywhere]">{business.name}</h1>
          {business.tagline && <p className="mt-3 max-w-[37ch] text-sm leading-snug text-slate-100">{business.tagline}</p>}
          {(maps || instagram) && <div className="mt-3 flex flex-wrap gap-2">
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('maps_click')} className={pill}>
              <MapPin size={14} aria-hidden="true" /> Store Directions
            </a>}
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={pill}><Camera size={14} aria-hidden="true" /> Instagram</a>}
          </div>}
        </div>
      </header>
      {banners.length > 0 && <aside aria-label="Showroom offers" className="flow-root divide-y divide-blue-700/20 border-b border-blue-700/20 bg-[#E9EFFB] text-[#1C3470]">
        {banners.map(({ id, title, subtitle, image_url }) => (
          <div key={id} className="mx-6 my-3 flex items-center gap-3.5 border-l-2 border-[var(--electronics-accent)] pl-3 sm:mx-8">
            {image_url && <img src={image_url} width={48} height={48} alt={title ? '' : 'Showroom offer'} loading="lazy" className="size-12 shrink-0 object-cover" />}
            <div className="min-w-0">
              {title && <p className="[font-family:var(--electronics-heading)] text-sm font-bold leading-tight">{title}</p>}
              {subtitle && <p className="mt-1 text-xs leading-relaxed">{subtitle}</p>}
            </div>
          </div>
        ))}
      </aside>}
    </>
  );
}
