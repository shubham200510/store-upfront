// Public fields only. Use the entity and contacts shown on the onboarding documents.
export interface Disclosure {
  legalName: string;
  address: string;
  hours: string;
  gstin?: string;
  officer: string;
  officerEmail: string;
  officerPhone: string;
  jurisdiction: string;
}

export const platform: Disclosure = {
  legalName: 'Shubham Mahtha',
  address: 'A-586, Gokulesh Society, Khatamba, Vadodara, Gujarat 390019, India',
  hours: 'Monday to Friday, 9:00 AM to 5:00 PM IST',
  officer: 'Shubham Mahtha',
  officerEmail: 'support@storeupfront.com',
  officerPhone: '+91 9122775925',
  jurisdiction: 'Vadodara, Gujarat, India',
};

export const brand = 'storeupfront.com';
export const supportEmail = 'support@storeupfront.com';
export const supportPhone = '9122775925';
export const fulfilment = {
  returns: '7 calendar days', refunds: '5–7 business days',
  dispatch: '', delivery: '2–7 business days', freeShippingINR: null as number | null,
};

export const updateDate = '2026-12-12';
export const updated = new Date(updateDate).toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});

export const policies = [
  {path:'privacy-policy', title:'Privacy Policy', description:'Learn how storeupfront.com and sellers use account, order and device data, who receives it and how to request access, correction or erasure.'},
  {path:'terms-and-conditions', title:'Terms & Conditions', description:'Review the rules for storeupfront.com accounts, storefront orders, prices in Indian rupees, payment, cancellation and dispute resolution.'},
  {path:'refund-policy', title:'Return, Refund & Cancellation Policy', description:'Find out how to cancel an order, report damaged or incorrect goods, request a replacement and track a refund.'},
  {path:'shipping-policy', title:'Shipping & Delivery Policy', description:'Check how dispatch, delivery estimates, shipping charges, tracking, delays and parcels returned to the seller are handled.'},
  {path:'cookie-policy', title:'Cookie Policy', description:'Understand essential storage, optional analytics and marketing on storeupfront.com. Change or withdraw your cookie preferences.'},
  {path:'disclaimer', title:'Disclaimer', description:'Read about product photographs, listing accuracy, external websites and your rights when using storeupfront.com.'},
  {path:'contact-us', title:'Contact Us & Grievance Redressal', description:'Contact storeupfront.com support, raise an order or privacy complaint, and check acknowledgment and resolution timelines.'},
] as const;
export type Policy = typeof policies[number];
export function policyUrl(path: Policy['path'], slug?:string) {
  return '/'+path+(slug ? '?shop='+encodeURIComponent(slug) : '');
}
