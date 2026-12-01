import { AGENCY_NAME } from '@/config/agencyContact';

export function BrandLogoMark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-gray-200 bg-white max-[374px]:size-8">
        <img src="/app-icon.svg" width={24} height={24} alt="" />
      </span>
      <span className="whitespace-nowrap text-sm font-bold tracking-[-0.025em] max-[374px]:text-xs sm:text-base">{AGENCY_NAME}</span>
    </span>
  );
}
