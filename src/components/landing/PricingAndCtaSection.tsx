import { ArrowRight, Check, MessageCircle, Store } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { formatINR } from '@/lib/format';
import { normalizeIndianPhone } from '@/lib/whatsapp';
import { BUSINESS_CATEGORIES, BUSINESS_CATEGORY_LABELS } from '@/types/business';
import { agencyWhatsAppUrl } from './landingContent';

const pricingPlans = [
  {
    name: 'Starter', price: 3999, period: 'year', setup: 999,
    audience: 'Cafes, sweet shops, chemists, grocery and dry cleaners',
    features: ['Full digital catalog', 'WhatsApp ordering', 'Direct Google review link', 'Printable QR standee'],
    featured: false,
  },
  {
    name: 'Growth', price: 6999, period: 'year', setup: 1999,
    audience: 'Salons, clinics, gyms, coaching institutes and electronics stores',
    features: ['Appointment and demo bookings', 'Variant pricing', 'Offer banners', '30-day analytics'],
    featured: true,
  },
  {
    name: 'Flagship', price: 1299, period: 'month', setup: null,
    audience: 'Real estate, hotels and multi-branch brands',
    features: ['Architectural showcase', 'Custom domain support', 'Priority catalog setup'],
    featured: false,
  },
] as const;

type Plan = (typeof pricingPlans)[number];
type PlanName = Plan['name'];

const fieldClass = 'mt-1.5 block min-h-11 w-full rounded-md border border-[#D7D9CB] bg-white px-3 py-2 text-base font-normal text-[#111317] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#146348]';

function PricingCard({ plan, onSelect }: { plan: Plan; onSelect: (name: PlanName) => void }) {
  const { name, price, period, setup, audience, features, featured } = plan;
  const subdued = featured ? 'text-[#DAE9DE]' : 'text-[#53584F]';

  return (
    <article className={`flex flex-col rounded-xl border p-4 sm:p-5 ${featured ? 'border-[#183C2D] bg-[#143C31] text-white' : 'border-[#DFDCD2] bg-white'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="[font-family:var(--landing-sans)] text-lg font-bold">{name}</h3>
        {featured && <span className="rounded-full bg-[#F3E4D0] px-2 py-1 text-[10px] font-bold text-[#5A3A20]">Most Popular</span>}
      </div>
      <p className="mt-3 flex flex-wrap items-baseline gap-1.5 tabular-nums">
        <strong className="[font-family:var(--landing-sans)] text-3xl font-bold tracking-tight">{formatINR(price)}</strong>
        <span className={`text-sm ${subdued}`}>/ {period}</span>
      </p>
      {setup !== null && <p className={`mt-1 text-xs font-medium ${subdued}`}>+ {formatINR(setup)} setup</p>}
      <p className={`mt-3 min-h-10 text-sm leading-snug ${subdued}`}>{audience}</p>
      <ul className={`mt-4 flex-1 space-y-2 border-t pt-4 text-sm ${featured ? 'border-white/20' : 'border-[#E8E6DD]'}`}>
        {features.map(feature => <li key={feature} className="flex items-start gap-2">
          <Check size={15} className={`mt-0.5 shrink-0 ${featured ? 'text-[#B9E1C2]' : 'text-[#146348]'}`} aria-hidden="true" /> {feature}
        </li>)}
      </ul>
      <a href="#request-demo" onClick={() => onSelect(name)}
        className={`mt-5 inline-flex min-h-11 items-center justify-between gap-2 rounded-md border px-3 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${featured ? 'border-[#E7EEE1] bg-[#E7EEE1] text-[#143C31] hover:bg-white' : 'border-[#D6DECF] bg-[#F3F6EE] text-[#143C31] hover:bg-[#E8F2E9]'}`}>
        Ask about {name} <ArrowRight size={16} aria-hidden="true" />
      </a>
    </article>
  );
}

function DemoRequestForm({ plan }: { plan: PlanName | null }) {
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
      {plan && <p role="status" className="text-sm font-medium text-[#385A45] sm:col-span-2">Plan of interest · {plan}</p>}
      <button type="submit" className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#146348] px-3 text-sm font-bold text-white hover:bg-[#104935] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146348] sm:col-span-2 sm:justify-self-start">
        <MessageCircle size={17} aria-hidden="true" /> Request demo on WhatsApp
      </button>
    </form>
  );
}

export function PricingAndCtaSection() {
  const [plan, setPlan] = useState<PlanName | null>(null);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="scroll-mt-28 border-y border-[#E7E2D8] bg-[#F3F1EA] py-12 sm:py-16 lg:scroll-mt-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-7 lg:px-10">
        <ScrollReveal>
          <h2 id="pricing-title" className="[font-family:var(--landing-display)] text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Plans for your storefront</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3 lg:mt-8 lg:gap-5">
            {pricingPlans.map(option => <PricingCard key={option.name} plan={option} onSelect={setPlan} />)}
          </div>
        </ScrollReveal>
        <div id="request-demo" className="mt-8 grid scroll-mt-28 gap-5 rounded-xl border border-[#D7DDCE] bg-[#EEF2E8] p-4 sm:p-6 md:grid-cols-[0.85fr_1.15fr] lg:mt-10 lg:scroll-mt-24 lg:p-8">
          <div>
            <h3 className="max-w-[18ch] [font-family:var(--landing-display)] text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Request a free demo for your shop</h3>
            <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-[#4B594E]">Share a few details so we can show you how a storefront would work for your business.</p>
          </div>
          <DemoRequestForm plan={plan} />
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-5 sm:px-7 lg:px-10">
      <Link to="/" className="inline-flex min-h-10 items-center gap-2 rounded-sm font-bold text-[#143C31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        <Store size={18} aria-hidden="true" /> StoreUpfront
      </Link>
      <nav aria-label="Account links" className="flex flex-wrap items-center gap-x-4 text-sm font-semibold text-[#405143]">
        <Link to="/manage" className="inline-flex min-h-10 items-center rounded-sm hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Shop Owner Login</Link>
        <Link to="/super-admin" className="inline-flex min-h-10 items-center rounded-sm hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Agency Admin</Link>
      </nav>
    </footer>
  );
}
