# SDR-0001 — One administrator with private initial access

**Status** — Superseded

**Maintainer decision and date** — 2026-12-21 — Accepted SDR-0001 — explicit maintainer approval of the five-record batch

Superseded by [SDR-0002 — Google sign-in for the existing administrator](0002-google-administrator-sign-in.md).

## Threat and boundary

Only the maintainer may add or change game data. Player profiles are not
accounts. Recommend a single Supabase Auth email/password account using the
email supplied privately, authorized by its immutable Auth user ID in a
single-row database registry. Keep the actual email/password out of Git.

Read visibility is not specified in the brief. Propose private reads until
the maintainer chooses whether to publish games and player statistics. Do
not infer consent to public player histories from a request to deploy a site.

## Safeguards and residual risk

Disable public signup, anonymous sign-in and unused providers. Check verified
identity in every server operation and live administrator membership in RLS
on every exposed table. Use explicit grants; restrict registry changes to a
trusted provisioning operator. Never authorize using editable user metadata,
UI visibility, an email form value or a shared secret embedded in JavaScript.

Use the user's session and publishable key, not a service-role runtime key.
Avoid public caching of private responses. Correction history is append-only;
trusted operator access remains capable of maintenance/recovery and is not
represented as tamper-proof storage.

Email/password is simpler than a custom session system or Google OAuth for
one operator. Routine login needs no email delivery. Recovery/magic links do
need a tested delivery path; built-in SMTP has restrictions. Document trusted
operator recovery before using real data. Credentials stay in provider/local
secret storage; never ask for them in prompts.
[Supabase SMTP constraints](https://supabase.com/docs/guides/auth/auth-smtp)

Keep player data minimal: display names, game participation and points; no
player emails or analytics tracking are needed. Archive game/player records
to preserve history. The maintainer may request a deliberate purge/export
later, with its backup/privacy effects described before execution.

## Checks and reversal

Test signed-out, unrelated authenticated and administrator identities for
reads/writes, direct API access, history protection and registry changes.
Removing the administrator registry entry must deny the next data operation;
also revoke provider sessions during access removal. Preserve score data
unless a separate deletion is requested.

If public reading is chosen, revise this proposal before acceptance or create
a replacement after acceptance. Specify exactly which names, games and
statistics become visible. Keep correction history and account details private
and prove anonymous writes remain denied. See the [access matrix](../../data-model.md#access-matrix).
