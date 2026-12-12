import { Component, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

function LoadFailure() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-6 py-12">
      <p role="alert">This page couldn’t finish loading. Check your connection and try again.</p>
      <button type="button" className="underline" onClick={() => window.location.reload()}>Retry</button>
    </main>
  );
}

export function PageLoadStatus({ children }: { children: ReactNode }) {
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), 10000);
    return () => window.clearTimeout(timer);
  }, []);
  return timedOut ? <LoadFailure /> : children;
}

export class PageLoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <LoadFailure /> : this.props.children;
  }
}
