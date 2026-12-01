import { motion, useReducedMotion } from 'framer-motion';
import { Menu, MessageCircle, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthAction } from '@/components/auth/useAuthAction';
import { useAuth } from '@/context/AuthContext';
import { AGENCY_NAME, buildWhatsAppUrl } from '@/config/agencyContact';
import { BrandLogoMark } from './BrandLogoMark';
import { landingPress } from './motion/landingMotion';

const demoUrl = buildWhatsAppUrl(`Hi ${AGENCY_NAME}, I’d like a storefront demo for my business.`);

const anchors = [
  { label: 'How It Works', href: '#features' },
  { label: '15 Live Demos', href: '#demos' },
  { label: 'Pricing', href: '#pricing' },
];

export function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { user, signOut } = useAuth();
  const { pending, error, run } = useAuthAction();
  const ownerTarget = user ? '/manage' : '/login';
  const ownerLabel = user ? 'Owner Panel' : 'Owner Login';

  function logout() {
    void run(signOut, 'Sign-out failed. Try again.');
  }

  useEffect(() => {
    if (open) links.current?.querySelector('a')?.focus({ preventScroll: true });
  }, [open]);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-gray-200 bg-white/95 backdrop-blur-md">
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
        <div id="landing-nav-links" ref={links} className={`${open ? 'grid' : 'hidden'} absolute inset-x-0 top-full gap-1 border-y border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 lg:static lg:flex lg:items-center lg:gap-2 xl:gap-5 lg:border-0 lg:bg-transparent lg:p-0`}>
          {anchors.map(({ label, href }) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md px-2 hover:text-blue-700">{label}</a>
          ))}
          <Link to={ownerTarget} onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-2 rounded-md px-2 hover:text-blue-700 lg:hidden">
            {user && <UserRound size={15} aria-hidden="true" />} {ownerLabel}
          </Link>
          {user && <button type="button" onClick={logout} disabled={pending} className="min-h-11 rounded-md px-2 text-left hover:text-blue-700 lg:hidden">Logout</button>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 lg:justify-end">
          <Link to={ownerTarget} className="hidden min-h-11 items-center gap-1.5 whitespace-nowrap rounded-md text-sm font-semibold text-slate-600 hover:text-blue-700 lg:inline-flex">
            {user && <span className="grid size-6 place-items-center rounded-full bg-blue-100 text-blue-800"><UserRound size={14} aria-hidden="true" /></span>} {ownerLabel}
          </Link>
          {user && <button type="button" onClick={logout} disabled={pending}
            className="hidden min-h-11 shrink-0 rounded-md text-xs font-semibold text-slate-600 hover:text-blue-700 lg:inline-block">Logout</button>}
          <motion.a href={demoUrl} target="_blank" rel="noopener noreferrer" whileTap={reduceMotion ? undefined : landingPress}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#111827] px-2.5 text-xs font-bold text-white hover:bg-slate-800 sm:px-3 sm:text-sm">
            <MessageCircle size={15} className="hidden sm:block" aria-hidden="true" /> Request Demo
          </motion.a>
          <motion.button ref={toggle} type="button" aria-expanded={open} aria-controls="landing-nav-links" aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(value => !value)} whileTap={reduceMotion ? undefined : landingPress} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-slate-100 lg:hidden">
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </motion.button>
        </div>
      </nav>
      {error && <p role="alert" className="absolute inset-x-0 top-full bg-red-50 px-4 py-2 text-center text-sm text-red-900">{error}</p>}
    </header>
  );
}
