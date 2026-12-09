import { useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { BottomSheet } from '@/components/animations/BottomSheet';
import { getGoogleReviewDestination, getStorefrontUrl, getTrackableMenuUrl } from '@/lib/qr';
import type { Business } from '@/types/business';
import { buttonClass, primaryClass } from './adminUi';

type StandeeBusiness = Pick<Business, 'name' | 'slug' | 'google_review_url'>;

interface QrStandeeModalProps {
  business: StandeeBusiness;
  isOpen: boolean;
  onClose: () => void;
}

export function CopyLinkButton({ value, label }: { value: string; label: string }) {
  const [result, setResult] = useState<{ value: string; success: boolean }>();
  const status = result?.value === value ? result.success : undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setResult({ value, success: true });
    } catch {
      setResult({ value, success: false });
    }
  }

  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-2">
      <button type="button" className={buttonClass} onClick={() => void copy()}>{label}</button>
      <span role="status" className="text-xs text-stone-700">
        {status === true ? 'Copied' : status === false ? 'Copy the link from its text.' : ''}
      </span>
      {status === false && <code className="w-full break-all text-xs">{value}</code>}
    </span>
  );
}

// Same link as the QR, tagged so NFC taps can be told apart from QR scans later.
function getNfcUrl(slug: string): string {
  const url = new URL(getTrackableMenuUrl(slug), window.location.origin);
  url.searchParams.set('src', 'nfc');
  return url.toString();
}

function StandeeSheet({ business }: { business: StandeeBusiness }) {
  const url = getTrackableMenuUrl(business.slug);
  const title = 'Scan to order';

  return (
    <div className="qr-standee-cards">
      <article className="qr-standee-card mx-auto flex min-w-0 max-w-sm flex-col items-center justify-between gap-3 rounded-md border border-stone-400 bg-white p-5 text-center text-stone-950">
        <div>
          <p className="break-words font-serif text-2xl font-bold">{business.name}</p>
          <h3 className="mt-2 text-base font-semibold">{title}</h3>
          <p className="mt-1 text-xs text-stone-700">View menu, order on WhatsApp, then rate us on Google</p>
        </div>
        <QRCodeSVG title={title} value={url} size={220} level="M" marginSize={4} />
        <a href={url} className="max-w-full break-all text-[11px] underline underline-offset-2">{url}</a>
      </article>
    </div>
  );
}

export function QrStandeeModal({ business, isOpen, onClose }: QrStandeeModalProps) {
  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title="QR Standee"
        footer={<button type="button" className={primaryClass} onClick={() => window.print()}>Print Standee</button>}
      >
        <div className="space-y-4">
          {!getGoogleReviewDestination(business.google_review_url) && (
            <p className="rounded-md border border-amber-800/35 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              Add a Google Review URL so customers can rate you after they order.
            </p>
          )}
          <StandeeSheet business={business} />
          <div className="flex flex-wrap gap-2">
            <CopyLinkButton value={getStorefrontUrl(business.slug)} label="Copy Storefront Link" />
            <CopyLinkButton value={getTrackableMenuUrl(business.slug)} label="Copy QR Link" />
            <CopyLinkButton value={getNfcUrl(business.slug)} label="Copy NFC Chip Link" />
          </div>
        </div>
      </BottomSheet>
      {isOpen && createPortal(
        <div id="qr-standee-print" aria-hidden="true"><StandeeSheet business={business} /></div>,
        document.body,
      )}
    </>
  );
}