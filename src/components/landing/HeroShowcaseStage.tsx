import { ArrowUpRight, CircleDollarSign, Layers3, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { pricingPlans } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { LandingReveal } from './motion/LandingReveal';
import { AutoPlayingProductReel } from './reels/AutoPlayingProductReel';
import { getReelContent } from './reels/reelContent';

const metrics = [
  { label: '0% Commission', Icon: CircleDollarSign, tone: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-100' },
  { label: '15 Live Demos', Icon: Layers3, tone: 'border-cyan-300/30 bg-cyan-400/10 text-cyan-100' },
  { label: `${formatINR(pricingPlans[0].prices.monthly.amount)}/mo`, Icon: Tag, tone: 'border-indigo-300/30 bg-indigo-400/10 text-indigo-100' },
];

export function HeroShowcaseStage() {
  const cafe = getReelContent('cafe');

  return (
    <LandingReveal className="landing-device-stage landing-dark relative min-w-0 overflow-hidden rounded-3xl border border-slate-800 p-3 text-white shadow-2xl shadow-slate-900/25 sm:p-6">
      <div className="mb-3 flex flex-wrap gap-1.5 sm:gap-2">
        {metrics.map(({ label, Icon, tone }) => (
          <span key={label} className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-1.5 text-[10px] font-bold sm:gap-1.5 sm:px-2.5 sm:text-xs ${tone}`}>
            <Icon size={14} className="shrink-0" aria-hidden="true" /> {label}
          </span>
        ))}
      </div>
      <AutoPlayingProductReel mode="cafe" />
      <Link to={`/${cafe.slug}`} className="mt-2 inline-flex min-h-10 items-center gap-1.5 rounded-md px-1 text-xs font-bold text-cyan-100 hover:underline">
        Open café demo <ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </LandingReveal>
  );
}
