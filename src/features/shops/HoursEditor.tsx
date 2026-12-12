import { useState } from 'react';
import { WEEKDAYS } from '@/types/business';
import type { BusinessTimings, Weekday } from '@/types/business';
import { weekdayLabel } from '@/features/shops/businessSettings';
import { fieldClass } from '@/shared/console/adminUi';

const defaultHours = { open: '10:00', close: '20:00' } as const;

function DayRow({ day, timings }: { day: Weekday; timings: BusinessTimings }) {
  const saved = timings.hours?.[day];
  const [closed, setClosed] = useState(saved === null);
  const hours = saved ?? defaultHours;

  return (
    <div className="grid grid-cols-[5.5rem_1fr_1fr] items-center gap-2 sm:grid-cols-[7rem_1fr_1fr_auto]">
      <span className="text-sm font-semibold">{weekdayLabel(day)}</span>
      <input type="time" name={`hours_${day}_open`} defaultValue={hours.open} disabled={closed}
        aria-label={`${weekdayLabel(day)} opening time`} className={fieldClass} />
      <input type="time" name={`hours_${day}_close`} defaultValue={hours.close} disabled={closed}
        aria-label={`${weekdayLabel(day)} closing time`} className={fieldClass} />
      <label className="col-span-3 inline-flex min-h-11 items-center gap-2 text-sm font-normal sm:col-span-1">
        <input type="checkbox" name={`hours_${day}_closed`} checked={closed}
          onChange={(event) => setClosed(event.target.checked)} className="size-4 accent-stone-900" />
        Closed
      </label>
    </div>
  );
}

export function HoursEditor({ timings }: { timings: BusinessTimings }) {
  const configured = Object.keys(timings.hours ?? {}).length > 0;
  const [enabled, setEnabled] = useState(configured);

  return (
    <fieldset className="grid gap-2 rounded-md border border-stone-300 p-3">
      <legend className="px-1 text-sm font-semibold">Opening hours (India time)</legend>
      <label className="inline-flex min-h-11 items-center gap-2 text-sm font-normal">
        <input type="checkbox" name="hours_enabled" checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)} className="size-4 accent-stone-900" />
        Show opening hours and the “Open now” badge on my storefront
      </label>
      {enabled && WEEKDAYS.map((day) => <DayRow key={day} day={day} timings={timings} />)}
    </fieldset>
  );
}
