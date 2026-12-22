# Architecture

This is the implemented architecture following
[ADR-0001](decisions/adr/0001-free-hosted-stack.md) and
[SDR-0001](decisions/sdr/0001-single-administrator.md). Both records were accepted.

## Components

```text
Browser: Polish/English score sheet
             |
             v
Next.js on Vercel
  Server Components: authorized reads
  Server Actions: input validation and authorized mutations
  Client Components: score input, language switch, interactive feedback
             |
             v
Supabase Auth + Postgres
  One permitted administrator ID
  RLS on exposed tables
  Transactional game/round operations
  Source scores and correction history
```

Use TypeScript in strict mode and the Next.js App Router. Start with server
rendering and small client components; a separate API service, global state
framework and Realtime subscriptions are unnecessary for one editor. Use the
maintained Supabase JavaScript client and current documented cookie-based
server integration. Pin exact compatible package versions at scaffolding time.

Use a Node LTS runtime supported by both providers and the chosen SDK. Node 20
is no longer an appropriate baseline for the current Supabase SDK; verify a
common supported runtime and record it in `package.json` and the local version
file during scaffolding. [Supabase runtime notice](https://supabase.com/changelog/45715-deprecation-notice-dropping-support-for-node-js-20)

## Source layout

```text
src/app/[locale]/       # pages, layouts, loading and error boundaries
src/components/        # game/player UI and forms
src/lib/domain/        # pure scoring and statistical functions
src/lib/supabase/      # browser/server clients and generated database types
src/lib/auth.ts        # verified identity and administrator checks
src/lib/actions.ts     # validated server mutations
src/messages/          # pl/en dictionaries with matching keys
supabase/migrations/   # reviewed schema and RLS changes
tests/                 # focused domain, database and browser checks
docs/                  # handbook and decisions
```

Create only directories needed by the current slice. Keep SQL names and
machine enum values in English; translate display labels at the UI boundary.
Avoid copying scoring formulas into multiple components.

## Read and write boundaries

Private reads and all writes require a provider-verified identity and a
successful database check against the administrator registry. Check this in
each server operation, not only in a layout, redirect or hidden control.
Never trust a client-supplied user ID or session object as proof of access.
Follow the current [Supabase Next.js guide](https://supabase.com/docs/guides/getting-started/tutorials/with-nextjs)
and [Next.js authentication guide](https://nextjs.org/docs/app/guides/authentication)
when implementing cookie refresh and identity verification.

Call Supabase using the user's session and a publishable key so RLS remains
active. A service-role/secret key is not part of the application runtime.
Database provisioning is a separate trusted operator task. Do not cache
private responses or authenticated pages in a shared public cache.

Store totals and statistics as derived data. Compute small game summaries
with a pure domain function; compute aggregate statistics in restricted SQL
queries/functions when loading every round would be wasteful. Verify both
against the same examples. Any exposed view must use `security_invoker` so it
does not bypass table policies.

## Mutation contract

The form submits a game ID, expected game revision, a request ID, and the
complete participant-score map. Server validation rejects invalid numbers and
unknown participants. A database operation locks the game, rechecks its state
and expected revision, writes the complete round plus history, and increments
the game revision in one transaction.

Use the same pattern for correction, voiding, completion, reopening and
archiving. A repeated request returns the already saved outcome. A stale
revision returns a conflict with a refresh/review path rather than silently
overwriting another browser tab. Locking the game also serializes round numbers.

Prefer `SECURITY INVOKER` RPC functions and enable RLS. Their necessary DML
grants mean table writes must also preserve invariants: use constraints and
triggers for participant membership, completed-game immutability, complete
rounds at commit, and append-only correction history. Do not assume forms or
an RPC name prevent direct Data API requests. Verify this explicitly before
release. Do not introduce a `SECURITY DEFINER` permission workaround.

Never automatically retry a write with a new request ID after a timeout.
Reconcile the original request first. Browser drafts are transient convenience
only; the database is the resume source. Offline editing/synchronization is
outside this release.

## Environment and dependencies

Application configuration will contain the Supabase URL and publishable key.
These are intentionally public project identifiers; RLS provides data access
control. There is no `ADMIN_PASSWORD` or client-side administrator email list.
The administrator registry lives in Postgres and is provisioned privately.

Use npm and one committed lockfile. Prefer semantic HTML, CSS tokens and a
small component set. Add form validation, localization or test libraries only
where they reduce real complexity; avoid a large dashboard starter kit.
Record final versions and executable commands in the development guide when
the first scaffold is built.
