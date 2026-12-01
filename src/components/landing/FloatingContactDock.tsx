import { motion, useReducedMotion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { AGENCY_NAME, startShopUrl } from '@/config/agencyContact';
import { landingPress } from './motion/landingMotion';

export function FloatingContactDock() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.a href={startShopUrl} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${AGENCY_NAME} on WhatsApp`}
      whileTap={reduceMotion ? undefined : landingPress} className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-[calc(0.75rem+env(safe-area-inset-right))] z-30 inline-flex min-h-12 items-center gap-2 rounded-full border border-emerald-700 bg-emerald-700 px-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/20 hover:bg-emerald-800 sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:right-[calc(1.25rem+env(safe-area-inset-right))]">
      <MessageCircle size={19} aria-hidden="true" /> WhatsApp
    </motion.a>
  );
}
