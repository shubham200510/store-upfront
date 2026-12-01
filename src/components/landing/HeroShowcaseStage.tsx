import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, LayoutGrid, MessageCircle, Package, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '@/lib/format';
import { AcrylicStandee } from './AcrylicStandee';
import { getPreviewItemPrice, landingDemos } from './landingContent';
import { LandingReveal } from './motion/LandingReveal';
import { landingTransition } from './motion/landingMotion';

type PreviewItem = (typeof landingDemos)[number]['featuredItems'][number];

function OwnerWorkspace({ item, inStock, onToggle }: { item: PreviewItem; inStock: boolean; onToggle: () => void }) {
  return (
    <div className="relative min-w-0 rounded-xl border border-slate-200 bg-[#F6F7F9] text-slate-900 shadow-lg shadow-slate-950/25">
      <div className="flex items-center gap-1.5 border-b border-slate-200 bg-white px-2 py-2 rounded-t-xl sm:px-3">
        <LayoutGrid size={13} className="shrink-0 text-blue-700" aria-hidden="true" />
        <p className="text-[10px] font-bold sm:text-xs">Owner control</p>
      </div>
      <div className="p-2 sm:p-3">
        <p className="flex items-center gap-1 text-[9px] font-semibold text-slate-500 sm:text-[10px]">
          <Package size={11} aria-hidden="true" /> Catalog
        </p>
        <div className="mt-1.5 rounded-lg border border-gray-200 bg-white p-1.5 sm:p-2.5">
          <p className="truncate text-[10px] font-bold sm:text-xs">{item.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] tabular-nums sm:text-[11px]">
            <span>{formatINR(getPreviewItemPrice(item))}</span>
            <span className={inStock ? 'font-bold text-emerald-800' : 'font-bold text-slate-600'}>{inStock ? 'In stock' : 'Sold out'}</span>
          </div>
          <button type="button" aria-pressed={!inStock} onClick={onToggle}
            className="mt-1 inline-flex min-h-8 items-center rounded-md text-left text-[10px] font-bold text-blue-700 hover:underline sm:text-xs">
            Toggle availability
          </button>
        </div>
      </div>
    </div>
  );
}

function CustomerScreen({ demo, item, inStock, onAdd }: { demo: (typeof landingDemos)[number]; item: PreviewItem; inStock: boolean; onAdd: () => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { business } = demo;

  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-[22px] border-[4px] border-slate-700 bg-white text-slate-900 shadow-xl shadow-slate-950/40 sm:rounded-[28px] sm:border-[5px]">
      <div className="flex items-center justify-between gap-1 px-2 py-1.5 sm:px-3">
        <Smartphone size={12} className="shrink-0 text-blue-700" aria-hidden="true" />
        <span className="h-2 w-10 rounded-full bg-slate-900" aria-hidden="true" />
        <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
      </div>
      <div className="h-16 overflow-hidden bg-blue-100 sm:h-24">
        {business.cover_image_url && !imageFailed && (
          <img src={business.cover_image_url} alt="" width={360} height={170}
            onError={() => setImageFailed(true)} className="size-full object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2 sm:gap-2 sm:p-3">
        <p className="text-[11px] font-bold leading-tight tracking-tight sm:text-base">{business.name}</p>
        <p className="text-[9px] text-slate-600 sm:text-[11px]">Table 04 · QR menu</p>
        <div className="mt-0.5 grid min-h-[4rem] content-center rounded-md border border-gray-200 bg-[#F6F7F9] p-1.5 sm:p-2">
          <p className="text-[9px] font-semibold leading-tight sm:text-[11px]">{item.name}</p>
          <p className="mt-0.5 text-[10px] font-bold tabular-nums sm:text-xs">{formatINR(getPreviewItemPrice(item))}</p>
        </div>
        <button type="button" onClick={onAdd} disabled={!inStock} className="mt-auto flex min-h-10 w-full items-center justify-center gap-1 rounded-md bg-emerald-700 px-1 text-[9px] font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 sm:text-[11px]">
          <MessageCircle size={13} className="hidden shrink-0 sm:block" aria-hidden="true" />
          {inStock ? 'Preview cart' : 'Sold out'}
        </button>
      </div>
    </div>
  );
}

const cafe = landingDemos.find(demo => demo.category === 'cafe');
const item = cafe?.featuredItems[0];

export function HeroShowcaseStage() {
  const [inStock, setInStock] = useState(true);
  const [showOrder, setShowOrder] = useState(false);
  const reduceMotion = useReducedMotion();
  if (!cafe || !item) return null;
  const cafeItem = item;

  function toggleAvailability() {
    setInStock(value => !value);
    setShowOrder(false);
  }

  return (
    <LandingReveal className="landing-device-stage relative min-w-0 overflow-hidden rounded-[1.75rem] border border-slate-700 px-3 py-4 text-white shadow-xl shadow-slate-900/15 sm:px-6 sm:py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-5">
        <p className="text-xs font-bold text-white sm:text-sm">Storefront in action</p>
        <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-2 py-1 text-[9px] font-bold text-emerald-200 sm:text-xs">
          <span className="size-1.5 rounded-full bg-emerald-300" aria-hidden="true" /> Sync preview
        </span>
      </div>
      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,0.9fr)] items-start gap-2.5 sm:gap-4">
        <div className="min-w-0">
          <OwnerWorkspace item={cafeItem} inStock={inStock} onToggle={toggleAvailability} />
          <div className="mt-3 flex flex-wrap items-end gap-2 sm:mt-4 sm:gap-3">
            <AcrylicStandee slug={cafe.business.slug} />
            <Link to={`/${cafe.business.slug}`} className="inline-flex min-h-8 items-center gap-1 rounded-md text-[10px] font-semibold text-blue-100 hover:underline sm:min-h-10 sm:text-xs">
              Open café demo <ArrowUpRight size={12} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <CustomerScreen demo={cafe} item={cafeItem} inStock={inStock} onAdd={() => setShowOrder(true)} />
      </div>
      <div className="mt-4 min-h-[3rem]" aria-live="polite">
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={showOrder ? 'order' : 'idle'} initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { ...landingTransition, duration: 0.22 }}
            className="flex min-h-12 items-center gap-2 rounded-lg border border-emerald-400/30 bg-slate-950/90 px-2.5 py-2 text-[10px] font-semibold text-emerald-100 sm:text-xs">
            {showOrder ? <Check size={16} className="shrink-0" aria-hidden="true" /> : <MessageCircle size={16} className="shrink-0" aria-hidden="true" />}
            {showOrder ? `Sample order ready · Table 04 · ${formatINR(getPreviewItemPrice(cafeItem))} · ₹0 order fee` : 'Try the cart to preview the WhatsApp order slip.'}
          </motion.div>
        </AnimatePresence>
      </div>
    </LandingReveal>
  );
}
