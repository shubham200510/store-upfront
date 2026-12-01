import { motion, useReducedMotion } from 'framer-motion';
import { MessageCircle, Sparkles, Star } from 'lucide-react';
import { PhoneSimulator } from './PhoneSimulator';

export function HeroShowcaseStage() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="landing-stage relative min-w-0 rounded-3xl border border-indigo-300/20 px-2 pb-3 pt-4 sm:px-4 sm:pt-5">
      <PhoneSimulator />
      <div className="grid grid-cols-2 gap-2 pt-1 xl:block">
        <motion.div className="hero-sample-card flex min-w-0 items-center gap-2.5 rounded-xl border border-emerald-400/30 px-2.5 py-2.5 sm:px-3.5 xl:absolute xl:left-3 xl:top-[31%] xl:z-10"
          animate={reduceMotion ? undefined : { y: [0, -6, 0] }} transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}>
          <MessageCircle size={19} className="hidden shrink-0 text-emerald-300 sm:block" aria-hidden="true" />
          <div>
            <p className="text-[10px] font-semibold text-emerald-300">Sample order</p>
            <p className="mt-0.5 text-xs font-bold tabular-nums sm:text-sm">New order ₹640</p>
            <p className="mt-0.5 text-[10px] leading-tight text-slate-300">0% commission fee</p>
          </div>
        </motion.div>
        <motion.div className="hero-sample-card flex min-w-0 items-center gap-2.5 rounded-xl border border-cyan-300/30 px-2.5 py-2.5 sm:px-3.5 xl:absolute xl:bottom-[15%] xl:right-3 xl:z-10"
          animate={reduceMotion ? undefined : { y: [0, 5, 0] }} transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}>
          <div aria-hidden="true" className="relative hidden shrink-0 sm:block">
            <Star size={19} fill="currentColor" className="text-cyan-200" />
            <Sparkles size={12} className="landing-rating-spark absolute -right-2 -top-2 text-indigo-200" />
          </div>
          <div>
            <p className="text-[10px] font-semibold text-cyan-200">Sample rating</p>
            <p className="mt-0.5 text-xs font-bold sm:text-sm">4.9 ★ Google</p>
            <p className="mt-0.5 text-[10px] leading-tight text-slate-300">Direct review link</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
