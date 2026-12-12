import { useState } from 'react';
import { useAgencyDirectory } from '@/features/agency/useAgencyDirectory';
import type { Business } from '@/types/business';
import type { ShopOps } from '@/types/console';
import { fieldClass } from '@/shared/console/adminUi';

type Directory = ReturnType<typeof useAgencyDirectory>;
export function DirectoryPager({ directory }: { directory: Directory }) {
  if (!directory.result || directory.result.total <= 10) return null;
  const { page, total } = directory.result;
  return (
    <footer className="su-pager">
      <button type="button" disabled={!page} onClick={() => directory.setPage(page - 1)}>
        Previous
      </button>
      <span>
        Page {page + 1} of {Math.ceil(total / 10)}
      </span>
      <button type="button" disabled={(page + 1) * 10 >= total} onClick={() => directory.setPage(page + 1)}>
        Next
      </button>
    </footer>
  );
}

export function ShopLookup({
  onChoose,
  revision,
}: {
  onChoose?: (shop: Business, op?: ShopOps) => void;
  revision: number;
}) {
  const [query, setQuery] = useState('');
  const directory = useAgencyDirectory('shops', query, revision);
  const result = directory.result;
  const [selected, setSelected] = useState('');
  return (
    <div className="grid gap-2 mb-4">
      <label>
        Find a client shop
        <input
          className={fieldClass}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected('');
          }}
          placeholder="Name, phone or city"
        />
      </label>
      {directory.error && <p role="alert">Could not load shops. Try searching again.</p>}
      <select
        className={fieldClass}
        aria-label="Client shop"
        required={!onChoose}
        name="shop"
        value={selected}
        onChange={(e) => {
          const id = e.target.value;
          const shop = result?.shops.find((s) => s.id === id);
          setSelected(id);
          if (shop)
            onChoose?.(
              shop,
              result?.ops.find((o) => o.business_id === id),
            );
        }}
      >
        <option value="">{result?.total === 0 ? 'No matching shops' : 'Choose a client shop'}</option>
        {result?.shops.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} · /{s.slug} {s.city}
          </option>
        ))}
      </select>
      <DirectoryPager
        directory={{
          ...directory,
          setPage: (page) => {
            setSelected('');
            directory.setPage(page);
          },
        }}
      />
    </div>
  );
}
