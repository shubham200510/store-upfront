import type { BusinessStorefrontData, ItemVariant } from '@/types/business';

// Keep these fixtures aligned with supabase/seed.sql. The timestamps are fixed for local previews.
const seededAt = '2026-01-01T00:00:00.000Z';
const cafeId = '10000000-0000-4000-8000-000000000001';
const salonId = '10000000-0000-4000-8000-000000000002';
const coffeeId = '20000000-0000-4000-8000-000000000001';
const breakfastId = '20000000-0000-4000-8000-000000000002';
const lunchId = '20000000-0000-4000-8000-000000000003';
const cutId = '20000000-0000-4000-8000-000000000004';
const colourId = '20000000-0000-4000-8000-000000000005';
const skinId = '20000000-0000-4000-8000-000000000006';

const businessDefaults = {
  phone: null,
  instagram_url: null,
  google_review_url: null,
  google_maps_url: null,
  logo_url: null,
  owner_user_id: null,
  is_active: true,
  created_at: seededAt,
  updated_at: seededAt,
} as const;

const sectionDefaults = {
  is_active: true,
  created_at: seededAt,
} as const;

const itemDefaults = {
  unit_label: null,
  image_url: null,
  is_veg: null,
  is_bestseller: false,
  in_stock: true,
  metadata: {},
  created_at: seededAt,
  updated_at: seededAt,
} as const;

const mediaDefaults = {
  secondary_image_url: null,
  is_active: true,
  created_at: seededAt,
} as const;

const mithaiId = '10000000-0000-4000-8000-000000000003';
const mithaiSignatureId = '20000000-0000-4000-8000-000000000007';
const mithaiGiftingId = '20000000-0000-4000-8000-000000000008';
const mithaiFarsanId = '20000000-0000-4000-8000-000000000009';

function mithaiMetadata(variants: ItemVariant[], tags: string[]) {
  return { variants, tags };
}

