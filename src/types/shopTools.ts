export interface MenuEntry { section: string; name: string; price: number }
interface ReceiptExtra { name: string; qty: number; total: number }
export interface Receipt {
  shop: string; number: string; date: string; customer: string; status: string;
  payment_method?: 'later' | 'upi'; received_at?: string | null; bank_reference?: string | null;
  subtotal: number; addons: number; total: number;
  lines: (ReceiptExtra & { price: number; extras: ReceiptExtra[] })[];
}
