import assert from 'node:assert/strict';
import test from 'node:test';
import { readPriceList } from '../../src/features/catalog/import/priceList';

test('plain lists preserve section, names, quantities and decimal prices', () => {
  assert.deepEqual(readPriceList('ચા ₹20\nCoffee:\nFilter (200 ml) - 40.50', 'Drinks'), [
    { section: 'Drinks', name: 'ચા', price: '20' },
    { section: 'Coffee', name: 'Filter (200 ml)', price: '40.50' },
  ]);
});

test('sizes, ranges and multiple prices stay unpriced for review', () => {
  for (const line of ['Oil 500 ml', 'Haircut from ₹100', 'Oil ₹20 / ₹30', '100 - 200', 'Shave - 100 - 200']) {
    assert.deepEqual(readPriceList(line, 'Products'), [{section:'Products',name:line,price:''}]);
  }
});
