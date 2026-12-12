begin;
-- Refuse to hide a live shop behind a policy page. Resolve any conflicts before the frontend release.
alter table public.businesses add constraint businesses_slug_not_policy_route
  check (slug not in ('privacy-policy','terms-and-conditions','refund-policy','shipping-policy',
    'cookie-policy','disclaimer','contact-us','privacy','terms')) not valid;
alter table public.businesses validate constraint businesses_slug_not_policy_route;
update public.platform_preferences set support_email='support@storeupfront.com'
  where id and support_email is distinct from 'support@storeupfront.com';
commit;
