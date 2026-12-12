import { LandingHero } from '@/features/landing/LandingHero';
import { OrderWalkthrough } from '@/features/landing/OrderWalkthrough';
import { IndustryShowcase } from '@/features/landing/IndustryShowcase';
import { Features } from '@/features/landing/Features';
import { StorefrontGallery } from '@/features/landing/StorefrontGallery';
import { LandingFaq } from '@/features/landing/LandingFaq';
import { LandingContact } from '@/features/landing/LandingContact';
import { PublicPlans,usePublishedWebsite } from '@/features/landing/PublicPlans';
import { PremiumFooter } from '@/features/landing/PremiumFooter';
import '@/features/landing/premium-home.css';
import { usePageSeo } from '@/shared/hooks/usePageSeo';
import { homeSeo } from '@/shared/lib/pageSeo';

export default function HomePage() {
  usePageSeo(homeSeo);
  const {prefs,plans}=usePublishedWebsite();
  return (
    <div className="premium-home">
      <a href="#top" className="sr-only focus:not-sr-only">
        Skip to content
      </a>
      <LandingHero demos={prefs?.show_demos!==false} pricing={plans.length>0}/>
      <main>
        <OrderWalkthrough />
        <IndustryShowcase />
        <Features />
        {prefs?.show_demos!==false && <StorefrontGallery />}
        <PublicPlans plans={plans} yearly={prefs?.yearly_default??true}/>
        <LandingFaq />
        <LandingContact email={prefs?.support_email??undefined} />
      </main>
      <PremiumFooter email={prefs?.support_email??undefined} demos={prefs?.show_demos!==false}/>
    </div>
  );
}
