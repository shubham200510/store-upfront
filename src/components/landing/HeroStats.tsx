import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { Building2, Compass, Receipt, Wallet } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { pricingPlans } from '@/config/pricing';
import { landingDemos } from './landingContent';

const metrics = [
  { value: landingDemos.length, prefix: '', suffix: '', label: 'Business categories', Icon: Building2 },
  { value: 0, prefix: '', suffix: '%', label: 'Order commission', Icon: Receipt },
  { value: 5, prefix: '', suffix: '', label: 'Interactive previews', Icon: Compass },
  { value: Math.round(pricingPlans[0].prices.annual.amount / 365), prefix: '≈₹', suffix: '/day', label: 'Annual Starter rate', Icon: Wallet },
] as const;

function Stat({ value, prefix, suffix, label, Icon }: (typeof metrics)[number]) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true });
  const reduceMotion = useReducedMotion();
  const count = useMotionValue(value);
  const display = useTransform(count, amount => `${prefix}${Math.round(amount)}${suffix}`);

  useEffect(() => {
    if (!seen || reduceMotion || value === 0) return;
    count.set(0);
    const playback = animate(count, value, { duration: 0.9, ease: 'easeOut' });
    return () => playback.stop();
  }, [count, reduceMotion, seen, value]);

  return (
    <div ref={ref} className="min-w-0 border-t border-white/10 px-3 pb-4 pt-4 sm:px-6 sm:pb-6 sm:pt-5">
      <dt className="mt-1 text-xs leading-snug text-slate-300 sm:text-sm">{label}</dt>
      <dd className="mt-1 flex items-center gap-2 text-lg font-bold tracking-tight text-white sm:text-2xl">
        <Icon size={17} className="shrink-0 text-cyan-300" aria-hidden="true" />
        <span className="sr-only">{prefix}{value}{suffix}</span>
        {reduceMotion ? <span aria-hidden="true">{prefix}{value}{suffix}</span> : <motion.span aria-hidden="true">{display}</motion.span>}
      </dd>
    </div>
  );
}

export function HeroStats() {
  return (
    <div className="landing-container">
      <dl className="grid grid-cols-2 rounded-t-2xl border-x border-white/10 bg-slate-950/35 sm:grid-cols-4">
        {metrics.map(metric => <Stat key={metric.label} {...metric} />)}
      </dl>
    </div>
  );
}
