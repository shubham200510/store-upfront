import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, MessageCircle } from 'lucide-react';
import { AGENCY_EMAIL, AGENCY_PHONE_DISPLAY, AGENCY_PHONE_HREF, startShopUrl } from '@/config/agencyContact';
import { pricingPlans } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { PhoneSimulator } from './PhoneSimulator';
import { LandingReveal } from './motion/LandingReveal';
import { landingPress } from './motion/landingMotion';

export function InteractiveHeroSection() {
  const reduceMotion = useReducedMotion();
  const press = reduceMotion ? undefined : landingPress;

  return (
    <section aria-labelledby="landing-title" className="bg-white">
      <div className="landing-container grid items-center gap-12 py-20 lg:grid-cols-[minmax(0,1.13fr)_minmax(0,0.87fr)] lg:gap-14 lg:py-28">
        <LandingReveal>
          <p className="inline-flex min-h-8 max-w-full items-center gap-2 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700">
            <span className="size-1.5 shrink-0 rounded-full bg-[#059669]" aria-hidden="true" />
            Starts at {formatINR(pricingPlans[0].prices.monthly.amount)}/mo · 0% Commission
          </p>
          <h1 id="landing-title" className="mt-6 max-w-[18ch] text-balance text-[clamp(2.2rem,5.05vw,4.25rem)] font-bold leading-[1.065] tracking-[-0.03em]">
            Turn Walk-In &amp; Google Maps Visitors Into Direct WhatsApp Orders
          </h1>
          <p className="mt-5 max-w-[49ch] text-base leading-relaxed text-zinc-600 lg:text-lg">
            Launch a QR storefront for your business. Customers browse, order or book on their phones. You manage the catalog from yours.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <motion.a href={startShopUrl} target="_blank" rel="noopener noreferrer" whileTap={press}
              className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#111111] px-4 text-sm font-semibold text-white hover:bg-zinc-800">
              <MessageCircle size={17} aria-hidden="true" /> Start on WhatsApp
            </motion.a>
            <motion.a href="#demos" whileTap={press} className="inline-flex min-h-12 items-center gap-2 rounded-md border border-zinc-200 px-4 text-sm font-semibold hover:bg-[#FAFAFA]">
              View 15 Live Demos <ArrowDown size={15} aria-hidden="true" />
            </motion.a>
          </div>
          <address className="mt-6 flex flex-wrap items-center gap-x-3 text-sm not-italic text-zinc-600">
            <a href={AGENCY_PHONE_HREF} className="inline-flex min-h-11 items-center whitespace-nowrap hover:text-[#111111] hover:underline">{AGENCY_PHONE_DISPLAY}</a>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <a href={`mailto:${AGENCY_EMAIL}`} className="inline-flex min-h-11 min-w-0 items-center [overflow-wrap:anywhere] hover:text-[#111111] hover:underline">{AGENCY_EMAIL}</a>
          </address>
        </LandingReveal>
        <PhoneSimulator />
      </div>
    </section>
  );
}
