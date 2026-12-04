interface PollOptions {
  interval: number;
  refresh(signal: AbortSignal): Promise<void>;
  onError(offline: boolean): void;
}

export function pollWhileVisible({ interval, refresh, onError }: PollOptions) {
  let controller: AbortController | undefined;
  let timer: number | undefined;
  let stopped = false;

  function cancel() {
    window.clearTimeout(timer);
    controller?.abort();
    controller = undefined;
  }

  async function run() {
    cancel();
    if (stopped || document.hidden) return;
    if (!navigator.onLine) {
      onError(true);
      return;
    }

    const attempt = new AbortController();
    controller = attempt;
    const startedAt = performance.now();
    const timeout = AbortSignal.timeout(8000);
    try {
      await refresh(AbortSignal.any([attempt.signal, timeout]));
      if (timeout.aborted && !attempt.signal.aborted) onError(false);
    } catch {
      if (!attempt.signal.aborted) onError(false);
    } finally {
      if (controller === attempt && !stopped) {
        controller = undefined;
        const remaining = interval - (performance.now() - startedAt);
        // Leave a gap after slow or timed-out requests as well.
        timer = window.setTimeout(refreshNow, Math.max(1000, remaining));
      }
    }
  }

  function refreshNow() {
    void run();
  }

  function disconnect() {
    cancel();
    if (!document.hidden) onError(true);
  }

  window.addEventListener('online', refreshNow);
  window.addEventListener('offline', disconnect);
  document.addEventListener('visibilitychange', refreshNow);
  refreshNow();

  return {
    refreshNow,
    stop() {
      stopped = true;
      cancel();
      window.removeEventListener('online', refreshNow);
      window.removeEventListener('offline', disconnect);
      document.removeEventListener('visibilitychange', refreshNow);
    },
  };
}
