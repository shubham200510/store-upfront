import { StorefrontHeader } from '../StorefrontHeader';
import { Search } from 'lucide-react';
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ScrollReveal } from '@/components/animations/ScrollReveal';
import { SlidingTabs } from '@/components/animations/SlidingTabs';
import { FloatingActionBar } from '@/components/shared/FloatingActionBar';
import { ReviewFeedbackCard } from '@/components/shared/ReviewFeedbackCard';
import { resolveThemePreset } from '@/config/themePresets';
import { formatINR } from '@/lib/format';
import { buildWhatsAppBookingUrl, normalizeIndianPhone } from '@/lib/whatsapp';
import type { Business, GalleryOffer, Item } from '@/types/business';
import type { TemplateProps } from '@/types/template';
import { GarmentDetailSheet } from './GarmentDetailSheet';
import { getGarmentTags, GarmentCard } from './GarmentCard';
import { ClothingBagDrawer } from './ClothingBagDrawer';
import { ClothingHero } from './ClothingHero';

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
const anchor = (id: string) => `clothing-section-${id}`;

function BoutiqueGallery({ gallery }: { gallery: readonly GalleryOffer[] }) {
  const photos = gallery.filter((entry) => entry.is_active && entry.type === 'gallery_photo' && entry.image_url);
  if (!photos.length) return null;

  return (
    <section className="space-y-3 pt-7" aria-label="The lookbook">
      <h2 className="px-5 [font-family:var(--clothing-heading)] text-3xl font-bold sm:px-7">From the boutique</h2>
      <div role="region" aria-label="Lookbook photos" tabIndex={0} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-7">
        {photos.map(({ id, image_url, title }) => (
          <figure key={id} className="w-[min(58vw,14rem)] shrink-0 snap-start">
            <img src={image_url ?? undefined} alt={title ?? 'Boutique lookbook'} loading="lazy" className="aspect-[4/5] w-full border border-[var(--clothing-border)] bg-[#EDE8DF] object-cover" />
            {title && <figcaption className="mt-1 text-xs text-[var(--clothing-muted)]">{title}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

function BoutiqueFooter({ business }: { business: Business }) {
  const address = [business.address, business.city].filter(Boolean).join(', ');
  const hours = days.flatMap((day) => {
    const timing = business.timings.hours?.[day];
    return timing === undefined ? [] : [{ day, value: timing ? `${timing.open}–${timing.close}` : 'Closed' }];
  });
  if (!address && !hours.length) return null;

  return (
    <footer className="space-y-3 border-t border-[var(--clothing-border)] px-5 pt-5 sm:px-7">
      <h2 className="[font-family:var(--clothing-heading)] text-2xl font-bold">Visit the boutique</h2>
      {address && <address className="text-sm not-italic text-[var(--clothing-muted)]">{address}</address>}
      {hours.length > 0 && <div className="text-xs text-[var(--clothing-muted)]">
        <p className="mb-2 font-semibold">Opening hours (IST)</p>
        <dl className="grid max-w-60 grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
          {hours.map(({ day, value }) => <div key={day} className="contents"><dt className="capitalize">{day}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
    </footer>
  );
}

export default function ClothingTemplate({ data, cart, onTrackEvent }: TemplateProps) {
  const { business, sections, gallery } = data;
  const theme = resolveThemePreset('clothing', business.theme_config);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeSection, setActiveSection] = useState('');
  const [bagOpen, setBagOpen] = useState(false);
  const [detail, setDetail] = useState<{ item: Item; variantId?: string }>();
  const bar = useRef<HTMLDivElement>(null);

  const active = sections.filter((section) => section.is_active);
  const catalog = active.flatMap((section) => section.items);
  const tagCounts = new Map<string, number>();
  for (const item of catalog) {
    for (const tag of getGarmentTags(item.metadata)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
  }
  const tags = [...tagCounts].filter(([, count]) => count > 1).map(([tag]) => tag);
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'bestsellers', label: 'Bestsellers' },
    ...tags.map((tag) => ({ id: `tag:${tag}`, label: tag })),
  ];
  const query = search.trim().toLowerCase();
  const visible = active.map((section) => ({
    ...section,
    items: section.items.filter((item) => {
      const itemTags = getGarmentTags(item.metadata);
      const matchesFilter = filter === 'all' || (filter === 'bestsellers' ? item.is_bestseller : itemTags.includes(filter.slice(4)));
      return matchesFilter && (!query || [item.name, item.description, section.title, ...itemTags]
        .some((value) => value?.toLowerCase().includes(query)));
    }),
  })).filter((section) => section.items.length > 0);
  const activeTab = visible.some((section) => section.id === activeSection) ? activeSection : visible[0]?.id ?? '';
  const style = {
    '--clothing-paper': theme.background, '--clothing-surface': theme.surface, '--clothing-border': theme.border,
    '--clothing-muted': theme.mutedText, '--clothing-heading': theme.headingFont, '--clothing-accent': theme.accent,
    color: theme.text, fontFamily: theme.bodyFont,
  } as CSSProperties;

  const phone = normalizeIndianPhone(business.whatsapp_number);
  const inquiryUrl = phone ? buildWhatsAppBookingUrl({
    businessName: business.name, phone, customerName: '', serviceNames: ['Store try-on'],
    note: 'Could you help me with garment availability and sizing?',
  }) : null;
  const primaryAction = cart.totalItems > 0 ? {
    type: 'cart' as const, label: `View Bag (${cart.totalItems}) · ${formatINR(cart.subtotal)}`, onClick: () => setBagOpen(true),
  } : inquiryUrl ? { type: 'whatsapp' as const, label: 'Inquire on WhatsApp', href: inquiryUrl } : undefined;

  function selectSection(id: string) {
    setActiveSection(id);
    const target = document.getElementById(anchor(id));
    if (!target) return;
    window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top - (bar.current?.offsetHeight ?? 0),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg bg-[var(--clothing-paper)] pb-28 sm:border-x sm:border-[var(--clothing-border)]" style={style}>
      <StorefrontHeader data={data} onTrackEvent={onTrackEvent}>
        <ClothingHero data={data} onTrackEvent={onTrackEvent} />
      </StorefrontHeader>
      <div ref={bar} className="sticky top-0 z-20 bg-[var(--clothing-paper)]">
        <div className="px-5 pt-3">
          <label className="flex min-w-0 items-center gap-2 rounded-sm border border-[var(--clothing-border)] bg-white/70 px-3 focus-within:outline focus-within:outline-2 focus-within:outline-offset-1">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--clothing-muted)]" />
            <span className="sr-only">Search garments</span>
            <input type="search" placeholder="Search kurtas, linen shirts, dresses..." value={search} onChange={(event) => setSearch(event.target.value)}
              className="min-h-11 w-full min-w-0 bg-transparent text-base placeholder:text-sm focus:outline-none" />
          </label>
        </div>
        <div role="group" aria-label="Quick filters" className="no-scrollbar flex gap-1.5 overflow-x-auto px-5 py-2">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
            className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-[var(--clothing-border)] px-3 text-xs font-semibold aria-pressed:border-[var(--clothing-accent)] aria-pressed:bg-[#F1E7DD] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1">{label}</button>)}
        </div>
        <SlidingTabs tabs={visible.map(({ id, title, items }) => ({ id, label: title, count: items.length }))}
          activeTabId={activeTab} onSelect={selectSection} accentColor={theme.accent} surfaceClassName="bg-[var(--clothing-paper)] text-inherit" />
      </div>
      <div className="px-5 py-3 sm:px-7">
        {!visible.length && <p role="status" className="py-8 [font-family:var(--clothing-heading)] text-2xl font-bold">No matching garments</p>}
        {visible.map((section) => (
          <section key={section.id} id={anchor(section.id)} className="border-b border-[var(--clothing-border)] py-5 last:border-b-0">
            <ScrollReveal>
              <h2 className="[font-family:var(--clothing-heading)] text-3xl font-bold leading-tight">{section.title}</h2>
              {section.subtitle && <p className="mt-1 text-xs text-[var(--clothing-muted)]">{section.subtitle}</p>}
              <ul aria-label={section.title} className="mt-4 grid grid-cols-2 gap-3.5">
                {section.items.map((item) => <GarmentCard key={item.id} item={item} cart={cart}
                  onOpen={(product, variantId) => setDetail({ item: product, variantId })} />)}
              </ul>
            </ScrollReveal>
          </section>
        ))}
      </div>
      <BoutiqueGallery gallery={gallery} />
      <div className="px-5 py-5 sm:px-7"><ReviewFeedbackCard business={business} onTrackEvent={onTrackEvent} /></div>
      <BoutiqueFooter business={business} />
      <FloatingActionBar business={business} onTrackEvent={onTrackEvent} primaryAction={primaryAction} />
      {detail && <GarmentDetailSheet key={detail.item.id} item={detail.item} initialVariantId={detail.variantId} cart={cart} onClose={() => setDetail(undefined)} />}
      <ClothingBagDrawer business={business} cart={cart} onTrackEvent={onTrackEvent} isOpen={bagOpen} onClose={() => setBagOpen(false)} />
    </main>
  );
}
