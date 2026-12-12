import type { ReactNode } from 'react';
import {
  Store,
  House,
  Ticket,
  ShoppingBasket,
  Images,
  Users,
  QrCode,
  Settings,
  ChartColumn,
  PackageCheck,
  ClipboardList,
  CreditCard,
  LayoutGrid,
  PanelsTopLeft,
  Megaphone,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AccountActions } from './AdminShell';
const icons: Record<string, typeof Store> = {
  overview: House,
  queue: Ticket,
  orders: ShoppingBasket,
  catalog: Images,
  customers: Users,
  share: QrCode,
  poster: Megaphone,
  stats: ChartColumn,
  settings: Settings,
  shops: Store,
  setup: ClipboardList,
  dispatch: PackageCheck,
  billing: CreditCard,
  demos: LayoutGrid,
};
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
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="su-console">
      <aside className="su-rail" data-expanded={expanded}>
        <Link to="/" className="su-identity">
          <Store size={22} />
          <strong>StoreUpfront</strong>
        </Link>
        <button
          className="su-menu"
          aria-expanded={expanded}
          aria-controls="console-navigation"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X size={18} /> : <Menu size={18} />} Menu
        </button>
        <div className="su-location">
          {label}
          <small>{subtitle}</small>
        </div>
        <nav id="console-navigation" aria-label={subtitle}>
          {tabs.map(([key, title]) => {
            const Icon = icons[key] ?? PanelsTopLeft;
            return (
              <button
                key={key}
                aria-current={active === key ? 'page' : undefined}
                type="button"
                onClick={() => {
                  onSelect(key);
                  setExpanded(false);
                }}
              >
                <Icon size={17} aria-hidden="true" />
                {title}
              </button>
            );
          })}
        </nav>
        <footer className="su-account">
          <span>
            <ShieldCheck size={15} />
            {subtitle}
          </span>
          <AccountActions />
        </footer>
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
