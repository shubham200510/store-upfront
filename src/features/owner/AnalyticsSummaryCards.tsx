import type { AnalyticsSummary } from '@/types/workspace';

const metrics = [
  ['qr_menu_scan', 'Menu QR Scans'],
  ['qr_review_scan', 'Review QR Scans'],
  ['whatsapp_click', 'WhatsApp Clicks'],
  ['call_click', 'Call Clicks'],
  ['maps_click', 'Maps Clicks'],
] as const satisfies readonly (readonly [keyof AnalyticsSummary, string])[];

const countFormat = new Intl.NumberFormat('en-IN');

export function AnalyticsSummaryCards({ summary }: { summary: AnalyticsSummary }) {
  return (
    <section aria-label="30-day analytics" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-2xl font-semibold">Last 30 days</h2>
        <p className="text-sm text-stone-700">{countFormat.format(summary.total)} total events</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-5">
        {metrics.map(([key, label]) => (
          <div key={key} className="rounded-md border border-stone-300 bg-[#FFFCF7] px-3 py-3">
            <dt className="text-xs font-medium text-stone-700">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{countFormat.format(summary[key])}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
