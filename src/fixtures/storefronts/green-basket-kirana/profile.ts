import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000007',
  slug: 'green-basket-kirana',
  name: 'Green Basket Kirana',
  category: 'grocery',
  tagline: 'Fresh dairy, pantry staples and everyday essentials.',
  bio: 'A neighbourhood kirana with fresh dairy, loose grains, cold-pressed oils and local delivery.',
  address: 'Near Law Garden, Ellisbridge',
  city: 'Ahmedabad',
  whatsapp_number: '+910000000007',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Law+Garden%2C+Ahmedabad',
  cover_image_url: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=1100&q=80',
  theme_config: { template_key: 'grocery' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '08:00', close: '21:00' },
      tuesday: { open: '08:00', close: '21:00' },
      wednesday: { open: '08:00', close: '21:00' },
      thursday: { open: '08:00', close: '21:00' },
      friday: { open: '08:00', close: '21:30' },
      saturday: { open: '08:00', close: '21:30' },
      sunday: { open: '08:30', close: '20:30' },
    },
  },
};
