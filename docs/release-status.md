# Release status

The maintainer accepted PDR-0001, ADR-0001, DDR-0001, SDR-0001 and GDR-0001,
then authorized implementation and deployment on free plans.

## Implemented

Exact integer scoring; persistent 2–4-player games; cross-device resume;
correction/void history; completion, draws, reopening and archiving; reusable
player profiles and statistics; JSON export; Polish default and English UI;
single-administrator authorization enforced on the server and in Postgres.

## Welcome screen

The signed-out entry screen at `/pl` and `/en` links to the existing login.
Author checks in local Chromium covered both languages, all four decks,
the one-time animation, reduced motion, portrait and landscape layouts,
password login, administrator redirection and signed-out private route denial.

Local Chromium checks of the responsive layout fixes covered all four decks
at widths from 320 to 1440 CSS pixels. At 666 pixels the center card fills
the 180-pixel hand. The browser suite checks card alignment and verifies that
`1000`, `0` and `-1000` fit in the round form without horizontal scrolling.

Local WebKit and Chromium checks covered the welcome canvas in all four
decks, simulated safe areas, and a delayed transition to the login form.
The Polish and English loading labels stayed centered from 320 to 1440 CSS
pixels. After fading the grain and gradient, both outer pixel rows matched
the canvas color in all four decks at 320×568, 390×844, 414×750 and 844×390
in both engines. Actual Safari toolbar rendering on an iPhone remains unverified.

## Collectible-deck themes

[DDR-0002](decisions/ddr/0002-collectible-deck-themes.md) is accepted.
Heritage is the default. Astral, Botanica and Prism are available from the
deck picker. The release branch is `codex/deck-theme-concepts`.

Author verification covered the production build, type checking, lint,
59 unit tests, documentation checks and the Playwright flow against local
Supabase. Additional Chromium checks covered every deck at 320, 360, 768
and 1440 CSS pixels on the score sheet. Switching decks retained a negative
draft value. The browser test now follows the game participant ID from the
export because repeated synthetic fixtures can share a name.
Real devices and a full accessibility audit remain unverified.

## Infrastructure

- Supabase `tysiac-scorebook`, reference `jjcdblsubngrkiekhxiy`, organization
  `mikolajed`, Free plan, Frankfurt (`eu-central-1`).
- Vercel `tysiac-scorebook`, scope `mikolajs-projects-19aa3927`, Hobby.
- Migrations `20261221233133_scorebook.sql` and
  `20261221234103_covering_indexes.sql` match local and hosted history.
- One administrator is provisioned. Credentials remain in an ignored owner-only
  local file. Signup is disabled; minimum password length is 12.
