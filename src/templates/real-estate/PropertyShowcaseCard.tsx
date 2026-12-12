import { Building2, CalendarDays, FileText } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '@/shared/lib/format';
import type { Item, ItemMetadata } from '@/types/business';
import type { InquiryPurpose } from './SiteVisitDrawer';

export function getPropertyTags(metadata: ItemMetadata): string[] {
  const raw: unknown = 'tags' in metadata ? metadata.tags : undefined;
  const tags: readonly unknown[] = Array.isArray(raw) ? raw : [];
  return [...new Set(tags.filter((tag): tag is string => typeof tag === 'string').map(tag => tag.trim()).filter(Boolean))];
}

export function PropertyShowcaseCard({ item, onInquiry }: {
  item: Item;
  onInquiry: (item: Item, purpose: InquiryPurpose, variantName?: string) => void;
}) {
  const [variantId, setVariantId] = useState<string>();
  const [failedImage, setFailedImage] = useState<string>();
  const variants = item.metadata.variants ?? [];
  const activeVariant = variants.find(option => option.id === variantId) ?? variants[0];
  const tags = getPropertyTags(item.metadata);
  const primaryTag = tags.find(tag => /^(rera\b|ready to move\b|possession\b|under construction\b)/i.test(tag));
  const secondaryTags = tags.filter(tag => tag !== primaryTag);
  const photo = item.image_url !== failedImage ? item.image_url : null;

  return (
    <li className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white">
      <div className="relative isolate flex aspect-video flex-col items-start justify-between gap-2 overflow-hidden bg-[#E9E3D8] p-3">
        {photo ? <img src={photo} alt="" width={960} height={540} loading="lazy" onError={() => setFailedImage(photo)}
          className="absolute inset-0 -z-10 size-full object-cover" />
          : <div aria-hidden="true" className="absolute inset-0 -z-10 grid place-items-center bg-[#E9E3D8] text-[#846748]"><Building2 size={56} strokeWidth={1} /></div>}
        <div className="flex max-w-full flex-wrap gap-1.5">
          {item.is_bestseller && <span className="rounded-full bg-[#E9D3B4] px-2 py-1 text-[11px] font-bold text-[#392718]">Featured</span>}
          {primaryTag && <span className="max-w-full break-words rounded-full bg-[#29241F] px-2 py-1 text-[11px] font-semibold text-white">{primaryTag}</span>}
        </div>
        <p aria-live="polite" className="flex max-w-full flex-wrap items-baseline gap-x-1.5 rounded-lg border border-white/70 bg-[#FFFDF7]/95 px-2.5 py-1.5 tabular-nums text-stone-900">
          <span className="sr-only">Property price </span><strong className="text-lg font-bold">{formatINR(activeVariant?.price ?? item.price)}</strong>
          {item.unit_label && <span className="text-xs text-stone-700">{item.unit_label}</span>}
        </p>
      </div>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="break-words [font-family:var(--estate-heading)] text-2xl font-bold leading-tight tracking-tight">{item.name}</h3>
          {item.description && <p className="mt-1 line-clamp-2 break-words text-sm leading-relaxed text-[var(--estate-muted)]">{item.description}</p>}
        </div>
        {secondaryTags.length > 0 && <ul aria-label="Property highlights" className="flex flex-wrap gap-1.5">
          {secondaryTags.map(tag => <li key={tag} className="rounded border border-[#E5E2DC] bg-stone-50 px-1.5 py-0.5 text-[11px] font-medium text-stone-700">{tag}</li>)}
        </ul>}
        {variants.length > 0 && <fieldset className="border-t border-[#E5E2DC] pt-2.5">
          <legend className="float-left mb-1.5 w-full text-xs font-bold text-stone-700">Configuration / Area</legend>
          <div className="clear-both flex flex-wrap gap-1.5">
            {variants.map(option => <button type="button" key={option.id} aria-pressed={option.id === activeVariant?.id}
              onClick={() => setVariantId(option.id)}
              className="min-h-10 rounded-full border border-stone-300 px-2.5 text-xs font-semibold text-stone-700 aria-pressed:border-[var(--estate-accent)] aria-pressed:bg-[#F7EEE1] aria-pressed:text-[#583D1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">
              {option.name}
            </button>)}
          </div>
        </fieldset>}
        <div className="border-t border-[#E5E2DC] pt-3">
          {item.in_stock ? <div className="grid grid-cols-[1fr_1.35fr] gap-2">
            <button type="button" onClick={() => onInquiry(item, 'Floor Plan & Cost Sheet', activeVariant?.name)}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-stone-300 px-1.5 text-center text-xs font-bold text-[#5B3E21] hover:bg-stone-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-sm">
              <FileText size={16} aria-hidden="true" className="shrink-0" /> Floor Plan
            </button>
            <button type="button" onClick={() => onInquiry(item, 'Site Visit', activeVariant?.name)}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md bg-[#3B2B20] px-1.5 text-center text-xs font-bold text-white hover:bg-[#553B29] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#805628] sm:text-sm">
              <CalendarDays size={16} aria-hidden="true" className="shrink-0" /> Schedule Site Visit
            </button>
          </div> : <span className="inline-flex rounded bg-stone-100 px-2 py-1 text-xs font-semibold text-stone-600">Sold Out</span>}
        </div>
      </div>
    </li>
  );
}
