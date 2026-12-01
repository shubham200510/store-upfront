import { motion, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowUpRight, Check, ScanLine, Store } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { SITE_ORIGIN } from '@/lib/pageSeo';
import { getStorefrontUrl } from '@/lib/qr';
import type { ProductReelContent } from './reelContent';

function previewCover(url: string): string {
  if (!url.startsWith('https://images.unsplash.com/')) return url;
  const image = new URL(url);
  image.searchParams.set('w', '480');
  image.searchParams.set('q', '75');
  return image.href;
}

export interface ReelSceneProps {
  content: ProductReelContent;
  time: MotionValue<number>;
  reducedMotion: boolean;
}

export function ReelScanScene({ content, time, reducedMotion }: ReelSceneProps) {
  const [failed, setFailed] = useState(false);
  const beamY = useTransform(time, [0, 350, 1400, 2700], [4, 4, 72, 5]);
  const beamOpacity = useTransform(time, [0, 350, 2200, 2900], [0, 1, 1, 0]);
  const phoneY = useTransform(time, [0, 750, 1600], [14, 14, 0]);
  const phoneOpacity = useTransform(time, [0, 750, 1550], [0.55, 0.55, 1]);
  const openOpacity = useTransform(time, [700, 1750], [0.2, 1]);

  return (
    <div className="grid grid-cols-[minmax(0,0.83fr)_minmax(0,1fr)] items-center gap-2.5 sm:gap-4">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[10px] font-bold text-cyan-200 sm:text-xs">
          <ScanLine size={15} className="shrink-0" aria-hidden="true" /> Scan the counter QR
        </p>
        <div className="mx-auto mt-2 w-fit max-w-full rounded-xl border border-cyan-100 bg-white p-1.5 text-center text-slate-900 shadow-[0_5px_0_#A7D9E6] sm:ml-2 sm:p-2">
          <p className="text-[9px] font-bold text-blue-900 sm:text-[10px]">{content.qrLabel}</p>
          <div className="relative overflow-hidden rounded-sm">
            <QRCodeSVG value={getStorefrontUrl(content.slug, SITE_ORIGIN)} title={`Storefront QR for ${content.businessName}`}
              size={82} marginSize={4} className="mx-auto h-auto max-w-full" />
            {!reducedMotion && <motion.span aria-hidden="true" data-reel-laser className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-cyan-500 shadow-[0_0_8px_#06b6d4]"
              style={{ y: beamY, opacity: beamOpacity }} />}
          </div>
          <p className="text-[9px] font-bold sm:text-[10px]">Open storefront</p>
        </div>
        <motion.p className="mt-4 flex items-center gap-1 text-[10px] font-semibold text-emerald-200 sm:text-xs"
          style={reducedMotion ? undefined : { opacity: openOpacity }}>
          <Check size={13} className="shrink-0" aria-hidden="true" /> Storefront opened
        </motion.p>
      </div>
      <motion.div className="mx-auto w-full max-w-[175px] overflow-hidden rounded-[21px] border-[4px] border-slate-600 bg-white text-slate-900 shadow-lg shadow-black/30 sm:rounded-[25px]"
        style={reducedMotion ? undefined : { y: phoneY, opacity: phoneOpacity }}>
        <div className="flex items-center justify-between px-2 py-1.5">
          <Store size={11} className="text-indigo-700" aria-hidden="true" />
          <span className="h-2 w-8 rounded-full bg-slate-900" aria-hidden="true" />
          <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
        </div>
        <div className="grid h-[4.5rem] place-items-center overflow-hidden bg-indigo-100 text-indigo-700 sm:h-[5.5rem]">
          {content.cover && !failed
            ? <img src={previewCover(content.cover)} alt="" width={240} height={120} loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-cover" />
            : <Store size={24} aria-hidden="true" />}
        </div>
        <div className="p-1.5 sm:p-2">
          <p className="break-words text-[10px] font-bold leading-tight sm:text-xs">{content.businessName}</p>
          <div className="mt-1.5 rounded-md border border-slate-200 bg-[#F6F7F9] p-1.5 text-[9px] leading-tight text-slate-700 sm:text-[10px]">{content.itemName}</div>
          <div className="mt-1.5 flex items-center justify-between gap-1 rounded-md bg-indigo-700 px-1.5 py-1.5 text-[9px] font-semibold text-white sm:text-[10px]">
            Browse storefront <ArrowUpRight size={11} className="shrink-0" aria-hidden="true" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
