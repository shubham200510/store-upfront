import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000006',
  slug: 'vastra-loom-studio',
  name: 'Vastra Loom Studio',
  category: 'clothing',
  tagline: 'Handloom favourites for festivities and every day.',
  bio: 'A Jaipur apparel studio specialising in small-batch cotton, linen blends and occasionwear.',
  address: 'Civil Lines',
  city: 'Jaipur',
  whatsapp_number: '+910000000006',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Civil+Lines%2C+Jaipur',
  cover_image_url: 'https://images.unsplash.com/photo-1756483509254-3cc48a5a15b2?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'clothing' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: null,
      tuesday: { open: '11:00', close: '19:30' },
      wednesday: { open: '11:00', close: '19:30' },
      thursday: { open: '11:00', close: '19:30' },
      friday: { open: '11:00', close: '20:00' },
      saturday: { open: '11:00', close: '20:00' },
      sunday: { open: '12:00', close: '19:00' },
    },
  },
};
