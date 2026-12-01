import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { PointerEvent, ReactNode } from 'react';

const editorialEase = [0.22, 1, 0.36, 1] as const;
const pointerSpring = { stiffness: 325, damping: 32 };

export function EditorialMaskHeadline({ id, lines, className }: { id: string; lines: readonly string[]; className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <h1 id={id} className={className}>
      <span className="sr-only">{lines.join(' ')}</span>
      {lines.map((line, index) => (
        <span key={line} aria-hidden="true" className="block overflow-hidden pb-[0.13em]">
          <motion.span
            className={index === lines.length - 1 ? 'block italic text-[var(--landing-gold)]' : 'block'}
            initial={reduceMotion ? false : { y: '110%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: reduceMotion ? 0 : 0.74, delay: reduceMotion ? 0 : index * 0.1, ease: editorialEase }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

export function SpotlightCard({ as = 'article', children, className }: { as?: 'article' | 'li'; children: ReactNode; className?: string }) {
  const Card = as === 'li' ? motion.li : motion.article;
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const tiltX = useSpring(0, pointerSpring);
  const tiltY = useSpring(0, pointerSpring);
  const lift = useSpring(0, pointerSpring);

  function followPointer(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    const localX = event.clientX - box.left;
    const localY = event.clientY - box.top;
    x.set(localX);
    y.set(localY);
    tiltX.set((0.5 - localY / box.height) * 4);
    tiltY.set((localX / box.width - 0.5) * 4);
    lift.set(-3);
  }

  function resetPointer() {
    tiltX.set(0);
    tiltY.set(0);
    lift.set(0);
  }

  return (
    <Card
      className={`landing-spotlight relative isolate ${className ?? ''}`}
      style={reduceMotion ? undefined : { rotateX: tiltX, rotateY: tiltY, y: lift, transformPerspective: 900 }}
      onPointerMove={followPointer}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
    >
      {!reduceMotion && (
        <div className="landing-spotlight-layer pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]" aria-hidden="true">
          <motion.div className="landing-spotlight-position absolute left-0 top-0" style={{ x, y }}>
            <div className="landing-spotlight-glow" />
          </motion.div>
        </div>
      )}
      {children}
    </Card>
  );
}

export function MagneticButton({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const x = useSpring(0, pointerSpring);
  const y = useSpring(0, pointerSpring);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - left - width / 2) * 0.075);
    y.set((event.clientY - top - height / 2) * 0.14);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <div className="inline-flex" onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
      <motion.div style={reduceMotion ? undefined : { x, y }}>{children}</motion.div>
    </div>
  );
}
