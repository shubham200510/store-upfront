import type { BusinessCategory, ThemeConfig } from '@/types/business';

export interface CategoryThemePreset {
  readonly background: string;
  readonly surface: string;
  readonly border: string;
  readonly text: string;
  readonly mutedText: string;
  readonly accent: string;
  readonly headingFont: string;
  readonly bodyFont: string;
}

const playfair = '"Playfair Display", Georgia, serif';
const cormorant = '"Cormorant Garamond", Georgia, serif';
const jakarta = '"Plus Jakarta Sans", system-ui, sans-serif';
const inter = 'Inter, system-ui, sans-serif';

export const THEME_PRESETS: Record<BusinessCategory, CategoryThemePreset> = {
  cafe: {
    background: '#FAF6F0',
    surface: '#FFFDF9',
    border: '#E4D6C6',
    text: '#231815',
    mutedText: '#68574D',
    accent: '#B45309',
    headingFont: playfair,
    bodyFont: jakarta,
  },
  salon: {
    background: '#FBF9F7',
    surface: '#FFFFFF',
    border: '#E7DED6',
    text: '#1C1917',
    mutedText: '#6D5D53',
    accent: '#A67C52',
    headingFont: cormorant,
    bodyFont: inter,
  },
  sweet_shop: {
    background: '#FFFBF5',
    surface: '#FFF5E6',
    border: '#ECD8B7',
    text: '#6B1D2B',
    mutedText: '#765347',
    accent: '#D97706',
    headingFont: playfair,
    bodyFont: jakarta,
  },
  cosmetics: {
    background: '#FFFFFF',
    surface: '#FCF5F6',
    border: '#EBDDE0',
    text: '#111111',
    mutedText: '#61535A',
    accent: '#BE5A72',
    headingFont: cormorant,
    bodyFont: jakarta,
  },
  gym: {
    background: '#0D0E10',
    surface: '#17191D',
    border: '#373A40',
    text: '#F4F4EF',
    mutedText: '#B0B3B8',
    accent: '#A3E635',
    headingFont: 'Oswald, "Arial Narrow", sans-serif',
    bodyFont: inter,
  },
  clothing: {
    background: '#FAF9F6',
    surface: '#FFFDF9',
    border: '#DED5CC',
    text: '#1A1A1A',
    mutedText: '#60544C',
    accent: '#9A5B3C',
    headingFont: cormorant,
    bodyFont: jakarta,
  },
  grocery: {
    background: '#F8FAF7',
    surface: '#FFFFFF',
    border: '#D7E3D4',
    text: '#14281D',
    mutedText: '#465D4C',
    accent: '#15803D',
    headingFont: jakarta,
    bodyFont: inter,
  },
  hotel: {
    background: '#F9F6F1',
    surface: '#FFFCF7',
    border: '#E3D8C8',
    text: '#1F1C18',
    mutedText: '#635649',
    accent: '#8C6A43',
    headingFont: playfair,
    bodyFont: inter,
  },
  clinic: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#DCE5EA',
    text: '#0F172A',
    mutedText: '#475569',
    accent: '#0D9488',
    headingFont: jakarta,
    bodyFont: inter,
  },
  electronics: {
    background: '#F5F6F8',
    surface: '#FFFFFF',
    border: '#DCE0E7',
    text: '#111317',
    mutedText: '#4B5563',
    accent: '#1D4ED8',
    headingFont: jakarta,
    bodyFont: inter,
  },
  chemist: {
    background: '#F7FBF9',
    surface: '#FFFFFF',
    border: '#D3E7DE',
    text: '#112A24',
    mutedText: '#456057',
    accent: '#059669',
    headingFont: jakarta,
    bodyFont: inter,
  },
  bar: {
    background: '#121010',
    surface: '#1C1917',
    border: '#453830',
    text: '#F3EAE1',
    mutedText: '#BFAFA2',
    accent: '#D4A359',
    headingFont: playfair,
    bodyFont: inter,
  },
  dry_cleaner: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    border: '#DBE6EF',
    text: '#0F172A',
    mutedText: '#475569',
    accent: '#0284C7',
    headingFont: jakarta,
    bodyFont: inter,
  },
  education: {
    background: '#FAF9F5',
    surface: '#FFFFFF',
    border: '#E5E0D2',
    text: '#1E293B',
    mutedText: '#526079',
    accent: '#1D4ED8',
    headingFont: jakarta,
    bodyFont: inter,
  },
  real_estate: {
    background: '#F7F6F2',
    surface: '#FFFFFF',
    border: '#E3DACE',
    text: '#18181B',
    mutedText: '#62584D',
    accent: '#9A6B2F',
    headingFont: playfair,
    bodyFont: inter,
  },
};

function hexOverride(value: unknown, fallback: string): string {
  const color = typeof value === 'string' ? value.trim() : '';
  return /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color) ? color : fallback;
}

function fontOverride(value: unknown, fallback: string): string {
  const font = typeof value === 'string' ? value.trim() : '';
  return /^[\p{L}\d][\p{L}\d -]*$/u.test(font) ? `"${font}", ${fallback}` : fallback;
}

export function resolveThemePreset(category: BusinessCategory, overrides?: ThemeConfig): CategoryThemePreset {
  const preset = THEME_PRESETS[category];
  if (!overrides) return preset;

  return {
    ...preset,
    background: hexOverride(overrides.background, preset.background),
    text: hexOverride(overrides.text, preset.text),
    accent: hexOverride(overrides.accent, preset.accent),
    headingFont: fontOverride(overrides.heading_font, preset.headingFont),
    bodyFont: fontOverride(overrides.body_font, preset.bodyFont),
  };
}
