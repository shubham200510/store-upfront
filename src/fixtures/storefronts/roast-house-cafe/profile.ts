import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000001',
  slug: "roast-house-cafe",
  name: "Roast House Cafe",
  category: "cafe",
  tagline: "Slow mornings, fresh roasts",
  bio: "A neighbourhood cafe serving Indian specialty coffee, breakfast plates and griddled sandwiches.",
  address: "Near Commerce Six Roads, Navrangpura",
  city: "Ahmedabad",
  whatsapp_number: "+910000000001",
  cover_image_url: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
  theme_config: {
    text: "#28231F",
    accent: "#A94732",
    body_font: "DM Sans",
    background: "#FAF4E8",
    heading_font: "Instrument Serif",
    template_key: "cafe"
  },
  timings: {
    hours: {
      friday: {
        open: "08:00",
        close: "22:00"
      },
      monday: {
        open: "08:00",
        close: "21:00"
      },
      sunday: {
        open: "09:00",
        close: "21:00"
      },
      tuesday: {
        open: "08:00",
        close: "21:00"
      },
      saturday: {
        open: "09:00",
        close: "22:00"
      },
      thursday: {
        open: "08:00",
        close: "21:00"
      },
      wednesday: {
        open: "08:00",
        close: "21:00"
      }
    },
    timezone: "Asia/Kolkata"
  },
};
