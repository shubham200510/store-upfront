import { useReducedMotion } from 'framer-motion';
import { ArrowDown, Mail, MessageCircle, Phone } from 'lucide-react';
import { AGENCY_EMAIL, AGENCY_PHONE_DISPLAY, AGENCY_PHONE_HREF, startShopUrl } from '@/config/agencyContact';
import { pricingPlans } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { PhoneSimulator } from './PhoneSimulator';
import { EditorialMaskHeadline, MagneticButton } from './motion/MotionPrimitives';

const headline = ['Turn walk-ins into', 'WhatsApp orders.'];

export function InteractiveHeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section aria-labelledby="landing-title" className="landing-dark relative isolate overflow-hidden">
      <div className={`landing-atmosphere ${reduceMotion ? '' : 'landing-atmosphere-moving'}`} aria-hidden="true">
        <span className="landing-orb landing-orb-emerald" />
        <span className="landing-orb landing-orb-gold" />
      </div>
      <div className="landing-hero-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div className="landing-container grid items-center gap-9 pb-12 pt-10 sm:pb-16 sm:pt-14 lg:grid-cols-[minmax(0,1.09fr)_minmax(0,0.91fr)] lg:gap-10 lg:pb-20 lg:pt-20">
        <div className="min-w-0">
          <p className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-[#D4AF37]/40 bg-[#161A1B] px-3 py-2 text-[11px] font-semibold leading-snug text-[#E9D7A7] sm:text-xs">
            <span className={`landing-live-dot size-2 shrink-0 rounded-full bg-[#D4AF37] ${reduceMotion ? '' : 'landing-live-dot-moving'}`} aria-hidden="true" />
            Starts at {formatINR(pricingPlans[0].prices.monthly.amount)}/mo · 0% Commission · 15 Business Engines
          </p>
          <EditorialMaskHeadline id="landing-title" lines={headline}
            className="my-5 [font-family:var(--landing-display)] text-[clamp(2.15rem,5.5vw,4.9rem)] font-bold leading-[1.03] tracking-[-0.04em] sm:my-6" />
          <p className="max-w-[50ch] text-sm leading-relaxed text-[#D2D0C8] sm:text-base lg:text-lg">
            Give customers a QR storefront to browse, order or book. Invite Google reviews with a direct link and update your catalog from your phone.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <MagneticButton>
              <a href={startShopUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#E9CB77] px-3.5 text-sm font-bold text-[#171813] hover:bg-[#F3DE9F] sm:px-4">
                <MessageCircle size={17} aria-hidden="true" /> Launch Your Shop on WhatsApp
              </a>
            </MagneticButton>
            <a href="#demos" className="inline-flex min-h-12 items-center gap-1.5 rounded-md border border-white/25 bg-white/5 px-3 text-sm font-bold hover:bg-white/10">
              Explore 15 Live Demos <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-white/10 pt-2 text-sm text-[#D2D0C8]">
            <a href={AGENCY_PHONE_HREF} className="inline-flex min-h-11 items-center gap-2 hover:text-white">
              <Phone size={15} className="text-[var(--landing-gold)]" aria-hidden="true" /> {AGENCY_PHONE_DISPLAY}
            </a>
            <a href={`mailto:${AGENCY_EMAIL}`} className="inline-flex min-h-11 items-center gap-2 break-all hover:text-white">
              <Mail size={15} className="shrink-0 text-[var(--landing-gold)]" aria-hidden="true" /> {AGENCY_EMAIL}
            </a>
          </div>
        </div>
        <PhoneSimulator />
      </div>
    </section>
  );
}
