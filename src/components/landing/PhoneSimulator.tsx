import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, MessageCircle, Store } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '@/lib/format';
import { landingDemos } from './landingContent';
import { ActivePill } from './motion/ActivePill';
import { landingPress, landingTransition } from './motion/landingMotion';

const previewOptions = [
  { category: 'cafe', label: 'Cafe', items: 'From the menu', action: 'order' },
  { category: 'salon', label: 'Salon', items: 'Services', action: 'booking' },
  { category: 'clinic', label: 'Clinic', items: 'Consultations', action: 'appointment' },
  { category: 'education', label: 'Coaching', items: 'Courses', action: 'inquiry' },
  { category: 'real_estate', label: 'Real Estate', items: 'Listings', action: 'inquiry' },
] as const;

type Demo = (typeof landingDemos)[number];
type PreviewOption = (typeof previewOptions)[number];

function PhoneScreen({ demo, option }: { demo: Demo; option: PreviewOption }) {
  const [confirmed, setConfirmed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const reduceMotion = useReducedMotion();
  const { business, featuredItems } = demo;

  return (
    <div className="relative pb-4 pt-7">
      <div className="grid h-28 place-items-center overflow-hidden bg-[#FAFAFA] text-zinc-500">
        {business.cover_image_url && !imageFailed
          ? <img src={business.cover_image_url} alt="" width={400} height={148} onError={() => setImageFailed(true)} className="size-full object-cover" />
          : <Store size={26} strokeWidth={1.5} aria-hidden="true" />}
      </div>
      <div className="px-4">
        <div className="flex min-h-[4.75rem] flex-col justify-center border-b border-zinc-200 py-2">
          <h3 className="text-[17px] font-bold leading-tight tracking-[-0.03em]">{business.name}</h3>
          {business.city && <p className="mt-0.5 text-[11px] text-zinc-600">{business.city}</p>}
        </div>
        <p className="mt-3 text-[11px] font-semibold">{option.items}</p>
        <ul className="mt-1 min-h-[5.5rem] divide-y divide-zinc-200">
          {featuredItems.map(item => (
            <li key={item.id} className="flex min-h-11 items-center justify-between gap-2 py-1.5 text-[11px]">
              <span className="font-medium leading-snug">{item.name}</span>
              <span className="shrink-0 font-semibold tabular-nums">{formatINR(item.metadata.variants?.[0]?.price ?? item.price)}</span>
            </li>
          ))}
        </ul>
        <motion.button type="button" onClick={() => setConfirmed(true)} whileTap={reduceMotion ? undefined : landingPress}
          className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[#059669] px-2 text-[11px] font-semibold text-[#111111] hover:bg-zinc-50">
          {confirmed ? <Check size={14} className="text-[#059669]" aria-hidden="true" /> : <MessageCircle size={14} className="text-[#059669]" aria-hidden="true" />}
          <span aria-live="polite">{confirmed ? 'WhatsApp preview ready' : `Preview WhatsApp ${option.action}`}</span>
        </motion.button>
      </div>
    </div>
  );
}

export function PhoneSimulator() {
  const [selected, setSelected] = useState<PreviewOption>(previewOptions[0]);
  const reduceMotion = useReducedMotion();
  const demo = landingDemos.find(entry => entry.category === selected.category);
  if (!demo) return null;

  return (
    <section aria-labelledby="phone-preview-title" className="min-w-0 rounded-2xl border border-zinc-200 bg-[#FAFAFA] px-3 py-5 sm:px-5 sm:py-6">
      <h2 id="phone-preview-title" className="text-center text-sm font-semibold">Live storefront preview</h2>
      <div role="group" aria-label="Storefront preview categories" className="mb-5 mt-3 flex flex-wrap justify-center gap-1 sm:gap-1.5">
        {previewOptions.map(option => (
          <motion.button key={option.category} type="button" aria-pressed={option.category === selected.category} onClick={() => setSelected(option)}
            whileTap={reduceMotion ? undefined : landingPress} className="relative isolate min-h-10 whitespace-nowrap rounded-full border border-zinc-200 px-2 text-[11px] font-semibold text-zinc-600 hover:border-zinc-400 aria-pressed:border-zinc-400 aria-pressed:font-bold aria-pressed:text-[#111111] sm:px-2.5">
            {option.category === selected.category && <ActivePill id="landing-phone-category" />}
            {option.label}
          </motion.button>
        ))}
      </div>
      <div className="relative mx-auto max-w-[260px] overflow-hidden rounded-[36px] border-[6px] border-zinc-900 bg-white shadow-xl">
        <span className="pointer-events-none absolute left-1/2 top-2 z-10 h-3.5 w-16 -translate-x-1/2 rounded-full bg-zinc-900" aria-hidden="true" />
        <div className="min-h-[405px]">
          <AnimatePresence initial={false} mode="wait">
            <motion.div key={demo.business.slug} initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }} transition={reduceMotion ? { duration: 0 } : landingTransition}>
              <PhoneScreen demo={demo} option={selected} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-2 flex justify-center">
        <Link to={`/${demo.business.slug}`} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-semibold hover:underline" aria-label={`Open full demo for ${demo.business.name}`}>
          Open full demo <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
