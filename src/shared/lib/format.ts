import type { BusinessTimings } from '@/types/business';

const fractionalRupees = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const weekdayKeys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const weekdayLabels = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
const minutesPerDay = 24 * 60;
const minutesPerWeek = 7 * minutesPerDay;
const istClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  weekday: 'long',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

interface OpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '—';
  const parts = fractionalRupees.formatToParts(Math.abs(amount));
  const whole = parts.some((part) => part.type === 'fraction' && part.value === '00');
  const number = parts
    .filter((part) => !whole || (part.type !== 'decimal' && part.type !== 'fraction'))
    .map((part) => part.value)
    .join('');
  return `${amount < 0 && number !== '0' ? '−' : ''}₹${number}`;
}

function parseTime(value: unknown): number | null {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

function clockLabel(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = String(minutes % 60).padStart(2, '0');
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function getIstOpenStatus(timings: BusinessTimings, now = new Date()): OpenStatus {
  const intervals = weekdayKeys.flatMap((key, day) => {
    const hours = timings.hours?.[key];
    const open = parseTime(hours?.open);
    const close = parseTime(hours?.close);
    if (open === null || close === null || open === close) return [];

    const dayStart = day * minutesPerDay;
    return [{ start: dayStart + open, end: dayStart + close + (close < open ? minutesPerDay : 0) }];
  });

  if (intervals.length === 0 || !Number.isFinite(now.getTime())) {
    return { isOpen: false, label: 'Hours unavailable', detail: 'Opening hours are not available.' };
  }

  const parts = istClock.formatToParts(now);
  const weekday = parts.find((part) => part.type === 'weekday')?.value;
  const today = weekdayLabels.findIndex((day) => day === weekday);
  const hour = Number(parts.find((part) => part.type === 'hour')?.value);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value);
  const current = today * minutesPerDay + hour * 60 + minute;

  const schedule = [
    ...intervals.map(({ start, end }) => ({ start: start - minutesPerWeek, end: end - minutesPerWeek })),
    ...intervals,
    ...intervals.map(({ start, end }) => ({ start: start + minutesPerWeek, end: end + minutesPerWeek })),
  ];

  const active = schedule.find(({ start, end }) => start <= current && current < end);
  if (active) {
    // Merge overlapping or adjacent hours, including a previous day's overnight shift.
    let end = active.end;
    for (const interval of schedule) {
      if (interval.start > end) break;
      end = Math.max(end, interval.end);
    }
    const detail = end - current >= minutesPerWeek
      ? 'Open around the clock'
      : `Closes at ${clockLabel(end % minutesPerDay)}`;
    return { isOpen: true, label: 'Open Now', detail };
  }

  const next = schedule.find(({ start }) => start > current);
  if (!next) return { isOpen: false, label: 'Closed', detail: 'Opening hours are not available.' };

  const nextDay = Math.floor(next.start / minutesPerDay);
  const dayOffset = nextDay - today;
  const dayLabel = dayOffset === 0 ? '' : dayOffset === 1 ? ' tomorrow' : ` ${weekdayLabels[nextDay % 7]}`;
  return {
    isOpen: false,
    label: 'Closed',
    detail: `Opens${dayLabel} at ${clockLabel(next.start % minutesPerDay)}`,
  };
}
