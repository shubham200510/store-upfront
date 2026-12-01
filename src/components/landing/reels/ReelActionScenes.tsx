import { motion, useTransform } from 'framer-motion';
import { Check, MessageCircle, MousePointer2, Plus, ReceiptText, ShoppingBag, Star } from 'lucide-react';
import { SCENE_MS } from './reelContent';
import type { ReelSceneProps } from './ReelScanScene';

const choiceStart = SCENE_MS;
const tapTime = SCENE_MS + 1500;

export function ReelChoiceScene({ content, time, reducedMotion }: ReelSceneProps) {
  const x = useTransform(time, [choiceStart, choiceStart + 1190, tapTime, tapTime + 1200], [105, 7, 7, 23]);
  const y = useTransform(time, [choiceStart, choiceStart + 1190, tapTime, tapTime + 1200], [48, 2, 2, 17]);
  const scale = useTransform(time, [tapTime - 180, tapTime, tapTime + 180], [1, 0.78, 1]);
  const count = useTransform(time, (value): string => value >= tapTime ? '1' : '0');
  const check = useTransform(time, [tapTime - 150, tapTime + 210], [0, 1]);
  const highlight = useTransform(time, [tapTime - 150, tapTime + 210], ['rgba(79, 70, 229, 0.1)', 'rgba(79, 70, 229, 0.38)']);

  return (
    <div className="rounded-xl border border-slate-600/80 bg-slate-900/95 p-2.5 sm:p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold text-cyan-200 sm:text-xs">{content.businessName}</p>
          <p className="mt-0.5 text-sm font-bold leading-tight text-white sm:text-base">{content.action}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-lg border border-indigo-300/25 bg-indigo-500/15 px-1.5 py-1 text-xs font-bold text-indigo-100 sm:px-2">
          <ShoppingBag size={14} aria-hidden="true" />
          <span className="sr-only">Items selected</span>
          <motion.span className="tabular-nums" data-reel-count>{count}</motion.span>
        </div>
      </div>
      <p className="mt-2 text-[10px] leading-snug text-slate-300 sm:text-xs">{content.itemName}</p>
      <div className="mt-2.5 grid gap-1.5">
        <motion.div className="relative flex min-h-11 items-center justify-between gap-1.5 rounded-lg border border-indigo-300/40 px-2 py-1 text-[11px] font-bold text-indigo-50 sm:px-2.5 sm:text-xs"
          style={reducedMotion ? undefined : { backgroundColor: highlight }}>
          {content.choice}
          <span className="relative grid size-5 shrink-0 place-items-center rounded-md bg-indigo-500">
            <Plus size={13} aria-hidden="true" />
            <motion.span aria-hidden="true" style={{ opacity: check }} className="absolute inset-0 grid place-items-center rounded-md bg-emerald-700 text-white">
              <Check size={13} />
            </motion.span>
            {!reducedMotion && <motion.span aria-hidden="true" data-reel-cursor className="pointer-events-none absolute left-2 top-2 z-10 text-white drop-shadow-[0_2px_3px_#020617]"
              style={{ x, y, scale }}><MousePointer2 size={24} fill="#111827" strokeWidth={2.2} /></motion.span>}
          </span>
        </motion.div>
        <div className="flex min-h-11 items-center justify-between gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 sm:px-2.5 sm:text-xs">
          {content.alternate} <Plus size={14} className="shrink-0 text-slate-300" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export function ReelSummaryScene({ content, time, reducedMotion }: ReelSceneProps) {
  const opacity = useTransform(time, [SCENE_MS * 2 + 240, SCENE_MS * 2 + 780], [0.42, 1]);
  const y = useTransform(time, [SCENE_MS * 2 + 240, SCENE_MS * 2 + 780], [8, 0]);

  return (
    <div className="grid gap-2">
      <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-900 sm:p-3">
        <div className="flex items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-800"><MessageCircle size={16} aria-hidden="true" /></span>
          <div>
            <p className="text-[10px] font-semibold text-emerald-800">WhatsApp draft</p>
            <p className="text-xs font-bold sm:text-sm">{content.ticket}</p>
          </div>
        </div>
        <dl className="mt-2 grid gap-1 border-y border-slate-200 py-1.5 text-[10px] leading-snug text-slate-700 sm:text-xs">
          <div className="flex items-baseline justify-between gap-1"><dt>Selection</dt><dd className="text-right font-bold">{content.choice}</dd></div>
          <div className="flex items-baseline justify-between gap-1"><dt>Details</dt><dd className="text-right font-semibold">{content.context}</dd></div>
          {content.price && <div className="flex items-baseline justify-between gap-1"><dt>Sample total</dt><dd className="shrink-0 font-bold tabular-nums">{content.price}</dd></div>}
        </dl>
        <p className="mt-2 flex items-center gap-1.5 text-[10px] font-bold text-emerald-800 sm:text-xs"><ReceiptText size={14} aria-hidden="true" /> ₹0 platform commission</p>
      </div>
      <motion.div className="flex items-center gap-2 rounded-lg border border-cyan-300/30 bg-slate-900 px-2.5 py-2 text-cyan-100"
        style={reducedMotion ? undefined : { opacity, y }}>
        <Star size={17} className="shrink-0 text-cyan-200" aria-hidden="true" />
        <div>
          <p className="text-[10px] font-bold sm:text-xs">Direct Google Review Link</p>
          <p className="mt-0.5 text-[10px] leading-tight text-slate-300">The same review link for every customer</p>
        </div>
      </motion.div>
    </div>
  );
}
