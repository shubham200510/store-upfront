import { supabase } from '@/data/supabase';
import { tableQuery, type TableCode } from '@/features/qr/qr';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { BottomSheet } from '@/shared/animations/BottomSheet';
import { getGoogleReviewDestination, getStorefrontUrl, getTrackableMenuUrl } from '@/features/qr/qr';
import type { Business } from '@/types/business';
import { buttonClass, primaryClass } from '@/shared/console/adminUi';

type StandeeBusiness = Pick<Business, 'id' | 'category' | 'name' | 'slug' | 'google_review_url'>;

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
      <button type="button" className={buttonClass} onClick={() => void copy()}>
        {label}
      </button>
      <span role="status" className="text-xs text-stone-700">
        {status === true ? 'Copied' : status === false ? 'Copy the link from its text.' : ''}
      </span>
      {status === false && <code className="w-full break-all text-xs">{value}</code>}
    </span>
  );
}

function StandeeSheet({ business, table }: { business: StandeeBusiness; table?: TableCode }) {
  const url = getTrackableMenuUrl(business.slug) + tableQuery(table);
  const title = table ? 'Table ' + table.seat + ' · Scan to order' : 'Scan to order';

  return (
    <div className="qr-standee-cards">
      <article className="qr-standee-card mx-auto flex min-w-0 max-w-sm flex-col items-center justify-between gap-3 rounded-md border border-stone-400 bg-white p-5 text-center text-stone-950">
        <div>
          <p className="break-words font-serif text-2xl font-bold">{business.name}</p>
          <h3 className="mt-2 text-base font-semibold">{title}</h3>
          <p className="mt-1 text-xs text-stone-700">Choose items and place your order from your phone</p>
        </div>
        <QRCodeSVG title={title} value={url} size={220} level="M" marginSize={4} />
        <a href={url} className="max-w-full break-all text-[11px] underline underline-offset-2">
          {url}
        </a>
      </article>
    </div>
  );
}

export function QrStandeeModal({ business, isOpen, onClose }: QrStandeeModalProps) {
  const [seat, setSeat] = useState('');
  const [code, setCode] = useState<TableCode & { shop: string }>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const table = code?.shop === business.id && code.seat === Number(seat) ? code : undefined;
  const ready = !seat || !!table;
  async function generate(reset = false) {
    if (!supabase || busy) return;
    if (reset && !window.confirm('Replace this table code? The old print will stop working.')) return;
    setBusy(true);
    setMessage('');
    const { data, error } = await supabase.rpc('table_code', {
      p_shop: business.id,
      p_seat: Number(seat),
      p_reset: reset,
    });
    if (error || !data) setMessage('Could not create the table code. Retry.');
    else setCode({ shop: business.id, seat: Number(seat), token: data });
    setBusy(false);
  }
  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={onClose}
        title="QR Standee"
        footer={
          <button type="button" className={primaryClass} disabled={!ready || busy} onClick={() => window.print()}>
            Print Standee
          </button>
        }
      >
        <div className="space-y-4">
          {!getGoogleReviewDestination(business.google_review_url) && (
            <p className="rounded-md border border-amber-800/35 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              Add a Google Review URL so customers can rate you after they order.
            </p>
          )}
          {business.category === 'cafe' && (
            <div className="space-y-2 text-sm">
              <label>
                Table number (leave blank for the counter)
                <input
                  className="block w-full rounded-lg border p-2"
                  inputMode="numeric"
                  value={seat}
                  maxLength={3}
                  onChange={(e) => {
                    setSeat(e.target.value.replace(/[^0-9]/g, ''));
                    setMessage('');
                  }}
                />
              </label>
              {seat && (
                <button
                  type="button"
                  className={buttonClass}
                  disabled={busy || !Number(seat)}
                  onClick={() => void generate(!!table)}
                >
                  {table ? 'Replace table code' : 'Create table QR'}
                </button>
              )}
              {message && <p role="alert">{message}</p>}
            </div>
          )}
          {ready && <StandeeSheet business={business} table={table} />}
          <div className="flex flex-wrap gap-2">
            {ready && (
              <CopyLinkButton
                value={getStorefrontUrl(business.slug) + tableQuery(table)}
                label={table ? 'Copy table link' : 'Copy Storefront Link'}
              />
            )}
          </div>
        </div>
      </BottomSheet>
      {isOpen &&
        createPortal(
          <div id="qr-standee-print" aria-hidden="true">
            <StandeeSheet business={business} table={table} />
          </div>,
          document.body,
        )}
    </>
  );
}
