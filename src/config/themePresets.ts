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
