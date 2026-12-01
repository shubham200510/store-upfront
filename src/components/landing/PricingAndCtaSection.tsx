import { MessageCircle } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { billingCycles, pricingPlans } from '@/config/pricing';
import type { BillingCycle, PlanName } from '@/config/pricing';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import { BUSINESS_CATEGORIES, BUSINESS_CATEGORY_LABELS } from '@/types/business';
import { BrandLogoMark } from './BrandLogoMark';
import { BillingToggle, PricingPlanCard } from './PricingPlanCard';
import { agencyWhatsAppUrl } from './landingContent';

const fieldClass = 'mt-1.5 block min-h-11 w-full rounded-md border border-[#D7D9CB] bg-white px-3 py-2 text-base font-normal text-[#111317] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#146348]';

function DemoRequestForm({ plan, billing }: { plan: PlanName | null; billing: BillingCycle }) {
  const [phoneError, setPhoneError] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const shop = String(form.get('shop') ?? '').trim();
    const city = String(form.get('city') ?? '').trim();
    const rawCategory = form.get('category');
    const category = BUSINESS_CATEGORIES.find(key => key === rawCategory);
    const phoneInput = event.currentTarget.querySelector<HTMLInputElement>('input[name="whatsapp"]');
    if (!shop || !city || !category || !phoneInput) return;

    const phone = normalizeIndianPhone(phoneInput.value);
    if (!/^[1-9]\d{7,14}$/.test(phone)) {
      setPhoneError(true);
      phoneInput.focus();
      return;
    }

    const message = [
      'Hi StoreUpfront, I’d like a free storefront demo for my shop.',
      `Shop: ${shop}`,
      `Category: ${BUSINESS_CATEGORY_LABELS[category]}`,
      `City: ${city}`,
      `WhatsApp: +${phone}`,
      ...(plan ? [`Plan: ${plan}`] : []),
      `Billing cycle: ${billingCycles[billing].label}`,
    ].join('\n');
    window.open(agencyWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
  }

  return (
    <form onSubmit={submit} className="grid gap-x-4 gap-y-3 sm:grid-cols-2" aria-label="Request a free demo">
      <label className="block text-sm font-semibold">Shop Name
        <input name="shop" autoComplete="organization" required maxLength={100} pattern=".*\S.*" className={fieldClass} />
      </label>
      <label className="block text-sm font-semibold">Category
        <select name="category" required defaultValue="" className={fieldClass}>
          <option value="" disabled>Choose a category</option>
          {BUSINESS_CATEGORIES.map(category => <option key={category} value={category}>{BUSINESS_CATEGORY_LABELS[category]}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold">City
        <input name="city" autoComplete="address-level2" required maxLength={80} pattern=".*\S.*" className={fieldClass} />
      </label>
      <div>
        <label htmlFor="landing-whatsapp-number" className="block text-sm font-semibold">WhatsApp number</label>
        <input id="landing-whatsapp-number" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" required maxLength={24}
          aria-invalid={phoneError || undefined} aria-describedby={phoneError ? 'landing-phone-error' : undefined}
          onChange={() => setPhoneError(false)} className={fieldClass} />
        {phoneError && <span id="landing-phone-error" role="alert" className="mt-1.5 block text-xs text-[#9A3412]">
          Enter a valid WhatsApp number, with country code for international numbers.
        </span>}
      </div>
      <p role="status" className="text-sm font-medium text-[#385A45] sm:col-span-2">{plan ? `${plan} · ` : ''}{billingCycles[billing].label} billing</p>
      <button type="submit" className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#146348] px-3 text-sm font-bold text-white hover:bg-[#104935] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146348] sm:col-span-2 sm:justify-self-start">
        <MessageCircle size={17} aria-hidden="true" /> Request demo on WhatsApp
      </button>
    </form>
  );
}

export function PricingAndCtaSection() {
  const [plan, setPlan] = useState<PlanName | null>(null);
  const [billing, setBilling] = useState<BillingCycle>('monthly');

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-28 border-y border-[#E7E2D8] bg-[#F3F1EA] py-12 sm:py-16 lg:scroll-mt-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-7 lg:px-10">
        <ScrollReveal>
          <h2 id="pricing-title" className="[font-family:var(--landing-display)] text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Plans for your storefront</h2>
          <BillingToggle billing={billing} onChange={setBilling} />
          <p id="starter-daily-rate" className="mt-2 text-xs text-[#53584F]">₹4/day is the approximate daily cost on the annual Starter plan.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3 lg:mt-8 lg:gap-5">
            {pricingPlans.map(option => <PricingPlanCard key={option.name} plan={option} billing={billing} onSelect={() => setPlan(option.name)} />)}
          </div>
        </ScrollReveal>
        <div id="request-demo" className="mt-8 grid scroll-mt-28 gap-5 rounded-xl border border-[#D7DDCE] bg-[#EEF2E8] p-4 sm:p-6 md:grid-cols-[0.85fr_1.15fr] lg:mt-10 lg:scroll-mt-24 lg:p-8">
          <div>
            <h3 className="max-w-[18ch] [font-family:var(--landing-display)] text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Request a free demo for your shop</h3>
            <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-[#4B594E]">Share a few details so we can show you how a storefront would work for your business.</p>
          </div>
          <DemoRequestForm plan={plan} billing={billing} />
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-5 sm:px-7 lg:px-10">
      <Link to="/" className="inline-flex min-h-11 items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
        <BrandLogoMark />
      </Link>
      <nav aria-label="Account links" className="flex flex-wrap items-center gap-x-4 text-sm font-semibold text-[#405143]">
        <Link to="/manage" className="inline-flex min-h-10 items-center rounded-sm hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Shop Owner Login</Link>
        <Link to="/super-admin" className="inline-flex min-h-10 items-center rounded-sm hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Agency Admin</Link>
      </nav>
    </footer>
  );
}
