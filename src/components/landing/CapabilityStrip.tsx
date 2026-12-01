import { BarChart3, Globe, MessageCircle, QrCode, Smartphone, Sparkles, Star, Tags } from 'lucide-react';
import { AGENCY_NAME } from '@/config/agencyContact';

const capabilities = [
  { label: 'WhatsApp Ordering', Icon: MessageCircle },
  { label: 'Direct Google Reviews', Icon: Star },
  { label: 'Dual-QR Standees', Icon: QrCode },
  { label: '30-Day Analytics', Icon: BarChart3 },
  { label: 'Variant Pricing', Icon: Tags },
  { label: 'Festive Banners', Icon: Sparkles },
  { label: 'Mobile Owner Panel', Icon: Smartphone },
  { label: 'Custom Domain', Icon: Globe },
];

export function CapabilityStrip() {
  return (
    <div className="grid gap-5 rounded-2xl border border-blue-100 bg-[#F2F6FD] p-5 sm:p-7 lg:grid-cols-[minmax(0,0.44fr)_minmax(0,1fr)] lg:items-center lg:gap-6">
      <h2 className="max-w-[22ch] text-balance text-xl font-bold tracking-[-0.035em] sm:text-2xl">Do it all with {AGENCY_NAME}</h2>
      <ul aria-label="Platform capabilities" className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {capabilities.map(({ label, Icon }) => (
          <li key={label} className="flex min-h-11 min-w-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold leading-tight text-slate-800 xl:px-2.5 xl:text-xs">
            <Icon size={15} className="shrink-0 text-blue-700" aria-hidden="true" /> {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
