import type { BusinessCategory } from '../types/business';

export const catalogStarters = {
  cafe: ['Breakfast', 'Beverages', 'Meals', 'Desserts'],
  salon: ['Haircuts', 'Colour services', 'Styling', 'Care packages'],
  sweet_shop: ['Traditional mithai', 'Namkeen', 'Gift boxes'],
  cosmetics: ['Makeup', 'Skincare', 'Hair care'],
  gym: ['Memberships', 'Personal training', 'Group classes'],
  clothing: ['New arrivals', 'Everyday wear', 'Occasion wear'],
  grocery: ['Staples', 'Fresh produce', 'Household essentials'],
  hotel: ['Rooms', 'Suites', 'Stay packages'],
  clinic: ['Consultations', 'Follow-up visits', 'Health checks'],
  electronics: ['Devices', 'Accessories', 'Service plans'],
  chemist: ['Personal care', 'Health essentials', 'Medical devices'],
  bar: ['Drinks', 'Small plates', 'House specials'],
  dry_cleaner: ['Wash and fold', 'Dry cleaning', 'Ironing'],
  education: ['Courses', 'Trial classes', 'Exam preparation'],
  real_estate: ['Residential sales', 'Rentals', 'Commercial property'],
} satisfies Record<BusinessCategory, string[]>;
