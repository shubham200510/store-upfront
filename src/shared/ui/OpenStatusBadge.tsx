import { useEffect, useState } from 'react';
import { getIstOpenStatus } from '@/shared/lib/format';
import type { BusinessTimings } from '@/types/business';

export function OpenStatusBadge({ timings, theme = 'light' }: { timings: BusinessTimings; theme?: 'light' | 'dark' }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const dark = theme === 'dark';
  const { isOpen, label, detail } = getIstOpenStatus(timings, now);

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border px-3 py-1 text-xs ${dark ? 'border-white/20 bg-[#17191D] text-[#F5F5F4]' : 'border-stone-200 bg-stone-50 text-stone-900'}`}>
      <span aria-hidden="true" className={`size-2 rounded-full ${isOpen ? (dark ? 'bg-[#A3E635]' : 'bg-emerald-600') : (dark ? 'bg-slate-400' : 'bg-slate-500')}`} />
      <span className="font-semibold">{label}</span>
      <span className={dark ? 'text-[#B0B3B8]' : 'text-stone-600'}>{detail}</span>
    </span>
  );
}
