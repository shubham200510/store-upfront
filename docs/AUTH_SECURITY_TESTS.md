# Authentication security release gates

Email sign-in is the default while the existing phone alias remains a compatibility path, not proof of phone ownership. Do not describe alias login as SMS verification.

Before production release, verify on a staging project:

- Confirmed email signup, sign-in, logout and password reset; wrong credentials and expired links must fail.
- Native phone OTP signup/login and verified phone linking to an existing email account; do not silently merge accounts by unverified metadata. Configure an SMS provider first.
- Test two independent owners and an unauthenticated client: no cross-tenant private reads or writes, no self-assigned admin role, no unauthorized invitation changes.
- Verify rate limits, CAPTCHA, password strength, compromised password protection where available, and administrator MFA before enforcing it.
- Review SECURITY DEFINER grants; preserve required authorized RPCs and deny unnecessary public execution. Private RLS tables with no policies may intentionally deny all client access.
- Run npm ci, npm run build, dependency audit and browser tests; do not mark the release passed until results are recorded.

No live OTP or production security certification is implied by this checklist.
