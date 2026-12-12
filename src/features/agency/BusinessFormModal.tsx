import { useState } from 'react';
import type { FormEvent } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { upsertBusiness } from '@/data/adminApi';
import { getGoogleReviewDestination } from '@/features/qr/qr';
import { slugProblem } from '@/features/storefront/reservedSlugs';
import { normalizeIndianPhone } from '@/shared/lib/whatsapp';
import { BUSINESS_CATEGORIES, BUSINESS_CATEGORY_LABELS } from '@/types/business';
import type { Business, BusinessCategory } from '@/types/business';
import { buttonClass, errorText, fieldClass, formText, formUrl, primaryClass } from '@/shared/console/adminUi';

interface BusinessFormModalProps {
  business?: Business;
  onClose: () => void;
  onSaved: (business: Business) => void;
}

const profileFields = [
  ['tagline', 'Tagline'],
  ['city', 'City'],
  ['address', 'Address'],
  ['phone', 'Phone'],
  ['whatsapp_number', 'WhatsApp number'],
] as const;

const linkFields = [
  ['instagram_url', 'Instagram URL'],
  ['google_maps_url', 'Google Maps URL'],
  ['google_review_url', 'Google Review URL'],
  ['logo_url', 'Logo URL'],
  ['cover_image_url', 'Cover image URL'],
] as const;

function makeSlug(value: string): string {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function BusinessFormModal({ business, onClose, onSaved }: BusinessFormModalProps) {
  const [name, setName] = useState(business?.name ?? '');
  const [slug, setSlug] = useState<string | null>(business?.slug ?? null);
  const [category, setCategory] = useState<BusinessCategory>(business?.category ?? 'cafe');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');

    try {
      const businessName = formText(form, 'name');
      const businessSlug = formText(form, 'slug');
      const whatsapp = normalizeIndianPhone(formText(form, 'whatsapp_number'));
      const owner = formText(form, 'owner_user_id');
      if (!businessName) throw new Error('Enter a business name.');
      const slugError = slugProblem(businessSlug);
      if (slugError) throw new Error(slugError);
      if (!/^\d{10,15}$/.test(whatsapp)) throw new Error('Enter a valid WhatsApp number.');
      if (owner && !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(owner)) {
        throw new Error('Enter the owner’s Supabase Auth user ID as a UUID.');
      }
      const review = formUrl(form, 'google_review_url');
      if (review && !getGoogleReviewDestination(review)) throw new Error('Enter a direct Google Review or Google Maps link.');

      const saved = await upsertBusiness({
        id: business?.id,
        name: businessName,
        slug: businessSlug,
        category,
        tagline: formText(form, 'tagline') || null,
        city: formText(form, 'city') || null,
        address: formText(form, 'address') || null,
        phone: formText(form, 'phone') || null,
        whatsapp_number: whatsapp,
        instagram_url: formUrl(form, 'instagram_url'),
        google_maps_url: formUrl(form, 'google_maps_url'),
        google_review_url: review,
        logo_url: formUrl(form, 'logo_url'),
        cover_image_url: formUrl(form, 'cover_image_url'),
        owner_user_id: owner || null,
        is_active: form.get('is_active') === 'on',
        ...(business && business.theme_config.template_key === business.category && category !== business.category
          ? { theme_config: { ...business.theme_config, template_key: category } }
          : {}),
      });
      onSaved(saved);
      setBusy(false);
    } catch (failure) {
      setError(errorText(failure));
      setBusy(false);
    }
  }

  return (
    <BottomSheet
      isOpen
      title={business ? 'Edit business details' : 'Create business'}
      onClose={() => { if (!busy) onClose(); }}
    >
      <form onSubmit={(event) => void submit(event)} className="grid gap-3 pb-2 text-sm font-semibold">
        <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 sm:col-span-2">
            Business name
            <input name="name" value={name} onChange={(event) => setName(event.target.value)} required className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Storefront slug
            <input name="slug" value={slug ?? makeSlug(name)} onChange={(event) => setSlug(event.target.value)}
              readOnly={Boolean(business)} required className={fieldClass} />
          </label>
          <label className="grid gap-1">
            Category
            <select name="category" value={category} onChange={(event) => {
              const next = BUSINESS_CATEGORIES.find((value) => value === event.target.value);
              if (next) setCategory(next);
            }} className={fieldClass}>
              {BUSINESS_CATEGORIES.map((value) => <option key={value} value={value}>{BUSINESS_CATEGORY_LABELS[value]}</option>)}
            </select>
          </label>
          {profileFields.map(([key, label]) => (
            <label key={key} className="grid gap-1">
              {label}
              <input name={key} type={key === 'phone' || key === 'whatsapp_number' ? 'tel' : 'text'}
                defaultValue={business?.[key] ?? ''} required={key === 'whatsapp_number'} className={fieldClass} />
            </label>
          ))}
          {linkFields.map(([key, label]) => (
            <label key={key} className="grid gap-1">
              {label}
              <input name={key} type="url" defaultValue={business?.[key] ?? ''} className={fieldClass} />
            </label>
          ))}
          <details className="sm:col-span-2" open={Boolean(business?.owner_user_id)}>
            <summary className="min-h-11 cursor-pointer py-2">Advanced: assign owner by Supabase user ID</summary>
            <p className="pb-2 font-normal text-stone-700">Usually not needed. Invite the owner by email from the storefront page instead.</p>
            <input name="owner_user_id" defaultValue={business?.owner_user_id ?? ''} aria-label="Owner Supabase user ID" className={fieldClass} />
          </details>
          <label className="inline-flex min-h-11 items-center gap-2">
            <input name="is_active" type="checkbox" defaultChecked={business?.is_active ?? true} className="size-4 accent-stone-900" />
            Active storefront
          </label>
        </fieldset>
        {error && <p role="alert" className="text-red-800">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Saving…' : 'Save Business'}</button>
          <button type="button" disabled={busy} onClick={onClose} className={buttonClass}>Cancel</button>
        </div>
      </form>
    </BottomSheet>
  );
}
