import { Building2, Camera, MapPin, Tag } from 'lucide-react';
import { useState } from 'react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const heroLink = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/40 bg-black/30 px-3 text-xs font-semibold text-white hover:bg-black/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function httpsLink(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function RealEstateHero({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const [failedCover, setFailedCover] = useState<string>();
  const [failedLogo, setFailedLogo] = useState<string>();
  const cover = business.cover_image_url !== failedCover ? business.cover_image_url : null;
  const logo = business.logo_url !== failedLogo ? business.logo_url : null;
  const monogram = business.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  const maps = httpsLink(business.google_maps_url);
  const instagram = httpsLink(business.instagram_url);
  const banners = offers.filter(({ is_active, type, title, subtitle, image_url }) =>
    is_active && type === 'offer_banner' && (title || subtitle || image_url));

  return (
    <header className="mx-4 space-y-3 pt-3 sm:mx-6">
      <div className="relative isolate flex min-h-[300px] flex-col justify-between gap-6 overflow-hidden rounded-xl border border-stone-700 bg-[#27231F] p-4 text-white sm:p-5">
        {cover ? <>
          <img src={cover} alt="" width={1080} height={720} fetchPriority="high" onError={() => setFailedCover(cover)}
            className="absolute inset-0 -z-20 size-full object-cover object-center" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#18181B]/55 via-[#18181B]/30 to-[#18181B]" />
        </> : <div aria-hidden="true" className="absolute -right-8 bottom-0 -z-10 grid h-60 w-56 grid-cols-3 divide-x divide-stone-300/15 border-x border-t border-stone-300/15 bg-[#342D25]">
          <span /><span /><span />
        </div>}
        <div className="film-grain-overlay -z-10" aria-hidden="true" />
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-black/40 px-2.5 py-1 text-xs font-semibold">
            <Building2 size={14} strokeWidth={1.75} aria-hidden="true" /> {business.city ? `${business.city} property advisory` : 'Property advisory'}
          </span>
          <OpenStatusBadge timings={business.timings} />
        </div>
        <div>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#DFBF96]/70 bg-[#F7E9D7] [font-family:var(--estate-heading)] font-bold text-stone-900">
              {logo ? <img src={logo} alt="" width={48} height={48} onError={() => setFailedLogo(logo)} className="size-full object-contain" />
                : monogram || <Building2 size={24} />}
            </span>
            <h1 className="min-w-0 break-words [font-family:var(--estate-heading)] text-[1.85rem] font-bold leading-[1.08] tracking-tight sm:text-4xl">{business.name}</h1>
          </div>
          {business.tagline && <p className="mt-2.5 text-sm leading-snug text-stone-100">{business.tagline}</p>}
          {(maps || instagram) && <div className="mt-3 flex flex-wrap gap-2">
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('maps_click')} className={heroLink}>
              <MapPin size={15} aria-hidden="true" /> Office Directions
            </a>}
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={heroLink}>
              <Camera size={15} aria-hidden="true" /> Instagram
            </a>}
          </div>}
        </div>
      </div>
      {banners.length > 0 && <aside aria-label="Buyer privileges" className="divide-y divide-[#D9C4AC] rounded-lg border border-[#D9C4AC] border-l-[3px] border-l-[var(--estate-accent)] bg-[#FCF6ED] text-[#4A341D]">
        {banners.map(({ id, title, subtitle, image_url }) => <div key={id} className="flex items-center gap-3 px-3 py-2.5">
          {image_url ? <img src={image_url} alt={title ? '' : 'Buyer privilege'} width={42} height={42} loading="lazy" className="size-[42px] shrink-0 rounded object-cover" />
            : <Tag size={18} aria-hidden="true" className="shrink-0 text-[#805628]" />}
          <div className="min-w-0">
            {title && <h2 className="text-sm font-bold">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs leading-relaxed">{subtitle}</p>}
          </div>
        </div>)}
      </aside>}
    </header>
  );
}
