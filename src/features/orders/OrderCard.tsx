import type { OrderStatus } from '@/types/business';
import type { OrderWithLines } from '@/data/shopOrders';
import { ReceiptAction } from './ReceiptAction';
import { BankReceipt } from './BankReceipt';
import {
  statusLabels,
  statusStyles,
  nextActions,
  formatMoney,
  formatDate,
  whatsappUrl,
} from './orderDisplay';

export function OrderCard({
  order,
  isUpdating,
  updateStatus,
}: {
  order: OrderWithLines;
  isUpdating: boolean;
  updateStatus: (id: string, status: OrderStatus) => Promise<void>;
}) {
  const [next, cancel] = nextActions[order.status] ?? [];
  const waiting=order.gateway_id && !order.received_at && !['expired','cancelled'].includes(order.status);
  const fresh = order.channel === 'storefront' && order.status === 'pending_whatsapp';
  return (
    <article className="su-order">
      <header>
        <div>
          <strong>{order.order_number}</strong>{' '}
          <span className={'su-tag ' + statusStyles[order.status]}>
            {waiting?'Payment pending':fresh ? 'New order' : statusLabels[order.status]}
          </span>
        </div>
        <b>{formatMoney(order.grand_total)}</b>
      </header>
      <small>
        {order.customer_name} · {formatDate(order.created_at)}
      </small>
      <p>{order.lines.map((line) => line.quantity + ' × ' + line.item_name).join(', ')}</p>
      {order.delivery_address && <p>{order.delivery_address}</p>}
      {order.customer_note && <p className="su-note">{order.customer_note}</p>}
      <div className="su-actions">
        {next && !waiting && (
          <button
            className="su-primary"
            disabled={isUpdating}
            onClick={() => void updateStatus(order.id, next.status)}
          >
            {next.status === 'confirmed' ? 'Accept order' : next.label}
          </button>
        )}
        {order.customer_phone && <a
          className="su-action"
          target="_blank"
          rel="noreferrer"
          href={whatsappUrl(order.customer_phone, order.order_number)}
        >
          Message customer
        </a>}
      </div>
      <BankReceipt order={order} />
      <details className="su-order-details">
        <summary>Bill &amp; order details</summary>
        <p>
          {order.customer_name} · {order.customer_phone}
        </p>
        {order.lines.map((line) => (
          <div key={line.id}>
            <div className="su-row">
              <span>
                {line.quantity} × {line.item_name}
              </span>
              {formatMoney(line.line_total)}
            </div>
            {line.addons.map((extra) => (
              <small key={extra.id}>
                {extra.addon_name} × {extra.quantity} · {formatMoney(extra.total)}
              </small>
            ))}
          </div>
        ))}
        <p>
          Subtotal {formatMoney(order.subtotal)} · Add-ons {formatMoney(order.addon_total)}
        </p>
        <ReceiptAction key={order.updated_at} shop={order.business_id} order={order.id} />
        {cancel && !waiting && (
          <button
            className="su-text"
            disabled={isUpdating}
            onClick={() => {
              if (window.confirm('Cancel order ' + order.order_number + (order.gateway_id && order.received_at?'? A paid order needs a separate refund.':'') + '?'))
                void updateStatus(order.id, cancel.status);
            }}
          >
            Cancel order
          </button>
        )}
      </details>
    </article>
  );
}
