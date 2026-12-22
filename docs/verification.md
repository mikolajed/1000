# Verification

Choose checks that prove the changed behavior. Follow the
[definition of done](../CONTRIBUTING.md#definition-of-done). All fixtures use
synthetic people and isolated data, never real account details.

## Available now

```sh
python3 scripts/check_docs.py
git diff --check
git status --short
```

The Python checker validates relative Markdown links/headings, the six record
templates, IDs, statuses and decision-entry format. It cannot verify maintainer
consent, external link availability or the correctness of a proposed design.
Inspect new/untracked files as well as tracked diffs.

Executable checks are listed in the [development guide](development.md#commands).
Observed results are in [release status](release-status.md). Never claim an
unrun check passed. Run browser checks against local synthetic data; production
smoke records must be clearly marked and archived afterwards.

## Domain checks

- Exact signed addition using the examples in [requirements](requirements.md#concrete-acceptance-examples).
- Explicit zero versus blank, fractional/malformed inputs and range boundaries.
- Correct/void a round and recompute all later totals without rounding.
- Zero games, one game, draws, only-negative scores and a reopened game in
  statistics; verify denominators and empty states.
- Finishing below target, reaching/exceeding 1000 and tied completion.

These are meaningful tests of the scoring contract; avoid snapshots that
merely repeat component implementation details.

## Database checks

Test against an isolated database reset from migrations. Execute requests as
`anon`, an unrelated authenticated user and the real test administrator, not
only through a privileged SQL console.

- Both unauthorized identities fail reads in private mode and every mutation.
- Administrator succeeds on intended operations, including UPDATEs requiring
  SELECT access; cannot self-edit the administrator registry or rewrite history.
- Direct table/API calls cannot create mismatched participants, partial rounds,
  duplicate request IDs or illegal edits to completed games.
- An intentional failure during a round transaction leaves no partial rows.
- Concurrent saves preserve unique round numbers; a stale revision produces a
  reviewable conflict. Retrying a timed-out request creates one round only.
- Removing administrator registration denies subsequent requests even if the
  session token has not expired. Signout and session expiry behave correctly.
- Exposed views/functions preserve RLS. Review advisors, grants and policies
  after each schema change and regenerate TypeScript types.

## Browser and release checks

Cover login → players → new game → save → reload → correction → completion →
player statistics, and reopen/void/archive separately where state changes matter.
Verify a second browser context sees committed data after refresh. Preserve
drafts on validation, network failure and session expiry. Show no success when
the server outcome is unknown.

Review Polish and English at 360px, 768px and 1440px plus 200% zoom. Check
keyboard focus, table semantics, contrast, long names, negative totals, four
players, reduced motion and a mobile minus-entry path. Keep screenshots only
with synthetic data. Language switching must preserve context and unsaved work.

On the welcome screen, compare the top and bottom pixel rows of a full-page
screenshot with the deck's `--coat` color. Check the corners as well as the
center. Matching only the computed document and body colors misses a visible
seam where the grain and gradient meet the browser controls. Verify the
transition in Safari with the toolbar visible when an iPhone is available.

For local exploratory checks, apply the `webapp-testing` skill using native
Python Playwright scripts. Run its server helper with `--help` before use;
inspect the rendered page after it has settled, discover descriptive selectors,
then perform actions. Capture screenshots and browser errors, launch Chromium
headlessly and close it after the check. Keep these exploratory scripts separate
from any committed test harness unless they provide lasting coverage. No
browser check can run before the application/server exists.

Run the production build and the [production smoke checks](deployment.md#production-smoke-checks).
Verify the JSON export and a staging restore against source counts and totals
before relying on the backup. Report observed results, skipped checks and
remaining limitations without equating a build with end-to-end verification.
