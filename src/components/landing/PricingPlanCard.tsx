import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { billingCycles } from '@/config/pricing';
import type { BillingCycle, PricingPlan } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { AGENCY_NAME, buildWhatsAppUrl } from '@/config/agencyContact';

export function BillingToggle({ billing, onChange }: { billing: BillingCycle; onChange: (cycle: BillingCycle) => void }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
      <div role="group" aria-label="Billing cycle" className="inline-flex gap-1 rounded-full border border-[#D8DED2] bg-white p-1">
        {(['monthly', 'annual'] as const).map(cycle => (
          <button key={cycle} type="button" aria-pressed={cycle === billing} aria-describedby={cycle === 'annual' ? 'annual-billing-savings' : undefined} onClick={() => onChange(cycle)}
            className="relative isolate min-h-10 rounded-full px-4 text-sm font-bold text-[#3B5548] aria-pressed:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146348]">
            {cycle === billing && (reduceMotion
              ? <span aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-[#146348]" />
              : <motion.span aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-[#146348]" layoutId="pricing-billing"
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }} />)}
            {billingCycles[cycle].label}
          </button>
        ))}
      </div>
      <span id="annual-billing-savings" className="rounded-full border border-[#D4E1D0] bg-[#E8F2E9] px-2.5 py-1 text-xs font-semibold text-[#24563F]">Save up to 30% · Free Setup</span>
    </div>
  );
}

export function PricingPlanCard({ plan, billing, onSelect }: { plan: PricingPlan; billing: BillingCycle; onSelect: () => void }) {
  const { name, subtitle, audience, features, featured, prioritySetup, prices, standees } = plan;
  const rate = prices[billing];
  const cycle = billingCycles[billing];
  const setup = prioritySetup ? 'Free Priority Setup' : rate.setupFee ? `+ ${formatINR(rate.setupFee)} one-time setup` : 'Free Setup';
  const annualSavings = name === 'Starter' ? '2 Months Free' : `Save ${formatINR(prices.monthly.amount * 12 - prices.annual.amount)}`;
  const subdued = featured ? 'text-[#DAE9DE]' : 'text-[#53584F]';
  const details = [
    `Hi ${AGENCY_NAME}, I’d like to ask about this storefront plan.`,
    `Plan: ${name}`,
    `Billing cycle: ${cycle.label}`,
    `Price: ${formatINR(rate.amount)} / ${cycle.period}`,
    setup,
  ].join('\n');

  return (
    <article className={`flex flex-col rounded-xl border p-4 sm:p-5 ${featured ? 'border-[#B48A28]/50 bg-[var(--landing-obsidian)] text-[var(--landing-ivory)]' : 'border-[var(--landing-hairline)] bg-white'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="[font-family:var(--landing-sans)] text-lg font-bold">{name}{subtitle && <span className={`ml-1.5 text-sm font-semibold ${subdued}`}>/ {subtitle}</span>}</h3>
        {featured && <span className="rounded-full bg-[#F8EED3] px-2 py-1 text-[10px] font-bold text-[#614815]">Most Popular</span>}
      </div>
      <div aria-live="polite">
        <p className="mt-3 flex flex-wrap items-baseline gap-1.5 tabular-nums">
          <strong className="[font-family:var(--landing-sans)] text-3xl font-bold tracking-tight">{formatINR(rate.amount)}</strong>
          <span className={`text-sm ${subdued}`}>/ {cycle.period}</span>
        </p>
        <p className={`mt-1 text-xs font-medium ${subdued}`}>{setup}{billing === 'annual' && ` · ${annualSavings}`}</p>
      </div>
      <p className={`mt-3 min-h-10 text-sm leading-snug ${subdued}`}>{audience}</p>
      <ul className={`mt-4 flex-1 space-y-2 border-t pt-4 text-sm ${featured ? 'border-white/20' : 'border-[#E8E6DD]'}`}>
        {features.map(feature => <li key={feature} className="flex items-start gap-2">
          <Check size={15} className={`mt-0.5 shrink-0 ${featured ? 'text-[#B9E1C2]' : 'text-[#146348]'}`} aria-hidden="true" /> {feature}
        </li>)}
        <li className="flex items-start gap-2 font-bold">
          <Check size={15} className={`mt-0.5 shrink-0 ${featured ? 'text-[#B9E1C2]' : 'text-[#146348]'}`} aria-hidden="true" /> {standees}
        </li>
      </ul>
      <a href={buildWhatsAppUrl(details)} target="_blank" rel="noopener noreferrer" onClick={onSelect}
        className={`mt-5 inline-flex min-h-11 items-center justify-between gap-2 rounded-md border px-3 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${featured ? 'border-[#E9CB77] bg-[#E9CB77] text-[#171813] hover:bg-[#F3DE9F]' : 'border-[#D6DECF] bg-[#F3F6EE] text-[#143C31] hover:bg-[#E8F2E9]'}`}>
        Ask about {name} on WhatsApp <ArrowRight size={16} aria-hidden="true" />
      </a>
    </article>
  );
}
