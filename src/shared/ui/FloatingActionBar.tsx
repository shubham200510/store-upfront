import { MapPin, MessageCircle, Phone, ShoppingBag } from 'lucide-react';
import type { Business } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

type PrimaryAction =
  | { type: 'whatsapp'; label: string; href: string }
  | { type: 'cart'; label: string; onClick: () => void };

interface FloatingActionBarProps {
  business: Pick<Business, 'phone' | 'google_maps_url'>;
  onTrackEvent: TrackEventFn;
  primaryAction?: PrimaryAction;
  theme?: 'light' | 'dark';
}

const actionClass = 'flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const secondaryClass = `${actionClass} border border-stone-300 hover:bg-stone-100`;
const primaryClass = `${actionClass} border border-stone-900 bg-stone-900 text-white hover:bg-stone-700`;

function httpsLink(value: string | null): URL | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function FloatingActionBar({ business, onTrackEvent, primaryAction, theme = 'light' }: FloatingActionBarProps) {
  const dark = theme === 'dark';
  const secondaryAction = dark ? `${actionClass} border border-[#646A74] text-[#F5F5F4] hover:bg-white/10` : secondaryClass;
  const primaryActionStyle = dark ? `${actionClass} border border-[#A3E635] bg-[#A3E635] text-[#0D0E10] hover:bg-[#B5F24E] focus-visible:outline-[#A3E635]` : primaryClass;
  const rawPhone = business.phone?.trim() ?? '';
  const phone = rawPhone.replace(/[^\d]/g, '');
  const tel = phone ? `tel:${rawPhone.startsWith('+') ? '+' : ''}${phone}` : null;
  const maps = httpsLink(business.google_maps_url);
  const whatsapp = primaryAction?.type === 'whatsapp' ? httpsLink(primaryAction.href) : null;

  if (!tel && !maps && whatsapp?.hostname !== 'wa.me' && primaryAction?.type !== 'cart') return null;

  return (
    <nav
      aria-label="Contact and ordering"
      className={`fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-md gap-2 border px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:rounded-t-xl ${dark ? 'border-white/10 bg-[#17191D] text-[#F5F5F4]' : 'border-stone-200 bg-stone-50 text-stone-900'}`}
    >
      {tel && (
        <a className={secondaryAction} href={tel} onClick={() => onTrackEvent('call_click')}>
          <Phone size={16} aria-hidden="true" /> Call
        </a>
      )}
      {maps && (
        <a
          className={secondaryAction}
          href={maps.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onTrackEvent('maps_click')}
        >
          <MapPin size={16} aria-hidden="true" /> Directions
        </a>
      )}
      {primaryAction?.type === 'whatsapp' && whatsapp?.hostname === 'wa.me' && (
        <a
          className={primaryActionStyle}
          href={whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onTrackEvent('whatsapp_click')}
        >
          <MessageCircle size={16} aria-hidden="true" /> {primaryAction.label}
        </a>
      )}
      {primaryAction?.type === 'cart' && (
        <button type="button" className={primaryActionStyle} onClick={primaryAction.onClick}>
          <ShoppingBag size={16} aria-hidden="true" /> {primaryAction.label}
        </button>
      )}
    </nav>
  );
}
