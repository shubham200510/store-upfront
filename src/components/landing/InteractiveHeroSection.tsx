import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Mail, MessageCircle, Phone } from 'lucide-react';
import { AGENCY_EMAIL, AGENCY_PHONE_DISPLAY, AGENCY_PHONE_HREF, startShopUrl } from '@/config/agencyContact';
import { pricingPlans } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { HeroShowcaseStage } from './HeroShowcaseStage';
import { HeroStats } from './HeroStats';
import { LandingReveal } from './motion/LandingReveal';
import { landingPress } from './motion/landingMotion';

const particles = [
  ['8%', '65%', '-1s'], ['23%', '19%', '-4s'], ['47%', '32%', '-3s'], ['55%', '5%', '-7s'],
  ['67%', '71%', '-5s'], ['76%', '17%', '-3s'], ['83%', '53%', '-6s'], ['95%', '21%', '-2s'],
];

export function InteractiveHeroSection() {
  const reduceMotion = useReducedMotion();
  const press = reduceMotion ? undefined : landingPress;

  return (
    <section aria-labelledby="landing-title" className="landing-dark relative isolate overflow-hidden bg-[#090D16]">
      <div className="landing-aurora pointer-events-none absolute inset-0 -z-20" aria-hidden="true" />
      <div className="landing-perspective-grid pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[66%]" aria-hidden="true" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {particles.map(([left, top, animationDelay]) => (
          <span key={left} className="landing-hero-particle absolute size-1 rounded-full bg-cyan-300/60" style={{ left, top, animationDelay }} />
        ))}
      </div>
      <div className="landing-container grid items-center gap-x-10 gap-y-9 pb-12 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:pb-16 lg:pt-20">
        <LandingReveal>
          <p className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-cyan-300/25 bg-cyan-400/10 px-3 py-2 text-xs font-semibold leading-relaxed text-cyan-100">
            <span className="landing-live-dot size-2 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
            Starts at {formatINR(pricingPlans[0].prices.monthly.amount)}/mo · 0% Commission
          </p>
          <h1 id="landing-title" className="mt-6 text-balance text-[clamp(2.35rem,5vw,4.8rem)] font-bold leading-[1.06] tracking-[-0.054em]">
            Turn local traffic into <span className="bg-gradient-to-r from-cyan-300 to-emerald-400 bg-clip-text text-transparent">WhatsApp orders.</span>
          </h1>
          <p className="mt-5 max-w-[49ch] text-sm leading-relaxed text-slate-300 sm:text-base lg:text-lg">
            Give walk-ins and Google Maps visitors a QR storefront they can browse, order or book from. Manage every item from your phone.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <motion.a href={startShopUrl} target="_blank" rel="noopener noreferrer" whileTap={press}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#10B981] px-4 text-sm font-bold text-[#05251D] hover:bg-emerald-300">
              <MessageCircle size={18} aria-hidden="true" /> Start on WhatsApp
            </motion.a>
            <motion.a href="#demos" whileTap={press} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-4 text-sm font-semibold hover:bg-white/15">
              Explore 15 Live Demos <ArrowDown size={16} aria-hidden="true" />
            </motion.a>
          </div>
          <address className="mt-5 flex flex-wrap gap-2 text-xs font-medium not-italic text-slate-200 sm:text-sm">
            <a href={AGENCY_PHONE_HREF} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 hover:border-cyan-300/50">
              <Phone size={14} className="text-cyan-300" aria-hidden="true" /> {AGENCY_PHONE_DISPLAY}
            </a>
            <a href={`mailto:${AGENCY_EMAIL}`} className="inline-flex min-h-11 min-w-0 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 [overflow-wrap:anywhere] hover:border-cyan-300/50">
              <Mail size={14} className="shrink-0 text-cyan-300" aria-hidden="true" /> {AGENCY_EMAIL}
            </a>
          </address>
        </LandingReveal>
        <HeroShowcaseStage />
      </div>
      <HeroStats />
    </section>
  );
}
