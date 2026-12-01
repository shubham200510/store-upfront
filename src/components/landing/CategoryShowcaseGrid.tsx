import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Store } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { landingDemos, showcaseFilters } from './landingContent';
import type { ShowcaseFilter } from './landingContent';

type Demo = (typeof landingDemos)[number];

function ShowcaseCard({ demo }: { demo: Demo }) {
  const [imageFailed, setImageFailed] = useState(false);
  const reduceMotion = useReducedMotion();
  const { business, theme } = demo;

  return (
    <motion.li
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.16 }}
      className="group overflow-hidden rounded-xl border border-[#E5E1D8] bg-white motion-safe:transition-shadow motion-safe:hover:shadow-[0_8px_22px_rgba(36,39,28,0.08)]"
    >
      <div className="relative isolate grid h-32 place-items-center overflow-hidden border-b border-[#E5E1D8] sm:h-36"
        style={{ background: theme.background, color: theme.text }}>
        <Store size={32} strokeWidth={1.25} aria-hidden="true" />
        {business.cover_image_url && !imageFailed && <img src={business.cover_image_url} alt="" loading="lazy" width={500} height={192}
          onError={() => setImageFailed(true)} className="absolute inset-0 size-full object-cover" />}
        <div className="absolute bottom-2.5 left-3 rounded-full border border-white/60 bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-bold text-[#303B34]">
          {demo.label}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-b border-[#EFEBE3] px-3.5 py-2">
        <span className="text-[11px] font-medium text-[#51594D]">{business.city}</span>
        <div className="flex items-center gap-1" aria-label="Template colors" role="img">
          {[theme.background, theme.text, theme.accent].map((color, index) => (
            <span key={index} className="size-3 rounded-full border border-black/15" style={{ background: color }} />
          ))}
        </div>
      </div>
      <div className="p-3.5 sm:p-4">
        <h3 className="break-words [font-family:var(--landing-sans)] text-base font-bold leading-tight tracking-tight sm:text-lg">{business.name}</h3>
        <p className="mt-1.5 min-h-[2.5em] text-sm leading-snug text-[#555C51]">{demo.feature}</p>
        <Link to={`/${business.slug}`} aria-label={`Open Live Demo for ${business.name}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-bold text-[#146348] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          Open Live Demo <ArrowUpRight size={16} className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </motion.li>
  );
}

export function CategoryShowcaseGrid() {
  const [filter, setFilter] = useState<ShowcaseFilter>('All 15');
  const reduceMotion = useReducedMotion();
  const visible = filter === 'All 15' ? landingDemos : landingDemos.filter(demo => demo.filters.some(group => group === filter));

  return (
    <section id="demos" aria-labelledby="demos-title" className="mx-auto max-w-[1280px] scroll-mt-28 px-4 py-12 sm:px-7 sm:py-16 lg:scroll-mt-24 lg:px-10">
      <ScrollReveal>
        <h2 id="demos-title" className="[font-family:var(--landing-display)] text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Explore 15 live storefront demos</h2>
        <p className="mt-2.5 max-w-[57ch] text-sm leading-relaxed text-[#53584F] sm:text-base">Open a storefront to see how customers order, book or enquire in your category.</p>
        <div role="group" aria-label="Filter storefront demos" className="mt-5 flex flex-wrap gap-2 sm:mt-6">
          {showcaseFilters.map(option => (
            <button key={option} type="button" aria-pressed={option === filter} onClick={() => setFilter(option)}
              className="min-h-10 rounded-full border border-[#DFDCD2] bg-white px-3 text-xs font-semibold text-[#40463B] hover:border-[#397059] aria-pressed:border-[#146348] aria-pressed:bg-[#E8F2E9] aria-pressed:text-[#14513D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146348] sm:text-sm">
              {option}
            </button>
          ))}
        </div>
      </ScrollReveal>
      <p role="status" className="sr-only">{visible.length} storefront demos</p>
      <motion.ul key={filter} aria-label="Storefront demos" className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3"
        initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}>
        {visible.map(demo => <ShowcaseCard key={demo.category} demo={demo} />)}
      </motion.ul>
    </section>
  );
}
