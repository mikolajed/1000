# PDR-0001 — Exact-point scorebook and first release scope

**Status** — Accepted

**Maintainer decision and date** — 2026-12-21 — Accepted PDR-0001 — explicit maintainer approval of the five-record batch

## User need

A small group needs to record Tysiąc results without paper arithmetic, resume
unfinished games and see consistent statistics for the same people. The
maintainer requests a polished bilingual application, free hosting and sole
editing access. LLMs will implement it; the maintainer will make decisions.

## Proposed scope

Build a mobile-first scorebook, not an automatic card-game rules engine. Enter
each player's final signed points per round. Persist rounds atomically, derive
totals without rounding, and resume the same game across devices.

Proposed defaults: 2–4 players (three preselected), target 1000 as guidance,
explicit completion, and tied highest totals treated as a draw. House-rule
effects are entered manually. These defaults await confirmation; the brief
already requires exact integer scores, resume, statistics and one editor.

Include stable player profiles, correction/void history, completion/reopening,
archiving and an administrator-only JSON export. Derive statistics only from
completed games. Polish is the default UI language, English is selectable;
code and project documentation are English. See [requirements](../../requirements.md)
for the precise statistics and examples.

Exclude automatic declarations/meld calculations, multiplayer editing, player
accounts, offline synchronization and tournaments. Accept extra history/export
work to protect persisted results; defer richer charts until the core works.

## Success criteria

- `67 + 41 = 108` and `33 + (-103) = -70`, everywhere in the saved game.
- Every round is complete, idempotent and recoverable after a confirmed save.
- Resume on a second device using the same account.
- Corrections/voiding and completion/reopening update totals and statistics.
- Signed-out and unrelated accounts cannot write; private reads are denied
  unless the maintainer separately approves public visibility.
- The whole core flow works in Polish/English at phone and desktop widths.
- Hosting remains within verified $0 plans, with documented inactivity limits.

## Delivery and open questions

The current assignment delivers the [plan](../../project-plan.md) and handbook
before implementation. Review score-entry preference, player count, house rules
and visibility before building. The written proposal is not accepted merely
because it reflects the brief. The maintainer can accept it or request edits.
