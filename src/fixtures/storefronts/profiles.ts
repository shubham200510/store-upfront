import type { Business } from '@/types/business';
import { businessDefaults } from './defaults.ts';

const cafeId = '10000000-0000-4000-8000-000000000001';
const salonId = '10000000-0000-4000-8000-000000000002';
const mithaiId = '10000000-0000-4000-8000-000000000003';
const noorId = '10000000-0000-4000-8000-000000000004';
const gymId = '10000000-0000-4000-8000-000000000005';
const vastraId = '10000000-0000-4000-8000-000000000006';
const kiranaId = '10000000-0000-4000-8000-000000000007';
const aranyaId = '10000000-0000-4000-8000-000000000008';
const shantiId = '10000000-0000-4000-8000-000000000009';
const voltId = '10000000-0000-4000-8000-000000000010';
const jeevanId = '10000000-0000-4000-8000-000000000011';
const copperId = '10000000-0000-4000-8000-000000000012';
const sparkleId = '10000000-0000-4000-8000-000000000013';
const apexId = '10000000-0000-4000-8000-000000000014';
const aureliaId = '10000000-0000-4000-8000-000000000015';

export const cafe: Business = {
  ...businessDefaults,
  id: cafeId,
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

export const salon: Business = {
  ...businessDefaults,
  id: salonId,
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

export const sweetShop: Business = {
  ...businessDefaults,
  id: mithaiId,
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

export const cosmetics: Business = {
  ...businessDefaults,
  id: noorId,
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

export const gym: Business = {
  ...businessDefaults,
  id: gymId,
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

export const clothing: Business = {
  ...businessDefaults,
  id: vastraId,
  slug: 'vastra-loom-studio',
  name: 'Vastra Loom Studio',
  category: 'clothing',
  tagline: 'Handloom favourites for festivities and every day.',
  bio: 'A Jaipur apparel studio specialising in small-batch cotton, linen blends and occasionwear.',
  address: 'Civil Lines',
  city: 'Jaipur',
  whatsapp_number: '+910000000006',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Civil+Lines%2C+Jaipur',
  cover_image_url: 'https://images.unsplash.com/photo-1756483509254-3cc48a5a15b2?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'clothing' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: null,
      tuesday: { open: '11:00', close: '19:30' },
      wednesday: { open: '11:00', close: '19:30' },
      thursday: { open: '11:00', close: '19:30' },
      friday: { open: '11:00', close: '20:00' },
      saturday: { open: '11:00', close: '20:00' },
      sunday: { open: '12:00', close: '19:00' },
    },
  },
};

export const grocery: Business = {
  ...businessDefaults,
  id: kiranaId,
  slug: 'green-basket-kirana',
  name: 'Green Basket Kirana',
  category: 'grocery',
  tagline: 'Fresh dairy, pantry staples and everyday essentials.',
  bio: 'A neighbourhood kirana with fresh dairy, loose grains, cold-pressed oils and local delivery.',
  address: 'Near Law Garden, Ellisbridge',
  city: 'Ahmedabad',
  whatsapp_number: '+910000000007',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Law+Garden%2C+Ahmedabad',
  cover_image_url: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=1100&q=80',
  theme_config: { template_key: 'grocery' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '08:00', close: '21:00' },
      tuesday: { open: '08:00', close: '21:00' },
      wednesday: { open: '08:00', close: '21:00' },
      thursday: { open: '08:00', close: '21:00' },
      friday: { open: '08:00', close: '21:30' },
      saturday: { open: '08:00', close: '21:30' },
      sunday: { open: '08:30', close: '20:30' },
    },
  },
};

export const hotel: Business = {
  ...businessDefaults,
  id: aranyaId,
  slug: 'aranya-heritage-stay',
  name: 'Aranya Heritage Stay',
  category: 'hotel',
  tagline: 'A quiet courtyard stay in the old lanes of Amer.',
  bio: 'A boutique homestay in Jaipur with heritage rooms, seasonal meals and experiences hosted by local makers.',
  address: 'Near Sagar Road, Amer',
  city: 'Jaipur',
  whatsapp_number: '+910000000008',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Sagar+Road%2C+Amer%2C+Jaipur',
  cover_image_url: 'https://images.unsplash.com/photo-1694366454450-7979697bab21?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'hotel' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '08:00', close: '22:00' },
      tuesday: { open: '08:00', close: '22:00' },
      wednesday: { open: '08:00', close: '22:00' },
      thursday: { open: '08:00', close: '22:00' },
      friday: { open: '08:00', close: '22:00' },
      saturday: { open: '08:00', close: '22:00' },
      sunday: { open: '08:00', close: '22:00' },
    },
  },
};

