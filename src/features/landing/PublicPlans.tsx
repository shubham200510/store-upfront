import { useEffect, useState } from 'react';
import { publicCatalog } from '@/data/supabase';
import type { ConsolePlan, PlatformPreferences } from '@/types/console';
import { formatINR } from '@/shared/lib/format';

export function usePublishedWebsite() {
  const [prefs, setPrefs] = useState<PlatformPreferences>(),
    [plans, setPlans] = useState<ConsolePlan[]>([]);
  useEffect(() => {
    if (!publicCatalog) return;
    let current = true;
    void Promise.all([
      publicCatalog.from('platform_preferences').select('*').eq('id', true).maybeSingle(),
      publicCatalog.from('published_plans').select('*').order('annual'),
    ]).then(([p, rows]) => {
      if (current) {
        if (p.data) setPrefs(p.data);
        if (rows.data) setPlans(rows.data);
      }
    });
    return () => {
      current = false;
    };
  }, []);
  return { prefs, plans };
}
export function PublicPlans({ plans, yearly }: { plans: ConsolePlan[]; yearly: boolean }) {
  const [choice, setChoice] = useState<boolean>();
  const annual = choice ?? yearly;
  if (!plans.length) return null;
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-semibold">Storefront plans</h2>
        <div>
          {[true, false].map((v) => (
            <button
              aria-pressed={v === annual}
              key={String(v)}
              className="rounded border px-4 py-2 aria-pressed:bg-emerald-900 aria-pressed:text-white"
              onClick={() => setChoice(v)}
            >
              {v ? 'Yearly' : 'Monthly'}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {plans.map((p) => (
          <article key={p.name} className="rounded-xl border bg-white p-6">
            <h3>{p.name}</h3>
            <p className="text-2xl font-semibold">
              {formatINR(annual ? p.annual : p.monthly)} / {annual ? 'year' : 'month'}
            </p>
            <p>{p.standees} QR standee(s)</p>
            <a className="underline" href="#contact">
              Ask about {p.name}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
