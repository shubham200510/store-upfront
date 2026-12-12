import { buttonClass, fieldClass, primaryClass } from '@/shared/console/adminUi';
import type { ReadyOperations } from './useOperations';
import { savePreferences } from '@/data/agency';

export function WebsiteControls({data:{prefs},save,busy}:ReadyOperations) {
  return (
    <form
      className="su-panel grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void save(
          () => savePreferences({
            yearly_default: f.has('annual'),
            show_demos: f.has('demos'),
            support_email: String(f.get('email')).trim() || null,
          }),
          'Website preferences saved.',
        );
      }}
    >
      <h3>Website controls</h3>
      <label>
        <input type="checkbox" name="annual" defaultChecked={prefs.yearly_default} /> Show yearly pricing
        first
      </label>
      <label>
        <input type="checkbox" name="demos" defaultChecked={prefs.show_demos} /> Show homepage demo gallery
      </label>
      <label>
        Public support email
        <input type="email" name="email" className={fieldClass} defaultValue={prefs.support_email ?? ''} />
      </label>
      <button className={primaryClass} disabled={busy}>
        Save website controls
      </button>
    </form>
  );
}
