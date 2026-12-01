import { motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { startShopUrl } from '@/config/agencyContact';
import { BrandLogoMark } from './BrandLogoMark';
import { landingPress } from './motion/landingMotion';

const anchors = [
  { label: 'Features', href: '#features' },
  { label: '15 Demos', href: '#demos' },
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
    <header className="sticky top-0 z-40 h-16 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
      <nav aria-label="Main navigation" className="landing-container relative flex h-full items-center justify-between gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-x-8"
        onKeyDown={event => {
          if (open && event.key === 'Escape') {
            setOpen(false);
            toggle.current?.focus();
          }
        }}>
        <Link to="/" className="inline-flex min-h-11 w-fit items-center rounded-md" onClick={() => setOpen(false)}>
          <BrandLogoMark />
        </Link>
        <div id="landing-nav-links" ref={links} className={`${open ? 'grid' : 'hidden'} absolute inset-x-0 top-full gap-1 border-y border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-600 lg:static lg:flex lg:items-center lg:gap-6 lg:border-0 lg:bg-transparent lg:p-0`}>
          {anchors.map(({ label, href }) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md px-2 hover:text-[#111111]">{label}</a>
          ))}
          <Link to="/manage" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md px-2 hover:text-[#111111] lg:hidden">Owner Login</Link>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 lg:justify-end">
          <Link to="/manage" className="hidden min-h-11 items-center rounded-md text-sm font-semibold text-zinc-600 hover:text-[#111111] lg:inline-flex">Owner Login</Link>
          <motion.a href={startShopUrl} target="_blank" rel="noopener noreferrer" whileTap={reduceMotion ? undefined : landingPress}
            className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-md bg-[#111111] px-2.5 text-xs font-semibold text-white hover:bg-zinc-800 sm:px-4 sm:text-sm">
            Get Started
          </motion.a>
          <motion.button ref={toggle} type="button" aria-expanded={open} aria-controls="landing-nav-links" aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(value => !value)} whileTap={reduceMotion ? undefined : landingPress} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-zinc-100 lg:hidden">
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </motion.button>
        </div>
      </nav>
    </header>
  );
}
