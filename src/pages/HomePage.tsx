import { Link } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const shortcuts = [
  { label: 'Roast House Cafe', to: '/roast-house-cafe' },
  { label: 'Velvet Studio Salon', to: '/velvet-studio-salon' },
  { label: 'Shree Kesar Mithai', to: '/shree-kesar-mithai' },
  { label: 'Noor Beauty Bar', to: '/noor-beauty-bar' },
  { label: 'Iron Pulse Fitness', to: '/iron-pulse-fitness' },
  { label: 'Vastra Loom Studio', to: '/vastra-loom-studio' },
  { label: 'Green Basket Kirana', to: '/green-basket-kirana' },
  { label: 'Aranya Heritage Stay', to: '/aranya-heritage-stay' },
  { label: 'Shanti Dental Care', to: '/shanti-dental-care' },
  { label: 'Volt Hub Electronics', to: '/volt-hub-electronics' },
  { label: 'Jeevan Care Pharmacy', to: '/jeevan-care-pharmacy' },
  { label: 'Copper Barrel Lounge', to: '/copper-barrel-lounge' },
  { label: 'Sparkle Press Laundry', to: '/sparkle-press-laundry' },
  { label: 'Apex Scholars Academy', to: '/apex-scholars-academy' },
  { label: 'Aurelia Estates Advisory', to: '/aurelia-estates-advisory' },
  { label: 'Super Admin', to: '/super-admin' },
  { label: 'Manage your business', to: '/manage' },
];

function connectionStatus(): string {
  if (!isSupabaseConfigured) return 'Local Demo Mode';
  return supabase ? 'Live' : 'Configuration error';
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-16 text-stone-900">
      <h1 className="text-3xl font-semibold tracking-tight">Local Growth Kit</h1>
      <p className="mt-3 text-stone-600">Supabase: {connectionStatus()}</p>
      <nav aria-label="Project shortcuts" className="mt-8">
        <ul className="divide-y divide-stone-200">
          {shortcuts.map(({ label, to }) => (
            <li key={to}>
              <Link to={to} className="block py-3 underline underline-offset-4">{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
