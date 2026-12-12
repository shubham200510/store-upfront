import { orderReceipt } from '@/data/shopOrders';
import { useState } from 'react';
import { supabase } from '@/data/supabase';
import { buttonClass } from '@/shared/console/adminUi';

export function ReceiptAction({ shop, order }: { shop: string; order: string }) {
  const [file, setFile] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [bill, setBill] = useState<File>();
  async function prepare(kind: 'receipt' | 'bill') {
    if (!supabase || busy) return;
    setBusy(true); setError('');
    try {
      const [{ data, error }, { buildReceipt, downloadPdf }] = await Promise.all([
        orderReceipt(shop, order), import('@/features/orders/receiptPdf'),
      ]);
      if (error || !data || !data.lines.length) throw new Error('Receipt unavailable. Refresh the order and retry.');
      const pdf = buildReceipt(data, kind);
      if (kind === 'bill') { setBill(pdf); downloadPdf(pdf); }
      else setFile(pdf);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not prepare receipt.'); }
    finally { setBusy(false); }
  }
  async function share(pdf: File) {
    try { await navigator.share({ files: [pdf], title: pdf.name }); }
    catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setError('Sharing unavailable. Download and attach the PDF.'); }
  }
  async function download(pdf: File) {
    const { downloadPdf } = await import('@/features/orders/receiptPdf');
    downloadPdf(pdf);
  }
  return <div className="mt-2 space-x-2">
    <button type="button" className={buttonClass} disabled={busy} onClick={() => bill ? download(bill) : void prepare('bill')}>Download bill PDF</button>
    {bill && navigator.canShare?.({ files: [bill] }) && <button type="button" className={buttonClass}
      onClick={() => void share(bill)}>Share bill</button>}
    <details><summary className="cursor-pointer text-sm">Order receipt</summary>
    {!file ? <button type="button" className={buttonClass} disabled={busy} onClick={() => void prepare('receipt')}>
      {busy ? 'Preparing…' : 'Prepare PDF receipt'}</button> : <>
      <button type="button" className={buttonClass} onClick={() => download(file)}>Download PDF</button>
      {navigator.canShare?.({ files: [file] }) && <button type="button" className={buttonClass} onClick={() => void share(file)}>Share PDF</button>}
      <p className="text-xs">Choose your customer in the share sheet, or attach the downloaded PDF in WhatsApp.</p>
    </>}</details>
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
  </div>;
}
