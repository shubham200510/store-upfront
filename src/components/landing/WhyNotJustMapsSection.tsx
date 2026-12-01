import { ArrowUpRight, MessageCircle, QrCode, SlidersHorizontal, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingReveal } from './motion/LandingReveal';

const features = [
  {
    title: '0% commission direct ordering',
    description: 'Customers choose variants and quantities, then send a structured WhatsApp order straight to you. Local Growth Kit takes no cut of each sale.',
    Icon: MessageCircle,
  },
  {
    title: 'Direct Google reviews',
    description: 'Give every customer the same QR link to your Google review page. Customers can also send private feedback on WhatsApp.',
    Icon: Star,
  },
  {
    title: 'Dual-QR counter standees and analytics',
    description: 'Print one standee with a storefront QR and a review QR. Track scans and contact clicks in a 30-day analytics view.',
    Icon: QrCode,
  },
  {
    title: 'Owner controls on your phone',
    description: 'Change prices, switch items in and out of stock, and update your offers from the mobile-friendly dashboard.',
    Icon: SlidersHorizontal,
    href: '/manage',
  },
] as const;

export function WhyNotJustMapsSection() {
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 border-y border-zinc-200 bg-[#FAFAFA] py-20 sm:py-24 lg:py-32">
      <div className="landing-container">
        <LandingReveal>
          <h2 id="features-title" className="max-w-[20ch] text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-5xl">What you can do beyond Google Maps</h2>
        </LandingReveal>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:mt-12">
          {features.map(feature => (
            <article key={feature.title} className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
              <feature.Icon size={24} strokeWidth={1.6} aria-hidden="true" />
              <h3 className="mt-5 text-lg font-bold tracking-[-0.03em] sm:text-xl">{feature.title}</h3>
              <p className="mt-2 max-w-[49ch] text-sm leading-relaxed text-zinc-600 sm:text-base">{feature.description}</p>
              {'href' in feature && (
                <Link to={feature.href} className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold hover:underline">
                  Open owner dashboard <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
