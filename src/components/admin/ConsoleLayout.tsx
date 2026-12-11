import type { ReactNode } from 'react';
import { Store } from 'lucide-react';
import './console.css';
export function ConsoleLayout<T extends string>({
  label,
  subtitle,
  tabs,
  active,
  onSelect,
  children,
}: {
  label: string;
  subtitle: string;
  tabs: readonly (readonly [T, string])[];
  active: T;
  onSelect: (tab: T) => void;
  children: ReactNode;
}) {
  return (
    <div className="su-console">
      <aside className="su-rail">
        <div className="su-identity">
          <Store size={22} />
          <strong>StoreUpfront</strong>
        </div>
        <div className="su-location">
          {label}
          <small>{subtitle}</small>
        </div>
        <nav aria-label={subtitle}>
          {tabs.map(([key, title]) => (
            <button
              key={key}
              aria-current={active === key ? 'page' : undefined}
              type="button"
              onClick={() => onSelect(key)}
            >
              {title}
            </button>
          ))}
        </nav>
      </aside>
      <div className="su-body">{children}</div>
    </div>
  );
}
export function Metric({ name, value, detail }: { name: string; value: string | number; detail?: string }) {
  return (
    <div className="su-metric">
      <span>{name}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}
