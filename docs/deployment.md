# Deployment and operation

This is the operating runbook for Vercel Hobby plus Supabase Free. Current
resources, publication status and checks are in [release status](release-status.md).
The implementation follows the accepted
[architecture](decisions/adr/0001-free-hosted-stack.md) and
[access](decisions/sdr/0002-google-administrator-sign-in.md) decisions.

Production is available at [tysiac-scorebook.vercel.app](https://tysiac-scorebook.vercel.app).
Use the pinned Node 24 runtime. The rooted `/supabase/` upload-ignore rule
excludes local database files while retaining application code in
`src/lib/supabase/`. Private credentials and operator files remain excluded.

## Working operator helpers

All production account details stay in ignored local files. The initial
administrator's sign-in details are in `admin-access.local.json` with owner-only
filesystem permissions. It is excluded from Git and deployment uploads.
Store the password in your password manager; do not copy it into chat or docs.

`scripts/provision-admin.mjs` uses the authenticated Supabase CLI and the Auth
administrator API for one-time account creation. Its privileged key exists
only in that process; no privileged key is in the application runtime. An
existing account is never silently assigned a new password. For recovery,
use the trusted dashboard/Admin API to update that specific user's password,
revoke its sessions, update the private local record, and test login again.
Routine login does not rely on email delivery.

`scripts/production-config.mjs <project-ref> <https-url>` prepares a minimal
ignored `.local-ops/supabase/config.jsonc`. Review with
`npx supabase config diff --remote=<ref> --workdir .local-ops`, then apply with
`config push` and the same explicit target. The helper declares only intended
Auth properties so unrelated remote settings stay unchanged, including Google
provider credentials. It adds the two localized callback URLs. Follow the
[Google setup guide](google-sign-in.md) to enable the provider separately.

`scripts/configure-vercel.mjs <project> <scope>` reads the two public variables and server-only `APP_ORIGIN`
from ignored `.env.production.local` and configures Production only. Verify the
scope is Hobby before using `vercel --prod --yes --scope <scope>`. Preview
environments are not configured with the production database.

The staging-only restore command is
`node scripts/restore-backup.mjs <export.json> <local-staging-database-url>`.
It requires empty data tables and existing Auth actor IDs, preserves foreign
keys, and verifies counts/invariants. A new Auth project needs a reviewed
identity mapping. `node scripts/test-restore.mjs` verifies an exported synthetic
backup in a rolled-back local transaction, preserving the development data.
Production replacement remains an explicit reviewed operator task.

## Free-plan fit

Provider information was checked on 2026-12-21. Recheck it at deployment; free
quotas and account eligibility can change.

| Service | Proposed use | Relevant current limit or condition |
| --- | --- | --- |
| Supabase Free | Postgres and one Auth user | 500 MB database; two active free projects; may pause after one inactive week |
| Vercel Hobby | Next.js hosting | Free plan with usage limits; verify current eligibility and fair-use terms |
| Supplied Vercel subdomain | Public HTTPS address | Use the provider address instead of purchasing a domain |
| Local development | Next.js and local Supabase | No paid development database branch |

Sources: [Supabase pricing](https://supabase.com/pricing),
[Vercel Hobby documentation](https://vercel.com/docs/plans/hobby).
One small scorebook should fit these limits, but zero cost is a deployment
constraint, not a promise of permanent service or availability. Do not select
a paid organization/project, trial that converts to paid, paid integration,
custom domain purchase or add-on. If no free slot is available, report that
specific blocker rather than deleting an unrelated project or upgrading.

Accept the inactivity trade-off and resume a paused database through Supabase
before use. Do not add a background keepalive just to avoid free-plan behavior.
Keep private manual exports; do not assume the free plan includes a paid
backup or point-in-time recovery feature.

## Prepare a reviewable release

1. Implement the approved scope and run the [release checks](verification.md).
2. Confirm target account/organization, free-plan availability and database
   region. Prefer an EU region near the primary users and compatible function
   placement. Check the actual resource quote before creation; never agree to
   nonzero cost on the maintainer's behalf.
3. Use a separate production database containing no synthetic development data.
   Prefer local development plus one production project over a paid branch.
4. Ensure the source repository and deployed revision are identified. If a Git
   push or draft PR is desired, use the authorized GitHub workflow; do not push
   unrelated local changes or expose private account information.

## Supabase setup

1. Create a dedicated Free project only after verifying the organization and
   quote. Keep database credentials in the provider/secret manager, never chat.
2. Inspect the new project's schemas, apply the reviewed migrations through
   the migration workflow, and compare migration history with the repository.
3. Verify RLS, explicit table/function grants and constraints. Current Data API
   exposure settings mean creating a public-schema table alone may not make
   it available; expose only required objects with the appropriate grants.
   [Data API exposure change](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)
4. Disable public signup, anonymous sign-in and unused providers. Create the
   single Auth user through the trusted owner workflow using the email supplied
   privately. Set its password privately, then insert that user's UUID into
   `app_admin` through trusted provisioning. Do not authorize by an email
   typed into a form or by editable user metadata.
5. Configure exact local/production Site URLs and permitted redirects needed
   by the implemented flow. Do not grant broad preview wildcard redirects
   without a reason. Do not weaken RLS to fix authentication problems.
6. Retrieve the matching project URL and publishable key. No service-role key
   belongs in the Next.js runtime or browser environment.

The recommended login is email plus password, not a shared application-wide
admin password. Routine sign-in does not send an email. Email recovery/magic
links depend on delivery configuration: Supabase's default SMTP is restricted
and intended for limited testing. Do not ship a recovery button that cannot
deliver messages. Document the tested trusted recovery route at provisioning,
or explicitly configure an approved free SMTP service before offering it.
[Supabase email restrictions](https://supabase.com/docs/guides/auth/auth-smtp)

Google login can be added later. It requires a Google OAuth client, consent
configuration and provider callback setup, in addition to the same administrator
authorization. Using a Gmail address as an email/password username does not
require that integration. [Google provider setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

## Vercel setup

1. Use the existing Vercel connector if it provides the required deployment
   capabilities; otherwise use the official CLI or dashboard in an authenticated
   account. Check available tools when releasing. Never request a token or
   password in chat.
2. Create a Hobby project, select the Next.js framework, repository root and
   the pinned supported Node runtime. Use the actual build scripts committed
   in the scaffold; they do not exist at this planning stage.
3. Configure `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for Production. Verify both identify
   the intended production database. Avoid assigning the production database
   to untrusted preview deployments or CI jobs.
4. Deploy the reviewed revision. Inspect build logs for success and accidental
   secret logging. Record the deployment URL and revision in release notes.
5. Smoke-test using synthetic records, clearly mark them, then archive them.
   Do not assume a successful build proves database policies or persistence.

The brief already requests deployment after planning and implementation.
Proceed with a verified release within the agreed access boundaries and $0
budget; ask only about new scope, missing account access or a concrete cost.

## Production smoke checks

- First visit shows Polish; English switch works on the same game page.
- Signed-out requests cannot read private data or mutate anything. An
  authenticated non-administrator is also denied, including direct API calls.
- Administrator can save exact positive/negative points and resume the same
  game after reload and on another device.
- Correction, void, completion and reopening produce consistent statistics.
- Export a synthetic game, inspect its relationships and verify it contains
  no Auth records, administrator registry or keys.
- Check the phone layout, session expiry and an unavailable-database state.

## Maintenance, recovery and rollback

After a game session, download the private JSON export. Before any database
change, take an export and retain the previous known-good deployment. Monitor
provider quota and health dashboards when the application is used; avoid paid
monitoring services for this small release.

For application rollback, redeploy the previous known-good revision, then
repeat the key smoke checks. Keep schema changes backward compatible where
possible. Application rollback does not undo a database migration. Do not
drop tables or run a destructive reset as a production rollback shortcut.

For data recovery, preserve the current state, validate the export version and
relationships in an isolated database, compare row counts and derived totals,
and obtain approval for a concrete production replacement. The backup format
is in the [data model](data-model.md); a tested restore procedure must be
recorded when export is implemented, before relying on it for real games.

To revoke administrator access, remove its registry row through a trusted
operator and revoke the user's sessions with the provider. Verify both server
and Data API operations are denied. Password/account recovery uses the tested
provider-supported operator procedure; keep passwords and tokens out of logs.
