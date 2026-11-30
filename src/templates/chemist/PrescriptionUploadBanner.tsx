import { FileText } from 'lucide-react';

export function PrescriptionUploadBanner({ onOpen }: { onOpen: () => void }) {
  return (
    <section aria-label="Prescription orders" className="mx-5 mt-4 rounded-lg border border-[#B9DCD0] bg-white p-3.5 sm:mx-7">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-[#E5F4EB] text-emerald-800">
          <FileText size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="[font-family:var(--chemist-heading)] text-base font-bold leading-tight">Have a Doctor's Prescription?</h2>
          <p className="mt-1 text-sm leading-snug text-[var(--chemist-muted)]">Send your prescription photo on WhatsApp for quick verification &amp; doorstep delivery.</p>
        </div>
      </div>
      <button type="button" onClick={onOpen}
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
        Send Prescription on WhatsApp
      </button>
    </section>
  );
}
