# SDR-0002 — Google sign-in for the existing administrator

**Status** — Accepted

**Maintainer decision and date** — 2026-12-22 — Accepted SDR-0002 — explicit maintainer reply naming SDR-0002

## Context and proposal

The maintainer requests Google sign-in to avoid looking up the application's
generated password. Add Google as a second sign-in method through Supabase
Auth. This proposal replaces [SDR-0001](0001-single-administrator.md) after
explicit acceptance; that record remains accepted until then.

Keep one administrator, identified by the existing immutable Auth user ID in
`app_admin`. The intended Google account has the same verified email as that
existing account. Supabase supports automatic identity linking for matching
emails, but release verification must confirm the resulting user ID matches
the administrator registry. Never grant access based on an email form value,
editable metadata, a successful Google login alone, or a new automatic registry
entry. A different user ID is denied and signed out.

## Boundary and safeguards

- Keep the scorebook private and enforce the live registry check in server
  operations and RLS. Player profiles remain separate from login identities.
- Keep public signup and anonymous sign-in disabled. Do not enable general
  registration to make Google sign-in work. If existing-user linking cannot
  operate with these settings, report the issue before changing this boundary.
- Retain email/password as the existing administrator's fallback.
- Use Supabase's documented cookie-based PKCE integration and a localized
  callback route. Exchange the code using the established SDK, then verify
  identity and administrator membership before opening game data.
- Callback destinations are fixed application routes. Do not accept arbitrary
  redirect targets, trust an unvalidated host header, or log callback codes,
  session tokens, provider tokens or client secrets.
- Configure only the Google identity scopes required by Supabase: `openid`,
  email and profile. Do not request Gmail, Drive or Calendar access or copy
  Google profile data into player records.
- Store the Google client secret only in the provider configuration or ignored
  operator secret storage. It never belongs in Git, chat, logs, frontend code
  or a `NEXT_PUBLIC_` variable. Regular deployment helpers must preserve the
  configured provider rather than silently disable it.
- Show the Polish/English Google button only when the provider is configured.
  Preserve localized password login and useful failure/cancellation messages.
- Stay on Supabase Free and Vercel Hobby. Do not attach Google billing, enable
  paid services or buy a domain for this integration.

## Checks and rollback

Verify the existing owner signs in through Google with the same Auth user ID,
retains the saved scorebook and remains its only administrator. Verify another
Google account, missing/invalid callback codes, cancelled consent and attempted
redirect manipulation do not expose data. Check both locales and password
fallback. Full Google consent verification requires the owner's browser login.

Rollback disables the Google provider/button and removes its callback allowlist
entries while retaining the existing password login, registry and game data.
Registry removal and provider session revocation remain the operator's access
revocation procedure. Do not delete the existing administrator to change its
sign-in method.

## Evidence

- [Supabase Google setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
  requires a Google OAuth client and documented SSR callback handling.
- [Supabase identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking)
  describes same-email identity linking.
- Current production Auth settings report email enabled, Google disabled and
  public signup disabled. No production settings were changed during planning.
