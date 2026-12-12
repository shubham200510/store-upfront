import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { parseCatalogCsv } from '../../src/features/catalog/import/parseCatalogCsv.ts';

test('catalog CSV preserves quoted fields, variants, prices and stock', () => {
  const [row] = parseCatalogCsv([
    'Category,Product,Description,Rate,Sizes,Stock,Veg',
    'Tea,"Chai, large","Ginger ""special""","₹1,200.50",Small:25|Regular:40,no,yes',
  ].join('\r\n'));
  assert.equal(row.sectionTitle, 'Tea');
  assert.equal(row.fields.name, 'Chai, large');
  assert.equal(row.fields.description, 'Ginger "special"');
  assert.equal(row.fields.price, 1200.5);
  assert.equal(row.fields.in_stock, false);
  assert.equal(row.fields.is_veg, true);
  assert.deepEqual(row.fields.metadata.variants?.map(v => v.price), [25, 40]);
});

test('catalog CSV rejects a malformed final row before returning a batch', () => {
  const first = 'section,name,price\nTea,Chai,20\n';
  assert.throws(() => parseCatalogCsv(first + 'Tea,Milk,-1'), /Row 3/);
  assert.throws(() => parseCatalogCsv(first + 'Tea,"Milk,10'), /unfinished quoted field/);
});

test('catalog CSV enforces the batch limit and permits variant-only pricing', () => {
  const csv = 'section,name,variants\n' + 'Tea,Chai,Small:15|Large:25\n'.repeat(300);
  assert.equal(parseCatalogCsv(csv)[299].fields.price, 15);
  assert.throws(() => parseCatalogCsv(csv + 'Tea,Coffee,Regular:30'), /Maximum 300/);
});
