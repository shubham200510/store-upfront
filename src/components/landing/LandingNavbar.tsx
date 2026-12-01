import { MessageCircle, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { startShopUrl } from './landingContent';

const anchors = [
  { label: 'Features', href: '#features' },
  { label: '15 Demos', href: '#demos' },
  { label: 'Pricing', href: '#pricing' },
];

export function LandingNavbar({ demoMode }: { demoMode: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E3DB] bg-[#FAF9F6]/95 backdrop-blur-lg">
      <nav aria-label="Main navigation" className="mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-4 py-2 sm:px-7 lg:grid-cols-[1fr_auto_1fr] lg:gap-x-8 lg:px-10 lg:py-3">
        <Link to="/" className="inline-flex w-fit items-center gap-2 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#143C31] text-white sm:size-9"><Store size={18} strokeWidth={1.8} aria-hidden="true" /></span>
          <span className="[font-family:var(--landing-sans)] text-[15px] font-bold leading-none tracking-tight sm:text-lg">StoreUpfront</span>
        </Link>
        <div className="col-span-2 row-start-2 flex min-w-0 items-center justify-between gap-1 border-t border-[#E5E3DB] pt-0.5 sm:gap-4 lg:col-auto lg:col-start-2 lg:row-start-1 lg:justify-center lg:border-0 lg:pt-0">
          {anchors.map(({ label, href }) => (
            <a key={href} href={href} className="inline-flex min-h-10 shrink-0 items-center rounded px-1 text-xs font-semibold text-[#464C44] hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800 sm:px-2 sm:text-sm">{label}</a>
          ))}
          {demoMode && <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#D6E3D8] bg-[#EAF3EB] px-1.5 py-1 text-[10px] font-semibold text-[#365A49] sm:px-2">
            <span className="size-1.5 rounded-full bg-[#4D876A]" aria-hidden="true" /> Demo mode
          </span>}
        </div>
        <div className="col-start-2 row-start-1 flex items-center justify-end gap-2 sm:gap-3 lg:col-start-3">
          <Link to="/manage" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-sm px-0.5 text-xs font-semibold text-[#303B34] hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-800 sm:text-sm">Owner Login</Link>
          <a href={startShopUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#143C31] px-2.5 text-xs font-semibold text-white hover:bg-[#205340] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:min-h-11 sm:px-3.5 sm:text-sm">
            <MessageCircle size={15} className="hidden sm:block" aria-hidden="true" /> Get Your Store
          </a>
        </div>
      </nav>
    </header>
  );
}
