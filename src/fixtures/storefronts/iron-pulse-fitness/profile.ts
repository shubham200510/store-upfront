import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000005',
  slug: "iron-pulse-fitness",
  name: "Iron Pulse Fitness",
  category: "gym",
  tagline: "Strength training. Conditioning. Recovery.",
  bio: "An Ahmedabad training club with an air-conditioned weights floor, coached programmes and group classes.",
  address: "Near Prahlad Nagar Garden, Satellite",
  city: "Ahmedabad",
  whatsapp_number: "+910000000005",
  cover_image_url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",
  theme_config: {"template_key":"gym","text":"#F5F5F4"},
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '05:30', close: '22:30' },
      tuesday: { open: '05:30', close: '22:30' },
      wednesday: { open: '05:30', close: '22:30' },
      thursday: { open: '05:30', close: '22:30' },
      friday: { open: '05:30', close: '22:30' },
      saturday: { open: '05:30', close: '22:30' },
      sunday: { open: '07:00', close: '20:00' },
    },
  },
};
