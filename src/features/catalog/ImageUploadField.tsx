import { useId, useState } from 'react';
import type { ChangeEvent } from 'react';
import { ACCEPT_ATTRIBUTE } from '@/features/catalog/mediaRules';
import type { ImageKind } from '@/features/catalog/mediaRules';
import { uploadBusinessImage, uploadsAvailable } from '@/data/mediaUpload';
import { errorText, fieldClass } from '@/shared/console/adminUi';

interface ImageUploadFieldProps {
  /** Form field name. The field always submits an https URL, whether uploaded or pasted. */
  name: string;
  label: string;
  businessId: string;
  kind: ImageKind;
  defaultValue?: string | null;
  required?: boolean;
}

type UploadState = { status: 'idle' | 'uploading' } | { status: 'done' | 'error'; message: string };

export function ImageUploadField({ name, label, businessId, kind, defaultValue, required }: ImageUploadFieldProps) {
  const [url, setUrl] = useState(defaultValue ?? '');
  const [state, setState] = useState<UploadState>({ status: 'idle' });
  const statusId = useId();
  const uploading = state.status === 'uploading';

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    setState({ status: 'uploading' });
    try {
      setUrl(await uploadBusinessImage(businessId, file, kind));
      setState({ status: 'done', message: 'Photo ready. Save to publish it.' });
    } catch (failure) {
      setState({ status: 'error', message: errorText(failure) });
    }
  }

  return (
    <div className="grid gap-1 text-sm font-semibold sm:col-span-2">
      <span>{label}</span>
      <div className="flex items-start gap-3">
        {url.startsWith('https://')
          ? <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-16 shrink-0 rounded-md border border-stone-300 bg-white object-cover" />
          : <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-md border border-dashed border-stone-300 text-xs font-normal text-stone-500">No photo</span>}
        <div className="grid min-w-0 flex-1 gap-2">
          {uploadsAvailable && (
            <input type="file" accept={ACCEPT_ATTRIBUTE} onChange={(event) => void choose(event)} disabled={uploading}
              aria-label={`Upload ${label}`} aria-describedby={statusId} className="text-sm font-normal file:mr-3 file:min-h-11 file:rounded-md file:border file:border-stone-300 file:bg-white file:px-3 file:font-semibold" />
          )}
          <input name={name} type="url" inputMode="url" value={url} onChange={(event) => setUrl(event.target.value)}
            placeholder="…or paste an image link (https://)" aria-label={`${label} link`} required={required} className={fieldClass} />
          <p id={statusId} role={state.status === 'error' ? 'alert' : 'status'}
            className={`min-h-4 text-xs font-normal ${state.status === 'error' ? 'text-red-800' : 'text-stone-700'}`}>
            {state.status === 'uploading' ? 'Uploading…' : 'message' in state ? state.message : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
