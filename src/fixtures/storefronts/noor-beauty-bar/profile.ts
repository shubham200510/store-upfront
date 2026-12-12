import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000004',
  slug: "noor-beauty-bar",
  name: "Noor Beauty Bar",
  category: "cosmetics",
  tagline: "Skincare and colour for everyday rituals",
  bio: "An Ahmedabad boutique for skincare, wearable colour and bridal touch-up kits.",
  address: "Near CG Road, Navrangpura",
  city: "Ahmedabad",
  whatsapp_number: "+910000000004",
  cover_image_url: "https://images.unsplash.com/photo-1694742971702-3887ed069538?auto=format&fit=crop&w=1200&q=80",
  theme_config: {"template_key":"cosmetics"},
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '10:30', close: '20:30' },
      tuesday: { open: '10:30', close: '20:30' },
      wednesday: { open: '10:30', close: '20:30' },
      thursday: { open: '10:30', close: '20:30' },
      friday: { open: '10:30', close: '20:30' },
      saturday: { open: '10:30', close: '21:00' },
      sunday: { open: '11:00', close: '21:00' },
    },
  },
};
