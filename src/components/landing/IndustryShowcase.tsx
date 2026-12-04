import { useState } from 'react';
import { landingDemos } from './landingContent';
const industries = [
  [
    'Cafes & Sweets',
    'Tables that order themselves',
    'Guests scan the table QR, browse the menu with portion and weight variants, and send a structured order straight to your WhatsApp.',
    'Faster table turns, fewer missed orders and zero commission on every sale.',
    'cafe',
  ],
  [
    'Salons & Gyms',
    'A fuller calendar, fewer calls',
    'Clients browse services or membership plans and request a slot in one tap. You confirm on WhatsApp.',
    'A booked-out calendar without phone tag, and a storefront that shows your work.',
    'salon',
  ],
  [
    'Clinics & Chemists',
    'Shorter queues, clearer requests',
    'Patients pick a consultation type or share a prescription on WhatsApp. Your team replies with a confirmation.',
    'Less waiting at the counter and a clear record of every request.',
    'clinic',
  ],
  [
    'Coaching & Schools',
    'More classes booked',
    'Parents explore batches and book a free class in a single message.',
    'More enquiries converted, with every lead landing in your WhatsApp.',
    'education',
  ],
  [
    'Real Estate & Retail',
    'Higher-intent leads, with context',
    'Visitors browse listings or catalogues, use the EMI calculator, and book a site visit or enquire directly.',
    'Serious leads, delivered with context straight to your phone.',
    'real_estate',
  ],
] as const;
const caps = [
  'QR Ordering',
  '0% Commission Cart',
  'Direct Google Reviews',
  'Structured WhatsApp Orders',
  'Appointment Slots',
  'Quick Price Editor',
  'Variant Pricing',
  '15 Shop Categories',
  'Dual-QR Standees',
  'Mobile Owner Panel',
  'Custom Domain',
];

export function IndustryShowcase() {
  const [industry, setIndustry] = useState(0);
  const tabs = industries.map(([name, head, flow, gain, category], i) => ({
    name,
    head,
    flow,
    gain,
    href: '/' + landingDemos.find((demo) => demo.category === category)!.business.slug,
    cls: i === industry ? 'on' : '',
    pick: () => setIndustry(i),
  }));
  return (
    <>
      <div className="mq" aria-label="Capabilities">
        <div className="mt">
          {caps.map((c) => (
            <span key={c}>{c}</span>
          ))}
          {caps.map((c) => (
            <span key={c} aria-hidden="true">
              {c}
            </span>
          ))}
        </div>
      </div>
      <section className="band">
        <div className="w">
          <div className="hd rv">
            <div>
              <p className="k">Industries</p>
              <h2>Built Around How You Serve</h2>
            </div>
            <p className="lead">
              One platform, configured for the way each kind of business takes orders and bookings.
            </p>
          </div>
          <div className="tbs rv">
            {tabs.map((t) => (
              <button key={t.name} className={`tb ${t.cls}`} aria-pressed={t.cls === 'on'} onClick={t.pick}>
                {t.name}
              </button>
            ))}
          </div>
          <div className="tpn rv">
            {tabs.map((t) => (
              <div key={t.name} className={`tp ${t.cls}`}>
                <div>
                  <h3>{t.head}</h3>
                  <p>{t.flow}</p>
                </div>
                <div className="bn">
                  <span>Customer benefit</span>
                  <p>{t.gain}</p>
                  <a className="b b2" href={t.href}>
                    View Storefront ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
