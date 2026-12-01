import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Building2, Cctv, Coffee, Dumbbell, GraduationCap, Hotel, Martini, Pill, Scissors, Shirt, ShoppingBasket, Sparkles, Stethoscope, Utensils, WashingMachine } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { BusinessCategory } from '@/types/business';
import { landingDemos, showcaseFilters } from './landingContent';
import type { ShowcaseFilter } from './landingContent';
import { CapabilityStrip } from './CapabilityStrip';
import { ActivePill } from './motion/ActivePill';
import { ScrollReveal, STAGGER_DELAY, StaggerContainer, StaggerItem } from './MotionPrimitives';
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

function ShowcaseCard({ demo, index }: { demo: Demo; index: number }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { business } = demo;
  const { Icon, tone } = categoryArt[demo.category];

  return (
    <StaggerItem as="li" lift viewportDelay={(index % 3) * STAGGER_DELAY} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className={`relative isolate flex aspect-[16/7] items-start justify-between gap-2 overflow-hidden bg-gradient-to-br p-3.5 ${tones[tone]}`}>
        {business.cover_image_url && !imageFailed && (
          <img src={business.cover_image_url} alt="" loading="lazy" decoding="async" width={640} height={350}
            onError={() => setImageFailed(true)} className="absolute inset-0 -z-10 size-full object-cover" />
        )}
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/70 bg-white/95 text-blue-800 shadow-sm">
          <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-emerald-900 shadow-sm">
          <span className="size-1.5 rounded-full bg-emerald-600" aria-hidden="true" /> Live demo
        </span>
      </div>
      <div className="flex flex-1 flex-col items-start p-4 sm:p-5">
        <p className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-900">{demo.label}</p>
        <h3 className="mt-2.5 text-lg font-bold leading-tight tracking-[-0.03em] sm:text-xl">{business.name}</h3>
        <p className="mb-2 mt-1.5 text-sm leading-relaxed text-slate-600">{demo.feature}</p>
        <Link to={`/${business.slug}`} aria-label={`Live Demo for ${business.name}`}
          className="mt-auto inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-bold text-blue-700 hover:underline">
          Live Demo <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </StaggerItem>
  );
}

export function CategoryShowcaseGrid() {
  const [filter, setFilter] = useState<ShowcaseFilter>('All 15');
  const reduceMotion = useReducedMotion();
  const visible = filter === 'All 15' ? landingDemos : landingDemos.filter(demo => demo.filters.some(group => group === filter));

  return (
    <div className="bg-white py-12 sm:py-16 lg:py-20">
      <div className="landing-container">
        <ScrollReveal><CapabilityStrip /></ScrollReveal>
        <section id="demos" aria-labelledby="demos-title" className="mt-10 scroll-mt-20 sm:mt-12 lg:mt-16">
          <ScrollReveal>
            <h2 id="demos-title" className="text-3xl font-bold tracking-[-0.045em] sm:text-4xl lg:text-5xl">Explore 15 live storefront demos</h2>
            <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-slate-600 sm:text-base">See how customers shop, order or book with a storefront built for your category.</p>
          </ScrollReveal>
          <div role="group" aria-label="Filter storefront demos" className="mb-6 mt-6 flex flex-wrap gap-2 sm:mt-8">
            {showcaseFilters.map(option => (
              <motion.button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)} whileTap={reduceMotion ? undefined : landingPress}
                className="relative isolate min-h-11 rounded-full border border-gray-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-blue-300 aria-pressed:border-blue-300 aria-pressed:text-blue-900 sm:px-4 sm:text-sm">
                {filter === option && <ActivePill id="landing-showcase-filter" className="bg-blue-100" />}
                {option}
              </motion.button>
            ))}
          </div>
          <p role="status" className="sr-only">{visible.length} storefront demos</p>
          <StaggerContainer as="ul" label="Storefront demos" trigger="items" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {visible.map((demo, index) => <ShowcaseCard key={demo.category} demo={demo} index={index} />)}
          </StaggerContainer>
        </section>
      </div>
    </div>
  );
}
