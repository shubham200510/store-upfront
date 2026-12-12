import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000014',
  slug: 'apex-scholars-academy',
  name: 'Apex Scholars Academy',
  category: 'education',
  tagline: 'School foundations, entrance prep and practical skills.',
  bio: 'An Ahmedabad coaching academy for Class 9–10 board preparation, JEE and NEET, coding and spoken English.',
  address: 'Near Commerce Six Roads, Navrangpura',
  city: 'Ahmedabad',
  phone: '+910000000014',
  whatsapp_number: '+910000000014',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Commerce+Six+Roads%2C+Navrangpura%2C+Ahmedabad',
  cover_image_url: 'https://images.unsplash.com/photo-1709290749293-c6152a187b14?auto=format&fit=crop&w=960&q=80',
  theme_config: { template_key: 'education' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '08:00', close: '20:00' },
      tuesday: { open: '08:00', close: '20:00' },
      wednesday: { open: '08:00', close: '20:00' },
      thursday: { open: '08:00', close: '20:00' },
      friday: { open: '08:00', close: '20:00' },
      saturday: { open: '08:00', close: '20:00' },
      sunday: { open: '10:00', close: '16:00' },
    },
  },
};
