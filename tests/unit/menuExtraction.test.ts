import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogDraft } from '../../supabase/functions/catalog-draft/handler';

const settings = { url: 'https://test.invalid', anonKey: 'test', apiKey: 'test', model: 'test' };
const id = '10000000-0000-4000-8000-000000000001';
const request = (source: Record<string,string>) => new Request('https://test.invalid', {
  method: 'POST', headers: { Authorization: 'Bearer owner' },
  body: JSON.stringify({ mode: 'menu', businessId: id, ...source }),
});
test('text and embedded photo produce a review draft and preserve unknown prices', async () => {
  for (const source of [{ text: 'Lunch: Dal' }, { photo: 'data:image/jpeg;base64,/9j/4AA=' }] as Record<string,string>[]) {
    const call = catalogDraft(settings, async (url, options) => {
      if (String(url).startsWith(settings.url)) return Response.json(true);
      assert.ok(!String(options?.body).includes(id));
      return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({
        incomplete: true, items: [{ section: 'Lunch', name: 'Dal', price: null }],
      }) } }] });
    });
    const response = await call(request(source));
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).items, [{ section: 'Lunch', name: 'Dal', price: null }]);
  }
});
test('menu reads reject remote image URLs, oversize input and partial model responses', async () => {
  let calls = 0;
  const call = catalogDraft(settings, async url => {
    calls++;
    return String(url).startsWith(settings.url) ? Response.json(true) : Response.json({ choices: [{ finish_reason: 'length' }] });
  });
  assert.equal((await call(request({ photo: 'https://test.invalid/photo' }))).status,400);
  assert.equal((await call(request({ text: 'x'.repeat(12001) }))).status,400);
  assert.equal(calls,0);
  assert.equal((await call(request({ text: 'Dal 80' }))).status,422);
});

test('Gemini menu requests keep the shop identity local and never fall through to a paid provider', async () => {
  const urls: string[] = [];
  const call = catalogDraft({...settings, provider:'gemini'}, async (url, init) => {
    urls.push(String(url));
    if (String(url).startsWith(settings.url)) return Response.json(true);
    const body = JSON.parse(String(init?.body));
    assert.ok(!String(init?.body).includes(id));
    assert.equal(body.messages[1].content[0].image_url.url, 'data:image/jpeg;base64,/9j/4AA=');
    assert.ok(!('store' in body));
    return new Response('',{status:429});
  });
  assert.equal((await call(request({ photo:'data:image/jpeg;base64,/9j/4AA=' }))).status,429);
  assert.deepEqual(urls,[settings.url+'/rest/v1/rpc/reserve_shop_ai_draft','https://generativelanguage.googleapis.com/v1beta/openai/chat/completions']);
});
