import { useState, type ReactNode } from 'react';
import { Camera, MapPin } from 'lucide-react';
import { OpenStatusBadge } from '@/components/shared/OpenStatusBadge';
import { BUSINESS_CATEGORY_LABELS, type BusinessStorefrontData } from '@/types/business';
import type { TrackEventFn } from '@/types/template';
import './storefrontLayouts.css';

function externalLink(value: string | null) {
  if (!value || !URL.canParse(value)) return;
  const link = new URL(value);
  if (link.protocol === 'https:' && !link.username && !link.password) return link.href;
}

export function StorefrontHeader({
  data,
  onTrackEvent,
  children,
}: {
  data: BusinessStorefrontData;
  onTrackEvent: TrackEventFn;
  children: ReactNode;
}) {
  const { business, sections, gallery, layout, offers } = data;
  const [failed, setFailed] = useState<string[]>([]);
  if (!layout || !['market', 'studio', 'editorial'].includes(layout)) return children;
  const maps = externalLink(business.google_maps_url);
  const instagram = externalLink(business.instagram_url);
  const photos = [
    business.cover_image_url,
    ...gallery.map((row) => row.image_url),
    ...sections.flatMap((section) =>
      section.items.filter((item) => item.in_stock).map((item) => item.image_url),
    ),
  ];
  const cover = [...new Set(photos.filter(Boolean))].slice(0, 3).find((url) => url && !failed.includes(url));
  const logo = business.logo_url;
  const location = business.city || business.address;
  const initials = business.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase();
  const photo = cover && (
    <img
      className="sf-cover"
      src={cover}
      alt=""
      fetchPriority="high"
      onError={() => setFailed((previous) => [...previous, cover])}
    />
  );
  const identity = (
    <div className="sf-name">
      {logo && !failed.includes(logo) && (
        <img
          className="sf-logo"
          src={logo}
          alt=""
          onError={() => setFailed((previous) => [...previous, logo])}
        />
      )}
      <h1>{business.name}</h1>
    </div>
  );
  const meta = (
    <div className="sf-meta">
      {BUSINESS_CATEGORY_LABELS[business.category]}
      {location && ' · ' + location}
    </div>
  );
  const links = (
    <div className="sf-links">
      <OpenStatusBadge timings={business.timings} theme={layout === 'studio' ? 'dark' : 'light'} />
      {maps && (
        <a href={maps} target="_blank" rel="noreferrer" onClick={() => onTrackEvent('maps_click')}>
          <MapPin size={15} />
          Directions
        </a>
      )}
      {instagram && (
        <a href={instagram} target="_blank" rel="noreferrer">
          <Camera size={15} />
          Instagram
        </a>
      )}
    </div>
  );
  const tagline = business.tagline && <p className="sf-tagline">{business.tagline}</p>;
  return (
    <>
      {layout === 'editorial' && (
        <header className="sf-editorial">
          {meta}
          {identity}
          {tagline}
          {photo}
          {links}
        </header>
      )}
      {layout === 'market' && (
        <header className="sf-market">
          <div className="sf-market-top">
            <div>
              {meta}
              {identity}
              {tagline}
            </div>
            {photo || (!logo && <span className="sf-initials">{initials}</span>)}
          </div>
          {links}
        </header>
      )}
      {layout === 'studio' && (
        <header className="sf-studio">
          <div className="sf-poster">
            {photo || <span aria-hidden="true">{initials}</span>}
            <div>
              {meta}
              {identity}
            </div>
          </div>
          {tagline}
          {links}
        </header>
      )}
      {offers.length > 0 && (
        <aside aria-label="Offers" className="sf-offers">
          {offers.map((offer) => (
            <div key={offer.id}>
              {offer.image_url && <img src={offer.image_url} loading="lazy" alt="" />}
              <div>
                <strong>{offer.title}</strong>
                {offer.subtitle && <p>{offer.subtitle}</p>}
              </div>
            </div>
          ))}
        </aside>
      )}
    </>
  );
}
