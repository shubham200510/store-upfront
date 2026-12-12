import { useEffect, useState } from 'react';
import { supabase } from '@/data/supabase';
import { buttonClass } from '@/shared/console/adminUi';

export function QuickOrders({ shop }: { shop: string }) {
  const [settings, setSettings] = useState<{ auto_accept: boolean; instant_upi: boolean }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    void supabase
      ?.from('storefront_versions')
      .select('auto_accept,instant_upi')
      .eq('business_id', shop)
      .single()
      .then(({ data }) => {
        if (active) {
          if (data) setSettings(data);
          else setError('Unable to load order preferences.');
        }
      });
    return () => {
      active = false;
    };
  }, [shop]);
  return (
    <section className="space-y-2 rounded-xl border bg-white p-4 text-sm">
      <div className="flex items-center justify-between gap-4">
        <strong>Auto-accept pay-later orders</strong>
        <button
          type="button"
          role="switch"
          aria-label="Auto-accept pay-later orders"
          aria-checked={!!settings?.auto_accept}
          className={buttonClass}
          disabled={!settings || busy}
          onClick={async () => {
            if (!settings || !supabase || busy) return;
            setBusy(true);
            setError('');
            const enable = !settings.auto_accept;
            const result = await supabase.rpc('configure_quick_orders', { p_shop: shop, p_enable: enable });
            if (result.error) setError('Could not change auto-accept. Please retry.');
            else setSettings({ ...settings, auto_accept: enable });
            setBusy(false);
          }}
        >
          {busy ? 'Saving…' : !settings ? '…' : settings.auto_accept ? 'On' : 'Off'}
        </button>
      </div>
      <p>
        When on, new pay-later orders go straight to preparation. Café table codes also allow guests to order
        without a phone number. Pause orders when you’re busy.
      </p>
      {settings && (
        <p className="font-medium">
          {settings.instant_upi
            ? 'Automatic UPI verification connected. Paid orders are confirmed automatically.'
            : 'Automatic UPI verification needs a connected merchant account. A UPI ID alone requires a bank check.'}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
