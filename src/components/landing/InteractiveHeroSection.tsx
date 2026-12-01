import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useRef } from 'react';
import { AGENCY_NAME, buildWhatsAppUrl } from '@/config/agencyContact';
import { pricingPlans } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { HeroShowcaseStage } from './HeroShowcaseStage';
import { StaggerContainer, StaggerItem } from './MotionPrimitives';
import { landingPress } from './motion/landingMotion';

const startedUrl = buildWhatsAppUrl(`Hi ${AGENCY_NAME}, I’d like to get started with a storefront for my business.`);
export function InteractiveHeroSection() {
  const reduceMotion = useReducedMotion();
  const press = reduceMotion ? undefined : landingPress;
  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start 40%', 'end 29%'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  return (
    <section aria-labelledby="landing-title" className="bg-white">
      <div className="landing-container pb-9 pt-12 sm:pb-12 sm:pt-16 lg:pt-[4.5rem]">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10 xl:gap-12">
          <StaggerContainer trigger="mount" stagger={0.08} className="space-y-4">
            <StaggerItem distance={20}>
              <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold leading-relaxed text-emerald-900">
                  <span className="size-1.5 shrink-0 rounded-full bg-[#059669]" aria-hidden="true" />
                Starts at {formatINR(pricingPlans[0].prices.monthly.amount)}/mo · 0% Commission · 15 Live Demos
              </p>
            </StaggerItem>
            <StaggerItem distance={20}>
              <h1 id="landing-title" className="text-balance text-[clamp(2.1rem,4.4vw,3.95rem)] font-bold leading-[1.06] tracking-[-0.057em]">
                One digital storefront system for your customers, your staff and you
              </h1>
            </StaggerItem>
            <StaggerItem distance={20}>
              <p className="max-w-[47ch] text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg">
                Turn a table scan into a WhatsApp order, let customers choose a booking time, and update your catalog from one owner panel.
              </p>
            </StaggerItem>
            <StaggerItem distance={20} className="flex flex-wrap items-center gap-2.5 pt-2">
              <motion.a href={startedUrl} target="_blank" rel="noopener noreferrer" whileTap={press}
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-emerald-700 px-3.5 text-sm font-bold text-white hover:bg-emerald-800">
                <MessageCircle size={18} aria-hidden="true" /> Get Started on WhatsApp
              </motion.a>
              <motion.a href="#demos" whileTap={press} className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-bold hover:border-blue-300 hover:bg-blue-50">
                Explore 15 Demos <ArrowRight size={16} aria-hidden="true" />
              </motion.a>
            </StaggerItem>
          </StaggerContainer>
          <div ref={stageRef} className="min-w-0">
            <motion.div className="landing-hero-scroll-frame" style={reduceMotion ? undefined : { scale, y }}>
              <HeroShowcaseStage />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
