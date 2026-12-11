import { useState, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import type { Business } from '@/types/business';
import { getStorefrontUrl } from '@/lib/qr';
import { buttonClass, fieldClass } from '@/components/admin/adminUi';
export function StatusPoster({ business }: { business: Business }) {
  const [offer, setOffer] = useState(''),
    [message, setMessage] = useState('');
  const qr = useRef<HTMLCanvasElement>(null);
  function download() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx || !qr.current) return;
    ctx.fillStyle = '#103b2d';
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText(business.name, 540, 175, 940);
    ctx.font = '44px sans-serif';
    let line = '',
      y = 320;
    for (const word of offer.trim().split(/\s+/)) {
      if (line && ctx.measureText(line + ' ' + word).width > 900) {
        ctx.fillText(line, 540, y, 900);
        y += 62;
        line = '';
      }
      line += (line ? ' ' : '') + word;
    }
    ctx.fillText(line, 540, y, 900);
    ctx.drawImage(qr.current, 300, 660, 480, 480);
    ctx.font = '34px sans-serif';
    ctx.fillText('Scan to visit our storefront', 540, 1220);
    canvas.toBlob((blob) => {
      if (!blob) {
        setMessage('Could not create poster.');
        return;
      }
      const url = URL.createObjectURL(blob),
        a = document.createElement('a');
      a.href = url;
      a.download = business.slug + '-status.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }, 'image/png');
  }
  return (
    <section className="su-panel grid gap-4">
      <h3>WhatsApp status poster</h3>
      <label>
        Offer or announcement
        <input
          className={fieldClass}
          maxLength={100}
          value={offer}
          onChange={(e) => setOffer(e.target.value)}
        />
      </label>
      <div className="grid justify-items-center gap-4 rounded-xl bg-emerald-950 p-8 text-center text-white">
        <strong>{business.name}</strong>
        <p>{offer}</p>
        <QRCodeCanvas ref={qr} value={getStorefrontUrl(business.slug)} size={240} marginSize={4} />
      </div>
      <button type="button" className={buttonClass} disabled={!offer.trim()} onClick={download}>
        Download status poster
      </button>
      {message}
    </section>
  );
}
