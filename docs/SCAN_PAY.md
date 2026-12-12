# Scan, order and pay

## Shop setup

In Settings, enable **Auto-accept pay-later orders** only when the shop can honour incoming orders without review. This control saves immediately. Pause orders when busy. For cafés, open QR & Share → QR Standee, enter a table number, create its code and print it. Replace the code to invalidate an old link. Keep original counter codes for collection and orders that require a phone number.

A printed link can be shared. It identifies a table and does not prove physical presence. Each table has a server-issued token, an eight-order limit per five minutes and a server-validated shop and seat. Turning off auto-accept also disables phone-free table checkout. No synthetic CRM contacts are created. Avoid logging QR query strings.

## Online payments

The five cart flows support Cashfree hosted UPI checkout. Other categories with enquiry, prescription handoff or appointment flows retain those workflows. Existing direct UPI customers can still open an intent for shops using only a VPA and MCC. These orders require bank verification. A registered gateway takes precedence and never silently falls back to a VPA on an error. To offer only verified UPI, leave the direct UPI fields empty. A customer must approve the debit in a supported app.

1. Apply the preceding migrations and `20261212120000_scan_pay.sql` to an isolated staging project. Use a separate project for production. Check that Supabase Vault is installed. If pg_cron is unavailable, schedule the service-only `expire_upi_sessions()` every five minutes. Verify orders are included in Supabase Realtime.
2. Set Edge secrets `STOREFRONT_ORIGIN` to the single canonical HTTPS origin without a trailing slash and `UPI_ENV` to `sandbox` on staging. Deploy `upi-checkout` with the included config. The endpoint verifies the checkout key or webhook signature itself. Do not expose service role or merchant credentials to the web build.
3. Verify a dedicated merchant account and its settlement destination for each shop. Activate UPI, whitelist the storefront origin with Cashfree, and store the merchant secret in Vault. Keep the app ID paired with that secret. A trusted database operator registers the association using parameter binding as below. Use separate accounts and secrets for different shops. Never paste secrets into support messages.

```sql
insert into public.gateway_accounts(business_id,mode,app_id,vault_secret_id,enabled)
values ($1,'sandbox',$2,$3,true);
```

4. The hosted flow supplies a per-order notification URL at `https://PROJECT.supabase.co/functions/v1/upi-checkout?webhook=1`. Check the payment success event, signature headers and delivery retries in Cashfree. A duplicate event reuses the recorded transaction. Failed attempts never mark an order paid. The return page also checks the gateway when a notification is delayed. The customer can download the verified receipt directly before tapping Done. Status and receipt access expire after 24 hours. A new device or a different browser tab has no recovery key.
5. Before enabling a live account test success, rejection, cancellation, late capture, a dropped return connection, webhook replay and an expired order in staging. Verify the live merchant and actual settlement separately. Use `UPI_ENV=production` and a production registration only for verified live accounts. Test a low-value transaction with permission. Set rate limits at the edge for checkout creation and status lookup, keeping verified webhook retries reachable. Review CSP reports for the Cashfree SDK and payment origins before enforcing the policy.
6. Disable a merchant by setting its account’s enabled flag to false. Preserve old credentials for in-flight payment checks. If a paid order was closed or expired, the money remains recorded, the kitchen order stays closed and staff must reconcile it in the gateway. Cancelling a paid order does not issue a refund. Alert on webhook errors and reconcile against gateway reports.

## Verification

Run the unit suite, the isolated database scripts and the account-flow workflow. Browser tests simulate the provider handoff and verify the actual status read and database transition. Unit tests verify signed notifications and mocked provider responses. Neither transfers money.

- [Cashfree hosted checkout](https://www.cashfree.com/docs/payments/online/web/redirect)
- [Create an order](https://www.cashfree.com/docs/api-reference/payments/latest/orders/create-order)
- [Verify webhook signatures](https://www.cashfree.com/docs/payments/online/webhooks/signature-verification)
- [Fetch payment attempts](https://www.cashfree.com/docs/api-reference/payments/latest/payments/get-payments-for-an-order)
- [Supabase Vault](https://supabase.com/docs/guides/database/vault)
