import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { landingTransition } from './landingMotion';

export function LandingReveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div className={className} initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={reduceMotion ? { duration: 0 } : landingTransition}>
      {children}
    </motion.div>
  );
}
