# Walk-in tokens and WhatsApp reminders

The clinic, salon and chemist storefronts support a single walk-in line per shop, per Indian calendar day. Appointment requests remain separate. Open **Live tokens** in the owner dashboard every morning, set the average duration and press **Open live queue**. The existing storefront QR works. Only open a queue at an active location with staff available to run it.

- Use **Add walk-in** for counter customers. Customers who need reminders should join on their own device. No name, phone or health details are required to join.
- **Call next** completes the current visit and starts the oldest waiting token. **Finish** closes the last visit. **+10 min delay** moves waiting estimates. **Pause entries** leaves the existing line and reminders running. Remove a waiting token to cancel it.
- A waiting visitor sees the current number, people ahead, estimated time and their own number. The secret ticket is stored in that browser for up to one day. A different browser or cleared storage cannot recover it. The application uses Realtime with a 15-second visible-page fallback.
- Estimates rely on staff advancing the line. A salon can use up to eight distinct selected services with a combined duration of up to six hours. Only the duration is recorded. Turn times can change. No priority triage or multiple simultaneous doctors or chairs are modeled.
- To request an alert, tap **Enable WhatsApp alert** and send the prefilled message unchanged. That one-time code binds the ticket to the inbound WhatsApp number. STOP cancels pending alerts for that sender. A message already in transit cannot be recalled.

## Staging rollout

1. Apply earlier migrations through scan/pay on a disposable environment. Enable Vault, pg_cron, pg_net and Realtime. Apply `20261212140000_live_queue.sql`. Verify only queue_boards from this feature is in the supabase_realtime publication. Keep queue_tokens and queue_senders private.
2. Create a Meta WhatsApp Business Platform app with a registered phone number per shop. Obtain approval for a utility template with exactly two positional text parameters in the body. Example wording is “Your requested token {{1}} is coming up. Your estimated turn is at {{2}} IST. Times can change. Reply STOP to stop reminders.” Provide numeric token and 24-hour time samples. Use the approved name and language. Do not include health details, service names or marketing.
3. In Supabase Edge secrets set META_APP_SECRET, META_VERIFY_TOKEN, META_GRAPH_VERSION (supported Graph version including the v prefix) and QUEUE_DISPATCH_SECRET (at least 32 random characters). Use different secrets for webhook verification and dispatch. SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be available to the function. Never put these credentials in Vite. Deploy with `supabase functions deploy queue-alerts` using this repository's config. JWT verification is replaced by Meta HMAC on webhook POSTs and the dispatch secret on scheduled POSTs.
4. Set the Meta callback to `https://<project>.supabase.co/functions/v1/queue-alerts`, supply META_VERIFY_TOKEN, subscribe to messages and subscribe the WhatsApp business account to the app. Confirm inbound and delivery events are signed by the configured app.
5. In Vault, store the exact HTTPS callback URL without a query as queue_function_url and the same dispatch secret as queue_dispatch_secret. Store each shop's access token separately with permission to send on its phone number. Register the sender with a trusted server or privileged SQL client using bound parameters. Verify ownership of both numbers before enabling.

```sql
insert into public.queue_senders
  (business_id,phone_id,wa_number,template_name,language_code,vault_secret_id,enabled)
values
  ($1, $2, $3, $4, $5, $6, true);
-- $2 is Meta's phone number ID. $3 is the international number with digits only.
-- $6 is the UUID for this shop's access token in Vault.
select jobname,schedule,active from cron.job where jobname='su-queue-minute';
-- Only if absent after enabling the extensions
select cron.schedule('su-queue-minute','* * * * *','select public.queue_tick()');
```

6. Use an authorised test recipient and verify opt-in, a real delivered callback, delays, cancellation and STOP before enabling any client. The application should show **WhatsApp scheduled**, **Sent to WhatsApp**, then **Delivered**. Provider acceptance alone does not establish delivery. Never paste a token into a screenshot, ticket, log or commit.

## Operation

The minute job works with the page closed. The first run with 30 minutes or less remaining picks up the reminder, including late joins. Queue changes before claim are respected. Each run considers 60 tickets, with six concurrent workers and a final locked check per send. There is no second reminder if estimates change after submission. Only explicit rate limits are retried, up to three attempts. Timeouts move to unknown to avoid duplicate sends. Monitor due backlog, failed and unknown counts, cron history and Edge invocation errors. Load test peak arrivals before expanding. The public join cap is 15 per shop per minute and 100 waiting. Configure per-source limits at the gateway for public rollout.

Phone numbers are cleared on service, removal or STOP. The minute job also clears prior-day numbers and deletes tokens older than seven days. Keep it active for cleanup even with alerts disabled. Restrict access to Vault, job metadata and function logs. Validate the retention and consent notice for each client. To stop sending, set enabled=false for that shop, disable outstanding scheduled reminders and clear their phone numbers. Keep the callback available for late statuses.

The tests use disposable data. Run npm test, npm run build and the Storefront account flow workflow. No test sends a WhatsApp message.
