import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AGENCY_EMAIL } from '@/config/agencyContact';
import { PrivacyLinks } from '@/components/shared/PrivacyLinks';
import { usePageSeo } from '@/hooks/usePageSeo';

const faq = [
  ['How do I place an order?', 'At stores with a cart, choose your items and quantities, open the order summary and select Save order. Once you see an order reference, open WhatsApp and send the prepared message to the shop. For a service or booking inquiry, follow the contact option on that storefront.'],
  ['Has the shop confirmed my order?', 'Saving an order records its reference and reserves counted stock. Send the reference to the shop on WhatsApp so the shop can confirm the details.'],
  ['What happens if the price or stock changes?', 'The catalog refreshes while it is open. If something in your cart changes, review the updated price or quantity before saving. If the connection drops, ordering resumes after the catalog refreshes.'],
  ['When do I pay?', 'Saving an order does not take a payment. Ask the shop how to pay when you confirm your order.'],
  ['How can I ask about an existing order?', 'Use the contact link on the shop’s storefront or reply in your WhatsApp conversation. Include your saved order reference so the shop can find it.'],
];

const seo = {
  faq: { title: 'Shopping FAQ | StoreUpfront', description: 'How to place an order, review a changed price and contact the shop.' },
  privacy: { title: 'Privacy Policy | StoreUpfront', description: 'What the storefront shares, what stays in your browser and how to change analytics preferences.' },
};

const storage = [
  ['Cart and order form', 'StoreUpfront · page memory', 'Needed for shopping. Holds your selections and any details you enter while the storefront is open. Reloading clears them.'],
  ['Owner sign-in session', 'Supabase SDK · page memory', 'Needed for signed-in features. Holds access and refresh tokens during the page session. Signing out or reloading clears the browser session.'],
  ['Pending sign-in or recovery verifier', 'Supabase SDK · local storage', 'Needed to finish a requested redirect in this browser. The SDK removes the verifier after exchange. An abandoned verifier can remain until replaced or site data is cleared.'],
  ['Analytics preference', 'StoreUpfront · local storage', 'Needed to remember your choice. Stores accepted or rejected under storeupfront.analytics.v1 until changed or site data is cleared. If saving is unavailable, the choice lasts for this page session.'],
];

function PrivacyNotice() {
  return (
    <div className="space-y-6 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold">
      <section><h2>Browsing the storefront</h2>
        <p>Vercel serves the site. Your browser requests fonts from Google Fonts and photos from Unsplash or image hosts chosen by the shop. These services receive your IP address, the resource requested and ordinary browser connection details.</p>
      </section>
      <section><h2>Orders and messages</h2>
        <p>Supabase stores the order reference, shop, item and variant details, quantities, purchase prices, currency, total and time. Authorized shop staff can look up the order. Opening WhatsApp shares the prepared message with WhatsApp, including any name, address or note you entered. Sending the message delivers it to the shop. A callback request can also include your number, shop category and selected plan.</p>
      </section>
      <section><h2>Accounts and external links</h2>
        <p>Supabase handles owner sign-in, password recovery, account email, profile details and store assignments. Phone sign-in uses the number supplied at signup. The service counts attempts using a hash of the number and periodically clears counters older than ten minutes when processing later attempts. Choosing Google sign-in, directions, a Google review or Instagram opens the relevant provider. That provider handles activity on its service.</p>
      </section>
      <section><h2>Optional analytics</h2>
        <p>If you accept, the storefront sends the shop ID and interaction type to Supabase for QR scans and taps on selected contact and review links. Events are time-stamped so the shop can see activity counts. Analytics start switched off. Rejecting later stops future events and you can change your choice below.</p>
      </section>
      <section><h2>Cookies and browser storage</h2>
        <p>The storefront uses browser storage and page memory for the purposes below. Its shopping and owner sign-in code does not set an application cookie. Optional analytics use no tracking cookie.</p>
        <dl className="mt-3 divide-y divide-stone-200">{storage.map(([name, provider, purpose]) => (
          <div key={name} className="py-3"><dt className="font-semibold">{name}</dt><dd className="text-sm">{provider}</dd><dd>{purpose}</dd></div>
        ))}</dl>
      </section>
      <section><h2>Retention and questions</h2>
        <p>Clearing browser site data removes saved preferences and pending sign-in information from this browser. Orders and previously recorded events remain separate in the store database. Retention periods for server records and backups have not been published. For questions about an order, contact the shop with its reference. For a question about the platform, use its listed contact, <a className="underline" href={`mailto:${AGENCY_EMAIL}`}>{AGENCY_EMAIL}</a>.</p>
      </section>
    </div>
  );
}

export default function HelpPage({ page }: { page: keyof typeof seo }) {
  const heading = useRef<HTMLHeadingElement>(null);
  usePageSeo(seo[page]);
  useEffect(() => { heading.current?.focus(); }, [page]);
  return (
    <div className="mx-auto max-w-3xl px-5 py-8 leading-relaxed text-stone-900 sm:py-12">
      <Link className="underline underline-offset-4" to="/">StoreUpfront home</Link>
      <main>
        <h1 ref={heading} tabIndex={-1} className="my-6 text-3xl font-bold">{page === 'faq' ? 'Shopping FAQ' : 'Privacy Policy'}</h1>
        {page === 'privacy' ? <PrivacyNotice /> : faq.map(([question, answer]) => (
          <details key={question} className="border-b border-stone-200 py-3">
            <summary className="cursor-pointer py-2 font-semibold">{question}</summary>
            <p className="pb-2">{answer}</p>
          </details>
        ))}
      </main>
      <footer className="mt-8 border-t border-stone-200 pt-4"><PrivacyLinks /></footer>
    </div>
  );
}
