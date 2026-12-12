import { buttonClass, fieldClass, primaryClass } from '@/shared/console/adminUi';
import type { ReadyOperations } from './useOperations';
import type { Business } from '@/types/business';
import { saveWorkflow } from '@/data/agency';

const stages = ['Pending', 'In progress', 'Ready'],
  shipping = ['Not ordered', 'Design', 'Print ready', 'Shipped', 'Delivered'];

export function WorkflowEditor({ops,onManage}:{ops: ReadyOperations; onManage:(shop:Business)=>void}) {
  const {edited,record,editorRef,data:{plans},save,busy,edit}=ops;
  if(!edited||!record)return null;
  return (
    <form
      ref={editorRef}
      key={edited.id}
      className="su-panel grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void save(
          () =>
            saveWorkflow({
              business_id: edited.id,
              setup: String(f.get('setup')),
              dispatch: String(f.get('dispatch')),
              plan: String(f.get('plan')) || null,
              renewal: String(f.get('renewal')) || null,
            }),
          'Shop workflow saved.',
        );
      }}
    >
      <h3>{edited.name}</h3>
      {(
        [
          ['setup', stages, record.setup],
          ['dispatch', shipping, record.dispatch],
          ['plan', ['', ...plans.map((p) => p.name)], record.plan ?? ''],
        ] as const
      ).map(([key, values, initial]) => (
        <label key={key}>
          {key}
          <select className={fieldClass} name={key} defaultValue={initial}>
            {values.map((v) => (
              <option key={v} value={v}>
                {v || 'Unassigned'}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label>
        Renewal date
        <input
          type="date"
          className={fieldClass}
          name="renewal"
          defaultValue={record.renewal ?? ''}
        />
      </label>
      <button disabled={busy} className={primaryClass}>
        Save workflow
      </button>
      <button type="button" className={buttonClass} onClick={() => onManage(edited)}>
        Manage storefront
      </button>
      <button type="button" className="su-text" onClick={() => edit(undefined)}>
        Close workflow
      </button>
    </form>
  );
}
