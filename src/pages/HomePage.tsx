import { LandingHero } from '@/components/landing/LandingHero';
import { OrderWalkthrough } from '@/components/landing/OrderWalkthrough';
import { IndustryShowcase } from '@/components/landing/IndustryShowcase';
import { Features } from '@/components/landing/Features';
import { StorefrontGallery } from '@/components/landing/StorefrontGallery';
import { LandingFaq } from '@/components/landing/LandingFaq';
import { LandingContact } from '@/components/landing/LandingContact';
import { PremiumFooter } from '@/components/landing/PremiumFooter';
import '@/components/landing/premium-home.css';
import { usePageSeo } from '@/hooks/usePageSeo';
import { homeSeo } from '@/lib/pageSeo';

export default function HomePage() {
  usePageSeo(homeSeo);
  return (
    <div className="premium-home">
      <a href="#top" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <LandingHero />
      <main>
        <OrderWalkthrough />
        <IndustryShowcase />
        <Features />
        <StorefrontGallery />
        <LandingFaq />
        <LandingContact />
      </main>
      <PremiumFooter />
    </div>
  );
}