- Live address: [tysiac-scorebook.vercel.app](https://tysiac-scorebook.vercel.app).
  Production build and authenticated smoke verification passed.
- Source repository: [mikolajed/1000](https://github.com/mikolajed/1000). The
  maintainer authorized the initial commit and push. Credentials, local
  environment/provider files, generated test records and exports are excluded.
- Google sign-in deployment: `dpl_BkeU4cbLeF3eonSceM1mTDszD9h6`, Node 24, production.
  [Deployment details](https://vercel.com/mikolajs-projects-19aa3927/tysiac-scorebook/BkeU4cbLeF3eonSceM1mTDszD9h6).

## Observed verification

- Strict TypeScript and ESLint pass.
- 22 scoring/statistics tests pass.
- 17 local database checks pass, including unauthorized access, direct-table
  integrity, transactional rollback, duplicate saves, conflicts and revocation.
- Full browser flow passes: exact points, second-device resume, both languages,
  corrections, voiding, completion, statistics, export, offline retry, response
  loss after a committed save, four-player layout, signout, and 360/768/1440px.
- An exported JSON backup was restored in a rolled-back local transaction.
  All six table counts, individual scores, exact totals and structural invariants matched.
- Node 24 type checks, all 22 domain tests and the production build pass.
- Production smoke passes: signup disabled, anonymous reads/RPC denied, sole-admin
  login, exact signed points, reload, second-device resume, both languages,
  360px layout, completion/statistics, JSON export, archiving and signout.
- Verification records are archived. Production has one Auth account and one
  registered administrator, with zero active players/games or completed games.
- Documentation link/record checks and source whitespace checks pass. Private
  credential/environment files are ignored by Git and deployment uploads.
- Final live checks verify retained font-license assets, keyboard focus,
  responsive login and language switching. Measured sheet text pairs range from
  5.05:1 to 14.25:1; brass links against felt are 4.83:1. Placeholders are 5.21:1
  and unfocused input borders 3.35:1 against white.
  This is targeted checking, not an independent full accessibility audit.
- Browser automation used headless Chromium; physical iOS/Android devices were
  not used. Self-hosted font licenses are retained under `public/licenses/`.

## Google sign-in integration

The maintainer explicitly accepted
[SDR-0002](decisions/sdr/0002-google-administrator-sign-in.md), superseding
SDR-0001. The application code is manually deployed to the same Vercel project.
The maintainer authorized committing and pushing this integration from
`codex/google-sign-in`. Deployment remains manual; Git deployment automation
is not configured.

Implemented: Polish/English Google entry, SDK PKCE cookies, fixed-origin
localized callback, verified user/live administrator registry check, translated
failure/cancellation messages and password fallback. No database or RLS change
was required. `APP_ORIGIN` and the two exact Supabase callback allowlist entries
are configured. Deployment helpers preserve Google provider configuration.

Observed checks for this change:

- TypeScript, ESLint, production build and all 59 unit tests pass (22 domain,
  37 authentication).
- All 17 local database checks pass again, including outsider denial and
  immediate registry revocation with an existing identity.
- Local headless Chromium with a synthetic provider verifies both languages,
  360/768/1440px layouts, the SDK authorization request and delivered PKCE
  cookie, cancellation, invalid code, fixed redirects and hiding the button
  when the provider is disabled. This is not a real Google consent test.
- Deployment manifest and working-tree audit exclude private credentials,
  local operator files and generated test data.
- Read-only production browser smoke passes: private routes, fixed localized
  cancellation, mobile login, existing-owner password fallback and signout.
- These are author checks; no independent review was performed.
- Production Auth settings report Google enabled, email enabled, public
  signup disabled and anonymous sign-in disabled. The Google button is visible.

**Provider preparation:** a dedicated Google Cloud project `tysiac-scorebook`
was created without attaching billing. Its consent screen uses External /
Testing, one owner tester and only openid/email/profile scopes. The Web client
form was prepared with the exact production origin and Supabase callback; the
owner reports creating it and entering its credentials in Supabase. No Google
client secret was read, entered by the agent or stored in project files.

**Live Google verification:** after the owner corrected the client secret,
a real Google login completed the account selection and basic identity consent,
then reached the authorized Polish game list. The session survived reload and
opened both Polish and English game screens. Google is linked to the original
administrator Auth user ID; production still has exactly one Auth account and
one administrator, with zero Google identities outside that registry. The
initial `invalid_client` provider failure is resolved. No client credential was
read or entered by the agent.

Access verification after provider activation confirms one Auth account and
one administrator, all seven tables with RLS, and the original verified owner
ID matching the private provisioning record. Anonymous HTTP reads/RPC are
denied. A synthetic unrelated database identity sees zero rows in all seven
tables and `read_book` raises `forbidden`; the test transaction was rolled back.
The existing owner's password login and authorized `read_book` still succeed.
Application identities have no INSERT/UPDATE/DELETE privilege on `app_admin`;
the post-trial database check finds one Auth account, one administrator and
Google linked to that same original owner. Password fallback was rechecked
after linking; the verified identity still matches the private provisioning
record and the authorized `read_book` succeeds. Anonymous HTTP access remains
denied.
No scorebook data or administrator registration was changed. A real second
Google account was not used; the single-tester Google configuration was kept.

A follow-up callback fix explicitly clears inherited provider URL fragments,
with a regression test, so provider details do not remain in the login URL.
This fix is deployed; live headless Chromium verifies fragment removal and
translated errors in both locales with synthetic inputs, plus the visible
Google/password entry and 360px layout.

## Free-plan limits

Supabase can pause an inactive Free project; resume it in its dashboard before
playing. Keep private manual JSON exports. No keepalive, paid backup, custom
domain or paid integration is configured.

The database advisor reports no RLS/integrity issue. One provider Auth warning
remains: leaked-password protection requires Pro, so it is disabled to keep
the free-plan requirement. The sole account has a generated unique password,
and public signup is disabled.
[Provider explanation and remediation](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

Fresh-database unused-index notices are informational. The indexes cover
foreign keys and are intentionally retained.
[Index advisory reference](https://supabase.com/docs/guides/database/database-linter?lint=0005_unused_index).
