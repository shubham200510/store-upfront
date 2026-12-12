import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { forget, recover, remember } from '../../src/features/checkout/paymentSession.ts';

test('recovering or clearing an order cannot affect a different shop or a newer order', t => {
  const saved = new Map<string, string>();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
      removeItem: (key: string) => saved.delete(key),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'sessionStorage', previous);
    else Reflect.deleteProperty(globalThis, 'sessionStorage');
  });

  const first = { shop: 'cafe', order: 'one', key: 'a' };
  const second = { shop: 'salon', order: 'one', key: 'b' };
  remember(first);
  assert.equal(recover(second.shop), undefined);
  remember(second);
  remember({ ...first, order: 'two', key: 'c' });
  forget(first);
  assert.equal(recover(first.shop)?.key, 'c');
  assert.equal(recover(second.shop)?.key, 'b');
  forget(second);
  assert.equal(recover(second.shop), undefined);
  assert.equal(recover(first.shop)?.order, 'two');
});
