import { motion, useReducedMotion } from 'framer-motion';
import { ScanLine, Star } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { DEMO_STOREFRONTS } from '@/lib/demoData';
import { SITE_ORIGIN } from '@/lib/pageSeo';
import { getGoogleReviewDestination, getStorefrontUrl } from '@/lib/qr';
import { landingPress } from '../motion/landingMotion';

const sample = DEMO_STOREFRONTS['roast-house-cafe'].business;
const storefrontUrl = getStorefrontUrl(sample.slug, SITE_ORIGIN);
const reviewUrl = getGoogleReviewDestination(sample.google_review_url);

export function DualQrStandeeWidget() {
  const [scans, setScans] = useState(142);
  const reduceMotion = useReducedMotion();

  return (
    <div className="rounded-2xl border border-cyan-100 bg-gradient-to-br from-slate-100 via-white to-cyan-50 p-3.5 sm:p-4">
      <div className="mx-auto w-fit max-w-full rounded-xl border border-cyan-300 bg-white/85 p-2.5 shadow-[0_5px_0_#A5F3FC,0_12px_22px_rgba(8,145,178,0.17)]">
        <p className="mb-2 text-center text-[11px] font-bold text-slate-800">Scan at the counter</p>
        <div className="grid grid-cols-2 gap-2">
          <div className="relative grid w-[84px] place-items-center rounded-md border border-slate-200 bg-white p-1 text-center text-[9px] font-bold text-slate-800">
            <QRCodeSVG value={storefrontUrl} title="QR code for the café storefront demo" size={68} marginSize={4} className="max-w-full" />
            <span className="landing-scan-beam pointer-events-none absolute inset-x-1 top-1 h-0.5 rounded-full bg-cyan-400/75 shadow-[0_0_8px_#22D3EE]" aria-hidden="true" />
            Storefront
          </div>
          <div className="grid w-[84px] place-items-center rounded-md border border-dashed border-cyan-300 bg-cyan-50 p-1 text-center text-[9px] font-bold text-slate-800">
            {reviewUrl
              ? <QRCodeSVG value={reviewUrl} title="Direct Google review QR code" size={68} marginSize={4} className="max-w-full" />
              : <span className="grid size-[68px] place-items-center text-cyan-800"><Star size={24} aria-hidden="true" /></span>}
            Google reviews
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-xs font-bold tabular-nums text-cyan-950">+{scans} sample scans this week</p>
        <motion.button type="button" onClick={() => setScans(value => value + 1)} whileTap={reduceMotion ? undefined : landingPress}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-cyan-950 px-2.5 text-xs font-bold text-white hover:bg-cyan-900">
          <ScanLine size={15} aria-hidden="true" /> Simulate scan
        </motion.button>
      </div>
    </div>
  );
}
