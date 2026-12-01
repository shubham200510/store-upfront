import { motion, useReducedMotion } from 'framer-motion';
import { Menu, MessageCircle, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AGENCY_PHONE_DISPLAY, startShopUrl } from '@/config/agencyContact';
import { BrandLogoMark } from './BrandLogoMark';
import { landingPress } from './motion/landingMotion';

const anchors = [
  { label: 'Interactive Features', href: '#features' },
  { label: '15 Live Demos', href: '#demos' },
  { label: 'Pricing', href: '#pricing' },
];

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (open) links.current?.querySelector('a')?.focus({ preventScroll: true });
  }, [open]);

  return (
    <header className="landing-dark sticky top-0 z-40 h-16 border-b border-white/10 bg-[#090D16]/85 backdrop-blur-xl">
      <nav aria-label="Main navigation" className="landing-container relative flex h-full items-center justify-between gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-x-4 xl:gap-x-8"
        onKeyDown={event => {
          if (open && event.key === 'Escape') {
            setOpen(false);
            toggle.current?.focus();
          }
        }}>
        <Link to="/" className="inline-flex min-h-11 w-fit items-center rounded-md" onClick={() => setOpen(false)}>
          <BrandLogoMark />
        </Link>
        <div id="landing-nav-links" ref={links} className={`${open ? 'grid' : 'hidden'} absolute inset-x-0 top-full gap-1 border-y border-white/10 bg-[#0F172A] px-5 py-3 text-sm font-semibold text-slate-300 lg:static lg:flex lg:items-center lg:gap-2 xl:gap-5 lg:border-0 lg:bg-transparent lg:p-0`}>
          {anchors.map(({ label, href }) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md px-2 hover:text-white">{label}</a>
          ))}
          <Link to="/manage" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md px-2 hover:text-white lg:hidden">Owner Login</Link>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 lg:justify-end">
          <Link to="/manage" className="hidden min-h-11 items-center rounded-md text-sm font-semibold text-slate-300 hover:text-white lg:inline-flex">Owner Login</Link>
          <motion.a href={startShopUrl} target="_blank" rel="noopener noreferrer" aria-label={`Chat on WhatsApp at ${AGENCY_PHONE_DISPLAY}`} whileTap={reduceMotion ? undefined : landingPress}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#10B981] px-2.5 text-xs font-bold text-[#05251D] hover:bg-emerald-300 sm:px-3 sm:text-sm">
            <MessageCircle size={16} aria-hidden="true" /> <span className="sm:hidden">WhatsApp</span><span className="hidden sm:inline">{AGENCY_PHONE_DISPLAY}</span>
          </motion.a>
          <motion.button ref={toggle} type="button" aria-expanded={open} aria-controls="landing-nav-links" aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(value => !value)} whileTap={reduceMotion ? undefined : landingPress} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-white/10 lg:hidden">
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </motion.button>
        </div>
      </nav>
    </header>
  );
}
