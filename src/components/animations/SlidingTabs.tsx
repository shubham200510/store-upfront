import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';

interface SlidingTabsProps {
  tabs: readonly { id: string; label: string; count?: number }[];
  activeTabId: string;
  onSelect: (id: string) => void;
  accentColor?: string;
  surfaceClassName?: string;
}

export function SlidingTabs({
  tabs,
  activeTabId,
  onSelect,
  accentColor = 'currentColor',
  surfaceClassName = 'bg-stone-50 text-stone-900',
}: SlidingTabsProps) {
  const layoutId = useId();
  const reduceMotion = useReducedMotion();

  if (tabs.length === 0) return null;

  return (
    <div className={`sticky top-0 z-20 border-b border-stone-500/20 ${surfaceClassName}`}>
      <div role="group" aria-label="Categories" className="no-scrollbar flex gap-1 overflow-x-auto px-3 py-2">
        {tabs.map(({ id, label, count }) => {
          const active = id === activeTabId;
          const pillClass = 'pointer-events-none absolute inset-0 rounded-full opacity-[0.15]';

          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(id)}
              className="relative min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {active && (reduceMotion
                ? <span className={pillClass} style={{ backgroundColor: accentColor }} />
                : <motion.span
                    layoutId={layoutId}
                    className={pillClass}
                    style={{ backgroundColor: accentColor }}
                    transition={{ type: 'tween', duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  />)}
              <span className={`relative ${active ? 'font-semibold' : 'font-medium'}`}>
                {label}{count !== undefined && <span className="ml-1.5 tabular-nums">({count})</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
