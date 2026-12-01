import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Coffee, GraduationCap, Scissors, ShoppingBag, Stethoscope } from 'lucide-react';
import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ActivePill } from './motion/ActivePill';
import { ScrollReveal, StaggerContainer, StaggerItem } from './MotionPrimitives';
import { landingPress, landingTransition } from './motion/landingMotion';
import { AutoPlayingProductReel } from './reels/AutoPlayingProductReel';
import { getReelContent } from './reels/reelContent';
import { OwnerControlWidget } from './widgets/OwnerControlWidget';
import { ReviewPreviewWidget } from './widgets/ReviewPreviewWidget';
import { BookingWorkflow, TableOrderWorkflow } from './widgets/WorkflowWidgets';

const workflows = [
  {
    id: 'food', label: 'Cafes & Sweets', mode: 'cafe', Icon: Coffee, preview: TableOrderWorkflow,
    heading: 'Get the whole order in one message.',
    benefits: ['Let guests order from a QR at the table or counter.', 'Show portion sizes and prices in the catalog.', 'Receive structured orders with 0% platform commission.'],
  },
  {
    id: 'wellness', label: 'Salons & Gyms', mode: 'salon', Icon: Scissors, preview: () => <BookingWorkflow kind="appointment" />,
    heading: 'Give clients an easy way to book.',
    benefits: ['Show services, session lengths and prices up front.', 'Capture a preferred appointment or trial time.', 'Follow up on WhatsApp with the service and time in one message.'],
  },
  {
    id: 'care', label: 'Clinics & Chemists', mode: 'clinic', Icon: Stethoscope, preview: ReviewPreviewWidget,
    heading: 'Make the next step clear after a visit.',
    benefits: ['List consultation options or pharmacy services in one place.', 'Put the same direct Google review link on your counter.', 'Give customers a separate channel for private feedback.'],
  },
  {
    id: 'education', label: 'Coaching & Schools', mode: 'coaching', Icon: GraduationCap, preview: () => <BookingWorkflow kind="class" />,
    heading: 'Turn a course inquiry into a demo class.',
    benefits: ['Publish course details and batch fees on one page.', 'Let families choose a preferred demo-class slot.', 'Receive the batch and time in a WhatsApp inquiry.'],
  },
  {
    id: 'retail', label: 'Real Estate & Retail', mode: 'realestate', Icon: ShoppingBag, preview: OwnerControlWidget,
    heading: 'Keep your listings and catalog current.',
    benefits: ['Update prices and availability from your owner panel.', 'Show product variants or property details up front.', 'Collect try-on, EMI or site-visit inquiries on WhatsApp.'],
  },
] as const;

export function WhyNotJustMapsSection() {
  const [selection, setSelection] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const reduceMotion = useReducedMotion();
  const workflow = workflows[selection];
  const { slug } = getReelContent(workflow.mode);
  const Preview = workflow.preview;

  function moveTab(event: KeyboardEvent<HTMLDivElement>) {
    const last = workflows.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = selection === last ? 0 : selection + 1; break;
      case 'ArrowLeft': next = selection === 0 ? last : selection - 1; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault();
    setSelection(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-16 border-y border-gray-200 bg-[#F6F7F9] py-12 sm:py-16 lg:py-20">
      <div className="landing-container">
        <ScrollReveal>
          <h2 id="features-title" className="text-balance text-3xl font-bold tracking-[-0.045em] sm:text-4xl lg:text-5xl">Built around the way you serve</h2>
          <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-slate-600 sm:text-base">Choose your business type to watch a sample workflow or try it yourself.</p>
        </ScrollReveal>
        <div role="tablist" aria-label="Business workflows" onKeyDown={moveTab} className="mt-6 flex flex-wrap gap-2 sm:mt-7">
          {workflows.map(({ id, label, Icon }, index) => (
            <motion.button key={id} ref={element => { tabs.current[index] = element; }} type="button" role="tab" id={`workflow-tab-${id}`}
              aria-selected={selection === index} aria-controls="workflow-panel" tabIndex={selection === index ? 0 : -1}
              onClick={() => setSelection(index)} whileTap={reduceMotion ? undefined : landingPress}
              className="relative isolate inline-flex min-h-11 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:border-blue-300 aria-selected:border-blue-300 aria-selected:text-blue-900 sm:px-3">
              {selection === index && <ActivePill id="landing-workflow-tab" className="bg-blue-100" />}
              <Icon size={15} className="shrink-0 text-blue-700" aria-hidden="true" /> {label}
            </motion.button>
          ))}
        </div>
        <div id="workflow-panel" role="tabpanel" aria-labelledby={`workflow-tab-${workflow.id}`} className="mt-4 overflow-x-clip">
          <AnimatePresence initial={false} mode="wait">
            <motion.div key={workflow.id} initial={reduceMotion ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -12 }} transition={reduceMotion ? { duration: 0 } : { ...landingTransition, duration: 0.35 }}
              className="grid overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
              <div className="p-5 sm:p-7 lg:p-9">
                <h3 className="max-w-[23ch] text-balance text-xl font-bold tracking-[-0.035em] sm:text-3xl">{workflow.heading}</h3>
                <StaggerContainer as="ul" className="mt-4 grid gap-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {workflow.benefits.map(benefit => (
                    <StaggerItem as="li" key={benefit} className="flex items-start gap-2">
                      <Check size={16} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true" /> {benefit}
                    </StaggerItem>
                  ))}
                </StaggerContainer>
                <Link to={`/${slug}`} className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-bold text-blue-700 hover:underline">
                  Open Live Demo <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <div className="landing-workflow-stage flex min-w-0 items-center p-2.5 text-white sm:p-5">
                <div className="w-full min-w-0"><AutoPlayingProductReel mode={workflow.mode} /></div>
              </div>
              <details className="col-span-full border-t border-gray-200 bg-[#F6F7F9] px-5 py-2.5 sm:px-7 lg:px-9">
                <summary className="w-fit cursor-pointer rounded-sm py-2 text-sm font-bold text-indigo-800">Try this workflow</summary>
                <div className="landing-workflow-stage mb-3 mt-1 rounded-xl p-3"><Preview /></div>
              </details>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
