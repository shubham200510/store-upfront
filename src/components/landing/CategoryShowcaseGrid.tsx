import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Building2, Cctv, Coffee, Dumbbell, GraduationCap, Hotel, Martini, Pill, Scissors, Shirt, ShoppingBasket, Sparkles, Stethoscope, Utensils, WashingMachine } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { BusinessCategory } from '@/types/business';
import { landingDemos, showcaseFilters } from './landingContent';
import type { ShowcaseFilter } from './landingContent';
import { ActivePill } from './motion/ActivePill';
import { LandingReveal } from './motion/LandingReveal';
import { landingPress } from './motion/landingMotion';

type Demo = (typeof landingDemos)[number];

const tones = {
  cyan: 'from-cyan-300 via-cyan-600 to-blue-950',
  indigo: 'from-indigo-300 via-indigo-600 to-slate-950',
  emerald: 'from-emerald-300 via-teal-600 to-slate-950',
  blue: 'from-blue-300 via-blue-600 to-indigo-950',
};

const categoryArt = {
  cafe: { Icon: Coffee, tone: 'blue' },
  salon: { Icon: Scissors, tone: 'indigo' },
  sweet_shop: { Icon: Utensils, tone: 'indigo' },
  cosmetics: { Icon: Sparkles, tone: 'emerald' },
  gym: { Icon: Dumbbell, tone: 'blue' },
  clothing: { Icon: Shirt, tone: 'cyan' },
  grocery: { Icon: ShoppingBasket, tone: 'emerald' },
  hotel: { Icon: Hotel, tone: 'cyan' },
  clinic: { Icon: Stethoscope, tone: 'cyan' },
  electronics: { Icon: Cctv, tone: 'blue' },
  chemist: { Icon: Pill, tone: 'emerald' },
  bar: { Icon: Martini, tone: 'indigo' },
  dry_cleaner: { Icon: WashingMachine, tone: 'blue' },
  education: { Icon: GraduationCap, tone: 'indigo' },
  real_estate: { Icon: Building2, tone: 'cyan' },
} satisfies Record<BusinessCategory, { Icon: LucideIcon; tone: keyof typeof tones }>;

function ShowcaseCard({ demo }: { demo: Demo }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { business } = demo;
  const { Icon, tone } = categoryArt[demo.category];

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-indigo-300/20 bg-[#0F172A]">
      <div className={`relative isolate overflow-hidden bg-gradient-to-br ${tones[tone]}`}>
        {business.cover_image_url && !imageFailed && (
          <img src={business.cover_image_url} alt="" loading="lazy" decoding="async" width={640} height={360}
            onError={() => setImageFailed(true)} className="absolute inset-0 -z-10 size-full object-cover opacity-75" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#090D16] via-[#090D16]/30 to-[#090D16]/15" aria-hidden="true" />
        <div className="flex aspect-[16/8] flex-col justify-between p-4 sm:p-5">
          <div className="flex items-start justify-between gap-1.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/30 bg-[#0F172A]/85">
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300/45 bg-[#062E27]/95 px-2.5 py-1 text-[10px] font-bold text-emerald-100">
              <span className="size-1.5 rounded-full bg-emerald-300" aria-hidden="true" /> Live demo
            </span>
          </div>
          <div>
            <p className="text-xs font-bold text-cyan-100">{demo.label}</p>
            <h3 className="mt-0.5 text-lg font-bold leading-tight tracking-[-0.03em] sm:text-xl">{business.name}</h3>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col items-start border-t border-white/10 p-4 sm:p-5">
        <p className="mb-3 text-sm leading-relaxed text-slate-300">{demo.feature}</p>
        <Link to={`/${business.slug}`} aria-label={`Launch live demo for ${business.name}`}
          className="mt-auto inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-3 text-xs font-bold text-white hover:bg-blue-600 sm:text-sm">
          Launch Live Demo <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

export function CategoryShowcaseGrid() {
  const [filter, setFilter] = useState<ShowcaseFilter>('All 15');
  const reduceMotion = useReducedMotion();
  const visible = filter === 'All 15' ? landingDemos : landingDemos.filter(demo => demo.filters.some(group => group === filter));

  return (
    <section id="demos" aria-labelledby="demos-title" className="landing-dark scroll-mt-20 border-y border-white/10 bg-[#090D16] py-16 sm:py-20 lg:py-24">
      <div className="landing-container">
        <LandingReveal>
          <h2 id="demos-title" className="text-3xl font-bold tracking-[-0.045em] sm:text-4xl lg:text-5xl">Explore 15 live storefront demos</h2>
          <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-slate-300 sm:text-base">See how customers shop, order or book with a storefront built for your category.</p>
        </LandingReveal>
        <div role="group" aria-label="Filter storefront demos" className="mb-6 mt-6 flex flex-wrap gap-2 sm:mt-8">
          {showcaseFilters.map(option => (
            <motion.button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)} whileTap={reduceMotion ? undefined : landingPress}
              className="relative isolate min-h-11 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-200 hover:border-indigo-300/50 aria-pressed:border-indigo-300/60 aria-pressed:text-white sm:px-4 sm:text-sm">
              {filter === option && <ActivePill id="landing-showcase-filter" className="bg-indigo-600" />}
              {option}
            </motion.button>
          ))}
        </div>
        <p role="status" className="sr-only">{visible.length} storefront demos</p>
        <ul aria-label="Storefront demos" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {visible.map(demo => <ShowcaseCard key={demo.category} demo={demo} />)}
        </ul>
      </div>
    </section>
  );
}
