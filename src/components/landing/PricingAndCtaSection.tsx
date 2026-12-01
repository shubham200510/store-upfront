import { useState } from 'react';
import { pricingPlans } from '@/config/pricing';
import type { BillingCycle, PlanName } from '@/config/pricing';
import { CallbackBar } from './CallbackBar';
import { ScrollReveal, StaggerContainer, StaggerItem } from './MotionPrimitives';
import { BillingToggle, PricingPlanCard } from './PricingPlanCard';

export function PricingAndCtaSection() {
  const [plan, setPlan] = useState<PlanName | ''>('');
  const [billing, setBilling] = useState<BillingCycle>('monthly');

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-16 border-y border-gray-200 bg-[#F6F7F9] py-12 sm:py-16 lg:py-20">
      <div className="landing-container">
        <ScrollReveal>
          <h2 id="pricing-title" className="text-3xl font-bold tracking-[-0.045em] sm:text-4xl lg:text-5xl">Plans for your storefront</h2>
        </ScrollReveal>
        <BillingToggle billing={billing} onChange={setBilling} />
        <StaggerContainer className="mt-7 grid gap-4 md:grid-cols-3 lg:gap-5">
          {pricingPlans.map(option => (
            <StaggerItem key={option.name} lift className="flex min-w-0 [&>article]:w-full">
              <PricingPlanCard plan={option} billing={billing} onSelect={() => setPlan(option.name)} />
            </StaggerItem>
          ))}
        </StaggerContainer>
        <CallbackBar billing={billing} plan={plan} />
      </div>
    </section>
  );
}
