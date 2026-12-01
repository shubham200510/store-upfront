import { CategoryMarquee } from '@/components/landing/CategoryMarquee';
import { CategoryShowcaseGrid } from '@/components/landing/CategoryShowcaseGrid';
import { FloatingContactDock } from '@/components/landing/FloatingContactDock';
import { InteractiveHeroSection } from '@/components/landing/InteractiveHeroSection';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { PricingAndCtaSection } from '@/components/landing/PricingAndCtaSection';
import { ScrollStorySection } from '@/components/landing/ScrollStorySection';
import { WhyNotJustMapsSection } from '@/components/landing/WhyNotJustMapsSection';
import { usePageSeo } from '@/hooks/usePageSeo';
import { homeSeo } from '@/lib/pageSeo';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function HomePage() {
  usePageSeo(homeSeo);

  return (
    <div className="landing-page min-h-dvh">
      <LandingNavbar demoMode={!isSupabaseConfigured} />
      <main>
        <InteractiveHeroSection />
        <CategoryMarquee />
        <WhyNotJustMapsSection />
        <ScrollStorySection />
        <CategoryShowcaseGrid />
        <PricingAndCtaSection />
      </main>
      <LandingFooter />
      <FloatingContactDock />
    </div>
  );
}
