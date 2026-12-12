import { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import type { BusinessWorkspace } from '@/lib/adminApi';
import { supabase } from '@/lib/supabase';
import TemplateRouter from '@/templates/TemplateRouter';
import type { StoreLayout, StoreVersion } from '@/types/business';
import './themeStudio.css';

const styles = {
  classic: ['Classic', 'Original design for this category', '#a76b45'],
  editorial: ['Editorial', 'Warm tones and a framed cover photo', '#e2c48b'],
  market: ['Market', 'Compact header and a wider product grid', '#277553'],
  studio: ['Studio', 'Large cover image and bold typography', '#232737'],
} satisfies Record<StoreLayout, string[]>;

export function ThemeStudio({ workspace }: { workspace: BusinessWorkspace }) {
  const { business, sections, items, galleryOffers } = workspace;
  const id = business.id;
  const [live, setLive] = useState<StoreVersion>();
  const [draft, setDraft] = useState<StoreLayout>('classic');
  const [previous, setPrevious] = useState<StoreLayout>();
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const cart = useCart();
  useEffect(() => {
    let current = true;
    const db = supabase;
    if (!db) return;
    async function load() {
      if (!db) return;
      const result = await db.from('storefront_versions').select('*').eq('business_id', id).single();
      if (!current) return;
      if (result.error) {
        setError('Could not load the current theme.');
        return;
      }
      const version = result.data;
      setLive(version);
      setDraft(version.layout);
      if (version.layout_version > 0) {
        const history = await db
          .from('storefront_layout_history')
          .select('previous_layout')
          .eq('business_id', id)
          .eq('version', version.layout_version)
          .maybeSingle();
        if (current) setPrevious(history.data?.previous_layout);
      }
    }
    void load();
    return () => {
      current = false;
    };
  }, [id, retry]);

  const preview = useMemo(() => {
    const media = galleryOffers.filter((m) => m.is_active && m.business_id === id);
    const grouped = new Map<string, typeof items>();
    for (const item of items) {
      if (item.business_id !== id) continue;
      const group = grouped.get(item.section_id) ?? [];
      group.push(item);
      grouped.set(item.section_id, group);
    }
    return {
      business,
      layout: draft,
      sections: sections
        .filter((s) => s.is_active && s.business_id === id)
        .map((s) => ({ ...s, items: grouped.get(s.id) ?? [] })),
      offers: media.filter((m) => m.type === 'offer_banner'),
      gallery: media.filter((m) => m.type !== 'offer_banner'),
    };
  }, [business, id, sections, items, galleryOffers, draft]);

  async function apply() {
    if (!supabase || !live || busy || live.business_id !== id || draft === live.layout) return;
    setBusy(true);
    setMessage('');
    setError('');
    const result = await supabase.rpc('publish_shop_layout', {
      p_shop: id,
      p_layout: draft,
      p_expected: live.layout_version,
    });
    setBusy(false);
    if (result.error || result.data?.business_id !== id) {
      setError(
        result.error?.code === '40001'
          ? 'Another admin updated this shop. Refresh before choosing again.'
          : 'Could not confirm the update. Refresh to check the saved theme.',
      );
      return;
    }
    setPrevious(live.layout);
    setLive(result.data);
    setMessage(styles[result.data.layout][0] + ' saved for ' + business.name + '.');
  }
  function choose(key: StoreLayout) {
    setDraft(key);
    setMessage('');
  }
  if (!supabase) return null;
  return (
    <section className="su-studio" aria-label="Theme studio">
      <div className="su-theme-controls">
        <div className="su-theme-label">Storefront design</div>
        <h2>Theme studio</h2>
        {live ? (
          <>
            <p>
              Preview a design with this shop’s catalog. Applying it only changes{' '}
              <strong>/{business.slug}</strong>.
            </p>
            <div className="su-choices">
              {(Object.keys(styles) as StoreLayout[]).map((key) => (
                <button
                  key={key}
                  disabled={busy}
                  type="button"
                  aria-pressed={draft === key}
                  onClick={() => choose(key)}
                >
                  <span className="su-swatch" style={{ backgroundColor: styles[key][2] }} />
                  <span>
                    <b>{styles[key][0]}</b>
                    {live.layout === key && <em>{business.is_active ? 'Live' : 'Saved'}</em>}
                    <small>{styles[key][1]}</small>
                  </span>
                  {draft === key && <Check size={18} />}
                </button>
              ))}
            </div>
            <div className="su-actions">
              <button
                type="button"
                className="su-primary"
                disabled={busy || draft === live.layout || !!error}
                onClick={() => void apply()}
              >
                {busy ? 'Saving…' : draft === live.layout ? 'Current theme' : 'Apply ' + styles[draft][0]}
              </button>
              {previous && (
                <button type="button" className="su-action" disabled={busy} onClick={() => choose(previous)}>
                  <RotateCcw size={14} /> Preview previous
                </button>
              )}
            </div>
          </>
        ) : (
          !error && <p role="status">Loading theme…</p>
        )}
        {error && (
          <p role="alert">
            {error}{' '}
            <button
              className="underline"
              onClick={() => {
                setError('');
                setPrevious(undefined);
                setLive(undefined);
                setRetry((n) => n + 1);
              }}
            >
              Refresh theme
            </button>
          </p>
        )}
        {message && <p role="status">{message}</p>}
      </div>
      {live && (
        <div className="su-proof">
          <div className="su-theme-label">Preview · {styles[draft][0]}</div>
          <div className="su-theme-frame" key={draft} tabIndex={0} aria-label="Scroll through the preview">
            <div inert>
              <TemplateRouter data={preview} cart={cart} onTrackEvent={() => {}} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
