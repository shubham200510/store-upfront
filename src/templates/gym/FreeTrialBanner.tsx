import { ArrowUpRight } from 'lucide-react';

export function FreeTrialBanner({ onClaim }: { onClaim: () => void }) {
  return (
    <section className="mx-5 border-y border-[#A3E635]/55 bg-[#1A2114] p-5 text-[#F5F5F4] sm:mx-7">
      <h2 className="[font-family:var(--gym-heading)] text-2xl font-semibold uppercase leading-tight">Free 1-Day Gym Trial</h2>
      <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-[#C6CBC1]">Tour the club, try the training floor, and speak with a coach about your goals.</p>
      <button type="button" onClick={onClaim}
        className="mt-4 inline-flex min-h-11 items-center gap-2 bg-[#A3E635] px-3 text-sm font-bold text-[#0D0E10] hover:bg-[#B5F24E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]">
        Claim Free Trial Pass <ArrowUpRight size={16} aria-hidden="true" />
      </button>
    </section>
  );
}
