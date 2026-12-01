import { motion, useReducedMotion } from 'framer-motion';
import { IndianRupee, Package, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/lib/format';
import { getPreviewItemPrice, landingDemos } from '../landingContent';
import { landingPress } from '../motion/landingMotion';

const item = landingDemos.find(demo => demo.category === 'clothing')?.featuredItems[0];

export function OwnerControlWidget() {
  const [inStock, setInStock] = useState(true);
  const [discount, setDiscount] = useState(false);
  const reduceMotion = useReducedMotion();
  const press = reduceMotion ? undefined : landingPress;
  if (!item) return null;
  const regularPrice = getPreviewItemPrice(item);
  const price = discount ? Math.round(regularPrice * 0.9) : regularPrice;

  return (
    <div className="landing-dark overflow-hidden rounded-2xl border border-blue-100 bg-[#0F172A] text-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5">
        <p className="flex items-center gap-1.5 text-xs font-bold">
          <SlidersHorizontal size={15} className="text-blue-300" aria-hidden="true" /> Owner dashboard
        </p>
        <p className="rounded-full bg-blue-400/15 px-2 py-1 text-[10px] font-bold text-blue-200">Catalog preview</p>
      </div>
      <div className="grid gap-3 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-300/20 bg-blue-400/10 p-2.5">
          <div className="flex items-center gap-2">
            <Package size={20} className="shrink-0 text-blue-200" aria-hidden="true" />
            <p className="text-xs font-bold sm:text-sm">{item.name}</p>
          </div>
          <p className="text-xs font-bold tabular-nums sm:text-sm">{formatINR(price)}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <motion.button type="button" aria-pressed={!inStock} onClick={() => setInStock(value => !value)} whileTap={press}
            className="min-h-11 rounded-lg border border-white/15 bg-white/10 px-1.5 text-xs font-bold hover:bg-white/20">
            Toggle stock
          </motion.button>
          <motion.button type="button" aria-pressed={discount} onClick={() => setDiscount(value => !value)} whileTap={press}
            className="inline-flex min-h-11 items-center justify-center gap-1 rounded-lg bg-blue-200 px-1.5 text-xs font-bold text-slate-950 hover:bg-blue-100">
            <IndianRupee size={13} aria-hidden="true" /> Change price
          </motion.button>
        </div>
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
          <span>Storefront preview</span>
          <span className={`rounded-full px-2 py-1 font-bold tabular-nums ${inStock ? 'bg-emerald-400/15 text-emerald-200' : 'bg-rose-400/20 text-rose-100'}`}>
            {inStock ? 'In Stock' : 'Sold Out'} · {formatINR(price)}
          </span>
        </div>
      </div>
    </div>
  );
}
