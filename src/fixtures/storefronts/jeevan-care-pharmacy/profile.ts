import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000011',
  slug: 'jeevan-care-pharmacy',
  name: 'Jeevan Care Pharmacy',
  category: 'chemist',
  tagline: 'First aid, wellness essentials and prescription inquiries.',
  bio: 'A neighbourhood pharmacy in Indiranagar offering first aid, wellness products and local order inquiries.',
  address: 'Near 12th Main, Indiranagar',
  city: 'Bengaluru',
  phone: '+910000000011',
  whatsapp_number: '+910000000011',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=12th+Main%2C+Indiranagar%2C+Bengaluru',
  cover_image_url: 'https://images.unsplash.com/photo-1789108978116-2763682414a4?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'chemist' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '08:00', close: '23:00' },
      tuesday: { open: '08:00', close: '23:00' },
      wednesday: { open: '08:00', close: '23:00' },
      thursday: { open: '08:00', close: '23:00' },
      friday: { open: '08:00', close: '23:00' },
      saturday: { open: '08:00', close: '23:00' },
      sunday: { open: '09:00', close: '22:00' },
    },
  },
};
