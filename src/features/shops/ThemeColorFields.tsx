import { useState } from 'react';
import type { Business } from '@/types/business';
import { presetColors, themeColorKeys } from '@/features/shops/businessSettings';

const labels = { background: 'Page background', text: 'Text', accent: 'Buttons & highlights' } as const;

export function ThemeColorFields({ business }: { business: Business }) {
  const { background, text, accent } = business.theme_config;
  const [useDefault, setUseDefault] = useState(!background && !text && !accent);
  const colors = presetColors(business);

  return (
    <fieldset className="grid gap-2 rounded-md border border-stone-300 p-3">
      <legend className="px-1 text-sm font-semibold">Brand colours</legend>
      <label className="inline-flex min-h-11 items-center gap-2 text-sm font-normal">
        <input type="checkbox" name="theme_default" checked={useDefault}
          onChange={(event) => setUseDefault(event.target.checked)} className="size-4 accent-stone-900" />
        Use the recommended colours for my business type
      </label>
      {!useDefault && (
        <div className="grid gap-3 sm:grid-cols-3">
          {themeColorKeys.map((key) => (
            <label key={key} className="grid gap-1 text-sm font-semibold">
              {labels[key]}
              <input type="color" name={`theme_${key}`} defaultValue={colors[key]} className="h-11 w-full rounded-md border border-stone-300 bg-white p-1" />
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}
