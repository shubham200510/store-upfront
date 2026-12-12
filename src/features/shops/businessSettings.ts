import { THEME_PRESETS } from '@/config/themePresets';
import { WEEKDAYS } from '@/types/business';
import type { Business, BusinessTimings, DayHours, ThemeConfig, Weekday } from '@/types/business';
import { formText, formUrl } from '@/shared/console/adminUi';
import { getGoogleReviewDestination } from '../qr/qr';
import { normalizeIndianPhone } from '@/shared/lib/whatsapp';

/** Fields an owner may change from the dashboard. Slug, category, status and owner stay agency-controlled. */
export type OwnerSettings = Pick<Business,
  'name' | 'tagline' | 'bio' | 'city' | 'address' | 'phone' | 'whatsapp_number' | 'instagram_url'
  | 'google_maps_url' | 'google_review_url' | 'logo_url' | 'cover_image_url' | 'timings' | 'theme_config' | 'upi_vpa' | 'upi_mcc'>;

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const colorKeys = ['background', 'text', 'accent'] as const;

export const settingsLimits = { name: 120, tagline: 160, bio: 800, city: 80, address: 240, phone: 20 } as const;

export function weekdayLabel(day: Weekday): string {
  return day.charAt(0).toUpperCase() + day.slice(1);
}

function readDay(form: FormData, day: Weekday): DayHours | null {
  if (form.get(`hours_${day}_closed`) === 'on') return null;

  const open = formText(form, `hours_${day}_open`);
  const close = formText(form, `hours_${day}_close`);
  if (!timePattern.test(open) || !timePattern.test(close)) {
    throw new Error(`Enter opening and closing times for ${weekdayLabel(day)}, or mark it closed.`);
  }
  if (open === close) throw new Error(`${weekdayLabel(day)} opens and closes at the same time. Mark it closed instead.`);
  return { open, close };
}

export function readTimings(form: FormData, current: BusinessTimings): BusinessTimings {
  // Without the master switch the storefront shows no opening hours at all.
  if (form.get('hours_enabled') !== 'on') return { ...current, hours: {} };

  const hours: Partial<Record<Weekday, DayHours | null>> = {};
  for (const day of WEEKDAYS) hours[day] = readDay(form, day);
  return { ...current, hours };
}

export function readTheme(form: FormData, current: ThemeConfig): ThemeConfig {
  const next: ThemeConfig = { ...current };
  for (const key of colorKeys) delete next[key];
  if (form.get('theme_default') === 'on') return next;

  for (const key of colorKeys) {
    const value = formText(form, `theme_${key}`);
    if (!/^#[\da-f]{6}$/i.test(value)) throw new Error('Choose each theme colour with the colour picker.');
    next[key] = value;
  }
  return next;
}

function limited(form: FormData, key: keyof typeof settingsLimits, label: string): string {
  const value = formText(form, key);
  if (value.length > settingsLimits[key]) throw new Error(`${label} must be ${settingsLimits[key]} characters or fewer.`);
  return value;
}

export function readOwnerSettings(form: FormData, business: Business): OwnerSettings {
  const name = limited(form, 'name', 'Business name');
  if (!name) throw new Error('Enter your business name.');

  const whatsapp = normalizeIndianPhone(formText(form, 'whatsapp_number'));
  if (!/^\d{10,15}$/.test(whatsapp)) throw new Error('Enter a valid WhatsApp number.');

  const review = formUrl(form, 'google_review_url');
  const vpa = formText(form,'upi_vpa');
  const mcc = formText(form,'upi_mcc');
  if ((vpa || mcc) && (!/^[a-z\d._-]{2,128}@[a-z\d]{2,64}$/i.test(vpa) || !/^\d{4}$/.test(mcc))) {
    throw new Error('Enter both your merchant UPI ID and the four-digit category code issued by your bank.');
  }
  if (review && !getGoogleReviewDestination(review)) throw new Error('Enter a direct Google Review or Google Maps link.');

  return {
    name,
    ...(form.has('upi_vpa') ? { upi_vpa:vpa || null, upi_mcc:mcc || null } : {}),
    tagline: limited(form, 'tagline', 'Tagline') || null,
    bio: limited(form, 'bio', 'About text') || null,
    city: limited(form, 'city', 'City') || null,
    address: limited(form, 'address', 'Address') || null,
    phone: limited(form, 'phone', 'Phone') || null,
    whatsapp_number: whatsapp,
    instagram_url: formUrl(form, 'instagram_url'),
    google_maps_url: formUrl(form, 'google_maps_url'),
    google_review_url: review,
    logo_url: formUrl(form, 'logo_url'),
    cover_image_url: formUrl(form, 'cover_image_url'),
    timings: readTimings(form, business.timings),
    theme_config: readTheme(form, business.theme_config),
  };
}

export function presetColors(business: Business): Record<(typeof colorKeys)[number], string> {
  const preset = THEME_PRESETS[business.category];
  const theme = business.theme_config;
  const pick = (value: string | undefined, fallback: string) => (value && /^#[\da-f]{6}$/i.test(value) ? value : fallback);
  return {
    background: pick(theme.background, preset.background),
    text: pick(theme.text, preset.text),
    accent: pick(theme.accent, preset.accent),
  };
}

export const themeColorKeys = colorKeys;
