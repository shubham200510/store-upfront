import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import { ScrollStoryPhone } from './ScrollStoryPhone';

const steps = [
  { title: 'Scan the counter QR', description: 'A customer scans the standee to open your menu or catalog on their phone. Try the example QR to open a live café demo.' },
  { title: 'Send the WhatsApp cart', description: 'Items, quantities and customer notes arrive in a single WhatsApp message. You handle the order directly, with 0% platform commission.' },
  { title: 'Invite direct Google reviews', description: 'A dedicated review QR opens your Google review page directly. Customers can also choose to send private feedback separately.' },
] as const;

export function ScrollStorySection() {
  const stepsRef = useRef<HTMLOListElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stepsRef, offset: ['start 58%', 'end 58%'] });
  const currentStep = useTransform(scrollYProgress, progress => Math.min(steps.length - 1, Math.floor(progress * steps.length)));
  const [scrolledStep, setScrolledStep] = useState(0);
  const [chosenStep, setChosenStep] = useState<number | null>(null);
  const index = chosenStep ?? (reduceMotion ? 0 : scrolledStep);

  useMotionValueEvent(currentStep, 'change', step => {
    if (reduceMotion) return;
    setScrolledStep(step);
    setChosenStep(null);
  });

  return (
    <section id="how-it-works" aria-labelledby="story-title" className="landing-dark relative isolate scroll-mt-28 border-y border-white/10">
      <div className="landing-atmosphere" aria-hidden="true"><span className="landing-orb landing-orb-emerald" /></div>
      <div className="landing-container py-12 sm:py-16 lg:py-20">
        <h2 id="story-title" className="[font-family:var(--landing-display)] text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">From a scan to a direct order</h2>
        <div className={`mt-7 grid items-start gap-x-16 gap-y-4 lg:mt-10 lg:grid-cols-2 ${reduceMotion ? '' : 'landing-story-scroll'}`}>
          <div className="landing-story-preview order-first min-w-0 self-start lg:order-last">
            <div className="mx-auto max-w-[300px] rounded-2xl border border-white/15 bg-[#15181B] p-2 sm:p-3">
              <ScrollStoryPhone index={index} title={steps[index].title} reduceMotion={Boolean(reduceMotion)} />
              <div role="group" aria-label="Preview a step" className="mt-1 grid grid-cols-3 gap-1.5">
                {steps.map(({ title }, step) => (
                  <button key={title} type="button" onClick={() => setChosenStep(step)} aria-label={title} aria-pressed={step === index}
                    className="min-h-11 rounded-md px-1 [font-family:var(--landing-mono)] text-xs font-semibold text-[#D2D0C8] hover:bg-white/10 aria-pressed:bg-[#E9CB77] aria-pressed:text-[#0B0D10]">
                    0{step + 1}
                  </button>
                ))}
              </div>
              <div className="h-px overflow-hidden rounded-full bg-white/15" aria-hidden="true">
                <motion.div className="h-full origin-left bg-[var(--landing-gold)]" style={{ scaleX: !reduceMotion && chosenStep === null ? scrollYProgress : (index + 1) / steps.length }} />
              </div>
            </div>
          </div>
          <ol ref={stepsRef} className="grid">
            {steps.map(({ title, description }, step) => (
              <li key={title} className="landing-story-step grid content-center border-t border-white/15 py-5 lg:py-8">
                <p className="mb-2 [font-family:var(--landing-mono)] text-xs font-semibold text-[#E9CB77]" aria-hidden="true">0{step + 1}</p>
                <h3 className="[font-family:var(--landing-display)] text-[1.65rem] font-semibold leading-tight sm:text-3xl">{title}</h3>
                <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[#D2D0C8] sm:text-base">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
