import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000012',
  slug: 'copper-barrel-lounge',
  name: 'Copper Barrel Lounge',
  category: 'bar',
  tagline: 'Whisky cocktails, wood-fired bites and a seat after dark.',
  bio: 'A Koregaon Park lounge with craft drinks, Indian small plates and alcohol-free mixers.',
  address: 'Near Lane 7, Koregaon Park',
  city: 'Pune',
  whatsapp_number: '+910000000012',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Lane+7%2C+Koregaon+Park%2C+Pune',
  cover_image_url: 'https://images.unsplash.com/photo-1739799120521-c5f44a9335a3?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'bar' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '16:00', close: '01:00' },
      tuesday: { open: '16:00', close: '01:00' },
      wednesday: { open: '16:00', close: '01:00' },
      thursday: { open: '16:00', close: '01:00' },
      friday: { open: '16:00', close: '01:00' },
      saturday: { open: '16:00', close: '01:00' },
      sunday: { open: '16:00', close: '01:00' },
    },
  },
};
