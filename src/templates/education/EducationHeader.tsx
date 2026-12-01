import { BookOpen, Camera, ClipboardCheck, GraduationCap, MapPin, Megaphone, Users } from 'lucide-react';
import { useState } from 'react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import type { BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

const highlights = [
  { label: 'Small Batches', Icon: Users },
  { label: 'Free Demo Class', Icon: BookOpen },
  { label: 'Weekly Tests', Icon: ClipboardCheck },
];

const linkStyle = 'inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/40 bg-slate-950/35 px-2.5 text-xs font-semibold text-white hover:bg-slate-950/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function httpsLink(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function EducationHeader({ data: { business, offers }, onTrackEvent }: {
  data: Pick<BusinessStorefrontData, 'business' | 'offers'>;
  onTrackEvent: TrackEventFn;
}) {
  const [failedCover, setFailedCover] = useState<string>();
  const [failedLogo, setFailedLogo] = useState<string>();
  const cover = business.cover_image_url !== failedCover ? business.cover_image_url : null;
  const logo = business.logo_url !== failedLogo ? business.logo_url : null;
  const maps = httpsLink(business.google_maps_url);
  const instagram = httpsLink(business.instagram_url);
  const notices = offers.filter(({ is_active, type, title, subtitle, image_url }) =>
    is_active && type === 'offer_banner' && (title || subtitle || image_url));

  return (
    <header className="space-y-3 px-4 pt-3 sm:px-6">
      <div className="relative isolate flex min-h-[260px] flex-col justify-between gap-5 overflow-hidden rounded-lg border border-slate-800 bg-[#162547] px-4 py-3.5 text-white sm:px-5">
        {cover && <img src={cover} alt="" width={960} height={540} onError={() => setFailedCover(cover)}
          fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover object-center" />}
        {cover ? <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#091428]/80 via-[#162547]/35 to-[#0A152B]" />
          : <div aria-hidden="true" className="absolute -right-10 -top-24 -z-10 h-[25rem] w-64 -skew-x-12 border-x border-indigo-200/20 bg-[#202F5B]" />}
        <div aria-hidden="true" className="film-grain-overlay -z-10" />
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-slate-950/45 px-2.5 py-1 text-xs font-semibold">
            <BookOpen size={13} aria-hidden="true" /> Academic prospectus
          </span>
          <OpenStatusBadge timings={business.timings} />
        </div>
        <div>
          <div className="flex items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-white/40 bg-white/15">
              {logo ? <img src={logo} alt="" width={44} height={44} onError={() => setFailedLogo(logo)} className="size-full bg-white object-contain" />
                : <GraduationCap size={24} aria-hidden="true" />}
            </div>
            <h1 className="min-w-0 break-words [font-family:var(--edu-heading)] text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{business.name}</h1>
          </div>
          {business.tagline && <p className="mt-2 text-sm leading-snug text-slate-100">{business.tagline}</p>}
          {(maps || instagram) && <div className="mt-2 flex flex-wrap gap-2">
            {maps && <a href={maps} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('maps_click')} className={linkStyle}>
              <MapPin size={15} aria-hidden="true" /> Campus Location
            </a>}
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={linkStyle}>
              <Camera size={15} aria-hidden="true" /> Instagram
            </a>}
          </div>}
        </div>
      </div>
      <ul aria-label="Academic highlights" className="grid grid-cols-3 divide-x divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {highlights.map(({ label, Icon }) => <li key={label} className="grid justify-items-center gap-1.5 px-1 py-2.5 text-center text-xs font-semibold leading-tight">
          <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="text-[var(--edu-accent)]" /> {label}
        </li>)}
      </ul>
      {notices.length > 0 && <aside aria-label="Admissions and scholarship notices" className="rounded-lg border border-amber-200 border-l-4 border-l-[#B45309] bg-[#FFFBEB] px-3 py-2.5 text-amber-950">
        <h2 className="flex items-center gap-2 text-xs font-bold text-[#92400E]"><Megaphone size={15} aria-hidden="true" /> Admissions notice board</h2>
        <ul className="mt-1 divide-y divide-amber-200">
          {notices.map(({ id, title, subtitle, image_url }) => <li key={id} className="flex items-start gap-2.5 py-1">
            {image_url && <img src={image_url} alt={title ? '' : 'Admissions notice'} width={42} height={42} loading="lazy" className="size-[42px] shrink-0 rounded object-cover" />}
            <div className="min-w-0">
              {title && <p className="text-sm font-bold">{title}</p>}
              {subtitle && <p className="mt-0.5 text-xs leading-relaxed">{subtitle}</p>}
            </div>
          </li>)}
        </ul>
      </aside>}
    </header>
  );
}
