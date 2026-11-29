import { useEffect, useState } from 'react';
import { getIstOpenStatus } from '@/lib/format';
import type { BusinessTimings } from '@/types/business';

export function OpenStatusBadge({ timings }: { timings: BusinessTimings }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const { isOpen, label, detail } = getIstOpenStatus(timings, now);

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs text-stone-900">
      <span aria-hidden="true" className={`size-2 rounded-full ${isOpen ? 'bg-emerald-600' : 'bg-slate-500'}`} />
      <span className="font-semibold">{label}</span>
      <span className="text-stone-600">{detail}</span>
    </span>
  );
}
