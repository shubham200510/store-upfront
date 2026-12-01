import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarClock, Check, MessageCircle, ScanLine } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/lib/format';
import { AcrylicStandee } from '../AcrylicStandee';
import { getPreviewItemPrice, landingDemos } from '../landingContent';
import { landingPress, landingTransition } from '../motion/landingMotion';

const cafe = landingDemos.find(demo => demo.category === 'cafe');

export function TableOrderWorkflow() {
  const [scanned, setScanned] = useState(false);
  const reduceMotion = useReducedMotion();
  if (!cafe) return null;
  const total = cafe.featuredItems.reduce((sum, item) => sum + getPreviewItemPrice(item), 0);

  return (
    <div className="grid items-center gap-3 sm:grid-cols-[auto_minmax(0,1fr)]">
      <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-start">
        <AcrylicStandee slug={cafe.business.slug} />
        <motion.button type="button" onClick={() => setScanned(value => !value)} whileTap={reduceMotion ? undefined : landingPress}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-blue-700 px-2.5 text-xs font-bold text-white hover:bg-blue-800">
          <ScanLine size={15} aria-hidden="true" /> {scanned ? 'Reset scan' : 'Simulate table scan'}
        </motion.button>
      </div>
      <div className="min-h-[9.75rem] rounded-xl border border-white/20 bg-white p-3 text-slate-900 sm:p-4" aria-live="polite">
        <AnimatePresence initial={false} mode="wait">
          <motion.div key={scanned ? 'scanned' : 'ready'} initial={reduceMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0 }} transition={reduceMotion ? { duration: 0 } : { ...landingTransition, duration: 0.2 }}>
            <MessageCircle size={18} className="text-emerald-700" aria-hidden="true" />
            <p className="mt-2 text-sm font-bold">{scanned ? 'WhatsApp order slip' : 'Table 04 is ready'}</p>
            {scanned ? (
              <>
                <ul className="mt-2 grid gap-1.5 text-xs text-slate-700">
                  {cafe.featuredItems.map(item => <li key={item.id} className="flex items-start justify-between gap-2"><span>1 × {item.name}</span><span className="shrink-0 tabular-nums">{formatINR(getPreviewItemPrice(item))}</span></li>)}
                </ul>
                <p className="mt-2 border-t border-gray-200 pt-2 text-xs font-bold text-emerald-800">Total {formatINR(total)} · ₹0 order fee</p>
              </>
            ) : <p className="mt-2 text-xs leading-relaxed text-slate-600">Simulate a scan to see the table, items and total in a single order.</p>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

const bookingPresets = {
  appointment: { title: 'Service appointment', detail: 'Select a time for a sample salon appointment.', slots: ['10:30 AM', '12:00 PM', '04:30 PM'], label: 'Appointment request' },
  class: { title: 'Free demo class', detail: 'Select a batch time for a sample demo class.', slots: ['09:00 AM', '02:30 PM', '06:00 PM'], label: 'Demo class request' },
} as const;

export function BookingWorkflow({ kind }: { kind: keyof typeof bookingPresets }) {
  const [selected, setSelected] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const { title, detail, slots, label } = bookingPresets[kind];

  return (
    <div className="rounded-xl border border-blue-100 bg-white p-3.5 text-slate-900 sm:p-4">
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-lg bg-blue-100 text-blue-800"><CalendarClock size={18} aria-hidden="true" /></span>
        <div>
          <p className="text-sm font-bold">{title}</p>
          <p className="text-xs text-slate-600">{detail}</p>
        </div>
      </div>
      <div role="group" aria-label={`${title} time slots`} className="mt-4 flex flex-wrap gap-2">
        {slots.map(slot => <motion.button key={slot} type="button" aria-pressed={selected === slot} onClick={() => setSelected(slot)}
          whileTap={reduceMotion ? undefined : landingPress}
          className="min-h-10 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-bold text-blue-900 hover:border-blue-500 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white">{slot}</motion.button>)}
      </div>
      <div className="mt-3 min-h-10 rounded-lg bg-emerald-50 px-2.5 py-2 text-xs text-emerald-900" aria-live="polite">
        <AnimatePresence initial={false} mode="wait">
          <motion.p key={selected ?? 'empty'} initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.17 }} className="flex items-center gap-1.5">
            {selected && <Check size={14} className="shrink-0" aria-hidden="true" />}
            {selected ? `${label} · ${selected} IST · WhatsApp preview ready` : 'Choose a time to preview the WhatsApp request.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
