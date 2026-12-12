import { useState } from 'react';

export function useAuthAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>, fallback: string) {
    setPending(true);
    setError('');
    try { await action(); }
    catch (failure) { setError(failure instanceof Error && failure.message ? failure.message : fallback); }
    finally { setPending(false); }
  }

  return { pending, error, setError, run };
}
