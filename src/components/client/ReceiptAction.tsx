import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { buttonClass } from '@/components/admin/adminUi';

export function ReceiptAction({ shop, order }: { shop: string; order: string }) {
  const [file, setFile] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function prepare() {
    if (!supabase || busy) return;
    setBusy(true); setError('');
    try {
      const [{ data, error }, { buildReceipt }] = await Promise.all([
        supabase.rpc('order_receipt', { p_shop: shop, p_order: order }), import('@/lib/receiptPdf'),
      ]);
      if (error || !data || !data.lines.length) throw new Error('Receipt unavailable. Refresh the order and retry.');
      setFile(buildReceipt(data));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not prepare receipt.'); }
    finally { setBusy(false); }
  }
  function download(pdf: File) {
    const url = URL.createObjectURL(pdf);
    const a = document.createElement('a'); a.href = url; a.download = pdf.name; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return <div className="mt-2 space-x-2">
    {!file ? <button type="button" className={buttonClass} disabled={busy} onClick={() => void prepare()}>
      {busy ? 'Preparing…' : 'Prepare PDF receipt'}</button> : <>
      <button type="button" className={buttonClass} onClick={() => download(file)}>Download PDF</button>
      {navigator.canShare?.({ files: [file] }) && <button type="button" className={buttonClass} onClick={async () => {
        try { await navigator.share({ files: [file], title: file.name }); }
        catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setError('Sharing unavailable. Download and attach the PDF.'); }
      }}>Share PDF</button>}
      <p className="text-xs">Choose your customer in the share sheet, or attach the downloaded PDF in WhatsApp.</p>
    </>}
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
  </div>;
}
