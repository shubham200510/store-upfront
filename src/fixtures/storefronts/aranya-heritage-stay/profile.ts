import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000008',
  slug: 'aranya-heritage-stay',
  name: 'Aranya Heritage Stay',
  category: 'hotel',
  tagline: 'A quiet courtyard stay in the old lanes of Amer.',
  bio: 'A boutique homestay in Jaipur with heritage rooms, seasonal meals and experiences hosted by local makers.',
  address: 'Near Sagar Road, Amer',
  city: 'Jaipur',
  whatsapp_number: '+910000000008',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Sagar+Road%2C+Amer%2C+Jaipur',
  cover_image_url: 'https://images.unsplash.com/photo-1694366454450-7979697bab21?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'hotel' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '08:00', close: '22:00' },
      tuesday: { open: '08:00', close: '22:00' },
      wednesday: { open: '08:00', close: '22:00' },
      thursday: { open: '08:00', close: '22:00' },
      friday: { open: '08:00', close: '22:00' },
      saturday: { open: '08:00', close: '22:00' },
      sunday: { open: '08:00', close: '22:00' },
    },
  },
};
