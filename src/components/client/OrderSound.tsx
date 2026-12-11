import { useEffect, useRef, useState } from 'react';
import { buttonClass } from '@/components/admin/adminUi';
export function OrderSound({ newest }: { newest?: string }) {
  const audio = useRef<AudioContext | null>(null),
    last = useRef(newest);
  const [enabled, setEnabled] = useState(false);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    const ctx = audio.current;
    if (ctx && enabled && newest && last.current && newest !== last.current) {
      const tone = ctx.createOscillator(),
        gain = ctx.createGain();
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      tone.connect(gain);
      gain.connect(ctx.destination);
      tone.start();
      tone.stop(ctx.currentTime + 0.25);
    }
    last.current = newest;
  }, [newest, enabled]);
  return (
    <button
      className={buttonClass}
      aria-pressed={enabled}
      onClick={async () => {
        if (enabled) {
          setEnabled(false);
          return;
        }
        try {
          audio.current ??= new AudioContext();
          await audio.current.resume();
          setEnabled(true);
        } catch {
          setEnabled(false);
        }
      }}
    >
      Order sound {enabled ? 'on' : 'off'}
    </button>
  );
}
