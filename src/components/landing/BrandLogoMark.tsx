import { AGENCY_NAME } from '@/config/agencyContact';

export function BrandLogoMark({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`grid size-8 shrink-0 max-[374px]:size-7 place-items-center rounded-[7px] border ${tone === 'dark' ? 'border-white/25' : 'border-zinc-200'}`}>
        <svg width="23" height="23" viewBox="0 0 32 32" fill="none" strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M4.5 14.5 7.5 9.5H14.5M4.5 14.5H15M6.5 14.5V26H22.5V17.5M11.5 26V20.5H17.5V26" stroke="currentColor" />
          <path d="M15 14.5 27.5 4.5M21 4.5H27.5V11" stroke="currentColor" />
        </svg>
      </span>
      <span className="whitespace-nowrap text-sm font-bold tracking-tight max-[374px]:text-xs sm:text-base">{AGENCY_NAME}</span>
    </span>
  );
}
