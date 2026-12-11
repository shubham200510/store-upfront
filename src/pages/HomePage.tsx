import { LandingHero } from '@/components/landing/LandingHero';
import { OrderWalkthrough } from '@/components/landing/OrderWalkthrough';
import { IndustryShowcase } from '@/components/landing/IndustryShowcase';
import { Features } from '@/components/landing/Features';
import { StorefrontGallery } from '@/components/landing/StorefrontGallery';
import { LandingFaq } from '@/components/landing/LandingFaq';
import { LandingContact } from '@/components/landing/LandingContact';
import { PublicPlans,usePublishedWebsite } from '@/components/landing/PublicPlans';
import { PremiumFooter } from '@/components/landing/PremiumFooter';
import '@/components/landing/premium-home.css';
import { usePageSeo } from '@/hooks/usePageSeo';
import { homeSeo } from '@/lib/pageSeo';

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
