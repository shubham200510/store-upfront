import { Camera, MapPin } from 'lucide-react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const linkStyle = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/50 px-3 text-xs font-semibold hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function externalUrl(value: string | null) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

export function SweetShopHero({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const location = business.city?.trim() || business.address?.trim();
  const maps = externalUrl(business.google_maps_url);
  const instagram = externalUrl(business.instagram_url);
  const banners = offers.filter((offer) => offer.is_active && offer.type === 'offer_banner' && (offer.title || offer.subtitle || offer.image_url));

  return (
    <>
      <header className="relative isolate flex min-h-80 flex-col justify-between overflow-hidden bg-[#34141B] text-[#FFFBF5]">
        {business.cover_image_url && <img src={business.cover_image_url} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />}
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(52,20,27,.53),rgba(52,20,27,.16)_30%,rgba(52,20,27,.9)_100%)]" />
        <div aria-hidden="true" className="film-grain-overlay" />
        <div className="relative flex flex-wrap items-start justify-between gap-2 px-4 pt-4 sm:px-6">
          {location && <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#FFFBF5]/55 bg-[#34141B]/80 px-3 py-1.5 text-xs">
            <MapPin size={13} aria-hidden="true" className="shrink-0" /><span className="truncate">{location}</span>
          </span>}
          <div className="ml-auto max-w-full"><OpenStatusBadge timings={business.timings} /></div>
        </div>
        <div className="relative mx-auto w-full max-w-md px-5 pb-7 pt-12 text-center">
          {business.logo_url && <img src={business.logo_url} alt="" width={46} height={46} className="mx-auto mb-3 size-12 rounded-full border border-[#F6DAA1] bg-[#FFFBF5] object-contain" />}
          <h1 className="[font-family:var(--mithai-heading)] [overflow-wrap:anywhere] text-[clamp(2.4rem,10.4vw,3.6rem)] font-bold leading-[1.04] tracking-tight">{business.name}</h1>
          {business.tagline && <p className="mx-auto mt-2 max-w-[36ch] text-sm leading-relaxed text-[#FFF0D4]">{business.tagline}</p>}
          {(maps || instagram) && <div className="mt-3 flex flex-wrap justify-center gap-2">
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className={linkStyle} onClick={() => onTrackEvent('maps_click')}><MapPin size={14} aria-hidden="true" /> Directions</a>}
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={linkStyle}><Camera size={14} aria-hidden="true" /> Instagram</a>}
          </div>}
        </div>
      </header>
      {banners.length > 0 && (
        <aside aria-label="Festive offers" className="divide-y divide-[#E2BF80] border-y border-[#D97706]/60 bg-[#FFF1D7] text-[#592535]">
          {banners.map(({ id, image_url, title, subtitle }) => (
            <div key={id} className="flex items-center gap-3 px-5 py-3">
              {image_url && <img src={image_url} alt="" width={48} height={48} loading="lazy" className="size-12 shrink-0 rounded-sm object-cover" />}
              <div className="min-w-0 border-l border-[#D97706] pl-3">
                {title && <p className="[font-family:var(--mithai-heading)] text-lg font-bold leading-tight">{title}</p>}
                {subtitle && <p className="mt-1 text-xs leading-relaxed">{subtitle}</p>}
              </div>
            </div>
          ))}
        </aside>
      )}
    </>
  );
}
