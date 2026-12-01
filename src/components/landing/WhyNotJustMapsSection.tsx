import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, MessageCircle, QrCode, Settings2, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '@/components/animations/ScrollReveal';

const features = [
  {
    title: '0% commission direct ordering',
    description: 'Customers choose variants and quantities, then send you a complete WhatsApp order. You keep the direct customer relationship.',
    Icon: MessageCircle,
  },
  {
    title: 'Direct Google reviews',
    description: 'Give every customer the same direct Google review link. Customers can also choose to share private feedback through WhatsApp.',
    Icon: Star,
  },
  {
    title: 'Printable dual-QR standees',
    description: 'Print one standee with a storefront QR and a review QR for your tables or counter. See storefront scans and contact clicks in the 30-day dashboard.',
    Icon: QrCode,
  },
  {
    title: '3-minute owner control',
    description: 'Mark an item out of stock, update a price or publish a festive offer from the owner panel on your phone.',
    Icon: Settings2,
    href: '/manage',
  },
];

export function WhyNotJustMapsSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-28 border-y border-[#E7E2D8] bg-[#F3F1EA] py-12 sm:py-16 lg:scroll-mt-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-7 lg:px-10">
        <ScrollReveal>
          <h2 id="features-title" className="max-w-[24ch] [font-family:var(--landing-display)] text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Why top local shops upgrade beyond Google Maps
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#DDD8CD] bg-[#DDD8CD] sm:grid-cols-2 lg:mt-8">
            {features.map(({ title, description, Icon, href }, index) => (
              <motion.article key={title} whileHover={reduceMotion ? undefined : { backgroundColor: '#FFFFFF' }}
                transition={{ duration: 0.18 }} className="bg-[#FAF9F6] p-4 sm:p-6">
                <span className={`inline-flex size-10 items-center justify-center rounded-md ${index % 2 === 0 ? 'bg-[#E8EEE4] text-[#146348]' : 'bg-[#F7EBDF] text-[#C2410C]'}`}>
                  <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-3 [font-family:var(--landing-sans)] text-base font-bold tracking-tight sm:text-lg">{title}</h3>
                <p className="mt-1.5 max-w-[50ch] text-sm leading-relaxed text-[#53584F]">{description}</p>
                {href && <Link to={href} className="mt-1.5 inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-[#146348] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                  Open owner panel <ArrowUpRight size={15} aria-hidden="true" />
                </Link>}
              </motion.article>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
