import { motion, useReducedMotion } from 'framer-motion';
import { landingTransition } from './landingMotion';

export function ActivePill({ id, className }: { id: string; className: string }) {
  const reduceMotion = useReducedMotion();
  const pillClass = `absolute inset-0 -z-10 rounded-full ${className}`;
  return reduceMotion
    ? <span aria-hidden="true" className={pillClass} />
    : <motion.span aria-hidden="true" className={pillClass} layoutId={id} transition={landingTransition} />;
}
