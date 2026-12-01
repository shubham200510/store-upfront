import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { AGENCY_NAME, buildWhatsAppUrl } from '@/config/agencyContact';
import { billingCycles } from '@/config/pricing';
import type { BillingCycle, PricingPlan } from '@/config/pricing';
import { formatINR } from '@/lib/format';
import { ActivePill } from './motion/ActivePill';
import { landingPress } from './motion/landingMotion';

export function BillingToggle({ billing, onChange }: { billing: BillingCycle; onChange: (cycle: BillingCycle) => void }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <div role="group" aria-label="Billing cycle" className="inline-flex gap-1 rounded-full border border-zinc-200 bg-white p-1">
        {(['monthly', 'annual'] as const).map(cycle => (
          <motion.button key={cycle} type="button" aria-pressed={cycle === billing} aria-describedby={cycle === 'annual' ? 'annual-billing-savings' : undefined}
            onClick={() => onChange(cycle)} whileTap={reduceMotion ? undefined : landingPress}
            className="relative isolate min-h-11 rounded-full px-4 text-sm font-semibold text-zinc-600 aria-pressed:font-bold aria-pressed:text-[#111111]">
            {cycle === billing && <ActivePill id="landing-billing-cycle" />}
            {billingCycles[cycle].label}
          </motion.button>
        ))}
      </div>
      <span id="annual-billing-savings" className="text-sm font-medium text-zinc-600">Save up to 30% · Free Setup</span>
    </div>
  );
}

export function PricingPlanCard({ plan, billing, onSelect }: { plan: PricingPlan; billing: BillingCycle; onSelect: () => void }) {
  const reduceMotion = useReducedMotion();
  const { name, subtitle, audience, features, featured, prioritySetup, prices, standees } = plan;
  const rate = prices[billing];
  const cycle = billingCycles[billing];
  const setup = prioritySetup ? 'Free Priority Setup' : rate.setupFee ? `+ ${formatINR(rate.setupFee)} one-time setup` : 'Free Setup';
  const annualSavings = formatINR(prices.monthly.amount * 12 - prices.annual.amount);
  const details = [
    `Hi ${AGENCY_NAME}, I’d like to ask about this storefront plan.`,
    `Plan: ${name}`,
    `Billing cycle: ${cycle.label}`,
    `Price: ${formatINR(rate.amount)} / ${cycle.period}`,
    setup,
  ].join('\n');

  return (
    <article className={`flex flex-col rounded-2xl bg-white p-5 lg:p-7 ${featured ? 'border-2 border-zinc-900' : 'border border-zinc-200'}`}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold tracking-[-0.03em]">{name}</h3>
        {featured && <span className="rounded-full bg-[#111111] px-2.5 py-1 text-[11px] font-semibold text-white">Most Popular</span>}
        {subtitle && <span className="text-xs font-medium text-zinc-600">{subtitle}</span>}
      </div>
      <div aria-live="polite">
        <p className="mt-4 flex items-baseline gap-1.5 tabular-nums">
          <strong className="text-4xl font-bold tracking-[-0.03em]">{formatINR(rate.amount)}</strong>
          <span className="text-sm text-zinc-600">/ {cycle.period}</span>
        </p>
        <p className="mt-1.5 text-xs font-medium text-zinc-600">{setup}{billing === 'annual' && ` · Save ${annualSavings}`}</p>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-zinc-600 md:min-h-16">{audience}</p>
      <ul className="mt-3 flex-1 space-y-2.5 border-t border-zinc-200 pt-4 text-sm">
        {features.map(feature => (
          <li key={feature} className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {feature}
          </li>
        ))}
        <li className="flex items-start gap-2 font-semibold">
          <Check size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {standees}
        </li>
      </ul>
      <motion.a href={buildWhatsAppUrl(details)} target="_blank" rel="noopener noreferrer" onClick={onSelect} whileTap={reduceMotion ? undefined : landingPress}
        className={`mt-6 inline-flex min-h-11 items-center justify-between gap-2 rounded-md border px-3 text-sm font-semibold ${featured ? 'border-[#111111] bg-[#111111] text-white hover:bg-zinc-800' : 'border-zinc-200 hover:bg-[#FAFAFA]'}`}>
        Ask about {name} on WhatsApp <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
      </motion.a>
    </article>
  );
}
