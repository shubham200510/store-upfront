import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarDays, MessageCircle, QrCode, ScanLine, SlidersHorizontal, Star } from 'lucide-react';
import { AGENCY_NAME, buildWhatsAppUrl } from '@/config/agencyContact';
import { pricingPlans } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { HeroShowcaseStage } from './HeroShowcaseStage';
import { LandingReveal } from './motion/LandingReveal';
import { landingPress } from './motion/landingMotion';

const startedUrl = buildWhatsAppUrl(`Hi ${AGENCY_NAME}, I’d like to get started with a storefront for my business.`);
const shortcuts = [
  { label: 'QR Ordering', Icon: ScanLine },
  { label: '0% Commission Cart', Icon: MessageCircle },
  { label: 'Direct Google Reviews', Icon: Star },
  { label: 'Appointment Slots', Icon: CalendarDays },
  { label: 'Quick Price Editor', Icon: SlidersHorizontal },
  { label: 'Printable QR Standees', Icon: QrCode },
];

export function InteractiveHeroSection() {
  const reduceMotion = useReducedMotion();
  const press = reduceMotion ? undefined : landingPress;

  return (
    <section aria-labelledby="landing-title" className="bg-white">
      <div className="landing-container pb-9 pt-12 sm:pb-12 sm:pt-16 lg:pt-[4.5rem]">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 xl:gap-12">
          <LandingReveal>
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold leading-relaxed text-emerald-900">
              <span className="size-1.5 shrink-0 rounded-full bg-[#059669]" aria-hidden="true" />
              Starts at {formatINR(pricingPlans[0].prices.monthly.amount)}/mo · 0% Commission · 15 Live Demos
            </p>
            <h1 id="landing-title" className="mt-5 text-balance text-[clamp(2.1rem,4.4vw,3.95rem)] font-bold leading-[1.06] tracking-[-0.057em]">
              One digital storefront system for your customers, your staff and you
            </h1>
            <p className="mt-4 max-w-[47ch] text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg">
              Turn a table scan into a WhatsApp order, let customers choose a booking time, and update your catalog from one owner panel.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <motion.a href={startedUrl} target="_blank" rel="noopener noreferrer" whileTap={press}
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-emerald-700 px-3.5 text-sm font-bold text-white hover:bg-emerald-800">
                <MessageCircle size={18} aria-hidden="true" /> Get Started on WhatsApp
              </motion.a>
              <motion.a href="#demos" whileTap={press} className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-bold hover:border-blue-300 hover:bg-blue-50">
                Explore 15 Demos <ArrowRight size={16} aria-hidden="true" />
              </motion.a>
            </div>
          </LandingReveal>
          <HeroShowcaseStage />
        </div>
        <ul aria-label="Storefront capabilities" className="mt-7 flex flex-wrap justify-center gap-2 border-t border-gray-200 pt-5 sm:justify-start lg:mt-9 lg:pt-6">
          {shortcuts.map(({ label, Icon }) => (
            <li key={label} className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-[#F6F7F9] px-2.5 py-2 text-[11px] font-semibold text-slate-700 sm:px-3 sm:text-xs">
              <Icon size={15} strokeWidth={1.85} className="shrink-0 text-blue-700" aria-hidden="true" /> {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
