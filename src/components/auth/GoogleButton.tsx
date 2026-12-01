import { Globe2 } from 'lucide-react';
import { authSecondary } from './authFields';

export function GoogleButton({ label, pending, onClick }: { label: string; pending: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`${authSecondary} w-full`} disabled={pending} onClick={onClick}>
      <Globe2 size={18} aria-hidden="true" /> {label}
    </button>
  );
}
