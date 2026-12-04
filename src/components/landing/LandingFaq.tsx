import { useState } from 'react';
import { startShopUrl } from '@/config/agencyContact';
const questions = [
  [
    'Do customers need to download an app to browse or order?',
    'No. The storefront opens instantly in any phone browser after a QR scan or link tap. Customers browse, pick items and send their order on WhatsApp without installing anything.',
  ],
  [
    'Is there really 0% commission on WhatsApp orders?',
    'Yes. Orders go directly from your customer to your WhatsApp. We never sit in the middle of the sale, so we never take a cut of it.',
  ],
  [
    'How does pricing work for my store?',
    'Every storefront is tailored to your catalog and requirements, so pricing is custom. Connect with us on WhatsApp for a quote.',
  ],
  [
    'Can I edit prices, items, or festive banners myself from my phone?',
    'Yes. The mobile owner panel lets you update items, prices, variants and festive offer banners in a few taps, with no developer needed.',
  ],
  [
    'How quickly can my storefront and QR standees go live?',
    'Timelines depend on the size of your catalog. Share your details on WhatsApp and we will confirm a go-live date along with your quote.',
  ],
  [
    'Can I connect my own domain and Google Review link?',
    'Yes. Your storefront can run on your own domain, and the post-order review prompt links straight to your Google Business review page.',
  ],
] as const;

export function LandingFaq() {
  const [active, setActive] = useState(0);
  const faqs = questions.map(([q, a], i) => ({
    q,
    a,
    open: active === i,
    cls: active === i ? 'open' : '',
    pick: () => setActive(active === i ? -1 : i),
  }));
  return (
    <>
      <section className="band bs1" id="faq">
        <div className="w faq2">
          <div className="rv">
            <p className="k">FAQ</p>
            <h2>Frequently Asked Questions</h2>
            <p className="lead">
              Still unsure about something? Message us on WhatsApp and we will answer it.
            </p>
            <a className="b b1" href={startShopUrl}>
              <svg className="ic">
                <use href="#wa"></use>
              </svg>
              Ask on WhatsApp
            </a>
          </div>
          <div className="rv r2">
            {faqs.map((f) => (
              <div key={f.q} className={`fi2 ${f.cls}`}>
                <button className="fqb" aria-expanded={f.open} onClick={f.pick}>
                  <span>{f.q}</span>
                  <i></i>
                </button>
                <div className="fa" aria-hidden={!f.open}>
                  <div>
                    <p>{f.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
