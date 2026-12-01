import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Check, MessageCircle, QrCode, ScanLine } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { pricingPlans } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { landingDemos, startShopUrl } from './landingContent';

const previewOptions = [
  { category: 'cafe', label: 'Cafe', action: 'Table order', detail: 'Menu picks, quantity and table number' },
  { category: 'salon', label: 'Salon', action: 'Appointment', detail: 'Selected service and preferred appointment' },
  { category: 'clinic', label: 'Clinic', action: 'Consultation', detail: 'Requested consultation and preferred time' },
  { category: 'real_estate', label: 'Real Estate', action: 'Site visit', detail: 'Selected configuration and visit time' },
  { category: 'education', label: 'Coaching', action: 'Demo class', detail: 'Selected course, batch and inquiry details' },
] as const;

type Demo = (typeof landingDemos)[number];
type PreviewOption = (typeof previewOptions)[number];

function PhoneScreen({ demo, option }: { demo: Demo; option: PreviewOption }) {
  const [scanned, setScanned] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const { theme, business, featuredItem } = demo;
  const price = featuredItem?.metadata.variants?.[0]?.price ?? featuredItem?.price;

  return (
    <div className="grid w-full min-w-0 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.77fr)] lg:gap-3.5">
      <div className="mx-auto w-full max-w-[248px] rounded-[2rem] border border-[#282B28] bg-[#181D19] p-1.5 shadow-[0_14px_28px_rgba(26,36,28,0.18)]">
        <div className="relative overflow-hidden rounded-[1.65rem]" style={{ background: theme.background, color: theme.text, fontFamily: theme.bodyFont }}>
          <span aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-3.5 w-16 -translate-x-1/2 rounded-full bg-[#181D19]" />
          <div className="relative h-[104px] overflow-hidden" style={{ background: theme.accent }}>
            {business.cover_image_url && !imageFailed && (
              <img src={business.cover_image_url} alt="" width={236} height={104} onError={() => setImageFailed(true)} className="size-full object-cover" />
            )}
            <span className="absolute bottom-2 left-2.5 rounded-full border border-white/50 bg-[#1C2921]/90 px-2 py-0.5 text-[9px] font-semibold text-white">
              {option.label} storefront
            </span>
          </div>
          <div className="px-3 pb-3 pt-2.5">
            <p className="text-balance text-[20px] font-bold leading-none" style={{ fontFamily: theme.headingFont }}>{business.name}</p>
            {business.city && <p className="mt-1 text-[10px]" style={{ color: theme.mutedText }}>{business.city}</p>}
            {featuredItem && price !== undefined && <div className="mt-2.5 flex min-h-[49px] items-center justify-between gap-2 rounded-lg border px-2.5 py-2" style={{ background: theme.surface, borderColor: theme.border }}>
              <p className="line-clamp-2 text-[10px] font-semibold leading-tight">{featuredItem.name}</p>
              <p className="shrink-0 tabular-nums text-[11px] font-bold">{formatINR(price)}</p>
            </div>}
            <button type="button" onClick={() => setScanned(true)}
              className="mt-2.5 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-md px-1 text-[11px] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ background: theme.text, color: theme.background }}>
              {scanned ? <Check size={14} aria-hidden="true" /> : <ScanLine size={14} aria-hidden="true" />}
              {scanned ? 'QR scan previewed' : 'Simulate a QR scan'}
            </button>
          </div>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-lg border border-[#DFDCD0] bg-[#FFFEFB] px-3 py-2.5 text-xs font-semibold text-[#40463D]">
          <QrCode size={18} className="shrink-0 text-[#6F6A53]" aria-hidden="true" />
          {scanned ? `QR scan previewed for ${option.label}` : 'QR storefront entry'}
        </div>
        <div role="status" className="rounded-lg border border-[#CEE0D4] bg-[#E9F4ED] p-3 text-[#143C31]">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold"><MessageCircle size={13} aria-hidden="true" /> WhatsApp simulation</span>
          <p className="mt-1 text-sm font-bold">{option.action} {scanned ? 'ready' : 'preview'}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-[#385C4A]">{option.detail}</p>
        </div>
        <Link to={`/${business.slug}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-sm text-xs font-bold text-[#24563F] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
          Open this demo <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function PhoneSimulator() {
  const [selected, setSelected] = useState<PreviewOption>(previewOptions[0]);
  const reduceMotion = useReducedMotion();
  const demo = landingDemos.find(entry => entry.category === selected.category);
  if (!demo) return null;

  return (
    <section aria-labelledby="phone-preview-title" className="relative isolate min-w-0 overflow-hidden rounded-2xl border border-[#E0DBCF] bg-[#F0ECE3] p-4 sm:p-6">
      <div className="film-grain-overlay" aria-hidden="true" />
      <div className="relative border-b border-[#DCD6C9] pb-3">
        <h2 id="phone-preview-title" className="[font-family:var(--landing-sans)] text-sm font-bold tracking-tight sm:text-base">Live storefront simulator</h2>
      </div>
      <div role="group" aria-label="Storefront preview categories" className="relative flex flex-wrap gap-1.5 py-3 sm:py-4">
        {previewOptions.map(option => (
          <button key={option.category} type="button" aria-pressed={option.category === selected.category} onClick={() => setSelected(option)}
            className="relative isolate min-h-9 rounded-full border border-[#DAD5C9] px-2.5 text-[11px] font-semibold text-[#464740] hover:border-[#52735D] aria-pressed:border-[#24563F] aria-pressed:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24563F] sm:px-3 sm:text-xs">
            {option.category === selected.category && (reduceMotion
              ? <span aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-[#24563F]" />
              : <motion.span aria-hidden="true" layoutId="landing-preview-category" className="absolute inset-0 -z-10 rounded-full bg-[#24563F]"
                transition={{ type: 'spring', stiffness: 430, damping: 38 }} />)}
            {option.label}
          </button>
        ))}
      </div>
      <AnimatePresence initial={false} mode="wait">
        <motion.div key={selected.category} className="relative"
          initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: reduceMotion ? 0 : 0.16, ease: 'easeOut' }}>
          <PhoneScreen demo={demo} option={selected} />
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

export function InteractiveHeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section aria-labelledby="landing-title" className="mx-auto grid max-w-[1280px] gap-8 px-4 pb-12 pt-9 sm:px-7 sm:pb-16 sm:pt-12 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:items-center lg:gap-12 lg:px-10 lg:pb-20 lg:pt-16">
      <motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : 0.42 }}>
        <p aria-describedby="starter-daily-rate" className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#D5E0D3] bg-[#EDF4EB] px-3 py-1.5 text-[10px] font-semibold leading-snug text-[#23533F] sm:text-xs">
          <span className="size-1.5 shrink-0 rounded-full bg-[#059669]" aria-hidden="true" /> Starts at {formatINR(pricingPlans[0].prices.monthly.amount)}/mo (₹4/day) · 0% Commission
        </p>
        <h1 id="landing-title" className="mt-4 max-w-[17ch] [font-family:var(--landing-sans)] text-[clamp(2.15rem,5.1vw,4.1rem)] font-bold leading-[1.045] tracking-[-0.043em]">
          Turn Walk-In &amp; Google Maps Visitors Into <span className="text-[#146348]">Direct WhatsApp Orders</span>
        </h1>
        <p className="mt-4 max-w-[510px] text-sm leading-relaxed text-[#53584F] sm:text-base lg:mt-5 lg:text-lg">
          Give customers a QR storefront to browse, order or book. Invite Google reviews with a direct link and update prices or stock anytime from your phone.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2.5 lg:mt-7">
          <a href={startShopUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#146348] px-3.5 text-sm font-bold text-white hover:bg-[#104935] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146348] sm:px-4">
            <MessageCircle size={17} aria-hidden="true" /> Launch Your Shop on WhatsApp
          </a>
          <a href="#demos" className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-md border border-[#D5D7CB] bg-white px-3 text-sm font-bold text-[#2F493D] hover:bg-[#EEF3EA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146348]">
            Explore 15 Live Demos <ArrowDown size={15} aria-hidden="true" />
          </a>
        </div>
      </motion.div>
      <PhoneSimulator />
    </section>
  );
}
