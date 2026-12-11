import { useCallback, useRef, useState } from 'react';
import { CheckoutVerification } from './CheckoutVerification';
import { createRequestId, submitWhatsappOrder } from '@/services/orders';
import type { CreateWhatsappOrderPayload } from '@/types/business';

type CheckoutPayload = Omit<CreateWhatsappOrderPayload, 'request_id'>;

export function useVerifiedCheckout(enabled: boolean) {
  const token = useRef<string | null>(null);
  const request = useRef<{ fingerprint: string; id: string } | null>(null);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const onToken = useCallback((value: string | null) => {
    token.current = value;
    setReady(Boolean(value));
  }, []);

  async function submit(payload: CheckoutPayload) {
    const proof = token.current;
    if (!enabled || !proof) throw new Error('Please complete checkout verification and try again.');
    onToken(null);
    const fingerprint = JSON.stringify(payload);
    const id = request.current?.fingerprint === fingerprint ? request.current.id : createRequestId();
    request.current = { fingerprint, id };

    try {
      const order = await submitWhatsappOrder({ ...payload, request_id: id }, proof);
      request.current = null;
      return order;
    } finally {
      // Turnstile tokens are single-use, even when creating the order fails.
      setAttempt((current) => current + 1);
    }
  }

  return {
    ready: enabled && ready,
    verification: enabled ? <CheckoutVerification key={attempt} onToken={onToken} /> : null,
    submit,
  };
}
