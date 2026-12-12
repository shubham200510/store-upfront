import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000013',
  slug: 'sparkle-press-laundry',
  name: 'Sparkle Press Laundry',
  category: 'dry_cleaner',
  tagline: 'Laundry, dry cleaning and doorstep pickup.',
  bio: 'A neighbourhood garment care studio for laundry by weight, dry cleaning and steam pressing in HSR Layout.',
  address: 'Near 27th Main, HSR Layout',
  city: 'Bengaluru',
  phone: '+910000000013',
  whatsapp_number: '+910000000013',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=27th+Main%2C+HSR+Layout%2C+Bengaluru',
  cover_image_url: 'https://images.unsplash.com/photo-1604335398980-ededcadcc37d?auto=format&fit=crop&w=320&q=80',
  theme_config: { template_key: 'dry_cleaner' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '08:30', close: '21:30' },
      tuesday: { open: '08:30', close: '21:30' },
      wednesday: { open: '08:30', close: '21:30' },
      thursday: { open: '08:30', close: '21:30' },
      friday: { open: '08:30', close: '21:30' },
      saturday: { open: '08:30', close: '21:30' },
      sunday: { open: '09:00', close: '20:30' },
    },
  },
};
