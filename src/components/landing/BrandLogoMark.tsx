interface BrandLogoMarkProps {
  compact?: boolean;
}

export function BrandLogoMark({ compact = false }: BrandLogoMarkProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className="size-8 shrink-0">
        <path d="M4.5 14.5 7.5 9.5H14.5M4.5 14.5H15M6.5 14.5V26H22.5V17.5M11.5 26V20.5H17.5V26" stroke="#111317" />
        <path d="M15 14.5 27.5 4.5M21 4.5H27.5V11" stroke="#059669" />
      </svg>
      <span data-brand-wordmark="" className={compact ? 'sr-only' : '[font-family:var(--landing-sans)] whitespace-nowrap text-[15px] font-semibold leading-none tracking-tight text-[#111317] sm:text-lg'}>
        Local Growth Kit
      </span>
    </span>
  );
}
