# ADR-0001 — Next.js, Supabase and Vercel on free plans

**Status** — Accepted

**Maintainer decision and date** — 2026-12-21 — Accepted ADR-0001 — explicit maintainer approval of the five-record batch

## Context and choice

Recommend Next.js App Router with strict TypeScript, Supabase Postgres/Auth,
and Vercel Hobby. The maintainer has used this combination before. A relational
database suits players, rounds and derived statistics; shared persistence is
needed to resume games on another device.

Use a supported Node LTS, npm, pinned package versions and one lockfile. Select
exact current compatible versions when scaffolding, rather than inventing a
version set in a documentation-only repository. Develop with local Supabase;
use one separate production Free project and the supplied hosting subdomain.

Server-side reads/mutations use the authenticated user's session and a
publishable key, with database RLS. No service-role key in the application.
Use transactional operations, request IDs and revision checks for saved rounds.
Do not store editable totals or statistics. See [architecture](../../architecture.md)
and the [data model](../../data-model.md).

## Trade-offs and verification

A local-storage-only app would be simpler to host but does not reliably meet
cross-device resume or central administrator access. A separate custom backend
adds maintenance. Google login is possible but requires provider setup beyond
email/password; it is not necessary for the first release.

Free plans are adequate candidates, subject to actual account eligibility and
quotas. Supabase Free currently lists 500 MB and pauses inactive projects after
one week; Vercel Hobby is free within its limits. Record these operational
limits and verify the actual quote before provisioning.
[Supabase pricing](https://supabase.com/pricing),
[Vercel Hobby](https://vercel.com/docs/plans/hobby) (checked 2026-12-21).

Verify local migration reset, exact scoring, RLS denial cases, resume on two
devices and production smoke checks. Do not enable a paid plan to resolve a
free-tier limitation. Postgres data and versioned exports permit migration to
another host later; an application rollback does not revert database changes.
