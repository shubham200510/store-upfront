import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Store } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { landingDemos, showcaseFilters } from './landingContent';
import type { ShowcaseFilter } from './landingContent';
import { ActivePill } from './motion/ActivePill';
import { LandingReveal } from './motion/LandingReveal';
import { landingPress } from './motion/landingMotion';

type Demo = (typeof landingDemos)[number];

function ShowcaseCard({ demo }: { demo: Demo }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { business } = demo;

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white">
      <div className="grid aspect-video place-items-center overflow-hidden border-b border-zinc-200 bg-[#FAFAFA] text-zinc-500">
        {business.cover_image_url && !imageFailed
          ? <img src={business.cover_image_url} alt="" loading="lazy" decoding="async" width={640} height={360} onError={() => setImageFailed(true)} className="size-full min-h-0 object-cover" />
          : <Store size={26} strokeWidth={1.5} aria-hidden="true" />}
      </div>
      <div className="flex flex-1 flex-col items-start p-5">
        <p className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs font-semibold text-zinc-600">{demo.label}</p>
        <h3 className="mt-3 text-lg font-bold leading-tight tracking-[-0.03em]">{business.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{demo.feature}</p>
        <Link to={`/${business.slug}`} aria-label={`Live Demo for ${business.name}`}
          className="mt-auto inline-flex min-h-11 items-center gap-1.5 rounded-sm pt-1 text-sm font-semibold underline-offset-4 hover:underline">
          Live Demo <ArrowRight size={16} aria-hidden="true" />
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
    <section id="demos" aria-labelledby="demos-title" className="landing-container scroll-mt-20 py-20 sm:py-24 lg:py-32">
      <LandingReveal>
        <h2 id="demos-title" className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-5xl">Explore 15 live storefront demos</h2>
        <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-zinc-600 sm:text-base">See how customers shop, order or book with a storefront built for your category.</p>
      </LandingReveal>
      <div role="group" aria-label="Filter storefront demos" className="mb-7 mt-6 flex flex-wrap gap-2 sm:mt-8">
        {showcaseFilters.map(option => (
          <motion.button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)} whileTap={reduceMotion ? undefined : landingPress}
            className="relative isolate min-h-11 rounded-full border border-zinc-200 px-3 text-xs font-semibold text-zinc-600 hover:border-zinc-400 aria-pressed:border-zinc-400 aria-pressed:font-bold aria-pressed:text-[#111111] sm:px-4 sm:text-sm">
            {filter === option && <ActivePill id="landing-showcase-filter" />}
            {option}
          </motion.button>
        ))}
      </div>
      <p role="status" className="sr-only">{visible.length} storefront demos</p>
      <ul aria-label="Storefront demos" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map(demo => <ShowcaseCard key={demo.category} demo={demo} />)}
      </ul>
    </section>
  );
}
