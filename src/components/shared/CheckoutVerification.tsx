import { useEffect, useRef, useState } from 'react';

interface Turnstile {
  render(container: HTMLElement, options: {
    sitekey: string;
    action: string;
    appearance: 'interaction-only';
    size: 'flexible' | 'compact';
    retry: 'never';
    'refresh-timeout': 'manual';
    callback: (token: string) => void;
    'expired-callback': () => void;
    'error-callback': () => void;
    'timeout-callback': () => void;
  }): string;
  remove(widgetId: string): void;
}

type Status = 'waiting' | 'ready' | 'failed';
const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim();
let loading: Promise<Turnstile> | undefined;

function loadTurnstile(): Promise<Turnstile> {
  const turnstileWindow: Window & { turnstile?: Turnstile } = window;
  if (turnstileWindow.turnstile) return Promise.resolve(turnstileWindow.turnstile);
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    const timeout = window.setTimeout(fail, 12000);

    function fail() {
      window.clearTimeout(timeout);
      script.remove();
      loading = undefined;
      reject(new Error('Could not load checkout verification.'));
    }

    script.async = true;
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onerror = fail;
    script.onload = () => {
      if (!turnstileWindow.turnstile) return fail();
      window.clearTimeout(timeout);
      resolve(turnstileWindow.turnstile);
    };
    document.head.append(script);
  });
  return loading;
}

export function CheckoutVerification({ onToken }: { onToken: (token: string | null) => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<Status>('waiting');

  useEffect(() => {
    if (!siteKey || !mount.current) return;
    const container = mount.current;
    let active = true;
    let removeWidget: (() => void) | undefined;

    function update(token: string | null, next: Status) {
      if (!active) return;
      onToken(token);
      setStatus(next);
    }

    void loadTurnstile().then((turnstile) => {
      if (!active) return;
      const widgetId = turnstile.render(container, {
        sitekey: siteKey,
        action: 'whatsapp_order',
        appearance: 'interaction-only',
        size: container.clientWidth >= 300 ? 'flexible' : 'compact',
        retry: 'never',
        'refresh-timeout': 'manual',
        callback: (token) => update(token, 'ready'),
        'expired-callback': () => update(null, 'waiting'),
        'error-callback': () => update(null, 'failed'),
        'timeout-callback': () => update(null, 'failed'),
      });
      removeWidget = () => turnstile.remove(widgetId);
    }).catch(() => update(null, 'failed'));

    return () => {
      active = false;
      onToken(null);
      removeWidget?.();
    };
  }, [attempt, onToken]);

  if (!siteKey) return <p role="status" className="text-sm">Online order verification is unavailable. Please contact the store.</p>;

  return (
    <div>
      <div ref={mount} />
      {status === 'waiting' && <p role="status" className="text-xs">Verifying checkout…</p>}
      {status === 'failed' && (
        <p role="status" className="flex flex-wrap items-center gap-x-2 text-sm">
          Could not verify checkout.
          <button type="button" className="min-h-11 underline" onClick={() => {
            setStatus('waiting');
            setAttempt((current) => current + 1);
          }}>Retry verification</button>
        </p>
      )}
    </div>
  );
}
