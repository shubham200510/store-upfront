import { QuickOrders } from './QuickOrders';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { updateBusinessSettings } from '@/data/adminApi';
import { readOwnerSettings, settingsLimits } from '@/features/shops/businessSettings';
import type { Business } from '@/types/business';
import { HoursEditor } from './HoursEditor';
import { ImageUploadField } from '../catalog/ImageUploadField';
import { ThemeColorFields } from './ThemeColorFields';
import { errorText, fieldClass, primaryClass } from '@/shared/console/adminUi';

interface BusinessSettingsFormProps {
  business: Business;
  onSaved: (business: Business) => void;
}

const textFields = [
  ['name', 'Business name', 'text', settingsLimits.name],
  ['tagline', 'Tagline', 'text', settingsLimits.tagline],
  ['city', 'City', 'text', settingsLimits.city],
  ['address', 'Address', 'text', settingsLimits.address],
  ['phone', 'Call number', 'tel', settingsLimits.phone],
  ['whatsapp_number', 'WhatsApp number (orders arrive here)', 'tel', settingsLimits.phone],
] as const;

const linkFields = [
  ['instagram_url', 'Instagram link'],
  ['google_maps_url', 'Google Maps link'],
  ['google_review_url', 'Google Review link'],
] as const;

export function BusinessSettingsForm({ business, onSaved }: BusinessSettingsFormProps) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage(undefined);

    try {
      const saved = await updateBusinessSettings(business.id, readOwnerSettings(form, business));
      onSaved(saved);
      setMessage({ text: 'Saved. Your storefront now shows these changes.' });
    } catch (failure) {
      setMessage({ text: errorText(failure), error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4 rounded-md border border-stone-300 bg-[#FFFCF7] p-4 text-sm font-semibold">
      <h2 className="font-serif text-2xl font-semibold">Business settings</h2>
      <fieldset disabled={busy} className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {textFields.map(([key, label, type, max]) => (
            <label key={key} className={`grid gap-1 ${key === 'name' ? 'sm:col-span-2' : ''}`}>
              {label}
              <input name={key} type={type} maxLength={max} defaultValue={business[key] ?? ''}
                required={key === 'name' || key === 'whatsapp_number'} className={fieldClass} />
            </label>
          ))}
          <label className="grid gap-1 sm:col-span-2">
            About your business
            <textarea name="bio" rows={4} maxLength={settingsLimits.bio} defaultValue={business.bio ?? ''} className={fieldClass} />
          </label>
          {linkFields.map(([key, label]) => (
            <label key={key} className="grid gap-1">
              {label}
              <input name={key} type="url" inputMode="url" defaultValue={business[key] ?? ''} placeholder="https://" className={fieldClass} />
            </label>
          ))}
          <ImageUploadField name="logo_url" label="Logo" kind="logo" businessId={business.id} defaultValue={business.logo_url} />
          <ImageUploadField name="cover_image_url" label="Cover photo" kind="cover" businessId={business.id} defaultValue={business.cover_image_url} />
        </div>
        <QuickOrders key={business.id} shop={business.id}/>
        <details><summary>Direct UPI without automatic verification</summary>
        <section className="grid gap-2">
          <label>Merchant UPI ID<input name="upi_vpa" defaultValue={business.upi_vpa ?? ''} className={fieldClass} /></label>
          <label>Bank-issued merchant category code<input name="upi_mcc" defaultValue={business.upi_mcc ?? ''} maxLength={4} inputMode="numeric" className={fieldClass} /></label>
          <p className="font-normal">Only used without a connected payment gateway. Clear both fields to disable direct UPI.</p>
        </section></details>
        <HoursEditor timings={business.timings} />
        <ThemeColorFields business={business} />
      </fieldset>
      {message && <p role={message.error ? 'alert' : 'status'} className={message.error ? 'text-red-800' : 'text-emerald-900'}>{message.text}</p>}
      <div><button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Saving…' : 'Save changes'}</button></div>
    </form>
  );
}
