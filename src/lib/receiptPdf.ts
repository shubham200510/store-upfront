import { jsPDF } from 'jspdf';
import type { Receipt } from '@/types/shopTools';

const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);

export function buildReceipt(receipt: Receipt): File {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  pdf.setProperties({ title: 'Order receipt ' + receipt.number });
  const canvas = document.createElement('canvas');
  canvas.width = 1240; canvas.height = 1754;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PDF rendering is unavailable on this device.');
  const margin = 76, bottom = canvas.height - 100;
  let y = margin, page = 1;
  function start() {
    if (!ctx) return;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#171717'; y = margin;
  }
  function flush() {
    if (!ctx) return;
    ctx.font = '20px sans-serif';
    ctx.fillText(receipt.number + '  ·  ' + page, margin, canvas.height - 50);
    if (page > 1) pdf.addPage();
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, 297, 'page-' + page, 'FAST');
    page++;
  }
  // Canvas uses the device's script shaping and font fallback for Indian shop names.
  function write(text: string, size = 28, bold = false) {
    if (!ctx) return;
    const font = (bold ? 'bold ' : '') + size + 'px sans-serif';
    const width = canvas.width - margin * 2;
    ctx.font = font;
    function line(value: string) {
      if (!ctx) return;
      if (y + size > bottom) { flush(); start(); ctx.font = font; }
      y += size + 12; ctx.fillText(value.trimEnd(), margin, y);
    }
    let current = '';
    for (const word of text.replace(/\s+/gu, ' ').trim().split(' ')) {
      if (current && ctx.measureText(current + ' ' + word).width > width) { line(current); current = ''; }
      if (ctx.measureText(word).width > width) {
        for (const character of word) {
          if (ctx.measureText(current + character).width > width) { line(current); current = ''; }
          current += character;
        }
      } else current += (current ? ' ' : '') + word;
    }
    if (current) line(current);
  }
  start();
  write(receipt.shop, 48, true); write('Order receipt  ·  ' + receipt.number, 32);
  write(new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(new Date(receipt.date)) + ' IST');
  write('Customer: ' + receipt.customer); write('Order status: ' + receipt.status.replaceAll('_', ' '));
  y += 22;
  for (const item of receipt.lines) {
    write(item.name, 28, true);
    write(item.qty + ' × ' + money(item.price) + '   =   ' + money(item.total));
    for (const extra of item.extras) write('+ ' + extra.name + ' × ' + extra.qty + '   ' + money(extra.total), 24);
  }
  y += 20;
  write('Subtotal   ' + money(receipt.subtotal)); write('Add-ons   ' + money(receipt.addons));
  write('Order total   ' + money(receipt.total), 36, true);
  if (receipt.received_at) {
    write('UPI payment confirmed by shop', 26, true);
    write('Bank reference: ' + receipt.bank_reference, 22);
  } else {
    write(receipt.payment_method === 'upi' ? 'UPI payment awaiting bank confirmation.' : 'Payment collection is recorded separately.', 21);
  }
  flush();
  return new File([pdf.output('arraybuffer')], 'Receipt-' + receipt.number.replace(/[^\w-]/g, '') + '.pdf', { type: 'application/pdf' });
}
