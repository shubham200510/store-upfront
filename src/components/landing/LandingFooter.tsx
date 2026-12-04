import { Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AGENCY_EMAIL, AGENCY_PHONE_DISPLAY, AGENCY_PHONE_HREF } from '@/config/agencyContact';
import { BrandLogoMark } from './BrandLogoMark';
import { PrivacyLinks } from '@/components/shared/PrivacyLinks';

export function LandingFooter() {
  return (
    <footer className="landing-dark border-t border-slate-700 bg-[#0B1120]">
      <div className="landing-container grid gap-6 pb-24 pt-10 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-8 sm:pt-12">
        <Link to="/" className="inline-flex min-h-11 w-fit items-center rounded-md">
          <BrandLogoMark />
        </Link>
        <address className="flex flex-col items-start gap-x-5 text-sm font-medium not-italic text-slate-300 sm:flex-row sm:flex-wrap">
          <a href={AGENCY_PHONE_HREF} className="inline-flex min-h-11 items-center gap-2 rounded-sm hover:text-white hover:underline"><Phone size={15} className="text-blue-200" aria-hidden="true" /> {AGENCY_PHONE_DISPLAY}</a>
          <a href={`mailto:${AGENCY_EMAIL}`} className="inline-flex min-h-11 items-center gap-2 rounded-sm [overflow-wrap:anywhere] hover:text-white hover:underline"><Mail size={15} className="shrink-0 text-blue-200" aria-hidden="true" /> {AGENCY_EMAIL}</a>
        </address>
        <nav aria-label="Account links" className="flex flex-wrap gap-x-5 border-t border-white/20 pt-2 text-sm font-medium text-slate-300 sm:col-span-2">
          <Link to="/manage" className="inline-flex min-h-11 items-center gap-2 rounded-sm hover:text-white hover:underline">Owner Login</Link>
          <Link to="/super-admin" className="inline-flex min-h-11 items-center gap-2 rounded-sm hover:text-white hover:underline">Super Admin</Link>
        </nav>
        <div className="text-slate-200 sm:col-span-2"><PrivacyLinks /></div>
      </div>
    </footer>
  );
}
