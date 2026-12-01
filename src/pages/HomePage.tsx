import type { CSSProperties } from 'react';
import { CategoryShowcaseGrid } from '@/components/landing/CategoryShowcaseGrid';
import { InteractiveHeroSection } from '@/components/landing/InteractiveHeroSection';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { LandingFooter, PricingAndCtaSection } from '@/components/landing/PricingAndCtaSection';
import { WhyNotJustMapsSection } from '@/components/landing/WhyNotJustMapsSection';
import { usePageSeo } from '@/hooks/usePageSeo';
import { homeSeo } from '@/lib/pageSeo';
import { isSupabaseConfigured } from '@/lib/supabase';

const landingTypography = {
  '--landing-sans': '"Plus Jakarta Sans", Inter, system-ui, sans-serif',
  '--landing-display': '"Playfair Display", Georgia, serif',
  fontFamily: 'Inter, system-ui, sans-serif',
} as CSSProperties;

export default function HomePage() {
  usePageSeo(homeSeo);

  return (
    <div className="min-h-dvh bg-[#FAF9F6] text-[#111317]" style={landingTypography}>
      <LandingNavbar demoMode={!isSupabaseConfigured} />
      <main>
        <InteractiveHeroSection />
        <WhyNotJustMapsSection />
        <CategoryShowcaseGrid />
        <PricingAndCtaSection />
      </main>
      <LandingFooter />
    </div>
  );
}
