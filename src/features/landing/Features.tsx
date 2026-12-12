const features = [
  [
    'WhatsApp Ordering',
    'Structured orders land in your chat with 0% commission.',
    'M20 12a8 8 0 0 1-11.9 7L4 20l1.1-4A8 8 0 1 1 20 12z',
    'w2 dk',
  ],
  [
    'Direct Google Reviews',
    'A post-order prompt sends customers to your review page.',
    'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    '',
  ],
  [
    'Dual-QR Counter Standees',
    'One code for the menu, one for reviews.',
    'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v7M14 20h3',
    '',
  ],
  [
    '30-Day Scan Analytics',
    'See how often your QR codes are scanned.',
    'M4 20V10M10 20V4M16 20v-7M22 20H2',
    '',
  ],
  [
    'Variant & Portion Pricing',
    'Sizes, weights and portions, set per item.',
    'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M8 14v6',
    '',
  ],
  ['Festive Offer Banners', 'Switch on a seasonal banner in a few taps.', 'M5 21V4M5 4h12l-2 4 2 4H5', 'w2'],
  [
    'Mobile Owner Panel',
    'Update items, prices and offers from your phone.',
    'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
    'w2 dk',
  ],
  [
    'Custom Domain Ready',
    'Run your storefront on your own web address.',
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    'w2',
  ],
] as const;

export function Features() {
  const feats = features.map(([t, p, d, w]) => ({ t, p, d, w }));
  return (
    <>
      <section className="band bs2">
        <div className="w">
          <div className="hd rv">
            <div>
              <p className="k">Features</p>
              <h2>Everything your counter needs, in one storefront.</h2>
            </div>
            <p className="lead">The tools a counter actually uses every day, without the clutter.</p>
          </div>
          <div className="bg rv">
            {feats.map((f) => (
              <div key={f.t} className={`fc ${f.w}`}>
                <svg className="fi" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={f.d}></path>
                </svg>
                <h3>{f.t}</h3>
                <p>{f.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
