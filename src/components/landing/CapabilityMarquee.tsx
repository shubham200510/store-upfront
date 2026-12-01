import { useReducedMotion } from 'framer-motion';
import { Boxes, CalendarDays, CircleDollarSign, MessageCircle, Pause, Play, QrCode, ScanLine, SlidersHorizontal, Star, Tags } from 'lucide-react';
import { useState } from 'react';
import { landingDemos } from './landingContent';

const rows = [
  [
    { label: 'QR Ordering', Icon: ScanLine },
    { label: '0% Commission Cart', Icon: CircleDollarSign },
    { label: 'Direct Google Reviews', Icon: Star },
    { label: 'Direct WhatsApp Orders', Icon: MessageCircle },
    { label: 'Appointment Slots', Icon: CalendarDays },
  ],
  [
    { label: 'Quick Price Editor', Icon: SlidersHorizontal },
    { label: 'Variant Pricing', Icon: Tags },
    { label: `${landingDemos.length} Shop Categories`, Icon: Boxes },
    { label: 'Counter QR Standee', Icon: QrCode },
  ],
] as const;

type Capability = (typeof rows)[number][number];

function CapabilityPill({ capability }: { capability: Capability }) {
  const { label, Icon } = capability;
  return (
    <li className="inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-gray-200 bg-[#F6F7F9] px-3 text-xs font-semibold text-slate-700 sm:px-4">
      <Icon size={15} strokeWidth={1.85} className="shrink-0 text-blue-700" aria-hidden="true" />
      {label}
    </li>
  );
}

export function CapabilityMarquee() {
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <section aria-label="Storefront capabilities" className="capability-marquee border-t border-gray-100 bg-white pb-5 pt-2" data-paused={paused}>
      <div className="landing-container">
        {!reduceMotion && (
          <div className="mb-1 flex justify-end">
            <button type="button" onClick={() => setPaused(value => !value)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100">
              {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
              {paused ? 'Resume scrolling' : 'Pause scrolling'}
            </button>
          </div>
        )}
        {reduceMotion ? (
          <ul className="flex flex-wrap justify-center gap-2 pt-3">
            {rows.flat().map(capability => <CapabilityPill key={capability.label} capability={capability} />)}
          </ul>
        ) : (
          <>
            <ul className="sr-only">
              {rows.flat().map(({ label }) => <li key={label}>{label}</li>)}
            </ul>
            <div aria-hidden="true" className="capability-marquee-window grid gap-2 overflow-hidden">
              {rows.map((row, index) => (
                <div key={row[0].label} className={`capability-marquee-track ${index === 1 ? 'capability-marquee-reverse' : ''}`}>
                  {[0, 1].map(copy => (
                    <ul key={copy} className="capability-marquee-group">
                      {row.map(capability => <CapabilityPill key={capability.label} capability={capability} />)}
                    </ul>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
