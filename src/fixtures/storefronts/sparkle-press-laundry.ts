import type { BusinessStorefrontData } from '@/types/business';
import { sectionDefaults, itemDefaults, mediaDefaults, taggedMetadata } from './defaults.ts';
import { dryCleaner as business } from './profiles.ts';

const sparkleWashId = '20000000-0000-4000-8000-000000000037';
const sparkleDryId = '20000000-0000-4000-8000-000000000038';
const sparklePressId = '20000000-0000-4000-8000-000000000039';

const storefront: BusinessStorefrontData = {
  business,
  sections: [
    {
      ...sectionDefaults,
      id: sparkleWashId,
      business_id: business.id,
      title: 'Wash & Fold',
      subtitle: 'Laundry rates by weight',
      sort_order: 1,
      items: [
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000109',
          business_id: business.id,
          section_id: sparkleWashId,
          name: 'Everyday Wash & Fold',
          description: 'Wash, dry and fold for everyday machine-washable clothes.',
          unit_label: 'per kg',
          price: 89,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 89 },
            { id: 'express', name: 'Express (24h)', price: 139 },
          ], ['Free Pickup']),
          sort_order: 1,
        },
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000110',
          business_id: business.id,
          section_id: sparkleWashId,
          name: 'Wash & Iron',
          description: 'Wash and press for everyday shirts, trousers and cottons.',
          unit_label: 'per kg',
          price: 119,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 119 },
            { id: 'express', name: 'Express (24h)', price: 179 },
          ], ['Free Pickup', 'Steam Finish']),
          sort_order: 2,
        },
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000111',
          business_id: business.id,
          section_id: sparkleWashId,
          name: 'Delicate Wash',
          description: 'Gentle care for washable knits and other delicate garments.',
          unit_label: 'per kg',
          price: 149,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 149 },
            { id: 'express', name: 'Express (24h)', price: 219 },
          ], ['Delicate Care']),
          sort_order: 3,
        },
      ],
    },
    {
      ...sectionDefaults,
      id: sparkleDryId,
      business_id: business.id,
      title: 'Dry Clean',
      subtitle: 'Rates per garment',
      sort_order: 2,
      items: [
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000112',
          business_id: business.id,
          section_id: sparkleDryId,
          name: 'Silk Saree',
          description: 'Dry cleaning for silk sarees and delicate borders.',
          unit_label: 'per piece',
          price: 349,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 349 },
            { id: 'express', name: 'Express (24h)', price: 499 },
          ], ['Delicate Care', 'Stain Treatment']),
          sort_order: 1,
        },
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000113',
          business_id: business.id,
          section_id: sparkleDryId,
          name: 'Blazer',
          description: 'Dry cleaning and pressing for lined jackets and blazers.',
          unit_label: 'per piece',
          price: 329,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 329 },
            { id: 'express', name: 'Express (24h)', price: 479 },
          ], ['Stain Treatment', 'Steam Finish']),
          sort_order: 2,
        },
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000114',
          business_id: business.id,
          section_id: sparkleDryId,
          name: 'Sherwani',
          description: 'Dry cleaning for occasionwear with embroidery or embellishments.',
          unit_label: 'per piece',
          price: 549,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 549 },
            { id: 'express', name: 'Express (24h)', price: 749 },
          ], ['Delicate Care']),
          sort_order: 3,
        },
      ],
    },
    {
      ...sectionDefaults,
      id: sparklePressId,
      business_id: business.id,
      title: 'Steam Press',
      subtitle: 'Pressing and home linen care',
      sort_order: 3,
      items: [
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000115',
          business_id: business.id,
          section_id: sparklePressId,
          name: 'Shirt & Trouser Set',
          description: 'Steam pressing for one shirt and one pair of trousers.',
          unit_label: 'per pair',
          price: 89,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 89 },
            { id: 'express', name: 'Express (24h)', price: 129 },
          ], ['Steam Finish']),
          sort_order: 1,
        },
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000116',
          business_id: business.id,
          section_id: sparklePressId,
          name: 'Curtain Panel',
          description: 'Steam finish for one standard fabric curtain panel.',
          unit_label: 'per piece',
          price: 179,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 179 },
            { id: 'express', name: 'Express (24h)', price: 269 },
          ], ['Steam Finish', 'Home Linen']),
          sort_order: 2,
        },
        {
          ...itemDefaults,
          id: '30000000-0000-4000-8000-000000000117',
          business_id: business.id,
          section_id: sparklePressId,
          name: 'Double Bedsheet',
          description: 'Steam pressing for one double bedsheet.',
          unit_label: 'per piece',
          price: 99,
          metadata: taggedMetadata([
            { id: 'standard', name: 'Standard (48h)', price: 99 },
            { id: 'express', name: 'Express (24h)', price: 149 },
          ], ['Home Linen', 'Steam Finish']),
          sort_order: 3,
        },
      ],
    },
  ],
  offers: [
    {
      ...mediaDefaults,
      id: '40000000-0000-4000-8000-000000000045',
      business_id: business.id,
      type: 'offer_banner',
      title: 'First order offer',
      subtitle: 'Save ₹75 on your first dry-cleaning order of ₹499 or more.',
      image_url: null,
      sort_order: 1,
    },
  ],
  gallery: [
    {
      ...mediaDefaults,
      id: '40000000-0000-4000-8000-000000000046',
      business_id: business.id,
      type: 'gallery_photo',
      title: 'The laundry facility',
      subtitle: null,
      image_url: 'https://images.unsplash.com/photo-1604335398980-ededcadcc37d?auto=format&fit=crop&w=840&q=80',
      sort_order: 1,
    },
    {
      ...mediaDefaults,
      id: '40000000-0000-4000-8000-000000000047',
      business_id: business.id,
      type: 'gallery_photo',
      title: 'Folded garments ready to pack',
      subtitle: null,
      image_url: 'https://images.unsplash.com/photo-1635274605638-d44babc08a4f?auto=format&fit=crop&w=840&q=80',
      sort_order: 2,
    },
  ],
};

export default storefront;
