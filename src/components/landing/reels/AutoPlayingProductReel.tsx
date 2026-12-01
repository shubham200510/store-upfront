import { animate, AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { Film, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { landingTransition } from '../motion/landingMotion';
import { getReelContent, reelScenes, REEL_MS, SCENE_MS } from './reelContent';
import type { ProductReelMode } from './reelContent';
import { ReelScanScene } from './ReelScanScene';
import { ReelChoiceScene, ReelSummaryScene } from './ReelActionScenes';

interface ProductReelProps {
  mode: ProductReelMode;
}

function ProductReel({ mode }: ProductReelProps) {
  const frame = useRef<HTMLElement>(null);
  const inView = useInView(frame, { amount: 0.25 });
  const reducedMotion = Boolean(useReducedMotion());
  const [playIntent, setPlayIntent] = useState<boolean | null>(null);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const [scene, setScene] = useState(0);
  const time = useMotionValue(0);
  const progress = useTransform(time, elapsed => elapsed / REEL_MS);
  const playing = playIntent ?? !reducedMotion;
  const running = playing && inView && pageVisible;
  const content = getReelContent(mode);

  useEffect(() => {
    function updateVisibility() { setPageVisible(!document.hidden); }
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  useEffect(() => {
    if (!running) return;

    function playClock() {
      return animate(time, REEL_MS, { duration: (REEL_MS - time.get()) / 1000, ease: 'linear' });
    }

    let playback = playClock();
    const timer = window.setInterval(() => {
      const elapsed = time.get();
      if (elapsed >= REEL_MS) {
        playback.stop();
        time.jump(0);
        setScene(0);
        playback = playClock();
        return;
      }

      setScene(Math.floor(elapsed / SCENE_MS));
    }, 48);

    return () => {
      window.clearInterval(timer);
      playback.stop();
    };
  }, [running, time]);

  function showScene(index: number) {
    setPlayIntent(false);
    time.jump(index * SCENE_MS + (index === 1 ? 2350 : 850));
    setScene(index);
  }

  return (
    <section ref={frame} aria-label={`${content.label} product reel`} data-reel-mode={mode}
      className="landing-dark min-w-0 overflow-hidden rounded-2xl border border-slate-700 bg-[#0B1120]">
      <header className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-700/80 bg-slate-900 px-3 py-2 sm:px-4">
        <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-100 sm:text-xs">
          <Film size={15} className="shrink-0 text-cyan-300" aria-hidden="true" /> {content.label}
        </span>
        <span className="rounded-full border border-indigo-400/25 bg-indigo-400/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-100">Product preview</span>
      </header>
      <div className="landing-reel-screen grid min-h-[226px] min-w-0 items-center px-2.5 py-3.5 sm:min-h-[252px] sm:px-4">
        <AnimatePresence initial={false} mode="sync">
          <motion.div key={scene} data-reel-scene={scene + 1}
            className="col-start-1 row-start-1 min-w-0"
            initial={reducedMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={reducedMotion ? { duration: 0 } : { ...landingTransition, duration: 0.28 }}>
            {scene === 0 && <ReelScanScene content={content} time={time} reducedMotion={reducedMotion} />}
            {scene === 1 && <ReelChoiceScene content={content} time={time} reducedMotion={reducedMotion} />}
            {scene === 2 && <ReelSummaryScene content={content} time={time} reducedMotion={reducedMotion} />}
          </motion.div>
        </AnimatePresence>
      </div>
      <footer className="bg-slate-900">
        <div className="relative h-1 bg-slate-700" aria-hidden="true" data-reel-progress>
          <motion.div className="h-full origin-left bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400" style={{ scaleX: progress }} />
          <span className="absolute inset-y-0 left-1/3 w-px bg-[#0B1120]/80" />
          <span className="absolute inset-y-0 left-2/3 w-px bg-[#0B1120]/80" />
        </div>
        <div className="flex items-center justify-between gap-1.5 px-2.5 py-1 sm:gap-3 sm:px-3">
          <button type="button" aria-label={playing ? 'Pause reel' : 'Play reel'} onClick={() => setPlayIntent(!playing)}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-white hover:bg-white/10">
            {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          </button>
          <p className="flex-1 text-[10px] font-semibold leading-tight text-slate-300 sm:text-xs">{reelScenes[scene]}</p>
          <div role="group" aria-label="Reel scenes" className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            {reelScenes.map((label, index) => (
              <button key={label} type="button" aria-label={`Scene ${index + 1}: ${label}`} aria-pressed={scene === index} onClick={() => showScene(index)}
                className="grid size-9 place-items-center rounded-md text-[11px] font-bold tabular-nums text-slate-300 hover:bg-white/10 aria-pressed:bg-indigo-700 aria-pressed:text-white">
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </section>
  );
}

export function AutoPlayingProductReel({ mode }: ProductReelProps) {
  return <ProductReel key={mode} mode={mode} />;
}
