import { motion, useReducedMotion } from 'framer-motion';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AGENCY_EMAIL, AGENCY_NAME, buildWhatsAppUrl } from '@/config/agencyContact';
import { billingCycles } from '@/config/pricing';
import type { BillingCycle, PlanName } from '@/config/pricing';
import { BUSINESS_CATEGORIES, BUSINESS_CATEGORY_LABELS } from '@/types/business';
import { landingPress } from './motion/landingMotion';

export function CallbackBar({ billing, plan }: { billing: BillingCycle; plan: PlanName | '' }) {
  const phoneField = useRef<HTMLInputElement>(null);
  const [phoneError, setPhoneError] = useState(false);
  const reduceMotion = useReducedMotion();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const category = BUSINESS_CATEGORIES.find(value => value === data.get('category'));
    const typedNumber = String(data.get('phone') ?? '').trim().replace(/[\s().-]/g, '');
    const phone = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(typedNumber)?.[1];

    if (!phone) {
      setPhoneError(true);
      phoneField.current?.focus();
      return;
    }
    if (!category) return;

    const message = [
      `Hi ${AGENCY_NAME}, I’d like to request a callback for my business.`,
      `Callback number: +91 ${phone}`,
      `Category: ${BUSINESS_CATEGORY_LABELS[category]}`,
      ...(plan ? [`Plan: ${plan}`] : []),
      `Billing cycle: ${billingCycles[billing].label}`,
    ].join('\n');
    window.open(buildWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
  }

  return (
    <aside id="request-demo" aria-labelledby="callback-title" className="mt-8 scroll-mt-20 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm lg:mt-11">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F172A] px-4 py-5 text-white sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-blue-300/25 bg-blue-300/10 text-blue-200"><Phone size={19} aria-hidden="true" /></span>
          <div>
            <h3 id="callback-title" className="text-lg font-bold tracking-[-0.03em] sm:text-2xl">More orders. Higher bills. Customers who return.</h3>
            <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">Tell us your business type and where we can call you.</p>
          </div>
        </div>
      </div>
      <form onSubmit={submit} aria-label="Request a callback" className="grid items-start gap-3.5 p-4 sm:p-6 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <label htmlFor="callback-phone" className="block text-xs font-bold text-slate-800">Mobile number</label>
          <div className="mt-1.5 flex min-w-0 items-center rounded-lg border border-gray-200 bg-[#F6F7F9]">
            <span aria-hidden="true" className="flex shrink-0 items-center gap-1.5 border-r border-gray-200 px-2.5 text-sm font-bold text-slate-700">
              <span className="flex h-3.5 w-5 shrink-0 flex-col overflow-hidden rounded-sm border border-slate-300">
                <span className="flex-1 bg-[#FF9933]" />
                <span className="grid flex-1 place-items-center bg-white"><span className="size-[4px] rounded-full border border-blue-800" /></span>
                <span className="flex-1 bg-[#138808]" />
              </span>
              +91
            </span>
            <input ref={phoneField} id="callback-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national"
              required maxLength={24} placeholder="98765 43210" aria-invalid={phoneError || undefined}
              aria-describedby={phoneError ? 'callback-phone-error' : undefined} onChange={() => setPhoneError(false)}
              className="min-h-11 w-full min-w-0 rounded-r-lg bg-transparent px-2.5 text-base tabular-nums" />
          </div>
          {phoneError && <p id="callback-phone-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">Enter a valid 10-digit Indian mobile number.</p>}
        </div>
        <div className="min-w-0">
          <label htmlFor="callback-category" className="block text-xs font-bold text-slate-800">Business category</label>
          <select id="callback-category" name="category" required defaultValue=""
            className="mt-1.5 block min-h-11 w-full min-w-0 rounded-lg border border-gray-200 bg-[#F6F7F9] px-2 text-base">
            <option value="" disabled>Choose a category</option>
            {BUSINESS_CATEGORIES.map(category => <option key={category} value={category}>{BUSINESS_CATEGORY_LABELS[category]}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1 md:col-span-2 xl:col-span-1 xl:pt-[1.35rem]">
          <motion.button type="submit" whileTap={reduceMotion ? undefined : landingPress}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800">
            <MessageCircle size={16} className="shrink-0" aria-hidden="true" /> Request Callback on WhatsApp
          </motion.button>
          <a href={`mailto:${AGENCY_EMAIL}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 text-xs font-bold text-slate-800 hover:bg-blue-50">
            <Mail size={15} className="text-blue-700" aria-hidden="true" /> Email Us
          </a>
        </div>
      </form>
    </aside>
  );
}
