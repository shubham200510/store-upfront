import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useState } from 'react';
import { landingDemos } from './landingContent';

const rows = [landingDemos.slice(0, 8), landingDemos.slice(8)];

export function CategoryMarquee() {
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  return (
    <section aria-labelledby="marquee-title" className="landing-marquee border-y border-[var(--landing-hairline)] bg-[var(--landing-sand)] py-5" data-paused={paused}>
      <div className="landing-container mb-3 flex items-center justify-between gap-3">
        <h2 id="marquee-title" className="[font-family:var(--landing-mono)] text-xs font-semibold">15 business categories</h2>
        {!reduceMotion && (
          <button type="button" onClick={() => setPaused(value => !value)} className="landing-marquee-control inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-[#51451F] hover:bg-black/5">
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            {paused ? 'Play categories' : 'Pause categories'}
          </button>
        )}
      </div>
      <div className="landing-marquee-rows grid gap-2.5 overflow-hidden">
        {rows.map((row, index) => (
          <div key={index} className={`landing-marquee-track ${index === 1 ? 'landing-marquee-reverse' : ''} ${reduceMotion ? '' : 'landing-marquee-moving'}`}>
            {Array.from({ length: reduceMotion ? 1 : 2 }, (_, copy) => (
              <ul key={copy} className="landing-marquee-group" aria-hidden={copy > 0 || undefined}>
                {row.map(({ category, label }) => (
                  <li key={category} className={`rounded-full border px-4 py-2 text-xs font-bold sm:text-sm ${index === 0
                    ? 'border-[#B48A28]/30 bg-[#F8EED3] text-[#614815]'
                    : 'border-[#146348]/20 bg-[#E4EEE7] text-[#154A39]'}`}>
                    {label}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
