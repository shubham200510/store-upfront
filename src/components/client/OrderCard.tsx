import { MessageCircle } from 'lucide-react';
import type { OrderStatus } from '@/types/business';
import type { OrderWithLines } from './useShopOrders';
import { ReceiptAction } from './ReceiptAction';
import { BankReceipt } from './BankReceipt';

import { statusLabels, statusStyles, nextActions, formatMoney, formatDate, whatsappUrl } from './orderDisplay';

export function OrderCard({ order, isUpdating, updateStatus }: { order: OrderWithLines; isUpdating: boolean; updateStatus: (id: string, status: OrderStatus) => Promise<void> }) {
  const actions = nextActions[order.status] ?? [];
  return (
  <article
    key={order.id}
    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
  >
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-slate-950">
            {order.order_number}
          </h3>
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[order.status]}`}
          >
            {order.channel==='storefront' && order.status==='pending_whatsapp' ? 'New order' : statusLabels[order.status]}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {formatDate(order.created_at)}
        </p>
      </div>

      <p className="text-lg font-bold tabular-nums text-slate-950">
        {formatMoney(order.grand_total)}
      </p>
    </header>

    <div className="grid gap-5 px-4 py-4 sm:grid-cols-2 sm:px-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Customer
        </p>
        <p className="mt-2 font-semibold text-slate-950">
          {order.customer_name}
        </p>
        <p className="mt-1 text-sm text-slate-700">
          {order.customer_phone}
        </p>

        {order.delivery_address && (
          <p className="mt-2 text-sm text-slate-700">
            {order.delivery_address}
          </p>
        )}

        {order.customer_note && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Note: {order.customer_note}
          </p>
        )}

        <BankReceipt order={order}/>
        <a
          href={whatsappUrl(
            order.customer_phone,
            order.order_number,
          )}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-emerald-600 px-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
        >
          <MessageCircle size={16} aria-hidden="true" />
          Message customer
        </a>
        <ReceiptAction key={order.updated_at} shop={order.business_id} order={order.id} />
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Items
        </p>

        <ul className="mt-2 divide-y divide-slate-100">
          {order.lines.map((line) => (
            <li key={line.id} className="py-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="font-medium text-slate-900">
                  {line.item_name} × {line.quantity}
                </span>
                <span className="tabular-nums text-slate-700">
                  {formatMoney(line.line_total)}
                </span>
              </div>

              {line.addons.map((addon) => (
                <p
                  key={addon.id}
                  className="mt-1 text-xs text-slate-500"
                >
                  + {addon.addon_name} × {addon.quantity}
                </p>
              ))}
            </li>
          ))}
        </ul>

        <div className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between gap-4 text-slate-600">
            <span>Subtotal</span>
            <span>{formatMoney(order.subtotal)}</span>
          </div>

          {Number(order.addon_total) > 0 && (
            <div className="flex justify-between gap-4 text-slate-600">
              <span>Add-ons</span>
              <span>{formatMoney(order.addon_total)}</span>
            </div>
          )}

          <div className="flex justify-between gap-4 font-bold text-slate-950">
            <span>Total</span>
            <span>{formatMoney(order.grand_total)}</span>
          </div>
        </div>
      </div>
    </div>

    {actions.length > 0 && (
      <footer className="flex flex-wrap gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
        {actions.map((action) => {
          const isCancel = action.status === 'cancelled';

          return (
            <button
              key={action.status}
              type="button"
              disabled={isUpdating}
              onClick={() =>
                void updateStatus(order.id, action.status)
              }
              className={
                isCancel
                  ? 'min-h-10 rounded-lg border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60'
                  : 'min-h-10 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60'
              }
            >
              {isUpdating ? 'Updating...' : action.label}
            </button>
          );
        })}
      </footer>
    )}
  </article>
  );
}
