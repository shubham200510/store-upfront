import { QRCodeSVG } from 'qrcode.react';
import { SITE_ORIGIN } from '@/lib/pageSeo';
import { getStorefrontUrl } from '@/lib/qr';

export function AcrylicStandee({ slug }: { slug: string }) {
  return (
    <div className="w-fit max-w-full rounded-xl border border-blue-200 bg-white/95 p-2 text-center text-slate-900 shadow-[0_4px_0_#A7C7EC,0_14px_24px_rgba(2,6,23,0.28)] sm:p-2.5">
      <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-blue-800">Table 04</p>
      <QRCodeSVG value={getStorefrontUrl(slug, SITE_ORIGIN)} title="QR code for the café storefront demo"
        size={75} marginSize={3} className="mx-auto size-[64px] sm:size-[75px]" />
      <p className="text-[10px] font-bold">Scan to order</p>
    </div>
  );
}
