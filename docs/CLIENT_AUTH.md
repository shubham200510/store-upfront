# Client authentication setup

Apply the two client auth migrations after the existing storefront migrations. Deploy the `phone-login` Supabase Edge Function using the repository’s function configuration. It receives the normal public project API key and uses the platform-provided server key for its database calls.

Configure Google as a Supabase Auth provider and use the project’s Supabase Auth callback URL in the Google OAuth client. Set the Supabase Site URL to the production origin and allow the exact callback URLs under that origin for `/manage`, `/super-admin` and `/reset-password`. Register the corresponding local URLs when testing locally. Password reset uses PKCE and the link should be opened in the browser that requested it.

The Google sign-in buttons on `/login` and `/signup` are shown only when the Vite build variable `VITE_ENABLE_GOOGLE_AUTH` is exactly `true`. Enable email confirmation for password signups that need email-based storefront assignment. The client signup form requires a real email address so owners can receive confirmation and password-reset links. Configure transactional email delivery for confirmations and password resets within your project’s limits.

## Storefront assignment

Super Admins can open a business under **Manage Catalog & Stats** and save an owner email. The invitation is a private assignment, with the owner signing in separately. A verified Google identity or a confirmed password signup with a matching email claims the assignment on session load. A password account auto-confirmed by project settings can sign in, and its storefront can be assigned by an administrator using its user ID. Manual user ID assignments continue to work.

## Phone login

Phone numbers on password accounts are login aliases supplied at signup. They grant no storefront access and are not SMS-verified. The password is checked by Supabase Auth, and the browser receives session tokens only on success. A number already linked to another account stays with that account. Clients with an unavailable alias can use email and password. Google-only accounts can sign in with Google.

The email lookup and rate-limit functions can be executed by the server role. Phone login uses no SMS provider and is subject to the Supabase project’s function and Auth limits.
