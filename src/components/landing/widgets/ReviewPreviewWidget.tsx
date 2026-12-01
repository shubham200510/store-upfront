import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, MessageCircle, Star } from 'lucide-react';
import { useState } from 'react';
import { landingPress, landingTransition } from '../motion/landingMotion';

const ratings = [1, 2, 3, 4, 5] as const;

export function ReviewPreviewWidget() {
  const [rating, setRating] = useState<number | null>(null);
  const [destination, setDestination] = useState<'google' | 'private' | null>(null);
  const reduceMotion = useReducedMotion();
  const press = reduceMotion ? undefined : landingPress;

  return (
    <div id="reviews" className="flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-indigo-950">Try a sample rating</p>
        <p className="text-xs text-indigo-800" aria-live="polite">{rating ? `${rating} out of 5 selected` : 'Select a star'}</p>
      </div>
      <div role="group" aria-label="Preview a rating" className="flex flex-wrap gap-1.5">
        {ratings.map(value => (
          <motion.button key={value} type="button" aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`} aria-pressed={rating === value}
            onClick={() => setRating(value)} whileTap={press}
            className={`grid size-10 place-items-center rounded-lg border border-indigo-200 hover:border-indigo-500 ${rating !== null && value <= rating ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-700'}`}>
            <Star size={17} fill={rating !== null && value <= rating ? 'currentColor' : 'none'} aria-hidden="true" />
          </motion.button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <motion.button type="button" aria-pressed={destination === 'google'} onClick={() => setDestination('google')} whileTap={press}
          className="flex min-h-11 items-center justify-center gap-1 rounded-lg bg-indigo-700 px-2 text-center text-xs font-bold text-white hover:bg-indigo-800">
          Google review <ArrowUpRight size={13} className="shrink-0" aria-hidden="true" />
        </motion.button>
        <motion.button type="button" aria-pressed={destination === 'private'} onClick={() => setDestination('private')} whileTap={press}
          className="flex min-h-11 items-center justify-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 text-center text-xs font-bold text-emerald-900 hover:bg-emerald-100">
          <MessageCircle size={13} className="shrink-0" aria-hidden="true" /> Private feedback
        </motion.button>
      </div>
      <div aria-live="polite" className="min-h-[3.4rem] rounded-lg border border-indigo-100 bg-white px-2.5 py-2.5 text-xs leading-snug text-slate-700">
        <AnimatePresence initial={false} mode="wait">
          <motion.p key={destination ?? 'available'} initial={reduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { ...landingTransition, duration: 0.2 }}>
            {destination === 'google' ? 'Opens the business’s Google review page directly.' : destination === 'private'
              ? 'Opens a WhatsApp draft to send feedback to the owner.' : 'Both options stay available at every rating.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
