import { motion, useReducedMotion } from 'framer-motion';
import { Mail, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AGENCY_NAME, buildEmailUrl, buildWhatsAppUrl } from '@/config/agencyContact';
import { billingCycles, pricingPlans } from '@/config/pricing';
import type { BillingCycle, PlanName } from '@/config/pricing';
import { BUSINESS_CATEGORIES, BUSINESS_CATEGORY_LABELS } from '@/types/business';
import { BillingToggle, PricingPlanCard } from './PricingPlanCard';
import { LandingReveal } from './motion/LandingReveal';
import { landingPress } from './motion/landingMotion';

const fieldClass = 'mt-2 block min-h-11 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-base font-normal';

function DemoRequestForm({ plan, billing, selectPlan }: { plan: PlanName | ''; billing: BillingCycle; selectPlan: (name: PlanName | '') => void }) {
  const reduceMotion = useReducedMotion();
  const press = reduceMotion ? undefined : landingPress;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const shop = String(form.get('shop') ?? '').trim();
    const city = String(form.get('city') ?? '').trim();
    const category = BUSINESS_CATEGORIES.find(key => key === form.get('category'));
    if (!shop || !city || !category) return;

    const message = [
      `Hi ${AGENCY_NAME}, I’d like a free storefront demo for my business.`,
      `Shop: ${shop}`,
      `Category: ${BUSINESS_CATEGORY_LABELS[category]}`,
      `City: ${city}`,
      `Plan: ${plan || 'Help me choose'}`,
      `Billing cycle: ${billingCycles[billing].label}`,
    ].join('\n');
    const submitter = event.nativeEvent instanceof SubmitEvent ? event.nativeEvent.submitter : null;
    if (submitter instanceof HTMLButtonElement && submitter.value === 'email') {
      window.location.href = buildEmailUrl('Free storefront demo request', message);
    } else {
      window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" aria-labelledby="inquiry-title">
      <label className="text-sm font-semibold">Shop Name
        <input name="shop" autoComplete="organization" required maxLength={100} pattern=".*\S.*" className={fieldClass} />
      </label>
      <label className="text-sm font-semibold">Category
        <select name="category" required defaultValue="" className={fieldClass}>
          <option value="" disabled>Choose a category</option>
          {BUSINESS_CATEGORIES.map(category => <option key={category} value={category}>{BUSINESS_CATEGORY_LABELS[category]}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">City
        <input name="city" autoComplete="address-level2" required maxLength={80} pattern=".*\S.*" className={fieldClass} />
      </label>
      <label className="text-sm font-semibold">Plan
        <select name="plan" value={plan} className={fieldClass}
          onChange={event => selectPlan(pricingPlans.find(option => option.name === event.target.value)?.name ?? '')}>
          <option value="">Help me choose</option>
          {pricingPlans.map(option => <option key={option.name} value={option.name}>{option.name}</option>)}
        </select>
      </label>
      <p role="status" className="text-sm text-zinc-600 sm:col-span-2">{billingCycles[billing].label} billing</p>
      <div className="flex flex-wrap gap-2.5 sm:col-span-2">
        <motion.button type="submit" name="channel" value="whatsapp" whileTap={press}
          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#111111] px-3 text-sm font-semibold text-white hover:bg-zinc-800">
          <MessageCircle size={17} className="text-[#059669]" aria-hidden="true" /> Request on WhatsApp
        </motion.button>
        <motion.button type="submit" name="channel" value="email" whileTap={press}
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-zinc-200 px-3 text-sm font-semibold hover:bg-[#FAFAFA]">
          <Mail size={17} aria-hidden="true" /> Send via Email
        </motion.button>
      </div>
    </form>
  );
}

export function PricingAndCtaSection() {
  const [plan, setPlan] = useState<PlanName | ''>('');
  const [billing, setBilling] = useState<BillingCycle>('monthly');

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-20 border-y border-zinc-200 bg-[#FAFAFA] py-20 sm:py-24 lg:py-32">
      <div className="landing-container">
        <LandingReveal>
          <h2 id="pricing-title" className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-5xl">Plans for your storefront</h2>
        </LandingReveal>
        <BillingToggle billing={billing} onChange={setBilling} />
        <div className="mt-7 grid gap-4 md:grid-cols-3 lg:gap-5">
          {pricingPlans.map(option => <PricingPlanCard key={option.name} plan={option} billing={billing} onSelect={() => setPlan(option.name)} />)}
        </div>
        <div id="request-demo" className="mt-8 grid scroll-mt-20 gap-7 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:mt-12 lg:gap-12 lg:p-10">
          <div>
            <h3 id="inquiry-title" className="text-2xl font-bold tracking-[-0.03em] sm:text-3xl">Request a Free Demo</h3>
            <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-zinc-600">Tell us about your business so we can show you a storefront built for your category.</p>
          </div>
          <DemoRequestForm plan={plan} billing={billing} selectPlan={setPlan} />
        </div>
      </div>
    </section>
  );
}
