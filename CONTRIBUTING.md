# Contributing to Tysiac Scorebook

Start with the problem and the expected result. A sentence is enough for a
small fix. Use a local request, an issue or a PR. One thread is enough.

Where external contributions are welcome, contributors may experiment
independently and submit proposals or PRs without prior assignment. Authors are responsible for their submissions,
including AI-assisted changes.
[Report vulnerabilities privately](SECURITY.md#reporting-a-vulnerability).

## Who decides

The maintainer decides what ships. For assigned work, use the highest
applicable level. No label or form is required.

| Change | Examples | Before implementing |
| --- | --- | --- |
| Routine | Restore agreed behavior, add tests, apply an existing pattern, refactor privately | Proceed within the assignment. No new record. |
| Significant | New behavior, defaults, dependencies, tooling, public contracts or design conventions | Get the maintainer's choice on the new part. Record it only if [durable](docs/decisions/README.md#when-to-write-a-record). |
| Sensitive | Permissions, credentials, data sharing, privacy, retention, signing, governance, licensing or release automation | Explain the specific change, risk, safeguards and rollback. Obtain explicit approval. Record lasting boundary or policy changes. |

A direct request authorizes the work it specifies. It never accepts a
decision document. When a record is needed, [ask for approval](docs/decisions/README.md#record-approval)
of the written proposal before relying on it. Feature approval never implies
permission to access credentials.

## Which instructions apply

The assignment sets scope. Current accepted decisions and policies constrain
it. If instructions conflict, flag the conflict and pause only the disputed
part. A replacement needs its own explicit acceptance before
[supersession](docs/decisions/README.md#record-lifecycle). Guides follow accepted decisions.
Plans, examples and research cannot authorize work.

## Definition of done

- Deliver the requested outcome in a focused diff. Include relevant tests
  and update affected documentation.
- Inspect the diff and new files. Run [applicable checks](docs/verification.md).
  Report results, skipped checks and remaining risks. Include denial and
  privacy checks for access changes.
- Hand off the result for maintainer review. A short summary is enough.
  Identify any independent review separately from the author's own checks.
  The maintainer reviews the final diff and controls merge and release.

For PRs, use a short-lived branch and focused commits with descriptive
subjects. Recheck affected behavior after revisions. Keep unrelated work
separate. For regressions, propose a focused fix or revert and identify
any lasting effects.

## Changing project rules

Follow the current rules while proposing a change. A lasting rule needs
a [GDR](docs/decisions/gdr/template.md) describing responsibilities and
effects on open work. Update affected instructions and templates together.
A clarification that preserves the rule needs no record.
