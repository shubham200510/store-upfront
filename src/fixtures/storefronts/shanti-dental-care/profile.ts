import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000009',
  slug: 'shanti-dental-care',
  name: 'Shanti Dental Care',
  category: 'clinic',
  tagline: 'Checkups, dental treatments and care for every age.',
  bio: 'A neighbourhood dental clinic in Aundh with preventive, restorative and orthodontic services.',
  address: 'Near Parihar Chowk, Aundh',
  city: 'Pune',
  phone: '+910000000009',
  whatsapp_number: '+910000000009',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Parihar+Chowk%2C+Aundh%2C+Pune',
  cover_image_url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'clinic' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '09:30', close: '20:30' },
      tuesday: { open: '09:30', close: '20:30' },
      wednesday: { open: '09:30', close: '20:30' },
      thursday: { open: '09:30', close: '20:30' },
      friday: { open: '09:30', close: '20:30' },
      saturday: { open: '09:30', close: '20:30' },
      sunday: { open: '10:00', close: '13:00' },
    },
  },
};
