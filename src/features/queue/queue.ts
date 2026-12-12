import { useCallback, useEffect, useRef, useState } from 'react';
import { publicCatalog, supabase } from '@/data/supabase';

export type Reminder = 'off' | 'scheduled' | 'sending' | 'accepted' | 'delivered' | 'failed' | 'unknown' | 'stopped';
export type Ticket = {
  num: number;
  state: 'waiting' | 'serving' | 'done' | 'cancelled';
  eta: string;
  reminder: Reminder;
};
export type Board =
  | { day: string; open: boolean; started: false; wa: string | null }
  | {
      day: string;
      started: true;
      open: boolean;
      minutes: number;
      wa: string | null;
      serving: number | null;
      waiting: number;
      next: string;
      mine: (Ticket & { code: string | null; ahead: number }) | null;
      line: (Ticket & { duration: number })[] | null;
    };
export const reminderText: Record<Reminder, string> = {
  off: 'No alert',
  scheduled: 'WhatsApp scheduled',
  sending: 'Sending reminder',
  accepted: 'Sent to WhatsApp',
  delivered: 'Delivered',
  failed: 'Alert failed',
  unknown: 'Delivery unconfirmed',
  stopped: 'Alerts off',
};
export const supportsQueue = (category: string) => ['clinic', 'salon', 'chemist'].includes(category);
export const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
export const token = (num: number) => '#' + String(num).padStart(2, '0');
export const waitLabel = (iso: string) => {
  const minutes = Math.ceil((Date.parse(iso) - Date.now()) / 60000);
  return minutes <= 0 ? 'Next available' : '~' + minutes + ' min';
};
const storageKey = (shop: string) => 'su-queue:' + shop;
function readCode(shop: string) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(shop)) ?? 'null');
    if (saved && typeof saved.key === 'string' && saved.until > Date.now() && saved.day === today())
      return saved.key as string;
  } catch {
    /* Private mode. */
  }
  return null;
}
const today = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);
function saveCode(shop: string, key: string) {
  try {
    localStorage.setItem(storageKey(shop), JSON.stringify({ key, day: today(), until: Date.now() + 86400000 }));
  } catch {
    /* Keep the in-memory ticket. */
  }
}

type Result = { data: Board | null; error: { message: string } | null };
export function useQueue(shop: string, owner = false) {
  const [board, setBoard] = useState<Board | null>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const version = useRef(0),
    active = useRef(false);
  const key = useRef<string | null>(null);
  const walkIn = useRef<string | null>(null),
    pending = useRef(false);
  const lastDay = useRef(today());
  const load = useCallback(async () => {
    const client = owner ? supabase : publicCatalog;
    if (!client || active.current || document.hidden) return;
    const current = ++version.current;
    if (lastDay.current !== today()) {
      key.current = null;
      walkIn.current = null;
      lastDay.current = today();
    }
    if (!owner) key.current = readCode(shop) ?? key.current;
    const result = await client
      .rpc('queue_view', { p_shop: shop, p_owner: owner, p_key: key.current })
      .abortSignal(AbortSignal.timeout(9000));
    if (current !== version.current) return;
    if (result.error) setError('Queue update delayed. Refresh to check your place.');
    else {
      if (result.data?.started && result.data.mine) pending.current = false;
      setBoard(result.data);
      setError('');
    }
  }, [shop, owner]);
  useEffect(() => {
    const client = owner ? supabase : publicCatalog;
    if (!client) return;
    void load();
    let timer: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void load(), 250);
    };
    const channel = client
      .channel('queue:' + shop + ':' + (owner ? 'team' : 'guest'))
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'queue_boards', filter: 'business_id=eq.' + shop },
        update,
      )
      .subscribe();
    const fallback = window.setInterval(update, 15000);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('storage', update);
    return () => {
      version.current++;
      clearTimeout(timer);
      clearInterval(fallback);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('storage', update);
      void client.removeChannel(channel);
    };
  }, [load, shop, owner]);
  async function change(task: () => PromiseLike<Result>) {
    if (active.current) return;
    active.current = true;
    version.current++;
    setBusy(true);
    setError('');
    try {
      const { data, error } = await task();
      if (error || !data) throw Error(error?.message);
      pending.current = false;
      setBoard(data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      const errors: Record<string, string> = {
        Closed: 'New tokens are paused.',
        'Queue busy': 'Queue is busy. Please try again shortly.',
        'Review services': 'Check your service choices or ask the desk.',
        'Full today': 'No more estimated slots today.',
        'Refresh queue': 'The queue changed. Refresh before continuing.',
      };
      setError(Object.hasOwn(errors, msg) ? errors[msg] : 'Could not confirm the change. Refresh before trying again.');
    } finally {
      setBusy(false);
      active.current = false;
    }
  }
  function join(items: string[] = []) {
    if (!publicCatalog || !board?.started || !board.open || active.current) return;
    if (owner) {
      const id = (walkIn.current ??= crypto.randomUUID());
      return change(async () => {
        const result = await publicCatalog!.rpc('queue_join', { p_shop: shop, p_key: id, p_items: [] });
        if (result.error) return result;
        walkIn.current = null;
        return supabase!.rpc('queue_view', { p_shop: shop, p_key: null, p_owner: true });
      });
    }
    const previous = board.mine;
    if (!key.current || (!pending.current && (previous?.state === 'done' || previous?.state === 'cancelled')))
      key.current = crypto.randomUUID();
    pending.current = true;
    const id = key.current;
    saveCode(shop, id);
    return change(() => publicCatalog!.rpc('queue_join', { p_shop: shop, p_key: id, p_items: items }));
  }
  function leave(cancel: boolean) {
    if (!publicCatalog || !key.current || (cancel && !window.confirm('Leave this queue and give up your place?')))
      return;
    return change(() => publicCatalog!.rpc('queue_leave', { p_shop: shop, p_key: key.current!, p_cancel: cancel }));
  }
  function manage(action: string, number: number | null = null, minutes = 15) {
    if (!supabase || !board || !owner) return;
    return change(() =>
      supabase!.rpc('queue_manage', {
        p_shop: shop,
        p_day: board.day,
        p_action: action,
        p_number: number,
        p_minutes: minutes,
      }),
    );
  }
  return { board, busy, error, load, join, leave, manage };
}
