import { Link } from 'react-router-dom';
import { usePageSeo } from '@/hooks/usePageSeo';
import type { PageSeo } from '@/lib/pageSeo';
import { AGENCY_EMAIL, AGENCY_PHONE_DISPLAY } from '@/config/agencyContact';

const LAST_UPDATED = '9 December 2026';

const privacySeo: PageSeo = {
  title: 'Privacy Policy | StoreUpfront',
  description: 'How StoreUpfront collects, uses and protects data for business owners and their customers.',
  url: 'https://www.storeupfront.com/privacy',
  robots: 'index,follow',
};

export default function PrivacyPage() {
  usePageSeo(privacySeo);

  return (
    <div className="min-h-screen bg-white text-[#111317]">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <img src="/app-icon.svg" alt="" className="h-7 w-7" />
            StoreUpfront
          </Link>
          <Link to="/terms" className="text-sm text-[#059669] hover:underline">Terms of Service</Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10 leading-relaxed">
        <h1 className="text-3xl font-bold">Privacy Policy</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: {LAST_UPDATED}</p>

        <p className="mt-6">
          StoreUpfront (operated by Local Growth Kit, "we", "us") provides QR menus, digital storefronts,
          WhatsApp ordering and Google review links for Indian businesses at www.storeupfront.com. This policy
          explains what data we collect, why we collect it and how you can control it. It applies to business
          owners who use our owner panel and to customers who view a storefront.
        </p>

        <Section title="1. Data we collect from business owners">
          <ul className="list-disc space-y-1 pl-6">
            <li><strong>Account data:</strong> name, email address, phone number and password (stored in hashed form). If you sign in with Google, we receive your name, email address and profile picture from Google.</li>
            <li><strong>Business data:</strong> business name, category, address, city, phone and WhatsApp number, Google Maps and review links, Instagram link, logo, cover photo, opening hours, menu or catalogue items, prices, variants and offer banners.</li>
            <li><strong>Usage data:</strong> QR scan counts and timestamps for the last 30 days, login times and basic device or browser information needed to keep the service secure.</li>
            <li><strong>Billing data:</strong> plan, payment status and invoices. Card or UPI details are handled by our payment provider and are never stored on our servers.</li>
          </ul>
        </Section>

        <Section title="2. Data we collect from customers of a storefront">
          <p>
            Customers do not need an app or an account. When a customer scans a QR code or opens a storefront
            link, we record an anonymous scan event (time, storefront and QR type) so the business can see how
            often its codes are used. We do not require customers to enter personal details on our site.
          </p>
          <p className="mt-3">
            When a customer places an order or booking, the order text is sent through WhatsApp directly to the
            business owner's number. The conversation happens on WhatsApp between the customer and the business.
            We do not receive, read or store those WhatsApp messages. WhatsApp is a product of Meta Platforms
            and is governed by its own privacy policy.
          </p>
        </Section>

        <Section title="3. How we use data">
          <ul className="list-disc space-y-1 pl-6">
            <li>To create and secure owner accounts, including email, phone (OTP) and Google sign-in.</li>
            <li>To publish the storefront the owner has configured and to show scan analytics in the owner panel.</li>
            <li>To send service messages such as login codes, password resets and important account notices.</li>
            <li>To respond to support requests sent to us by WhatsApp, phone or email.</li>
            <li>To prevent fraud, abuse and unauthorised access.</li>
          </ul>
          <p className="mt-3">We do not sell personal data and we do not show third-party advertising on storefronts.</p>
        </Section>

        <Section title="4. Google user data">
          <p>
            If you use "Continue with Google", we request only your basic profile (name, email address, profile
            picture) to create or sign in to your owner account. We use this data solely for authentication and
            to display your name in the owner panel. StoreUpfront's use of information received from Google
            APIs adheres to the Google API Services User Data Policy, including the Limited Use requirements.
            We do not transfer Google user data to third parties except as needed to operate the service, and we
            never use it for advertising.
          </p>
        </Section>

        <Section title="5. Service providers">
          <p>We rely on a small number of providers to run StoreUpfront. Each processes data only on our instructions:</p>
          <ul className="mt-3 list-disc space-y-1 pl-6">
            <li><strong>Supabase</strong>: database, file storage and authentication.</li>
            <li><strong>Vercel</strong>: website hosting and delivery.</li>
            <li><strong>Google</strong>: optional "Sign in with Google".</li>
            <li><strong>Twilio</strong>: delivery of one-time passwords by SMS or WhatsApp.</li>
          </ul>
        </Section>

        <Section title="6. Cookies and local storage">
          <p>
            We use essential cookies and browser local storage to keep you signed in and to remember basic
            preferences. We do not use advertising or cross-site tracking cookies. You can clear this data at any
            time from your browser settings; you will then need to sign in again.
          </p>
        </Section>

        <Section title="7. Data retention">
          <p>
            Account and business data are kept for as long as the account is active. QR scan events are kept for
            30 days for analytics and then aggregated or deleted. If an account is closed, we delete or anonymise
            its data within 90 days, except where we must keep records for tax or legal reasons.
          </p>
        </Section>

        <Section title="8. Your rights">
          <p>
            Under the Digital Personal Data Protection Act, 2023 and other applicable Indian law, you may ask us
            to access, correct or delete your personal data, or to close your account. Business owners can edit
            most data themselves from the owner panel. For anything else, contact us using the details below and
            we will respond within 30 days.
          </p>
        </Section>

        <Section title="9. Security">
          <p>
            Data is encrypted in transit (HTTPS) and at rest by our hosting providers. Access to owner data is
            restricted to the owner's own account and to our administrators for support. No system is completely
            secure, so please use a strong, unique password and keep your login codes private.
          </p>
        </Section>

        <Section title="10. Children">
          <p>StoreUpfront is a business tool and is not directed at children under 18. We do not knowingly collect data from children.</p>
        </Section>

        <Section title="11. Changes to this policy">
          <p>
            We may update this policy as the product changes. The date at the top shows the latest version. For
            significant changes we will notify owners by email or in the owner panel.
          </p>
        </Section>

        <Section title="12. Contact">
          <p>Local Growth Kit (StoreUpfront)</p>
          <p>Email: <a href={`mailto:${AGENCY_EMAIL}`} className="text-[#059669] hover:underline">{AGENCY_EMAIL}</a></p>
          <p>Phone / WhatsApp: {AGENCY_PHONE_DISPLAY}</p>
        </Section>
      </main>

      <footer className="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} StoreUpfront · <Link to="/terms" className="hover:underline">Terms</Link> · <Link to="/privacy" className="hover:underline">Privacy</Link>
      </footer>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-3 text-gray-700">{children}</div>
    </section>
  );
}
