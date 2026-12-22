# Data model

The implemented schema is versioned in `supabase/migrations`. Read
[architecture](architecture.md) and [requirements](requirements.md) before changing it.

All IDs are UUIDs except natural composite keys. Timestamps are `timestamptz`
in UTC, formatted in the selected language with a consistent Europe/Warsaw
time zone. Explicit foreign keys, covering FK indexes and restrictive deletion
protect the relationships.

| Table | Important fields | Invariants |
| --- | --- | --- |
| `app_admin` | `singleton`, `user_id` → Auth user | At most one row, singleton key fixed to true; no application writes |
| `players` | `id`, `name`, `archived_at`, `created_at` | Trimmed name 1–40 characters; identity independent of name |
| `games` | `id`, `status`, `target_score`, `revision`, `create_request_id`, `created_at`, `completed_at` | Status `in_progress`, `completed` or `archived`; target positive; unique creation request |
| `game_players` | `game_id`, `player_id`, `seat`, `name_snapshot` | PK game/player, unique game/seat; 2–4 participants; immutable roster |
| `rounds` | `id`, `game_id`, `number`, `request_id`, `revision`, `created_at`, `voided_at` | Unique game/number and request ID; number positive and never reused |
| `round_scores` | `round_id`, `game_id`, `player_id`, `points` | PK round/player; exactly one score per participant; signed Postgres integer |
| `round_revisions` | `id`, `round_id`, `request_id`, `action`, `before_scores`, `after_scores`, `actor_id`, `created_at` | Append-only history for create/correct/void; unique operation request |

Use composite foreign keys to ensure a score's round and participant belong
to the same game. Include the required composite uniqueness on referenced
round keys. Validate round completeness and participant count at transaction
commit, so a partially written round cannot survive a direct API write.
Change a roster by creating a new game, not by rewriting historical membership.

## Source of truth

`round_scores.points` is a final delta, not raw card points, a declaration or
a cumulative total. Keep the entered signed integer exactly as submitted.
Voiding a round marks it and retains its scores. Corrections record previous
and new maps in the same transaction as the update. Historical revisions do
not contribute to totals.

Do not persist editable player totals, wins or average scores. Derive a game's
totals from its current non-voided rounds and derive its outcome when completed.
When a game is reopened, clear `completed_at`; when completed again, set a new
completion time. Archive clears completion eligibility and restoration returns
the game to `in_progress`. These transitions also increment its revision.

Use integer validation for per-round scores. Postgres sums integers to a wider
type; the TypeScript mapping must preserve exact totals and reject values
outside `Number.isSafeInteger` range rather than silently losing precision.
Average/percentage formatting is separate from integer score arithmetic.

## Access matrix

This matrix describes the accepted **private** mode. Public reading would
require a new maintainer decision and reviewed policy changes.

| Data or operation | Signed out | Other signed-in user | Administrator | Trusted provisioning operator |
| --- | --- | --- | --- | --- |
| Game/player/score reads | Deny | Deny | Allow | Allow |
| Valid game/player mutations | Deny | Deny | Allow | Allow |
| Round history reads | Deny | Deny | Allow | Allow |
| Rewrite/delete history | Deny | Deny | Deny | Only an explicit recovery procedure |
| Read administrator registry | Deny | Own matching row only | Own row | Allow |
| Change administrator registry | Deny | Deny | Deny | Allow |

Policies on game tables check the current `auth.uid()` against `app_admin`.
Registry SELECT access is restricted to that same user ID; ordinary users
cannot add themselves or inspect other identities. Prefer this live database
check to editable user metadata or stale role claims. Removing the registry
entry denies subsequent data operations even if an access token still exists.

Enable RLS on every exposed table and explicitly grant only necessary role
and function privileges. Include SELECT policies needed by authorized UPDATEs
and matching `USING`/`WITH CHECK` restrictions. Audit constraints and triggers
under the authenticated role, not just a privileged SQL console.

## Backup shape

The administrator-only JSON export contains a `schemaVersion`, `exportedAt`,
players, games, game participants, rounds, scores and revisions. It excludes
Auth users, the administrator registry, sessions and keys. Preserve IDs and
timestamps so a future trusted restore can recover relationships.

Store exports privately outside Git (`backups/` is ignored). Restore into an
isolated test database first and compare source row counts and derived totals.
The release provides export; automated import UI is deferred. The staging-only
`scripts/restore-backup.mjs` refuses non-empty targets and preserves Auth foreign
keys. Original history actor IDs must still exist. Moving to a new Auth project
requires a reviewed identity mapping, not a blind import.
