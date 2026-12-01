import { motion, useReducedMotion } from 'framer-motion';
import { landingTransition } from './landingMotion';

export function ActivePill({ id }: { id: string }) {
  const reduceMotion = useReducedMotion();
  const className = 'absolute inset-0 -z-10 rounded-full bg-zinc-100';
  return reduceMotion
    ? <span aria-hidden="true" className={className} />
    : <motion.span aria-hidden="true" className={className} layoutId={id} transition={landingTransition} />;
}
