import { queueAlerts } from './handler.ts';
const get = (key: string) => Deno.env.get(key) ?? '';
Deno.serve(
  queueAlerts({
    origin: get('STOREFRONT_ORIGIN'),
    url: get('SUPABASE_URL'),
    service: get('SUPABASE_SERVICE_ROLE_KEY'),
    dispatch: get('QUEUE_DISPATCH_SECRET'),
    verify: get('META_VERIFY_TOKEN'),
    appSecret: get('META_APP_SECRET'),
    version: get('META_GRAPH_VERSION'),
  }),
);
