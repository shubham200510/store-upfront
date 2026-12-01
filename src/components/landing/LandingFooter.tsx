import { ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AGENCY_EMAIL, AGENCY_PHONE_DISPLAY, AGENCY_PHONE_HREF, AGENCY_WHATSAPP_NUMBER, startShopUrl } from '@/config/agencyContact';
import { BrandLogoMark } from './BrandLogoMark';

const links = [
  { label: 'Phone', Icon: Phone, text: AGENCY_PHONE_DISPLAY, href: AGENCY_PHONE_HREF },
  { label: 'WhatsApp', Icon: MessageCircle, text: AGENCY_WHATSAPP_NUMBER.replace(/^91(?=\d{10}$)/, ''), href: startShopUrl, external: true },
  { label: 'Email', Icon: Mail, text: AGENCY_EMAIL, href: `mailto:${AGENCY_EMAIL}` },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-[var(--landing-obsidian)] text-[var(--landing-ivory)]">
      <div className="landing-container grid gap-9 pb-28 pt-12 sm:grid-cols-[1fr_auto] sm:gap-x-16 sm:pt-16">
        <div>
          <Link to="/" className="inline-flex min-h-11 items-center rounded-sm">
            <BrandLogoMark tone="dark" />
          </Link>
          <p className="mt-3 max-w-[35ch] text-sm leading-relaxed text-[#C0BFBA]">QR storefronts, direct WhatsApp orders and bookings for local businesses across India.</p>
        </div>
        <address className="grid gap-y-2 not-italic">
          <h2 className="text-lg font-semibold">Talk to the founder</h2>
          {links.map(({ label, Icon, text, href, external }) => (
            <a key={label} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}
              className="inline-flex min-h-11 w-fit max-w-full items-center gap-2.5 break-all text-sm text-[#D7D5CE] hover:text-[var(--landing-gold)]">
              <Icon size={17} className="shrink-0 text-[var(--landing-gold)]" aria-hidden="true" />
              <span><span className="sr-only">{label} </span>{text}</span>
            </a>
          ))}
        </address>
        <nav aria-label="Account links" className="flex flex-wrap gap-x-5 gap-y-1 border-t border-white/10 pt-3 text-sm text-[#D7D5CE] sm:col-span-2">
          <Link to="/manage" className="inline-flex min-h-11 items-center gap-1 hover:text-[var(--landing-gold)]">Owner Login <ArrowUpRight size={14} aria-hidden="true" /></Link>
          <Link to="/super-admin" className="inline-flex min-h-11 items-center gap-1 hover:text-[var(--landing-gold)]">Super Admin <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </nav>
      </div>
    </footer>
  );
}
