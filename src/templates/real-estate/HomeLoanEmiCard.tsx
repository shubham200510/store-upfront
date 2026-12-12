import { ArrowUpRight, Calculator } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';

const loanRange = { min: 2_500_000, max: 20_000_000, step: 100_000 };
const interestRange = { min: 7.5, max: 11, step: 0.05 };
const tenures = [10, 15, 20, 25] as const;

function EmiRange({ label, limits, value, displayValue, left, right, onChange }: {
  label: string;
  limits: { min: number; max: number; step: number };
  value: number;
  displayValue: string;
  left: string;
  right: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label className="block">
        <span className="flex items-baseline justify-between gap-2 text-sm font-semibold">
          {label}<span aria-hidden="true" className="font-bold tabular-nums text-stone-900">{displayValue}</span>
        </span>
        <input type="range" {...limits} value={value} aria-valuetext={displayValue} onChange={event => onChange(event.target.valueAsNumber)}
          className="block h-10 w-full cursor-pointer accent-[var(--estate-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#805628]" />
      </label>
      <div aria-hidden="true" className="flex justify-between text-xs text-[var(--estate-muted)]"><span>{left}</span><span>{right}</span></div>
    </div>
  );
}

export function HomeLoanEmiCard({ onEnquire }: { onEnquire: (summary: string) => void }) {
  const [principal, setPrincipal] = useState(6_000_000);
  const [interest, setInterest] = useState(8.65);
  const [years, setYears] = useState<(typeof tenures)[number]>(20);
  const months = years * 12;
  const rate = interest / 1200;
  const monthly = principal * rate / (1 - (1 + rate) ** -months);
  const totalPayment = monthly * months;
  const interestPaid = Math.round(totalPayment - principal);
  const principalShare = (principal / totalPayment) * 100;
  const emi = formatINR(Math.round(monthly));
  const rateLabel = `${interest.toFixed(2)}%`;
  const summary = [
    'Home loan estimate',
    `Loan amount: ${formatINR(principal)}`,
    `Annual interest rate: ${rateLabel}`,
    `Tenure: ${years} years`,
    `Estimated monthly EMI: ${emi}`,
    `Estimated total interest: ${formatINR(interestPaid)}`,
  ].join('\n');

  return (
    <section aria-labelledby="estate-emi-heading" className="space-y-4 rounded-2xl border border-stone-200/90 bg-white p-4">
      <div>
        <h2 id="estate-emi-heading" className="flex items-center gap-2 [font-family:var(--estate-heading)] text-2xl font-bold tracking-tight">
          <Calculator size={22} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[var(--estate-accent)]" /> Home Loan EMI Estimator
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--estate-muted)]">Estimate your monthly payment at a fixed interest rate.</p>
      </div>
      <div className="space-y-3">
        <EmiRange label="Loan Amount" limits={loanRange} value={principal} displayValue={formatINR(principal)} left="₹25 L" right="₹2 Cr" onChange={setPrincipal} />
        <EmiRange label="Annual Interest Rate" limits={interestRange} value={interest} displayValue={rateLabel} left="7.5%" right="11%" onChange={setInterest} />
        <fieldset>
          <legend className="text-sm font-semibold">Tenure</legend>
          <div className="mt-1.5 grid grid-cols-4 gap-1.5">
            {tenures.map(tenure => <button key={tenure} type="button" onClick={() => setYears(tenure)} aria-pressed={years === tenure}
              className="min-h-10 rounded-full border border-stone-300 px-1 text-xs font-semibold tabular-nums aria-pressed:border-[var(--estate-accent)] aria-pressed:bg-[#F7EEE1] aria-pressed:text-[#583D1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
              {tenure} years
            </button>)}
          </div>
        </fieldset>
      </div>
      <div className="space-y-3 rounded-lg border border-[#E5E2DC] bg-[#FAF7F1] p-3">
        <div aria-live="polite">
          <p className="text-xs font-bold text-[#624725]">Estimated monthly EMI</p>
          <p className="mt-0.5 text-3xl font-bold tabular-nums tracking-tight">{emi}</p>
        </div>
        <div aria-hidden="true" className="flex h-2 overflow-hidden rounded-full bg-[#DBC8AD]">
          <span className="bg-[#765022]" style={{ width: `${principalShare}%` }} />
        </div>
        <dl className="grid grid-cols-2 gap-3 text-xs tabular-nums">
          <div><dt className="text-[var(--estate-muted)]">Principal</dt><dd className="mt-0.5 font-bold">{formatINR(principal)}</dd></div>
          <div className="text-right"><dt className="text-[var(--estate-muted)]">Total interest</dt><dd className="mt-0.5 font-bold">{formatINR(interestPaid)}</dd></div>
        </dl>
      </div>
      <button type="button" onClick={() => onEnquire(summary)}
        className="inline-flex min-h-11 items-center gap-1.5 text-left text-sm font-bold text-[#70491E] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        Check Bank Loan Eligibility on WhatsApp <ArrowUpRight size={15} aria-hidden="true" className="shrink-0" />
      </button>
    </section>
  );
}
