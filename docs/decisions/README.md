# Decision records

## When to write a record

Keep routine reasoning in the task or PR. Write a record when a decision
is costly to reverse, sets a precedent, changes direction, or has rationale
future contributors will need. Always record lasting changes to authority,
security boundaries or project rules. Reserve standalone research for
reusable findings. Otherwise cite evidence directly in the decision.

Choose the closest type. Add another record only when the second decision
matters on its own. Omit irrelevant template sections.

| Question | Record | What it establishes |
| --- | --- | --- |
| What should we build, for whom and why? | [Product Decision Record (PDR)](pdr/template.md) | User need, scope, trade-offs and observable success criteria |
| How should it look, read and respond to users? | [Design Decision Record (DDR)](ddr/template.md) | UI, UX and visual identity choices, rationale and accessibility checks |
| What does the evidence tell us? | [Research Decision Record (RDR)](rdr/template.md) | Findings, confidence, limitations and a conclusion |
| How should we implement it and why? | [Architecture Decision Record (ADR)](adr/template.md) | A technical choice, its alternatives, consequences and verification |
| Who may access what, and under which conditions? | [Security Decision Record (SDR)](sdr/template.md) | Trust boundaries, privacy constraints, safeguards and residual risks |
| How is the project run and who decides? | [Governance Decision Record (GDR)](gdr/template.md) | Roles, development process, contribution rules and project management |

## Record approval

1. **Ask in chat.** When a request suggests agreement with pending proposals,
   explain the connection. Group related records in one short list. Link
   each current document by ID and title. Ask which the maintainer accepts
   after reading. Keep background references outside the approval list.
2. **Wait for explicit acceptance.** One reply can name multiple IDs or
   unambiguously accept the exact list just presented (“I accept both”).
   General agreement, implementation requests, merges and silence never
   count. Leave omitted or ambiguous items pending. Ask again only about
   unclear items or materially revised text.
3. **Record each outcome.** Update each decided record and the index together.
   Use `YYYY-MM-DD — Accepted GDR-0001 — maintainer reply` as the format.
   Keep private messages out of the repository.
4. **Confirm in chat.** Always link each newly accepted document by ID and
   title. Identify any items from the list still pending or returned for
   edits. Acceptance applies only to the reviewed text.

## Record lifecycle

- Copy the template beside its series as `NNNN-short-title.md`. Use the next
  number in that series. Add the full ID and status here. Link useful context
  from the new record. Ordinary backlinks are optional.
- Decisions start **Proposed**. Only the maintainer can explicitly accept,
  reject or defer a record. Reopen deferred decisions as proposals.
- RDRs go from **Draft** to **Complete** when the author documents evidence,
  limitations and a conclusion. **Complete** describes the research only.
  It carries no maintainer approval or authority to implement.
- Preserve accepted reasoning. Replace an accepted decision or completed
  finding with a new record in that series. Once accepted or complete, mark
  the predecessor **Superseded**, link both ways and update affected guides.

## Records

All five initial records were explicitly accepted as the exact batch presented
in chat. Their planning context is retained as decision history; current
implementation and release evidence are in [release status](../release-status.md).

| ID | Status | Subject |
| --- | --- | --- |
| [PDR-0001](pdr/0001-first-milestone.md) | Accepted | Exact-point scorebook and first release scope |
| [ADR-0001](adr/0001-free-hosted-stack.md) | Accepted | Next.js, Supabase and Vercel on free plans |
| [DDR-0001](ddr/0001-score-sheet-on-felt.md) | Superseded | A score sheet on green felt |
| [DDR-0002](ddr/0002-collectible-deck-themes.md) | Accepted | Four collectible-deck themes |
| [SDR-0001](sdr/0001-single-administrator.md) | Superseded | One administrator with private initial access |
| [SDR-0002](sdr/0002-google-administrator-sign-in.md) | Accepted | Google sign-in for the existing administrator |
| [GDR-0001](gdr/0001-human-led-llm-development.md) | Accepted | Human decisions and focused LLM implementation |
