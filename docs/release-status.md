# Release status

The maintainer accepted PDR-0001, ADR-0001, DDR-0001, SDR-0001 and GDR-0001,
then authorized implementation and deployment on free plans.

## Implemented

Exact integer scoring; persistent 2–4-player games; cross-device resume;
correction/void history; completion, draws, reopening and archiving; reusable
player profiles and statistics; JSON export; Polish default and English UI;
single-administrator authorization enforced on the server and in Postgres.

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
- Current deployment: `dpl_FckswzYHZZ6mUuy6N8xWq8N39Wow`, Node 24, production.
  [Deployment details](https://vercel.com/mikolajs-projects-19aa3927/tysiac-scorebook/FckswzYHZZ6mUuy6N8xWq8N39Wow).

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
