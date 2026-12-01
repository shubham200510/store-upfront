import { ArrowUpRight, MessageCircle, QrCode, SlidersHorizontal, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingReveal } from './motion/LandingReveal';
import { CommissionSavingsWidget, DualQrStandeeWidget, OwnerControlWidget, ReviewPreviewWidget } from './widgets/FeatureVisualWidgets';

const features = [
  {
    title: 'Keep more from each order',
    description: 'Receive structured WhatsApp orders with variants and quantities. Local Growth Kit takes 0% order commission.',
    Icon: MessageCircle, Widget: CommissionSavingsWidget, iconClass: 'bg-emerald-100 text-emerald-800',
  },
  {
    title: 'Make Google reviews easy to find',
    description: 'Give every customer the same link to Google reviews and a separate option for private feedback.',
    Icon: Star, Widget: ReviewPreviewWidget, iconClass: 'bg-indigo-100 text-indigo-800',
  },
  {
    title: 'Turn counter scans into customers',
    description: 'Print an acrylic-style standee with links to your storefront and Google reviews. Track scans and clicks for 30 days.',
    Icon: QrCode, Widget: DualQrStandeeWidget, iconClass: 'bg-cyan-100 text-cyan-800',
  },
  {
    title: 'Update prices and stock on your phone',
    description: 'Preview exactly how a price change or sold-out item looks in the mobile owner dashboard.',
    Icon: SlidersHorizontal, Widget: OwnerControlWidget, iconClass: 'bg-blue-100 text-blue-800', href: '/manage',
  },
] as const;

export function WhyNotJustMapsSection() {
  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 border-y border-slate-200 bg-[#F4F7FB] py-16 sm:py-20 lg:py-24">
      <div className="landing-container">
        <LandingReveal>
          <h2 id="features-title" className="max-w-[22ch] text-balance text-3xl font-bold tracking-[-0.045em] sm:text-4xl lg:text-5xl">
            Try the tools behind your storefront
          </h2>
          <p className="mt-3 max-w-[57ch] text-sm leading-relaxed text-slate-600 sm:text-base">
            Check what you keep on an order, test the review links, simulate a QR scan, or edit a sample menu item.
          </p>
        </LandingReveal>
        <div className="mt-7 grid items-stretch gap-4 sm:grid-cols-2 lg:mt-10 lg:gap-6">
          {features.map(({ title, description, Icon, Widget, iconClass, ...feature }) => (
            <article key={title} className="flex min-w-0 flex-col rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-5 lg:p-6">
              <div className="mb-4">
                <span className={`grid size-10 place-items-center rounded-xl ${iconClass}`}>
                  <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-lg font-bold tracking-[-0.03em] sm:text-xl">{title}</h3>
                <p className="mt-1.5 max-w-[55ch] text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
              <div className="mt-auto">
                <Widget />
                {'href' in feature && (
                  <Link to={feature.href} className="inline-flex min-h-10 items-center gap-1.5 rounded-sm text-xs font-bold text-indigo-700 hover:underline">
                    Open owner dashboard <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
