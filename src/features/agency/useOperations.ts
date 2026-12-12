import { useEffect, useRef, useState } from 'react';
import { readOperations } from '@/data/agency';
import type { Business } from '@/types/business';
import type { ShopOps } from '@/types/console';
import { useAgencyDirectory } from './useAgencyDirectory';

export const demoShop = (id: string) => /^10000000-0000-4000-8000-0000000000(?:0[1-9]|1[0-5])$/.test(id);
export const adminTabs = [
  ['overview', 'Command overview'],
  ['setup', 'Setup queue'],
  ['shops', 'All shops'],
  ['dispatch', 'Standee dispatch'],
  ['billing', 'Plans & billing'],
  ['demos', 'Demo templates'],
  ['settings', 'Platform settings'],
] as const;
export type AgencyTab = (typeof adminTabs)[number][0];
const emptyOps = (id: string): ShopOps => ({
  business_id: id,
  plan: null,
  renewal: null,
  setup: 'Pending',
  dispatch: 'Not ordered',
});
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

export function useOperations(tab:AgencyTab,search:string) {
  const [data,setData] = useState<Awaited<ReturnType<typeof readOperations>>>();
  const [revision,reload] = useState(0);
  const directory = useAgencyDirectory(tab, search, revision);
  const view = directory.result;
  const shops = view?.shops ?? [];
  const editorRef = useRef<HTMLFormElement>(null);
  const [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [editing, setEditing] = useState<{ shop: Business; op: ShopOps }>(),
    [planEdit, editPlan] = useState<string>();
  useEffect(() => {
    let live = true;
    void readOperations(tab).then(result => {
      if(live) setData(result);
    })
      .catch(() => {
        if (live) setMessage('Operations unavailable. Check the connection and migration.');
      });
    return () => {
      live = false;
    };
  }, [revision, tab]);
  useEffect(() => {
    if (editing) editorRef.current?.scrollIntoView({ block: 'nearest' });
  }, [editing]);
  async function save(action: () => PromiseLike<{ error: unknown }>, success: string) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const { error } = await action();
      if (error) throw error;
      setMessage(success);
      edit(undefined);
      editPlan(undefined);
      reload((r) => r + 1);
    } catch {
      setMessage('Could not save. Check values, duplicate references and agency access.');
    } finally {
      setBusy(false);
    }
  }
  const real = shops.filter((b) => !demoShop(b.id)),
    map = new Map((view?.ops ?? []).map((o) => [o.business_id, o]));
  const pending = real
      .filter((b) => map.get(b.id)?.setup !== 'Ready')
      .sort((a, b) => a.created_at.localeCompare(b.created_at)),
    dispatch = real.filter((b) =>
      ['Design', 'Print ready', 'Shipped'].includes(map.get(b.id)?.dispatch ?? ''),
    );
  const list =
    tab === 'overview' && view
      ? pending.filter((b) => view.queue.includes(b.id))
      : tab === 'dispatch'
        ? dispatch
        : pending;
  const edited = editing?.shop,
    record = editing?.op;
  function chooseShop(shop: Business, op?: ShopOps) {
    setEditing({ shop, op: op ?? emptyOps(shop.id) });
  }
  function edit(id?: string) {
    const shop = real.find((s) => s.id === id);
    if (shop) chooseShop(shop, map.get(shop.id));
    else setEditing(undefined);
  }
  const renewals = (view?.ops ?? [])
    .filter(
      (o) =>
        !demoShop(o.business_id) &&
        o.renewal &&
        o.renewal >= today() &&
        Date.parse(o.renewal) - Date.parse(today()) <= 30 * 86400000,
    )
    .sort((a, b) => a.renewal!.localeCompare(b.renewal!));
  return {
    data, directory, view, shops, message, setMessage, revision, reload, busy, setBusy, save,
    real, map, pending, dispatch, list, edit, chooseShop, renewals, edited, record,
    editorRef, editPlan, planEdit,
  };
}

export type Operations=ReturnType<typeof useOperations>;
export type ReadyOperations=Operations & {data:NonNullable<Operations['data']>};
