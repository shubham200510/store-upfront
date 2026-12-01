import { CapabilityMarquee } from '@/components/landing/CapabilityMarquee';
import { CategoryShowcaseGrid } from '@/components/landing/CategoryShowcaseGrid';
import { FloatingContactDock } from '@/components/landing/FloatingContactDock';
import { InteractiveHeroSection } from '@/components/landing/InteractiveHeroSection';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { ScrollProgressBar } from '@/components/landing/MotionPrimitives';
import { PricingAndCtaSection } from '@/components/landing/PricingAndCtaSection';
import { WhyNotJustMapsSection } from '@/components/landing/WhyNotJustMapsSection';
import '@/components/landing/landingVisuals.css';
import { usePageSeo } from '@/hooks/usePageSeo';
import { homeSeo } from '@/lib/pageSeo';

export default function HomePage() {
  usePageSeo(homeSeo);

  return (
    <div className="landing-page min-h-dvh">
      <ScrollProgressBar />
      <a href="#main-content" className="sr-only z-50 rounded-md bg-white px-3 py-2 text-sm font-semibold focus:not-sr-only focus:absolute focus:left-4 focus:top-2">Skip to content</a>
      <LandingNavbar />
      <main id="main-content">
        <InteractiveHeroSection />
        <CapabilityMarquee />
        <WhyNotJustMapsSection />
        <CategoryShowcaseGrid />
        <PricingAndCtaSection />
      </main>
      <LandingFooter />
      <FloatingContactDock />
    </div>
  );
}
