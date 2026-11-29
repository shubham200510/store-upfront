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

export function FloatingActionBar({ business, onTrackEvent, primaryAction }: FloatingActionBarProps) {
  const rawPhone = business.phone?.trim() ?? '';
  const phone = rawPhone.replace(/[^\d]/g, '');
  const tel = phone ? `tel:${rawPhone.startsWith('+') ? '+' : ''}${phone}` : null;
  const maps = httpsLink(business.google_maps_url);
  const whatsapp = primaryAction?.type === 'whatsapp' ? httpsLink(primaryAction.href) : null;

  if (!tel && !maps && whatsapp?.hostname !== 'wa.me' && primaryAction?.type !== 'cart') return null;

  return (
    <nav
      aria-label="Contact and ordering"
      className="fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-md gap-2 border border-stone-200 bg-stone-50 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] text-stone-900 sm:rounded-t-xl"
    >
      {tel && (
        <a className={secondaryClass} href={tel} onClick={() => onTrackEvent('call_click')}>
          <Phone size={16} aria-hidden="true" /> Call
        </a>
      )}
      {maps && (
        <a
          className={secondaryClass}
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
          className={primaryClass}
          href={whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onTrackEvent('whatsapp_click')}
        >
          <MessageCircle size={16} aria-hidden="true" /> {primaryAction.label}
        </a>
      )}
      {primaryAction?.type === 'cart' && (
        <button type="button" className={primaryClass} onClick={primaryAction.onClick}>
          <ShoppingBag size={16} aria-hidden="true" /> {primaryAction.label}
        </button>
      )}
    </nav>
  );
}
