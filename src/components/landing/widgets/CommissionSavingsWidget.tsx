import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, IndianRupee, Wallet } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/lib/format';
import { landingTransition } from '../motion/landingMotion';

const exampleFee = 28;

export function CommissionSavingsWidget() {
  const [amount, setAmount] = useState(1000);
  const reduceMotion = useReducedMotion();
  const saved = amount * exampleFee / 100;

  return (
    <div className="grid gap-3 rounded-2xl border border-blue-100 bg-gradient-to-br from-[#F4F7FB] to-white p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="example-order" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <IndianRupee size={15} className="text-blue-700" aria-hidden="true" /> Example order
        </label>
        <output htmlFor="example-order" className="text-sm font-bold tabular-nums text-[#0F172A]">{formatINR(amount)}</output>
      </div>
      <input id="example-order" type="range" min="300" max="3000" step="50" value={amount} aria-valuetext={formatINR(amount)}
        onChange={event => setAmount(event.currentTarget.valueAsNumber)} className="h-7 w-full cursor-pointer accent-blue-600" />
      <div className="grid gap-2 border-t border-blue-100 pt-3 text-xs">
        <div className="flex justify-between gap-1.5 font-semibold">
          <span>Example marketplace fee</span><span className="shrink-0 tabular-nums text-rose-700">−{formatINR(saved)} (28%)</span>
        </div>
        <div className="flex h-2.5 justify-end overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
          <motion.div className="h-full w-[28%] origin-right bg-rose-400" initial={reduceMotion ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }}
            viewport={{ once: true }} transition={reduceMotion ? { duration: 0 } : landingTransition} />
        </div>
        <div className="mt-1 flex justify-between gap-1.5 font-semibold">
          <span>Local Growth Kit</span><span className="shrink-0 text-emerald-800">0% order fee</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-emerald-100" aria-hidden="true">
          <motion.div className="h-full origin-left rounded-full bg-emerald-500" initial={reduceMotion ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }}
            viewport={{ once: true }} transition={reduceMotion ? { duration: 0 } : landingTransition} />
        </div>
      </div>
      <output htmlFor="example-order" className="flex w-fit items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1.5 text-xs font-bold tabular-nums text-emerald-900">
        <Wallet size={15} aria-hidden="true" /> {formatINR(saved)} example fee avoided
      </output>
      <p className="text-[11px] leading-snug text-slate-600">Illustrative comparison using a 28% marketplace fee. Other costs may apply.</p>
    </div>
  );
}