export const clinic: Business = {
  ...businessDefaults,
  id: shantiId,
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

export const electronics: Business = {
  ...businessDefaults,
  id: voltId,
  slug: 'volt-hub-electronics',
  name: 'Volt Hub Electronics',
  category: 'electronics',
  tagline: 'Phones, laptops and everyday tech. Compare them in store.',
  bio: 'An electronics showroom in Jayanagar with devices, accessories and in-store demos.',
  address: 'Near 4th Block Shopping Complex, Jayanagar',
  city: 'Bengaluru',
  phone: '+910000000010',
  whatsapp_number: '+910000000010',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=4th+Block+Shopping+Complex%2C+Jayanagar%2C+Bengaluru',
  cover_image_url: 'https://images.unsplash.com/photo-1777073233428-ff338440ccad?auto=format&fit=crop&w=1200&q=80',
  theme_config: { template_key: 'electronics' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '10:30', close: '21:30' },
      tuesday: { open: '10:30', close: '21:30' },
      wednesday: { open: '10:30', close: '21:30' },
      thursday: { open: '10:30', close: '21:30' },
      friday: { open: '10:30', close: '21:30' },
      saturday: { open: '10:30', close: '21:30' },
      sunday: { open: '11:00', close: '20:00' },
    },
  },
};

export const chemist: Business = {
  ...businessDefaults,
  id: jeevanId,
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

export const bar: Business = {
  ...businessDefaults,
  id: copperId,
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

export const dryCleaner: Business = {
  ...businessDefaults,
  id: sparkleId,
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

export const education: Business = {
  ...businessDefaults,
  id: apexId,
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

export const realEstate: Business = {
  ...businessDefaults,
  id: aureliaId,
  slug: 'aurelia-estates-advisory',
  name: 'Aurelia Estates Advisory',
  category: 'real_estate',
  tagline: 'Residences, villa plots and workspaces in Gurugram. Demo portfolio.',
  bio: 'A fictional Gurugram advisory portfolio for comparing configurations, reviewing floor plans and arranging private site visits. Photos are illustrative.',
  address: 'Near Golf Course Extension Road, Sector 65',
  city: 'Gurugram',
  phone: '+910000000015',
  whatsapp_number: '+910000000015',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Golf+Course+Extension+Road%2C+Sector+65%2C+Gurugram',
  cover_image_url: 'https://images.unsplash.com/photo-1787303278832-4b952a3c5183?auto=format&fit=crop&w=1080&q=82',
  theme_config: { template_key: 'real_estate' },
  timings: {
    timezone: 'Asia/Kolkata',
    hours: {
      monday: { open: '09:30', close: '19:30' },
      tuesday: { open: '09:30', close: '19:30' },
      wednesday: { open: '09:30', close: '19:30' },
      thursday: { open: '09:30', close: '19:30' },
      friday: { open: '09:30', close: '19:30' },
      saturday: { open: '09:30', close: '19:30' },
      sunday: { open: '10:00', close: '18:00' },
    },
  },
};

export const demoProfiles = [
  cafe, salon, sweetShop, cosmetics, gym, clothing, grocery, hotel, clinic, electronics, chemist, bar, dryCleaner, education, realEstate
];
