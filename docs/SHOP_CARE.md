# Customer tools

Apply preceding migrations and the shop care migration before serving this build. Use a staging database separate from production. The staging project has the same schema additions in a different order, with its existing restricted legacy order function retained. Check migration history before applying upgrades.

## WhatsApp

Deploy the queue-alerts function following LIVE_QUEUE.md. The same signed Meta webhook handles token commands and ordinary text. Set STOREFRONT_ORIGIN to a single HTTPS origin without a trailing slash. Configure a verified phone ID, dedicated shop sender and Vault token. Verify the template and opt-in flow separately before offering queue reminders. Enable replies in Customers CRM. Test the sender mapping and credentials with a consenting test phone. Never send credentials in chat.

The local nearest-example intent classifier handles routine questions. It uses the public catalog, scheduled hours and location. It does not place orders, confirm payments, give medical advice or book appointments. Only the first 250 visible items are considered for direct price replies. Multi-option products link to the shop. Unsupported text and HUMAN go to the staff list. Use the connected business inbox for the conversation. Resolving a request resumes automated replies. STOP remains a reminder opt-out. Images and voice messages are unsupported.

Only new signed text events within 15 minutes are handled. Claims are deduplicated per shop. Limits are six per number and 120 per shop per minute. Staff should check failed sends and the business inbox for undelivered messages. API acceptance does not prove delivery. Run care_cleanup hourly if pg_cron is unavailable.

## Loyalty

In Customers CRM set a reward and a target between 2 and 50 stamps. Terms lock after the first enrollment. Ask permission before joining a customer with an existing order. Each eligible positive-value order completed while enrolled earns one stamp. UPI also requires receipt confirmation. Phone-free table orders do not earn stamps. The member can ask for points from the same WhatsApp number. Check phone ownership in person before giving the reward. Record the redemption once at the counter. No checkout discount or automatic refund reversal is applied. Pausing stops earning but preserves accrued stamps. The CRM refreshes by Realtime with a 30-second fallback.

## Reviews and offline use

The visitor can edit and copy a draft made from their own notes. Supported browsers with a local language model already available can suggest edits. Visitors without a model get category prompts and their own notes. The Google destination remains directly accessible where configured. Sharing is manual and optional.

Open the storefront online over HTTPS once and allow the service worker to install. Public code and styles are cached, photos may be missing. Catalog snapshots under the size limit and eligible bag drafts last up to six hours in the current tab. Café, grocery, sweets and cosmetics support bag recovery. Medical selections are excluded. Reconnect before submitting orders and payments. Do not retry an uncertain payment without checking its status.

Keep the owner dashboard open on the same shop for offline quick stock changes. They stay in memory and sync on reconnect if the server item version is unchanged. Reloading, switching shops or signing out discards pending changes. Customer records, loyalty writes, bookings and order processing require connectivity.
