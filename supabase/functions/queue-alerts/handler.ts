import { respond } from './respond.ts';
type Settings = { origin?: string; url: string; service: string; dispatch: string; verify: string; appSecret: string; version: string };
const bytes = new TextEncoder();
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
function fields(input: unknown): Record<string, unknown> {
  return input && typeof input === 'object' && !Array.isArray(input) ? (input as Record<string, unknown>) : {};
}
function list(input: unknown): unknown[] {
  return Array.isArray(input) ? input : [];
}
async function valid(secret: string, body: ArrayBuffer, signature: string | null) {
  if (!secret || !signature || !/^sha256=[a-f0-9]{64}$/.test(signature)) return false;
  const key = await crypto.subtle.importKey('raw', bytes.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'verify',
  ]);
  const raw = Uint8Array.from(signature.slice(7).match(/../g) ?? [], (pair) => parseInt(pair, 16));
  return crypto.subtle.verify('HMAC', key, raw, body);
}
export function queueAlerts(settings: Settings, request: typeof fetch = fetch) {
  const { url, service, dispatch, verify, appSecret, version } = settings;
  async function rpc(name: string, args: Record<string, unknown>): Promise<unknown> {
    const result = await request(url + '/rest/v1/rpc/' + name, {
      method: 'POST',
      signal: AbortSignal.timeout(5000),
      redirect: 'error',
      headers: { apikey: service, Authorization: 'Bearer ' + service, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!result.ok) throw Error('Queue update failed');
    return result.status === 204 ? null : result.json();
  }
  async function send(ticket: unknown) {
    const raw = await rpc('queue_claim', { p_ticket: ticket });
    if (!raw) return;
    const { attempt, token, eta, phone, sender, secret, template, language } = fields(raw);
    if (
      !attempt ||
      !token ||
      !eta ||
      !phone ||
      !secret ||
      !template ||
      !language ||
      typeof sender !== 'string' ||
      !/^\d+$/.test(sender)
    )
      throw Error('Invalid claim');
    let state = 'unknown',
      message: string | null = null;
    try {
      const result = await request('https://graph.facebook.com/' + version + '/' + sender + '/messages', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(8000),
        headers: { Authorization: 'Bearer ' + secret, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phone,
          type: 'template',
          biz_opaque_callback_data: attempt,
          template: {
            name: template,
            language: { code: language },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: String(token) },
                  { type: 'text', text: eta },
                ],
              },
            ],
          },
        }),
      });
      if (result.ok) {
        const id = fields(list(fields(await result.json()).messages)[0]).id;
        if (typeof id === 'string' && id) {
          message = id;
          state = 'accepted';
        }
      } else if (result.status === 429) state = 'limited';
      else if (result.status >= 400 && result.status < 500) state = 'failed';
    } catch {
      /* The connection could have failed after Meta received the message. Do not send a second copy. */
    }
    await rpc('queue_result', { p_attempt: attempt, p_result: state, p_message: message });
  }
  async function handleChange(input: unknown) {
    const value = fields(fields(input).value);
    const sender = fields(value.metadata).phone_number_id;
    if (typeof sender !== 'string') return;
    for (const event of list(value.messages)) {
      const m = fields(event),
        text = fields(m.text).body;
      if (typeof text !== 'string' || typeof m.from !== 'string') continue;
      const code = /^REMIND ([\da-f-]{36})$/i.exec(text.trim())?.[1];
      const stop = /^(stop|unsubscribe|cancel alerts)$/i.test(text.trim());

      const stamp = Number(m.timestamp) * 1000;
      if (!Number.isFinite(stamp) || stamp < 0 || stamp > 8640000000000000) continue;
      if (!stop && (!code || !uuid.test(code))) {
        if (m.type === 'text' && typeof m.id === 'string' && !/^remind\b/i.test(text.trim()))
          await respond({sender,from:m.from,id:m.id,text,stamp}, settings,rpc,request);
        continue;
      }
      await rpc('queue_inbound', {
        p_sender: sender,
        p_phone: m.from,
        p_code: code ?? null,
        p_stop: stop,
        p_time: new Date(stamp).toISOString(),
      });
    }
    for (const event of list(value.statuses)) {
      const { id, status, biz_opaque_callback_data: attempt } = fields(event);
      if (typeof id !== 'string' || !['delivered', 'read', 'failed'].includes(String(status))) continue;
      await rpc('queue_delivery', {
        p_sender: sender,
        p_message: id,
        p_status: status,
        p_attempt: typeof attempt === 'string' && uuid.test(attempt) ? attempt : null,
      });
    }
  }
  return async (req: Request) => {
    const query = new URL(req.url).searchParams;
    const reply = (status: number) => new Response(null, { status });
    if (req.method === 'GET') {
      if (!verify || query.get('hub.mode') !== 'subscribe' || query.get('hub.verify_token') !== verify)
        return reply(403);
      return new Response(query.get('hub.challenge'), {
        headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' },
      });
    }
    if (req.method !== 'POST') return reply(405);
    if (!url || !service) return reply(503);
    try {
      if (query.get('dispatch') === '1') {
        if (dispatch.length < 32 || req.headers.get('x-queue-secret') !== dispatch) return reply(403);
        if (!/^v\d+\.\d+$/.test(version)) return reply(503);
        const due = list(await rpc('queue_due', {}));
        const start = Date.now();
        const results = await Promise.allSettled(
          Array.from({ length: 6 }, async () => {
            while (due.length && Date.now() - start < 26000) await send(fields(due.shift()).ticket);
          }),
        );
        return reply(results.some((r) => r.status === 'rejected') ? 503 : 200);
      }
      if (Number(req.headers.get('content-length')) > 1_048_576) return reply(413);
      const raw = await req.arrayBuffer();
      if (raw.byteLength > 1_048_576) return reply(413);
      if (!(await valid(appSecret, raw, req.headers.get('x-hub-signature-256')))) return reply(401);
      const event = fields(JSON.parse(new TextDecoder().decode(raw)));
      if (event.object !== 'whatsapp_business_account') return reply(400);
      for (const entry of list(event.entry))
        for (const change of list(fields(entry).changes)) await handleChange(change);
      return reply(200);
    } catch {
      return reply(503);
    }
  };
}
