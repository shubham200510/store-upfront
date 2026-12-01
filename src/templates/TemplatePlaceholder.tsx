import { BUSINESS_CATEGORY_LABELS } from '@/types/business';
import type { TemplateProps } from '@/types/template';

export default function TemplatePlaceholder({ data, cart }: TemplateProps) {
  const { business, sections } = data;
  const itemCount = sections.reduce((count, section) => count + section.items.length, 0);

  return (
    <main className="mx-auto max-w-2xl space-y-8 px-6 py-12 text-stone-900">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{business.name}</h1>
        <p className="mt-2 text-stone-600">
          <span>{BUSINESS_CATEGORY_LABELS[business.category]}</span>
          {' · '}{sections.length} sections · {itemCount} items
        </p>
      </header>

      <div className="flex items-center justify-between gap-4 border-y border-stone-200 py-3">
        <p role="status">Cart: {cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'}</p>
        {cart.totalItems > 0 && (
          <button type="button" className="underline underline-offset-4" onClick={cart.clearCart}>
            Clear cart
          </button>
        )}
      </div>

      {sections.map((section) => (
        <section key={section.id} className="space-y-2">
          <h2 className="text-lg font-semibold">{section.title}</h2>
          <ul className="divide-y divide-stone-200">
            {section.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-2">
                <span>{item.name}</span>
                <button
                  type="button"
                  aria-label={`Add ${item.name} to cart`}
                  disabled={!item.in_stock}
                  className="shrink-0 rounded-md border border-stone-400 px-3 py-1 enabled:hover:bg-stone-100 disabled:opacity-50"
                  onClick={() => cart.addItem(item)}
                >
                  {item.in_stock ? 'Add to cart' : 'Out of stock'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
