import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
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
      <div role="group" aria-label="Billing cycle" className="inline-flex gap-1 rounded-full border border-slate-200 bg-white p-1">
        {(['monthly', 'annual'] as const).map(cycle => (
          <motion.button key={cycle} type="button" aria-pressed={cycle === billing} aria-describedby={cycle === 'annual' ? 'annual-billing-savings' : undefined}
            onClick={() => onChange(cycle)} whileTap={reduceMotion ? undefined : landingPress}
            className="relative isolate min-h-11 rounded-full px-4 text-sm font-semibold text-slate-600 aria-pressed:font-bold aria-pressed:text-indigo-950">
            {cycle === billing && <ActivePill id="landing-billing-cycle" className="bg-indigo-100" />}
            {billingCycles[cycle].label}
          </motion.button>
        ))}
      </div>
      <span id="annual-billing-savings" className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900">Save up to 30% · Free Setup</span>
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
    <article className={`relative flex flex-col overflow-hidden rounded-2xl bg-white p-5 shadow-xl shadow-slate-900/5 lg:p-7 ${featured ? 'border-2 border-indigo-500' : 'border border-slate-200'}`}>
      {featured && (
        <div className="-mx-5 -mt-5 mb-4 flex min-h-9 items-center justify-center gap-2 bg-gradient-to-r from-indigo-700 to-blue-600 px-3 text-xs font-bold text-white lg:-mx-7 lg:-mt-7">
          <Sparkles size={15} aria-hidden="true" /> Most Popular
        </div>
      )}
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold tracking-[-0.03em]">{name}</h3>
        {subtitle && <span className="text-xs font-medium text-slate-600">{subtitle}</span>}
      </div>
      <div aria-live="polite">
        <p className="mt-4 flex items-baseline gap-1.5 tabular-nums">
          <strong className="text-4xl font-bold tracking-[-0.03em]">{formatINR(rate.amount)}</strong>
          <span className="text-sm text-slate-600">/ {cycle.period}</span>
        </p>
        <p className="mt-1.5 text-xs font-medium text-slate-600">{setup}{billing === 'annual' && ` · Save ${annualSavings}`}</p>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 md:min-h-16">{audience}</p>
      <ul className="mt-3 flex-1 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
        {features.map(feature => (
          <li key={feature} className="flex items-start gap-2">
            <Check size={15} className="mt-0.5 shrink-0 text-indigo-700" aria-hidden="true" /> {feature}
          </li>
        ))}
        <li className="flex items-start gap-2 font-semibold">
          <Check size={15} className="mt-0.5 shrink-0 text-indigo-700" aria-hidden="true" /> {standees}
        </li>
      </ul>
      <motion.a href={buildWhatsAppUrl(details)} target="_blank" rel="noopener noreferrer" onClick={onSelect} whileTap={reduceMotion ? undefined : landingPress}
        className={`mt-6 inline-flex min-h-11 items-center justify-between gap-2 rounded-md border px-3 text-sm font-semibold ${featured ? 'border-indigo-700 bg-indigo-700 text-white hover:bg-indigo-800' : 'border-indigo-200 text-indigo-800 hover:bg-indigo-50'}`}>
        Ask about {name} on WhatsApp <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
      </motion.a>
    </article>
  );
}
