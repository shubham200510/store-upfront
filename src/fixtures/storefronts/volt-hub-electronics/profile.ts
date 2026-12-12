import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000010',
  slug: 'volt-hub-electronics',
  name: 'Volt Hub Electronics',
  category: 'electronics',
  tagline: 'Phones, laptops and everyday tech. Compare them in store.',
  bio: 'An electronics showroom in Jayanagar with devices, accessories and in-store demos.',
  address: 'Near 4th Block Shopping Complex, Jayanagar',
  city: 'Bengaluru',
  phone: '+910000000010',
  whatsapp_number: '+910000000010',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=4th+Block+Shopping+Complex%2C+Jayanagar%2C+Bengaluru',
  cover_image_url: 'https://images.unsplash.com/photo-1777073233428-ff338440ccad?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'electronics' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '10:30', close: '21:30' },
      tuesday: { open: '10:30', close: '21:30' },
      wednesday: { open: '10:30', close: '21:30' },
      thursday: { open: '10:30', close: '21:30' },
      friday: { open: '10:30', close: '21:30' },
      saturday: { open: '10:30', close: '21:30' },
      sunday: { open: '11:00', close: '20:00' },
    },
  },
};
