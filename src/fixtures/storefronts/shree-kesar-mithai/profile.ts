import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000003',
  slug: "shree-kesar-mithai",
  name: "Shree Kesar Mithai",
  category: "sweet_shop",
  tagline: "Small batches, festive tables",
  bio: "An Ahmedabad mithai counter for fresh ghee sweets, Gujarati farsan and hand-packed gift boxes.",
  address: "Near Manek Chowk, Khadia",
  city: "Ahmedabad",
  whatsapp_number: "+910000000003",
  cover_image_url: "https://images.unsplash.com/photo-1699708263762-00ca477760bd?auto=format&fit=crop&w=1200&q=80",
  theme_config: {"template_key":"sweet_shop"},
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '09:00', close: '20:30' },
      tuesday: { open: '09:00', close: '20:30' },
      wednesday: { open: '09:00', close: '20:30' },
      thursday: { open: '09:00', close: '20:30' },
      friday: { open: '09:00', close: '20:30' },
      saturday: { open: '09:00', close: '21:30' },
      sunday: { open: '09:00', close: '21:30' },
    },
  },
};
