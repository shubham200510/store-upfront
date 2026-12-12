import { MessageCircle } from 'lucide-react';
import { useId } from 'react';
import type { FormEvent } from 'react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/shared/lib/whatsapp';
import type { Business, Item } from '@/types/business';
import type { TrackEventFn } from '@/types/template';

export interface DemoSelection {
  courseId: Item['id'];
  variantName?: string;
}

interface AdmissionDemoDrawerProps {
  business: Pick<Business, 'name' | 'whatsapp_number'>;
  courses: readonly Item[];
  selection: DemoSelection | null;
  onSelect: (selection: DemoSelection) => void;
  onClose: () => void;
  onTrackEvent: TrackEventFn;
}

const grades = ['Class 8–10', 'Class 11–12', 'Dropper / UG', 'Skill Track'];
const inquiryTypes = ['Free Demo Class', 'Fee & Scholarship Info', 'Campus Counseling'];
const times = ['Morning', 'Afternoon', 'Evening'];
const field = 'mt-1.5 block min-h-11 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-base font-normal text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700';

function InquiryOptions({ label, name, options }: { label: string; name: string; options: readonly string[] }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {options.map((option, index) => <label key={option} className="relative">
          <input type="radio" name={name} value={option} defaultChecked={index === 0} className="peer sr-only" />
          <span className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 peer-checked:border-blue-700 peer-checked:bg-blue-50 peer-checked:text-blue-900 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-blue-700">{option}</span>
        </label>)}
      </div>
    </fieldset>
  );
}

export function AdmissionDemoDrawer({ business, courses, selection, onSelect, onClose, onTrackEvent }: AdmissionDemoDrawerProps) {
  const formId = useId();
  const course = courses.find(item => item.id === selection?.courseId);
  const variants = course?.metadata.variants ?? [];
  const variant = variants.find(option => option.name === selection?.variantName) ?? variants[0];
  const phone = normalizeIndianPhone(business.whatsapp_number);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!course || !phone) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get('studentName') ?? '').trim();
    if (!name) return;

    const parentNote = String(form.get('parentNote') ?? '').trim();
    const details = [
      'Admission & demo counseling inquiry',
      `Current Grade / Track: ${form.get('grade')}`,
      `Inquiry Type: ${form.get('inquiry')}`,
    ];
    if (variant) details.push(`Batch / Fee Plan: ${variant.name}`);
    if (parentNote) details.push(`Parent Note: ${parentNote}`);
    const url = buildWhatsAppBookingUrl({
      businessName: business.name,
      phone,
      serviceNames: [course.name],
      customerName: name,
      preferredTime: `${form.get('time')} (IST)`,
      note: details.join('\n'),
    });
    onTrackEvent('whatsapp_click');
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <BottomSheet isOpen={selection !== null} title="Admission & Demo Counseling" onClose={onClose}
      footer={<button type="submit" form={formId} disabled={!phone || !courses.length}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[var(--edu-accent)] px-3 text-sm font-bold text-white hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:bg-slate-200 disabled:text-slate-600">
        <MessageCircle size={17} aria-hidden="true" /> Book Free Demo on WhatsApp
      </button>}>
      {courses.length === 0 ? <p className="text-sm text-slate-600">No courses are currently open for demo bookings.</p>
        : <form id={formId} onSubmit={submit} className="space-y-4">
          <div role="group" aria-label="Course and batch" className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
            <label className="block text-sm font-semibold">Course
              <select required value={course?.id ?? ''} onChange={event => onSelect({ courseId: event.target.value })} className={field}>
                <option value="" disabled>Select a course</option>
                {courses.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            {course && variants.length > 0 && <label className="block text-sm font-semibold">Batch / Fee Plan
              <select value={variant?.id} onChange={event => onSelect({
                courseId: course.id,
                variantName: variants.find(option => option.id === event.target.value)?.name,
              })} className={field}>
                {variants.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
              </select>
            </label>}
          </div>
          <label className="block text-sm font-semibold">Student Name
            <input name="studentName" autoComplete="name" required maxLength={80} pattern=".*\S.*" className={field} />
          </label>
          <InquiryOptions name="grade" label="Current Grade / Track" options={grades} />
          <InquiryOptions name="inquiry" label="Inquiry Type" options={inquiryTypes} />
          <InquiryOptions name="time" label="Preferred Callback / Visit Time (IST)" options={times} />
          <label className="block text-sm font-semibold">Parent Note <span className="font-normal text-slate-600">(optional)</span>
            <textarea name="parentNote" rows={2} maxLength={500} className={field} />
          </label>
          {!phone && <p className="text-sm text-slate-600">WhatsApp booking is unavailable.</p>}
        </form>}
    </BottomSheet>
  );
}
