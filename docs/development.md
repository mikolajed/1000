# Development guide

Read [AGENTS.md](../AGENTS.md) first. All five initial [decisions](decisions/README.md)
were explicitly accepted. The maintainer owns new product and access choices;
routine implementation proceeds within the assignment. See [release status](release-status.md)
for observed checks and deployment details.

## Install

Use Node.js 24 LTS, npm 11, Python 3 and Docker Desktop. Versions are pinned in
`.nvmrc`, `package.json`, the npm lockfile and `requirements-test.txt`.

```sh
nvm use
npm ci
python3 -m venv .venv
.venv/bin/pip install -r requirements-test.txt
.venv/bin/python -m playwright install chromium
```

Read relevant installed Next.js guides in `node_modules/next/dist/docs/`
before changing framework code. The CLI maintains its own instructions at
the end of AGENTS.md; preserve them.

## Run locally

Start Docker, then run:

```sh
npx supabase start -x realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
npm run test:db
npm run dev
```

Open `http://127.0.0.1:3000`. Polish is the default. The database test script
is deliberately local-only: it creates synthetic users/players, registers its
test administrator, verifies access and persistence, writes ignored
`scripts/test-fixtures.local.json`, and configures `.env.local` with the local
API URL and publishable key. Use this isolated stack for development, not as
the only copy of real games. Browser tests use the ignored synthetic fixture.

No service-role key or administrator password belongs in the Next.js environment.
`.env.example` lists the two public variables and server-only canonical
`APP_ORIGIN`. Use `http://127.0.0.1:3000` locally; production requires HTTPS.
Google credentials belong only in Supabase provider configuration; see
[Google setup](google-sign-in.md). `.env.production.local` is an
ignored operator file. Vercel linking can rewrite `.env.local`; restore the
local Supabase settings before continuing development. Keep all operator
files and credentials out of prompts and logs.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local Next.js server |
| `npm run lint` | Project ESLint checks; excludes installed browser/Python tools |
| `npm run typecheck` | Strict TypeScript checks |
| `npm test` | Exact scoring, statistics and authentication tests |
| `npm run test:db` | Local transaction, RLS, integrity, conflict and revocation tests |
| `npm run test:e2e` | Python Playwright flow; requires the local app and fixture |
| `node scripts/test-restore.mjs` | Rolled-back local restore verification after the browser export check |
| `npm run db:types` | Generate and format database types from local Supabase |
| `npm run build` | Production build; stop dev first because both use `.next` |
| `npm run start` | Serve the built production app locally |
| `python3 scripts/check_docs.py` | Documentation links and record consistency |

Use the pinned `npx prettier --write` formatter on changed supported files.
Screenshots and test exports go in ignored `artifacts/`, using synthetic data.

## Source map

| Location | Responsibility |
| --- | --- |
| `src/app/[locale]` | Bilingual routes, backup endpoint and loading/error states |
| `src/components` | Score sheet, forms, navigation and feedback |
| `src/messages/index.ts` | Matching Polish/English keys and formatting |
| `src/lib/domain/scoring.ts` | Pure exact-score totals, outcomes and statistics |
| `src/lib/actions.ts` | Validated and authorized Server Actions |
| `src/lib/auth.ts` | Verified identity, live administrator check, private reads |
| `src/lib/supabase/server.ts`, `src/proxy.ts` | Cookie-based Supabase integration |
| `src/lib/database.types.ts` | Generated schema and RPC signatures |
| `supabase/migrations` | Schema, RLS, triggers, RPCs and indexes |
| `scripts` | Local verification and explicit operator helpers |

## Database workflow

Inspect the intended project, schema and migration history. Iterate locally
with synthetic data. Discover commands through `--help`; CLI 3 defaults to
local targets and requires explicit `--remote=<ref>` for hosted targets.
Create files with `npx supabase migration new <name>`, inspect SQL, apply locally
with `npx supabase migration up`, regenerate types, and run relevant checks.
`npx supabase db reset --no-seed` rebuilds and clears local development data.
Never use a production reset as a shortcut.

Hosted DDL uses the migration workflow. If the connector assigns a timestamp,
align source filenames and local history with its reported version through
the CLI history-repair command. Verify local and hosted lists match. Do not
edit an applied migration to introduce a new schema change.

## Task handoff

State the outcome, accepted decisions, affected files and meaningful checks.
Keep exact arithmetic in the domain layer; do not persist mutable totals or
win counters. Deliver persistence, permissions, both translations and failure
states in each slice. Preserve unrelated work and report observed results.
New branches use `codex/`; PRs default to drafts. Local work does not imply
permission to commit/push. Deployment is authorized within private access
and the $0 budget; paid resources require separate consent.
