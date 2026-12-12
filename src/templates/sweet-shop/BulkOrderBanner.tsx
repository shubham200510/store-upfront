import { ArrowUpRight } from 'lucide-react';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

export function BulkOrderBanner({ business, onTrackEvent }: {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  onTrackEvent: TrackEventFn;
}) {
  const phone = normalizeIndianPhone(business.whatsapp_number);
  if (!phone) return null;

  const href = buildWhatsAppBookingUrl({
    businessName: business.name,
    phone,
    customerName: '',
    serviceNames: ['Bulk or festive mithai gift boxes'],
    note: 'I would like to discuss box sizes, quantities, and packing for an occasion.',
  });

  return (
    <section className="mx-5 border-y border-[#D4A34A] bg-[#FFF2D8] px-5 py-5 text-[#562332] sm:mx-7">
      <h2 className="[font-family:var(--mithai-heading)] text-2xl font-bold leading-tight">Mithai for your occasion</h2>
      <p className="mt-2 max-w-[42ch] text-sm leading-relaxed">Ask about assortments, custom packing, and larger orders for weddings, festivals, or corporate gifting.</p>
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => onTrackEvent('whatsapp_click')}
        className="mt-4 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-sm bg-[#6B1D2B] px-3 text-sm font-semibold text-white hover:bg-[#50202A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        Inquire for Bulk / Festive Boxes <ArrowUpRight size={16} aria-hidden="true" className="shrink-0" />
      </a>
    </section>
  );
}
