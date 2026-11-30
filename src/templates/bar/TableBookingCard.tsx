import { CalendarDays } from 'lucide-react';

export function TableBookingCard({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="mx-5 border border-[#806342] bg-[var(--bar-surface)] px-4 py-5 sm:mx-7" aria-label="Table reservations">
      <h2 className="[font-family:var(--bar-heading)] text-2xl font-semibold leading-tight">Planning a Night Out or Group Table?</h2>
      <button type="button" onClick={onOpen}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--bar-accent)] px-3 text-sm font-semibold text-[#121010] hover:bg-[#E0B875] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bar-accent)]">
        <CalendarDays size={16} aria-hidden="true" /> Reserve a Table on WhatsApp
      </button>
    </section>
  );
}
