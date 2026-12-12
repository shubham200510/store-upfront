import { client } from './query';
import type { Order, OrderLine, OrderLineAddon, OrderStatus } from '@/types/business';

interface OrderLineWithAddons extends OrderLine {
  addons: OrderLineAddon[];
}

export interface OrderWithLines extends Order {
  lines: OrderLineWithAddons[];
}

export type OrderView = 'active' | 'payment' | 'history';
export const pageSize = 12;
const closedStatuses: OrderStatus[] = ['completed', 'cancelled', 'expired'];

export function readOrders(businessId: string, view: OrderView, page: number, signal: AbortSignal) {
  let query = client().from('orders')
    .select('*,lines:order_lines(*,addons:order_line_addons(*))')
    .eq('business_id', businessId);
  if(view==='payment') query=query.eq('payment_method','upi').is('received_at',null).gt('expires_at',new Date().toISOString()).not('status','in','(cancelled,expired)');
  else if(view==='history') query=query.in('status',closedStatuses);
  else query=query.not('status','in','(completed,cancelled,expired)').or('gateway_id.is.null,received_at.not.is.null');
  return query
    .order('created_at', { ascending: false }).order('id')
    .order('created_at', { referencedTable: 'lines' })
    .range(page*pageSize,(page+1)*pageSize).abortSignal(signal)
    .overrideTypes<OrderWithLines[], { merge: false }>();
}

export function setOrderStatus(orderId: string, status: OrderStatus) {
  return client().rpc('update_order_status', { target_order_id: orderId, target_status: status });
}

export function confirmBankReceipt(shop: string, order: string, reference: string) {
  return client().rpc('confirm_bank_receipt', { p_shop: shop, p_order: order, p_reference: reference });
}

export function orderReceipt(shop: string, order: string) {
  return client().rpc('order_receipt', { p_shop: shop, p_order: order });
}
