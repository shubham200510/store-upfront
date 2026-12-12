import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { queueAlerts } from '../../supabase/functions/queue-alerts/handler.ts';

const env = {
  url: 'https://db.test',
  service: 'test-service',
  appSecret: 'test-sign',
  verify: 'test-hook',
  dispatch: 'x'.repeat(40),
  version: 'v23.0',
};
const endpoint = 'https://edge.test/queue-alerts';
test('Webhook binds only a signed WhatsApp opt-in, handles STOP and tracks delivery', async () => {
  const code = randomUUID(),
    calls: [string | undefined, Record<string, unknown>][] = [];
  const handle = queueAlerts(env, async (url, init) => {
    calls.push([String(url).split('/').pop(), JSON.parse(String(init?.body))]);
    return new Response(null, { status: 204 });
  });
  const challenge = await handle(
    new Request(endpoint + '?hub.mode=subscribe&hub.verify_token=test-hook&hub.challenge=123'),
  );
  assert.equal(await challenge.text(), '123');
  const messages = ['hello', 'REMIND ' + code, 'STOP'].map((body) => ({
    from: '919999999999',
    text: { body },
    timestamp: 1781266000,
  }));
  const body = JSON.stringify({
    object: 'whatsapp_business_account',
    entry: [
      {
        changes: [
          {
            value: {
              messages,
              metadata: { phone_number_id: '111111' },
              statuses: [{ id: 'test', status: 'delivered', biz_opaque_callback_data: code }],
            },
          },
        ],
      },
    ],
  });
  const signature = 'sha256=' + createHmac('sha256', env.appSecret).update(body).digest('hex');
  const post = (body: string) =>
    handle(new Request(endpoint, { method: 'POST', headers: { 'x-hub-signature-256': signature }, body }));
  assert.equal((await post(body + ' ')).status, 401);
  assert.equal(calls.length, 0);
  assert.equal((await post(body)).status, 200);
  assert.deepEqual(
    calls.map((c) => c[0]),
    ['queue_inbound', 'queue_inbound', 'queue_delivery'],
  );
  assert.equal(calls[0][1].p_code, code);
  assert.equal(calls[0][1].p_phone, '919999999999');
  assert.equal(calls[1][1].p_stop, true);
  assert.equal(calls[2][1].p_attempt, code);
});
for (const [status, state] of [
  [200, 'accepted'],
  [429, 'limited'],
  [400, 'failed'],
  [500, 'unknown'],
  [0, 'unknown'],
] as const) {
  test('Dispatcher checks the current claim, sends minimal template and records ' + status, async () => {
    let sends = 0;
    const results: Record<string, unknown>[] = [];
    const handle = queueAlerts(env, async (url, init) => {
      const args = JSON.parse(String(init?.body));
      if (String(url).endsWith('/queue_due')) return Response.json([{ ticket: 'due' }, { ticket: 'cancelled' }]);
      if (String(url).endsWith('/queue_claim'))
        return Response.json(
          args.p_ticket === 'due'
            ? {
                attempt: 'abc',
                sender: '111111',
                secret: 'mock',
                phone: '919999999999',
                token: 2,
                eta: '15:20',
                template: 'turn',
                language: 'en_US',
              }
            : null,
        );
      if (String(url).endsWith('/queue_result')) {
        results.push(args);
        return new Response(null, { status: 204 });
      }
      sends++;
      assert.equal(url, 'https://graph.facebook.com/v23.0/111111/messages');
      assert.deepEqual(args.template.components, [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: '2' },
            { type: 'text', text: '15:20' },
          ],
        },
      ]);
      if (!status) throw Error('timeout');
      return Response.json({ messages: [{ id: 'msg' }] }, { status });
    });
    const dispatch = (key: string) =>
      handle(new Request(endpoint + '?dispatch=1', { method: 'POST', headers: { 'x-queue-secret': key } }));
    assert.equal((await dispatch('wrong')).status, 403);
    assert.equal((await dispatch(env.dispatch)).status, 200);
    assert.equal(sends, 1);
    assert.deepEqual(results, [{ p_attempt: 'abc', p_result: state, p_message: status === 200 ? 'msg' : null }]);
  });
}
