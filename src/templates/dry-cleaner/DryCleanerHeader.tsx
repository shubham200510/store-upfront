import { Camera, Check, MapPin } from 'lucide-react';
import { useState } from 'react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const guarantees = ['Free Doorstep Pickup', '48h Turnaround', 'Fabric-Safe Care'] as const;
const linkClass = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-300 px-2 text-xs font-semibold text-sky-800 hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700';

function httpsLink(value: string | null) {
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
}

export function DryCleanerHeader({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const [failedImage, setFailedImage] = useState<string>();
  const logo = business.logo_url || business.cover_image_url;
  const maps = httpsLink(business.google_maps_url);
  const instagram = httpsLink(business.instagram_url);
  const banners = offers.filter(({ is_active, type, title, subtitle, image_url }) =>
    is_active && type === 'offer_banner' && (title || subtitle || image_url));

  return (
    <header className="space-y-2 px-4 pt-3 sm:px-6">
      <div className="overflow-hidden rounded-xl border border-[var(--laundry-border)] border-t-4 border-t-[var(--laundry-accent)] bg-[var(--laundry-surface)]">
        <div className="space-y-2.5 px-3.5 py-3">
          <div className="flex items-start gap-3">
            {logo && logo !== failedImage && <img src={logo} alt="" width={44} height={44} onError={() => setFailedImage(logo)}
              className={`size-11 shrink-0 rounded-lg border border-slate-200 bg-slate-50 ${business.logo_url ? 'object-contain' : 'object-cover'}`} />}
            <div className="min-w-0">
              <h1 className="break-words [font-family:var(--laundry-heading)] text-[1.375rem] font-bold leading-tight tracking-tight">{business.name}</h1>
              {business.tagline && <p className="mt-0.5 text-xs leading-snug text-[var(--laundry-muted)]">{business.tagline}</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <OpenStatusBadge timings={business.timings} />
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('maps_click')} className={linkClass}>
              <MapPin size={14} aria-hidden="true" /> Store Location
            </a>}
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={linkClass}><Camera size={14} aria-hidden="true" /> Instagram</a>}
          </div>
        </div>
        <ul aria-label="Service guarantees" className="flex flex-wrap gap-1 border-t border-slate-200 px-3.5 py-2">
          {guarantees.map((label) => <li key={label} className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-1.5 py-1 text-[11px] font-semibold text-sky-900">
            <Check size={12} aria-hidden="true" /> {label}
          </li>)}
        </ul>
      </div>
      {banners.length > 0 && <aside aria-label="Laundry offers" className="divide-y divide-sky-200 rounded-lg border border-sky-200 bg-sky-50 text-sky-950">
        {banners.map(({ id, title, subtitle, image_url }) => <div key={id} className="flex items-center gap-3 px-3 py-2.5">
          {image_url && <img src={image_url} alt={title ? '' : 'Laundry offer'} width={42} height={42} loading="lazy" className="size-[42px] shrink-0 rounded-md object-cover" />}
          <div className="min-w-0">
            {title && <p className="text-sm font-semibold">{title}</p>}
            {subtitle && <p className="mt-0.5 text-xs leading-relaxed text-sky-900">{subtitle}</p>}
          </div>
        </div>)}
      </aside>}
    </header>
  );
}
