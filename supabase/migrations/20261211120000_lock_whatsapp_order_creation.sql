-- Apply on production only after the verified checkout has been promoted and
-- smoke-tested. The legacy storefront needs the earlier compatibility grant.
begin;

revoke execute on function public.create_whatsapp_order(jsonb) from public, anon, authenticated;

commit;
