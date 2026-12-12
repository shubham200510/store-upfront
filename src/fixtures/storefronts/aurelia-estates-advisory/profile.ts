import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000015',
  slug: 'aurelia-estates-advisory',
  name: 'Aurelia Estates Advisory',
  category: 'real_estate',
  tagline: 'Residences, villa plots and workspaces in Gurugram. Demo portfolio.',
  bio: 'A fictional Gurugram advisory portfolio for comparing configurations, reviewing floor plans and arranging private site visits. Photos are illustrative.',
  address: 'Near Golf Course Extension Road, Sector 65',
  city: 'Gurugram',
  phone: '+910000000015',
  whatsapp_number: '+910000000015',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Golf+Course+Extension+Road%2C+Sector+65%2C+Gurugram',
  cover_image_url: 'https://images.unsplash.com/photo-1787303278832-4b952a3c5183?auto=format&fit=crop&w=1080&q=82',
  theme_config: { template_key: 'real_estate' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '09:30', close: '19:30' },
      tuesday: { open: '09:30', close: '19:30' },
      wednesday: { open: '09:30', close: '19:30' },
      thursday: { open: '09:30', close: '19:30' },
      friday: { open: '09:30', close: '19:30' },
      saturday: { open: '09:30', close: '19:30' },
      sunday: { open: '10:00', close: '18:00' },
    },
  },
};
