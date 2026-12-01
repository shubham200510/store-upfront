import { useState } from 'react';
import { pricingPlans } from '@/config/pricing';
import type { BillingCycle, PlanName } from '@/config/pricing';
import { CallbackBar } from './CallbackBar';
import { LandingReveal } from './motion/LandingReveal';
import { BillingToggle, PricingPlanCard } from './PricingPlanCard';

export function PricingAndCtaSection() {
  const [plan, setPlan] = useState<PlanName | ''>('');
  const [billing, setBilling] = useState<BillingCycle>('monthly');

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 border-y border-gray-200 bg-[#F6F7F9] py-12 sm:py-16 lg:py-20">
      <div className="landing-container">
        <LandingReveal>
          <h2 id="pricing-title" className="text-3xl font-bold tracking-[-0.045em] sm:text-4xl lg:text-5xl">Plans for your storefront</h2>
        </LandingReveal>
        <BillingToggle billing={billing} onChange={setBilling} />
        <div className="mt-7 grid gap-4 md:grid-cols-3 lg:gap-5">
          {pricingPlans.map(option => <PricingPlanCard key={option.name} plan={option} billing={billing} onSelect={() => setPlan(option.name)} />)}
        </div>
        <CallbackBar billing={billing} plan={plan} />
      </div>
    </section>
  );
}
