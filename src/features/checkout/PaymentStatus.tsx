import { useEffect, useState } from 'react';
import { publicCatalog } from '@/data/supabase';
import { forget, gateway, recover, remember, type Ticket } from '@/data/instantPayment';
import type { OrderStatus } from '@/types/business';

type Progress = { status: OrderStatus; paid: boolean; number: string; total: number; gateway: boolean };
const display: Record<OrderStatus, string> = {
  pending_whatsapp: 'Order received',
  sent_to_whatsapp: 'Order received',
  confirmed: 'Order confirmed',
  preparing: 'Being prepared',
  ready: 'Ready for pickup',
  completed: 'Order complete',
  cancelled: 'Order cancelled',
  expired: 'Order expired',
};
export function PaymentStatus({
  ticket,
  initial,
  dismiss,
  problem,
}: {
  problem?: string;
  ticket: Ticket;
  initial?: Progress;
  dismiss: () => void;
}) {
  const [progress, setProgress] = useState(initial);
  const [message, setMessage] = useState('');
  const [opening, setOpening] = useState(false);
  const [revision, refresh] = useState(0);
  const { shop, order, key } = ticket;
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  useEffect(() => {
    let disposed = false,
      timer: number | undefined,
      working = false;
    const start = Date.now();
    let lastSync = initial ? start : 0;
    const check = async () => {
      if (working || disposed || !publicCatalog || document.hidden) return;
      working = true;
      try {
        const { data, error } = await publicCatalog
          .rpc('checkout_progress', { p_shop: shop, p_order: order, p_key: key })
          .abortSignal(AbortSignal.timeout(8000));
        if (disposed) return;
        if (error || !data) throw Error();
        setProgress(data);
        if (data.paid || !data.gateway || ['cancelled', 'expired'].includes(data.status)) {
          setMessage('');
          if (data.paid || ['cancelled', 'expired'].includes(data.status)) return;
        } else if (Date.now() - lastSync > 15000) {
          lastSync = Date.now();
          await gateway({ shop, order, key }, 'check');
        }
      } catch {
        if (!disposed) setMessage('Confirmation is delayed. If debited, do not pay again.');
      } finally {
        working = false;
      }
      if (disposed) return;
      if (Date.now() - start < 180000) timer = window.setTimeout(check, Date.now() - start < 30000 ? 3000 : 10000);
    };
    const visible = () => {
      window.clearTimeout(timer);
      void check();
    };
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('pageshow', visible);
    void check();
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('pageshow', visible);
    };
  }, [shop, order, key, revision, initial]);
  const closed = progress && ['expired', 'cancelled'].includes(progress.status);
  return (
    <div
      role="status"
      className="space-y-2 rounded-xl border border-emerald-800/20 bg-white p-4 text-sm text-stone-900 shadow-sm"
    >
      {progress ? (
        <>
          <strong>
            {display[progress.status]} · {progress.number}
          </strong>
          <p>
            ₹{progress.total.toFixed(2)} ·{' '}
            {progress.paid ? 'UPI verified' : closed ? 'Payment not confirmed' : 'Waiting for UPI confirmation'}
          </p>
          {closed && progress.paid && <p>Contact the shop about this payment.</p>}
        </>
      ) : (
        <p>Checking your order…</p>
      )}
      {progress?.paid && (
        <button
          type="button"
          className="rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white"
          disabled={downloading}
          onClick={async () => {
            if (!publicCatalog || downloading) return;
            setDownloading(true);
            setDownloadError(false);
            try {
              const [{ data, error }, pdf] = await Promise.all([
                publicCatalog.rpc('checkout_receipt', { p_shop: shop, p_order: order, p_key: key }),
                import('@/features/orders/receiptPdf'),
              ]);
              if (error || !data) throw Error();
              pdf.downloadPdf(pdf.buildReceipt(data));
            } catch {
              setDownloadError(true);
            } finally {
              setDownloading(false);
            }
          }}
        >
          {downloading ? 'Preparing…' : 'Download receipt PDF'}
        </button>
      )}
      {downloadError && <p role="alert">Could not download the receipt. Try again.</p>}
      {!progress?.paid && (message || problem) && <p>{message || problem}</p>}
      {!progress?.paid && !closed && (
        <>
          <p>If your account was debited, wait for confirmation before retrying.</p>
          <button type="button" className="mr-4 font-semibold underline" onClick={() => refresh((n) => n + 1)}>
            Check status
          </button>
          {progress && (
            <button
              type="button"
              disabled={opening}
              className="font-semibold underline"
              onClick={async () => {
                setOpening(true);
                try {
                  remember(ticket);
                  await gateway(ticket, 'start');
                } catch {
                  setMessage('Could not open UPI. Check the payment status before retrying.');
                } finally {
                  setOpening(false);
                }
              }}
            >
              Resume UPI
            </button>
          )}
        </>
      )}
      {(progress?.paid || closed || !progress) && (
        <button
          type="button"
          className="block underline"
          onClick={() => {
            forget(ticket);
            dismiss();
          }}
        >
          {progress?.paid || closed ? 'Done' : 'Close status'}
        </button>
      )}
    </div>
  );
}
export function RecoveredPayment({ shop }: { shop: string }) {
  const [ticket, set] = useState(() => recover(shop));
  if (!ticket) return null;
  return (
    <div className="mx-auto max-w-lg px-3 py-3">
      <PaymentStatus ticket={ticket} dismiss={() => set(undefined)} />
    </div>
  );
}
