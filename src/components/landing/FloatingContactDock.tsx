import { MessageCircle, Phone } from 'lucide-react';
import { AGENCY_PHONE_DISPLAY, AGENCY_PHONE_HREF, startShopUrl } from '@/config/agencyContact';

export function FloatingContactDock() {
  return (
    <aside aria-label="Quick contact" className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-[calc(0.75rem+env(safe-area-inset-right))] z-30 flex items-center gap-0.5 rounded-full border border-white/15 bg-[#181B20] p-1 text-sm font-semibold text-white shadow-lg sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:right-[calc(1.25rem+env(safe-area-inset-right))]">
      <a href={startShopUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#146348] px-3 hover:bg-[#187453]">
        <MessageCircle size={16} aria-hidden="true" /> WhatsApp
      </a>
      <a href={AGENCY_PHONE_HREF} aria-label={`Call ${AGENCY_PHONE_DISPLAY}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 hover:bg-white/10">
        <Phone size={15} className="text-[var(--landing-gold)]" aria-hidden="true" /> Call
      </a>
    </aside>
  );
}
