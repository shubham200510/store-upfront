import { useId } from 'react';
import { AGENCY_NAME } from '@/config/agencyContact';

export function BrandLogoMark() {
  const gradientId = useId();

  return (
    <span className="inline-flex items-center gap-2.5 text-white">
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border border-indigo-400/40 bg-indigo-500/15 shadow-[0_0_18px_rgba(99,102,241,0.22)] max-[374px]:size-8">
        <svg width="25" height="25" viewBox="0 0 32 32" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="4" y1="27" x2="28" y2="4" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A5B4FC" />
              <stop offset="1" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          <g stroke={`url(#${gradientId})`}>
            <path d="M4.5 14.5 7.5 9.5H14.5M4.5 14.5H15M6.5 14.5V26H22.5V17.5M11.5 26V20.5H17.5V26" />
            <path d="M15 14.5 27.5 4.5M21 4.5H27.5V11" />
          </g>
        </svg>
      </span>
      <span className="whitespace-nowrap text-sm font-bold tracking-tight max-[374px]:text-xs sm:text-base">{AGENCY_NAME}</span>
    </span>
  );
}
