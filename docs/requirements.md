# Product requirements

Implemented behavior following accepted [PDR-0001](decisions/pdr/0001-first-milestone.md).
Observed verification is in [release status](release-status.md).

## People and navigation

The administrator records games. A player is a reusable named profile, not a
login account. A viewer can read only if public access is explicitly approved.
The accepted access mode is private.

Signed-out visitors open a localized welcome screen at `/pl` or `/en`.
It shows the selected deck and links to login without loading scorebook data.
Direct login and private page links retain their existing behavior.

Main screens are games, a game's score sheet, players, a player's statistics,
and login. The signed-in home screen prioritizes unfinished games and a clear new-game
action. Archived games remain accessible in a separate filter.

## Scoring contract

1. A round contains exactly one signed integer delta for every game participant.
   Explicit zero is valid; a blank field is missing data, not zero.
2. Save values exactly. `67` remains `67`; `-103` remains `-103`. No rounding
   to five, tens or any other increment occurs in storage or score displays.
3. Reject fractions, exponential notation, invalid text, missing players,
   duplicates and values outside the database integer range. Never silently
   truncate using `parseInt`, coerce a blank to zero or clamp a value.
4. Accept positive, zero and negative points. Do not enforce a fixed round sum:
   manually entered values already include declarations and house rules.
5. A total is the sum of that player's scores in non-voided saved rounds.
   All-zero games start at zero. Store scores, not editable cumulative totals.
6. Save a round atomically. Partial player scores must never appear as a round.
   An idempotency key prevents duplicate rounds when a save is retried.
7. Announce success only after database confirmation. Preserve the form on
   failure. When the result of a network request is unknown, reconcile using
   the original idempotency key before offering a new submission.

## Game lifecycle and corrections

- Create a game with 2–4 distinct existing or newly created players; default
  three. Lock the participant list and seat order after creation.
- Default target: 1000. Reaching it shows a finish prompt, never silently ends
  the game. Explicitly finishing below target requires confirmation.
- New games are `in_progress`. Closing the browser needs no pause command:
  the last saved round is the resume point, on any authorized device.
- Complete a game only after at least one non-voided round. Rank by exact
  final total. A unique maximum wins; equal maximum totals produce a draw
  with no winner. The operator can instead keep playing.
- Completed games are read-only. Reopen one explicitly before changing scores;
  it immediately stops contributing to completed-game statistics.
- Correct a saved round or void an accidental one. Capture previous values,
  actor and time in the same transaction. Voided rounds stay visible, do not
  count, and retain their round number. New rounds use a new number.
- Archive accidental or abandoned games rather than hard-delete them. Archived
  games retain history and do not count in statistics. Restoring one returns
  it to `in_progress`; completing it again recomputes results.
- Player names are 1–40 trimmed characters. Warn about duplicate names without
  automatically merging identities. Archive unused players to hide them from
  new-game selection; preserve their histories. Allow rename, not hard delete.
- Preserve old game's player labels as name snapshots. Statistics follow the
  stable player ID even after renaming.

## Player statistics

All-time statistics include only completed, non-archived games and their
non-voided rounds. Show the completed-game count so small samples are clear.

| Statistic | Definition |
| --- | --- |
| Games played | Count of completed games the player participated in |
| Wins | Completed games where the player is the unique highest scorer |
| Draws | Completed games where the player shares the highest score |
| Win rate | Wins / completed games × 100; display a dash when there are none |
| Total points | Sum of the player's final totals across completed games |
| Average final score | Total points / completed games; dash for an empty sample |
| Best final score | Maximum completed-game total; may be negative |
| Best round | Maximum eligible single-round delta; may be negative |
| Recent games | Completed games ordered by completion time |

Format averages and percentages to one decimal when needed. This is display
formatting for statistics only; game scores and totals remain exact integers.
Derive winners and statistics from source scores rather than persisting a
second mutable counter. A correction followed by completion must refresh them.

## Language and access

Use `/pl/...` and `/en/...` routes. The root redirects to the remembered choice
or Polish when no preference exists, irrespective of browser language. An
explicit language URL wins over a remembered preference. Switching language
keeps the same game/player and preserves unsaved input or asks before loss.

Translate navigation, forms, validation, empty/error states, accessibility
labels, status text, dates and number formatting. Keep player names and notes
as entered. Set the document language appropriately. Localization must not
change numeric values or database enum values.

The language selector is text labeled `Polski` / `English`, not country flags.
Only the administrator sees editing actions, and every server/database write
must independently enforce the same authorization.

## Concrete acceptance examples

| Scenario | Expected result |
| --- | --- |
| Round 1: A `67`, B `33`, C `-100`; round 2: A `41`, B `-103`, C `80` | Totals A `108`, B `-70`, C `-20` |
| Correct A's first score from `67` to `66` | A becomes `107`; original `67` is retained in history |
| Void round 2 after that correction | Totals A `66`, B `33`, C `-100` |
| Save the same round twice with one request key | Exactly one saved round |
| Finish tied at A `1000`, B `1000`, C `800` | Completed draw; A/B draw counts increase, no win is awarded |
| Only completed totals for a player are `-40` and `-10` | Best final score is `-10`, not zero |
| Reload another device after a confirmed save | Same participants, rounds and exact totals |
| Open the application for the first time | Polish interface |
| Attempt a write while signed out or signed in as another user | Rejected; no database changes |
