import { lazy, Suspense } from 'react';
import { PageLoadStatus } from '@/components/shared/PageLoadStatus';
import type { BusinessCategory } from '@/types/business';
import type { TemplateProps } from '@/types/template';

const Cafe = lazy(() => import('./cafe/CafeTemplate'));
const Salon = lazy(() => import('./salon/SalonTemplate'));
const SweetShop = lazy(() => import('./sweet-shop/SweetShopTemplate'));
const Cosmetics = lazy(() => import('./cosmetics/CosmeticsTemplate'));
const Gym = lazy(() => import('./gym/GymTemplate'));
const Clothing = lazy(() => import('./clothing/ClothingTemplate'));
const Grocery = lazy(() => import('./grocery/GroceryTemplate'));
const Hotel = lazy(() => import('./hotel/HotelTemplate'));
const Clinic = lazy(() => import('./clinic/ClinicTemplate'));
const Electronics = lazy(() => import('./electronics/ElectronicsTemplate'));
const Chemist = lazy(() => import('./chemist/ChemistTemplate'));
const Bar = lazy(() => import('./bar/BarTemplate'));
const DryCleaner = lazy(() => import('./dry-cleaner/DryCleanerTemplate'));
const Education = lazy(() => import('./education/EducationTemplate'));
const RealEstate = lazy(() => import('./real-estate/RealEstateTemplate'));
const templates = {
  cafe: Cafe,
  salon: Salon,
  sweet_shop: SweetShop,
  cosmetics: Cosmetics,
  gym: Gym,
  clothing: Clothing,
  grocery: Grocery,
  hotel: Hotel,
  clinic: Clinic,
  electronics: Electronics,
  chemist: Chemist,
  bar: Bar,
  dry_cleaner: DryCleaner,
  education: Education,
  real_estate: RealEstate,
} satisfies Record<BusinessCategory, typeof Cafe>;

function hasTemplate(key: string): key is BusinessCategory {
  return Object.hasOwn(templates, key);
}

export default function TemplateRouter(props: TemplateProps) {
  const { business } = props.data;
  const configured = business.theme_config.template_key;
  const key = configured && hasTemplate(configured) ? configured : business.category;

  if (!hasTemplate(key)) {
    return <main role="alert" className="mx-auto max-w-2xl px-6 py-12">This storefront template is unavailable.</main>;
  }

  const Template = templates[key];
  return (
    <Suspense fallback={<PageLoadStatus><main role="status" className="mx-auto max-w-2xl px-6 py-12">Loading storefront…</main></PageLoadStatus>}>
      <div data-store-layout={props.data.layout ?? 'classic'}>
        <Template {...props} />
      </div>
    </Suspense>
  );
}
