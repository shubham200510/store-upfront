import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import type { ReactNode } from 'react';
import { EASE_OUT_EXPO } from './motion/landingMotion';

const revealViewport = { once: true, amount: 0.18 };
const revealTransition = { duration: 0.65, ease: EASE_OUT_EXPO };

type RevealDirection = 'up' | 'left' | 'right';

const revealOffsets = {
  up: { y: 28 },
  left: { x: -28 },
  right: { x: 28 },
} satisfies Record<RevealDirection, { x?: number; y?: number }>;

export const STAGGER_DELAY = 0.07;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: RevealDirection;
}

export function ScrollReveal({ children, className, delay = 0, direction = 'up' }: RevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div className={className}
      initial={reduceMotion ? false : { opacity: 0, ...revealOffsets[direction] }}
      whileInView={reduceMotion ? undefined : { opacity: 1, x: 0, y: 0 }}
      viewport={revealViewport}
      transition={{ ...revealTransition, delay }}
    >
      {children}
    </motion.div>
  );
}

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'ul';
  label?: string;
  trigger?: 'viewport' | 'mount' | 'items';
  stagger?: number;
}

export function StaggerContainer({ children, className, as = 'div', label, trigger = 'viewport', stagger = STAGGER_DELAY }: StaggerContainerProps) {
  const reduceMotion = useReducedMotion();
  const Container = as === 'ul' ? motion.ul : motion.div;
  const groupAnimation = !reduceMotion && trigger !== 'items';

  return (
    <Container className={className} aria-label={label}
      variants={groupAnimation ? { hidden: {}, shown: { transition: { staggerChildren: stagger } } } : undefined}
      initial={groupAnimation ? 'hidden' : false}
      animate={groupAnimation && trigger === 'mount' ? 'shown' : undefined}
      whileInView={groupAnimation && trigger === 'viewport' ? 'shown' : undefined}
      viewport={groupAnimation && trigger === 'viewport' ? revealViewport : undefined}
    >
      {children}
    </Container>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li';
  distance?: number;
  lift?: boolean;
  viewportDelay?: number;
}

export function StaggerItem({ children, className, as = 'div', distance = 28, lift = false, viewportDelay }: StaggerItemProps) {
  const reduceMotion = useReducedMotion();
  const Item = as === 'li' ? motion.li : motion.div;
  const revealIndividually = !reduceMotion && viewportDelay !== undefined;

  return (
    <Item className={className}
      variants={reduceMotion ? undefined : {
        hidden: { opacity: 0, y: distance },
        shown: { opacity: 1, y: 0, transition: { ...revealTransition, delay: viewportDelay } },
      }}
      initial={revealIndividually ? 'hidden' : undefined}
      whileInView={revealIndividually ? 'shown' : undefined}
      viewport={revealIndividually ? revealViewport : undefined}
      transition={revealTransition}
      whileHover={!reduceMotion && lift ? { y: -4, transition: { duration: 0.22, ease: EASE_OUT_EXPO } } : undefined}
    >
      {children}
    </Item>
  );
}

function PageScrollIndicator() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.28 });

  return <motion.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-[#0D0D0D]" style={{ scaleX }} />;
}

export function ScrollProgressBar() {
  const reduceMotion = useReducedMotion();
  return reduceMotion ? null : <PageScrollIndicator />;
}
