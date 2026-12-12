import type { Business } from '@/types/business';
import { businessDefaults } from '../defaults.ts';

export const business: Business = {
  ...businessDefaults,
  id: '10000000-0000-4000-8000-000000000002',
  slug: "velvet-studio-salon",
  name: "Velvet Studio Salon",
  category: "salon",
  tagline: "Cuts, colour and considered care",
  bio: "An appointment-led studio for haircuts, colour consultations and skin treatments.",
  address: "Near Vastrapur Lake, Vastrapur",
  city: "Ahmedabad",
  whatsapp_number: "+910000000002",
  cover_image_url: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
  theme_config: {
    text: "#332B2A",
    accent: "#785552",
    body_font: "Inter",
    background: "#F4EEE8",
    heading_font: "Cormorant Garamond",
    template_key: "salon"
  },
  timings: {
    hours: {
      friday: {
        open: "10:30",
        close: "20:00"
      },
      monday: null,
      sunday: {
        open: "10:00",
        close: "19:30"
      },
      tuesday: {
        open: "10:30",
        close: "20:00"
      },
      saturday: {
        open: "10:00",
        close: "20:30"
      },
      thursday: {
        open: "10:30",
        close: "20:00"
      },
      wednesday: {
        open: "10:30",
        close: "20:00"
      }
    },
    timezone: "Asia/Kolkata"
  },
};
