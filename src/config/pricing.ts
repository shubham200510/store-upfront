export const billingCycles = {
  monthly: { label: 'Monthly', period: 'mo' },
  annual: { label: 'Annual', period: 'yr' },
} as const;

export type BillingCycle = keyof typeof billingCycles;

interface PricingPlan {
  name: string;
  subtitle?: string;
  audience: string;
  featured?: boolean;
  prioritySetup?: boolean;
  prices: Record<BillingCycle, { amount: number; setupFee: number }>;
  features: readonly string[];
  standees: string;
}

export const pricingPlans = [
  {
    name: 'Starter', subtitle: 'Dukaan Pack',
    audience: 'Kirana, sweet shops, chemists, dry cleaners and small cafes',
    prices: { monthly: { amount: 149, setupFee: 299 }, annual: { amount: 1499, setupFee: 0 } },
    features: ['Mobile catalog', '0% commission WhatsApp ordering', 'Direct Google review QR and optional private feedback'],
    standees: '1 Free Counter QR Standee',
  },
  {
    name: 'Growth', featured: true,
    audience: 'Salons, clinics, gyms, coaching institutes and electronics stores',
    prices: { monthly: { amount: 299, setupFee: 499 }, annual: { amount: 2499, setupFee: 0 } },
    features: ['Everything in Starter', 'WhatsApp appointment and demo booking', 'Size and pack variant pricing', 'Festive offer banners', '30-day QR scan analytics'],
    standees: '2 Free QR Standees',
  },
  {
    name: 'Pro', subtitle: 'High-Ticket', prioritySetup: true,
    audience: 'Real estate, hotels and multi-branch showrooms',
    prices: { monthly: { amount: 599, setupFee: 0 }, annual: { amount: 4999, setupFee: 0 } },
    features: ['Everything in Growth', 'Custom domain connection', 'EMI, site visit and stay booking tools', 'Dedicated catalog onboarding'],
    standees: '5 Free QR Standees',
  },
] as const satisfies readonly PricingPlan[];

export type PlanName = (typeof pricingPlans)[number]['name'];
export type { PricingPlan };
