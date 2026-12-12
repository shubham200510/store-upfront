import { useState } from 'react';
import type { FormEvent } from 'react';
import type { GalleryOffer } from '@/types/business';
import { ImageUploadField } from './ImageUploadField';
import { buttonClass, errorText, fieldClass, formText, formUrl } from '@/shared/console/adminUi';

export interface NewMedia {
  type: 'offer_banner' | 'gallery_photo';
  title: string | null;
  subtitle: string | null;
  image_url: string | null;
}

interface CatalogMediaEditorProps {
  businessId: string;
  entries: readonly GalleryOffer[];
  busy: boolean;
  onAdd: (fields: NewMedia) => Promise<boolean>;
  onToggle: (entry: GalleryOffer) => void;
  onDelete: (entry: GalleryOffer) => void;
}

const mediaLabel = {
  offer_banner: 'Offer banner',
  gallery_photo: 'Gallery photo',
  before_after: 'Before and after',
} satisfies Record<GalleryOffer['type'], string>;

export function CatalogMediaEditor({ businessId, entries, busy, onAdd, onToggle, onDelete }: CatalogMediaEditorProps) {
  const [type, setType] = useState<NewMedia['type']>('offer_banner');
  const [validationError, setValidationError] = useState('');
  const [formVersion, setFormVersion] = useState(0);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setValidationError('');

    try {
      const title = formText(values, 'title') || null;
      const subtitle = formText(values, 'subtitle') || null;
      const image_url = formUrl(values, 'image_url');
      if (type === 'gallery_photo' && !image_url) throw new Error('Upload a photo or paste an image link for the gallery photo.');
      if (type === 'offer_banner' && !title && !subtitle && !image_url) throw new Error('Add a title, description, or image for the offer.');
      if (await onAdd({ type, title, subtitle, image_url })) {
        form.reset();
        setFormVersion((version) => version + 1);
      }
    } catch (failure) {
      setValidationError(errorText(failure));
    }
  }

  return (
    <section className="space-y-3" aria-label="Offers and gallery">
      <h3 className="font-serif text-xl font-semibold">Offers and gallery</h3>
      <form onSubmit={(event) => void submit(event)} className="rounded-md border border-stone-300 bg-[#FFFCF7] p-3">
        <fieldset disabled={busy} className="grid gap-3 text-sm font-medium sm:grid-cols-2">
          <label className="grid gap-1">Content type
            <select value={type} onChange={(event) => setType(event.target.value === 'gallery_photo' ? 'gallery_photo' : 'offer_banner')} className={fieldClass}>
              <option value="offer_banner">Offer banner</option>
              <option value="gallery_photo">Gallery photo</option>
            </select>
          </label>
          <label className="grid gap-1">Title<input name="title" className={fieldClass} /></label>
          <label className="grid gap-1">Description<input name="subtitle" className={fieldClass} /></label>
          <ImageUploadField key={formVersion} name="image_url" label="Photo" kind="photo" businessId={businessId} required={type === 'gallery_photo'} />
          <button type="submit" className={`${buttonClass} justify-self-start`}>Add {type === 'gallery_photo' ? 'Gallery Photo' : 'Offer'}</button>
        </fieldset>
        {validationError && <p role="alert" className="mt-2 text-sm text-red-800">{validationError}</p>}
      </form>
      <ul className="divide-y divide-stone-300">
        {entries.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="break-words text-sm font-semibold">{entry.title || mediaLabel[entry.type]}</p>
              <p className="text-xs text-stone-700">{mediaLabel[entry.type]}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonClass} disabled={busy} onClick={() => onToggle(entry)}
                aria-label={`${entry.title || mediaLabel[entry.type]}: ${entry.is_active ? 'Active' : 'Inactive'}`}>
                {entry.is_active ? 'Active' : 'Inactive'}
              </button>
              <button type="button" className={`${buttonClass} text-red-800`} disabled={busy}
                aria-label={`Delete ${entry.title || mediaLabel[entry.type]}`} onClick={() => onDelete(entry)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