export const DEMO_STOREFRONTS: Record<string, BusinessStorefrontData> = {
  'roast-house-cafe': {
    business: {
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
    },
    sections: [
      {
        ...sectionDefaults,
        id: coffeeId,
        business_id: cafeId,
        title: "Coffee and Chai",
        subtitle: "Espresso and Indian classics",
        sort_order: 1,
        items: [
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000001",
            business_id: cafeId,
            section_id: coffeeId,
            name: "South Indian Filter Coffee",
            description: "Chicory coffee with hot milk and jaggery on the side.",
            price: 120,
            is_veg: true,
            is_bestseller: true,
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000002",
            business_id: cafeId,
            section_id: coffeeId,
            name: "Kokum Cold Brew",
            description: "Cold brew with a tart kokum syrup and soda.",
            price: 195,
            is_veg: true,
            sort_order: 2,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000003",
            business_id: cafeId,
            section_id: coffeeId,
            name: "Masala Chai",
            description: "Assam tea simmered with ginger, cardamom and milk.",
            price: 95,
            is_veg: true,
            sort_order: 3,
          },
        ],
      },
      {
        ...sectionDefaults,
        id: breakfastId,
        business_id: cafeId,
        title: "Breakfast Plates",
        subtitle: "From the morning kitchen",
        sort_order: 2,
        items: [
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000004",
            business_id: cafeId,
            section_id: breakfastId,
            name: "Ahmedabadi Poha",
            description: "Flattened rice with peanuts, sev, coriander and lemon.",
            price: 145,
            is_veg: true,
            is_bestseller: true,
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000005",
            business_id: cafeId,
            section_id: breakfastId,
            name: "Paneer Bhurji Toast",
            description: "Spiced paneer scramble on griddled sourdough.",
            price: 220,
            is_veg: true,
            sort_order: 2,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000006",
            business_id: cafeId,
            section_id: breakfastId,
            name: "Masala Omelette Pav",
            description: "Two-egg omelette with chilli, onion and buttered pav.",
            price: 185,
            is_veg: false,
            sort_order: 3,
          },
        ],
      },
      {
        ...sectionDefaults,
        id: lunchId,
        business_id: cafeId,
        title: "Sandwiches and Small Plates",
        subtitle: "Griddled to order",
        sort_order: 3,
        items: [
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000007",
            business_id: cafeId,
            section_id: lunchId,
            name: "Tandoori Paneer Melt",
            description: "Tandoori paneer, cheddar and mint chutney on sourdough.",
            price: 285,
            is_veg: true,
            is_bestseller: true,
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000008",
            business_id: cafeId,
            section_id: lunchId,
            name: "Pepper Chicken Sandwich",
            description: "Black-pepper chicken, pickled onions and lemon mayo.",
            price: 325,
            is_veg: false,
            sort_order: 2,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000009",
            business_id: cafeId,
            section_id: lunchId,
            name: "Masala Corn Toast",
            description: "Sweet corn, green chilli and cheese on toasted bread.",
            price: 195,
            is_veg: true,
            sort_order: 3,
          },
        ],
      },
    ],
    offers: [
      {
        ...mediaDefaults,
        id: "40000000-0000-4000-8000-000000000001",
        business_id: cafeId,
        type: "offer_banner",
        title: "Weekday Breakfast Combo",
        subtitle: "Ahmedabadi Poha and filter coffee for INR 225, weekdays until 11:30.",
        image_url: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=80",
        sort_order: 1,
      },
    ],
    gallery: [
      {
        ...mediaDefaults,
        id: "40000000-0000-4000-8000-000000000002",
        business_id: cafeId,
        type: "gallery_photo",
        title: "Inside the Cafe",
        subtitle: "A look at the cafe seating.",
        image_url: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
        sort_order: 1,
      },
      {
        ...mediaDefaults,
        id: "40000000-0000-4000-8000-000000000003",
        business_id: cafeId,
        type: "gallery_photo",
        title: "Coffee at the Bar",
        subtitle: "A freshly poured cup.",
        image_url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
        sort_order: 2,
      },
      {
        ...mediaDefaults,
        id: "40000000-0000-4000-8000-000000000004",
        business_id: cafeId,
        type: "gallery_photo",
        title: "Weekend Coffee",
        subtitle: "Coffee for a slower morning.",
        image_url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
        sort_order: 3,
      },
    ],
  },
  'velvet-studio-salon': {
    business: {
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
    },
    sections: [
      {
        ...sectionDefaults,
        id: cutId,
        business_id: salonId,
        title: "Cuts and Styling",
        subtitle: "Consultation, cut and finish",
        sort_order: 1,
        items: [
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000010",
            business_id: salonId,
            section_id: cutId,
            name: "Precision Cut and Finish",
            description: "Consultation, wash, layered cut and blow-dry.",
            price: 950,
            unit_label: "60 min",
            metadata: {gender:"women",duration_minutes:60},
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000011",
            business_id: salonId,
            section_id: cutId,
            name: "Clipper and Scissor Cut",
            description: "A tapered cut with neckline and sideburn detailing.",
            price: 500,
            unit_label: "35 min",
            metadata: {gender:"men",duration_minutes:35},
            sort_order: 2,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000012",
            business_id: salonId,
            section_id: cutId,
            name: "Wash and Blow-Dry",
            description: "Shampoo, conditioning and a smooth or textured finish.",
            price: 650,
            unit_label: "40 min",
            metadata: {gender:"unisex",duration_minutes:40},
            sort_order: 3,
          },
        ],
      },
      {
        ...sectionDefaults,
        id: colourId,
        business_id: salonId,
        title: "Colour and Hair Care",
        subtitle: "Root touch-ups and treatments",
        sort_order: 2,
        items: [
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000013",
            business_id: salonId,
            section_id: colourId,
            name: "Root Touch-Up",
            description: "Single-shade root colour, wash and rough dry.",
            price: 1600,
            unit_label: "90 min",
            metadata: {gender:"unisex",duration_minutes:90},
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000014",
            business_id: salonId,
            section_id: colourId,
            name: "Hair Spa",
            description: "Scalp massage and a conditioning mask tailored to your hair.",
            price: 1300,
            unit_label: "60 min",
            metadata: {gender:"unisex",duration_minutes:60},
            sort_order: 2,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000015",
            business_id: salonId,
            section_id: colourId,
            name: "Gloss and Tone",
            description: "Demi-permanent toning to refresh previously coloured hair.",
            price: 2100,
            unit_label: "75 min",
            metadata: {gender:"unisex",duration_minutes:75},
            sort_order: 3,
          },
        ],
      },
      {
        ...sectionDefaults,
        id: skinId,
        business_id: salonId,
        title: "Skin Services",
        subtitle: "Express and full facial appointments",
        sort_order: 3,
        items: [
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000016",
            business_id: salonId,
            section_id: skinId,
            name: "Express Clean-Up",
            description: "Cleanse, gentle exfoliation and a hydrating finish.",
            price: 850,
            unit_label: "30 min",
            metadata: {gender:"unisex",duration_minutes:30},
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: "30000000-0000-4000-8000-000000000017",
            business_id: salonId,
            section_id: skinId,
            name: "Hydrating Facial",
            description: "A gentle facial with a hydration mask and light massage.",
            price: 1650,
            unit_label: "55 min",
            metadata: {gender:"unisex",duration_minutes:55},
            sort_order: 2,
          },
        ],
      },
    ],
    offers: [
      {
        ...mediaDefaults,
        id: "40000000-0000-4000-8000-000000000005",
        business_id: salonId,
        type: "offer_banner",
        title: "Midweek Hair Spa",
        subtitle: "Hair spa for INR 1,100 on Tuesdays and Wednesdays by appointment.",
        image_url: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
        sort_order: 1,
      },
    ],
    gallery: [
      {
        ...mediaDefaults,
        id: "40000000-0000-4000-8000-000000000006",
        business_id: salonId,
        type: "before_after",
        title: "Styling Reference",
        subtitle: "Two stock photos illustrate the before-and-after layout.",
        image_url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80",
        secondary_image_url: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80",
        sort_order: 2,
      },
    ],
  },
  'shree-kesar-mithai': {
    business: {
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
    },
    sections: [
      {
        ...sectionDefaults,
        id: mithaiSignatureId,
        business_id: mithaiId,
        title: "Signature Desi Ghee Mithai",
        subtitle: "Classic sweets made in small batches",
        sort_order: 1,
        items: [
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000018',
            business_id: mithaiId,
            section_id: mithaiSignatureId,
            name: "Kaju Katli",
            description: "Thin cashew diamonds finished with edible silver leaf.",
            price: 320,
            is_veg: true,
            is_bestseller: true,
            image_url: "https://images.unsplash.com/photo-1667185487656-91aee4306658?auto=format&fit=crop&w=1200&q=80",
            metadata: mithaiMetadata([
              { id: '250g', name: '250g', price: 320 },
              { id: '500g', name: '500g', price: 620 },
              { id: '1kg', name: '1 kg', price: 1200 },
            ], ["Made Fresh Daily"]),
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000019',
            business_id: mithaiId,
            section_id: mithaiSignatureId,
            name: "Besan Ladoo",
            description: "Slow-roasted gram flour, desi ghee and cardamom.",
            price: 195,
            is_veg: true,
            is_bestseller: true,
            metadata: mithaiMetadata([
              { id: '250g', name: '250g', price: 195 },
              { id: '500g', name: '500g', price: 375 },
              { id: '1kg', name: '1 kg', price: 720 },
            ], ["Desi Ghee","Made Fresh Daily"]),
            sort_order: 2,
          },
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000020',
            business_id: mithaiId,
            section_id: mithaiSignatureId,
            name: "Gulab Jamun",
            description: "Soft khoya dumplings soaked in cardamom syrup.",
            price: 185,
            is_veg: true,
            is_bestseller: false,
            image_url: "https://images.unsplash.com/photo-1681476747916-8a8fc7e2001e?auto=format&fit=crop&w=1200&q=80",
            metadata: mithaiMetadata([
              { id: '250g', name: '250g', price: 185 },
              { id: '500g', name: '500g', price: 355 },
              { id: '1kg', name: '1 kg', price: 680 },
            ], ["Desi Ghee","Made Fresh Daily"]),
            sort_order: 3,
          },
        ],
      },
      {
        ...sectionDefaults,
        id: mithaiGiftingId,
        business_id: mithaiId,
        title: "Dry Fruit & Festive Gift Boxes",
        subtitle: "Assortments to share or send",
        sort_order: 2,
        items: [
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000021',
            business_id: mithaiId,
            section_id: mithaiGiftingId,
            name: "Kesar Signature Gift Box",
            description: "An assorted selection of cashew sweets, besan ladoo and dry fruit rolls.",
            price: 540,
            is_veg: true,
            is_bestseller: true,
            metadata: mithaiMetadata([
              { id: 'small-box', name: '6-piece box', price: 540 },
              { id: 'medium-box', name: '12-piece box', price: 1020 },
              { id: 'large-box', name: '24-piece box', price: 1950 },
            ], ["Gift Box"]),
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000022',
            business_id: mithaiId,
            section_id: mithaiGiftingId,
            name: "Date & Walnut Rolls",
            description: "Chopped walnuts and dates rolled in toasted sesame.",
            price: 290,
            is_veg: true,
            is_bestseller: false,
            metadata: mithaiMetadata([
              { id: '250g', name: '250g', price: 290 },
              { id: '500g', name: '500g', price: 560 },
              { id: '1kg', name: '1 kg', price: 1080 },
            ], ["No Added Sugar","Made Fresh Daily"]),
            sort_order: 2,
          },
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000023',
            business_id: mithaiId,
            section_id: mithaiGiftingId,
            name: "Fig & Pistachio Box",
            description: "Anjeer and roasted pistachio bites packed in an assorted gift box.",
            price: 490,
            is_veg: true,
            is_bestseller: false,
            metadata: mithaiMetadata([
              { id: 'small-box', name: '6-piece box', price: 490 },
              { id: 'medium-box', name: '12-piece box', price: 940 },
              { id: 'large-box', name: '24-piece box', price: 1800 },
            ], ["Gift Box","No Added Sugar"]),
            sort_order: 3,
          },
        ],
      },
      {
        ...sectionDefaults,
        id: mithaiFarsanId,
        business_id: mithaiId,
        title: "Namkeen & Farsan",
        subtitle: "Savoury counter staples",
        sort_order: 3,
        items: [
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000024',
            business_id: mithaiId,
            section_id: mithaiFarsanId,
            name: "Methi Mathri",
            description: "Flaky fenugreek crackers made with desi ghee.",
            price: 130,
            is_veg: true,
            is_bestseller: false,
            metadata: mithaiMetadata([
              { id: '250g', name: '250g', price: 130 },
              { id: '500g', name: '500g', price: 245 },
              { id: '1kg', name: '1 kg', price: 465 },
            ], ["Desi Ghee"]),
            sort_order: 1,
          },
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000025',
            business_id: mithaiId,
            section_id: mithaiFarsanId,
            name: "Surti Sev",
            description: "Fine gram-flour sev seasoned with ajwain and black pepper.",
            price: 105,
            is_veg: true,
            is_bestseller: false,
            metadata: mithaiMetadata([
              { id: '250g', name: '250g', price: 105 },
              { id: '500g', name: '500g', price: 200 },
              { id: '1kg', name: '1 kg', price: 380 },
            ], []),
            sort_order: 2,
          },
          {
            ...itemDefaults,
            id: '30000000-0000-4000-8000-000000000026',
            business_id: mithaiId,
            section_id: mithaiFarsanId,
            name: "Masala Chivda",
            description: "Toasted poha with peanuts, curry leaves and mild spices.",
            price: 125,
            is_veg: true,
            is_bestseller: false,
            metadata: mithaiMetadata([
              { id: '250g', name: '250g', price: 125 },
              { id: '500g', name: '500g', price: 235 },
              { id: '1kg', name: '1 kg', price: 450 },
            ], ["Made Fresh Daily"]),
            sort_order: 3,
          },
        ],
      },
    ],
    offers: [
      {
        ...mediaDefaults,
        id: '40000000-0000-4000-8000-000000000007',
        business_id: mithaiId,
        type: "offer_banner",
        title: "Festive gift boxes",
        subtitle: "Pre-order assorted mithai boxes for celebrations and office gifting.",
        image_url: "https://images.unsplash.com/photo-1659907521212-8bbdfa688aa6?auto=format&fit=crop&w=1200&q=80",
        sort_order: 1,
      },
    ],
    gallery: [
      {
        ...mediaDefaults,
        id: '40000000-0000-4000-8000-000000000008',
        business_id: mithaiId,
        type: "gallery_photo",
        title: "Cashew diamonds",
        subtitle: null,
        image_url: "https://images.unsplash.com/photo-1699708263762-00ca477760bd?auto=format&fit=crop&w=1200&q=80",
        sort_order: 1,
      },
      {
        ...mediaDefaults,
        id: '40000000-0000-4000-8000-000000000009',
        business_id: mithaiId,
        type: "gallery_photo",
        title: "Syrup-soaked gulab jamun",
        subtitle: null,
        image_url: "https://images.unsplash.com/photo-1681476747916-8a8fc7e2001e?auto=format&fit=crop&w=1200&q=80",
        sort_order: 2,
      },
      {
        ...mediaDefaults,
        id: '40000000-0000-4000-8000-000000000010',
        business_id: mithaiId,
        type: "gallery_photo",
        title: "A festive thali",
        subtitle: null,
        image_url: "https://images.unsplash.com/photo-1659907521212-8bbdfa688aa6?auto=format&fit=crop&w=1200&q=80",
        sort_order: 3,
      },
    ],
  },
};
