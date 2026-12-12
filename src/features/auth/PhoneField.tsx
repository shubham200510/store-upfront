import { authField } from './authFields';

export function PhoneField({
  name = 'phone',
  label = 'Mobile Number',
  autoComplete = 'tel-national',
}: {
  name?: string;
  label?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      {label}
      <span className="mt-1.5 flex rounded-lg border border-slate-300 bg-white">
        <span aria-hidden="true" className="flex shrink-0 items-center gap-2 border-r border-slate-300 px-3 text-slate-700">
          🇮🇳 +91
        </span>
        <input type="tel" inputMode="tel" name={name} required autoComplete={autoComplete}
          aria-label="Indian phone number (+91)" placeholder="98765 43210" maxLength={18}
          className={`${authField} !mt-0 !min-w-0 !rounded-l-none !border-0`} />
      </span>
    </label>
  );
}
