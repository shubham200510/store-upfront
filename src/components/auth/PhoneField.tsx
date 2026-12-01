import { authField } from './authFields';

export function PhoneField({ name = 'phone', autoComplete = 'tel-national' }: { name?: string; autoComplete?: string }) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      Phone number
      <span className="mt-1.5 flex rounded-lg border border-slate-300 bg-white">
        <span aria-hidden="true" className="flex shrink-0 items-center gap-2 border-r border-slate-300 px-3 text-slate-700">
          <span className="grid h-3.5 w-5 grid-rows-3 overflow-hidden rounded-sm border border-slate-200">
            <span className="bg-[#FF9933]" />
            <span className="grid place-items-center bg-white"><span className="size-1 rounded-full bg-blue-800" /></span>
            <span className="bg-[#138808]" />
          </span>
          +91
        </span>
        <input type="tel" inputMode="tel" name={name} required autoComplete={autoComplete}
          aria-label="Indian phone number (+91)" placeholder="98765 43210" maxLength={18}
          className={`${authField} !mt-0 !min-w-0 !rounded-l-none !border-0`} />
      </span>
    </label>
  );
}
