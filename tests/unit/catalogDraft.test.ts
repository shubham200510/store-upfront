import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogDraft } from '../../supabase/functions/catalog-draft/handler';
import { catalogStarters } from '../../src/features/catalog/catalogStarters';
import { BUSINESS_CATEGORIES } from '../../src/types/business';

const settings = { url: 'https://example.invalid', anonKey: 'test', apiKey: 'test', model: 'test' };
const businessId = '00000000-0000-4000-8000-000000000001';
const req = (name = 'Filter coffee') => new Request('https://example.invalid', {
  method: 'POST', headers: { authorization: 'Bearer test' }, body: JSON.stringify({ businessId, name }),
});

test('every category has editable starter sections', () => {
  for (const category of BUSINESS_CATEGORIES) {
    assert.ok(catalogStarters[category].length >= 3);
    assert.equal(new Set(catalogStarters[category]).size, catalogStarters[category].length);
  }
});

test('invalid, unauthorized, limited and malformed reservations never call the model', async () => {
  for (const [status, body, expected] of [[403, '', 403], [200, 'false', 429], [200, 'null', 503]] as const) {
    let count = 0;
    const handle = catalogDraft(settings, async () => { count++; return new Response(body, { status }); });
    assert.equal((await handle(req(' '))).status, 400);
    assert.equal((await handle(req())).status, expected);
    assert.equal(count, 1);
  }
});

test('authorized draft sends only item context and returns text for owner review', async () => {
  const handle = catalogDraft(settings, async (url, init) => {
    if (String(url).startsWith(settings.url)) {
      assert.deepEqual(JSON.parse(String(init?.body)), { p_business_id: businessId });
      return Response.json(true);
    }
    assert.ok(!String(init?.body).includes(businessId));
    assert.ok(String(init?.body).includes('Filter coffee'));
    return Response.json({ choices: [{ message: { content: 'Filter coffee.' } }] });
  });
  assert.deepEqual(await (await handle(req())).json(), { draft: 'Filter coffee.' });
});
