import { useState } from 'react';
import { supabase } from '@/data/supabase';
import { upiLink } from '@/features/checkout/upi';
import type { Order } from '@/types/business';
import { buttonClass, fieldClass } from '@/shared/console/adminUi';
export function BankReceipt({ order }: { order: Order }) {
  const [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [confirmed, setConfirmed] = useState(false);
  if (order.payment_method !== 'upi') return <small>Pay later</small>;
  if(order.gateway_id){
    if(!order.received_at)return <p className="text-sm text-amber-900">{['expired','cancelled'].includes(order.status)?'No verified payment':'Waiting for UPI · do not prepare yet'}</p>;
    return <p className="text-sm font-semibold text-emerald-800">UPI verified · {order.bank_reference}
      {['expired','cancelled'].includes(order.status) && <strong className="block text-red-800">Order closed · check payment and refund status</strong>}
    </p>;
  }
  if (order.received_at || confirmed)
    return <p className="text-sm text-emerald-800">UPI receipt confirmed by shop</p>;
  const link =
    order.payee_vpa && order.payee_name && order.payee_mcc
      ? upiLink(order.payee_vpa, order.payee_name, order.payee_mcc, order.id, order.grand_total)
      : '';
  return (
    <details className="mt-2">
      <summary>UPI · awaiting bank confirmation</summary>
      {link && !['cancelled', 'expired'].includes(order.status) && (
        <button
          type="button"
          className={buttonClass}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setMessage('UPI bill link copied.');
            } catch {
              setMessage('Clipboard unavailable.');
            }
          }}
        >
          Copy UPI bill link
        </button>
      )}
      <form
        className="mt-2 grid gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!supabase || busy) return;
          const reference = String(new FormData(e.currentTarget).get('ref'));
          setBusy(true);
          setMessage('');
          try {
            const { error } = await supabase.rpc('confirm_bank_receipt', {
              p_shop: order.business_id,
              p_order: order.id,
              p_reference: reference,
            });
            if (error) throw error;
            setConfirmed(true);
          } catch {
            setMessage('Could not record receipt. Verify the reference and retry.');
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          After checking ₹{order.grand_total} in your bank, enter its 12-digit reference
          <input className={fieldClass} name="ref" required pattern="[0-9]{12}" inputMode="numeric" />
        </label>
        <button disabled={busy} className={buttonClass}>
          Confirm money received
        </button>
      </form>
      <p role="status">{message}</p>
    </details>
  );
}
