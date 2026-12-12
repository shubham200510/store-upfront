import test from 'node:test';
import assert from 'node:assert/strict';
import { upiLink } from '../../src/features/checkout/upi';

test('UPI intent encodes the merchant, money and unique order reference', () => {
  const url = new URL(upiLink('shop@bank', 'Chai & More', '5812', 'a-b', 41));
  assert.equal(url.protocol, 'upi:');
  assert.equal(url.hostname, 'pay');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    pa: 'shop@bank',
    pn: 'Chai & More',
    mc: '5812',
    tr: 'ab',
    tn: 'StoreUpfront order',
    am: '41.00',
    cu: 'INR',
  });
});

test('UPI requires a positive amount and valid merchant details', () => {
  for (const amount of [0, -1, Infinity, NaN])
    assert.throws(() => upiLink('shop@bank', 'Shop', '5812', 'abc', amount));
  assert.throws(() => upiLink('shop@bank', 'Shop', 'other', 'abc', 10));
  assert.throws(() => upiLink('', 'Shop', '5812', 'abc', 10));
});
