# Security and privacy

## Reporting a vulnerability

Keep vulnerabilities out of public issues and PRs. If no private reporting
channel is listed, request one from the maintainer without disclosing details.
Use synthetic examples. Never share real credentials or private data.

## Development

Use isolated test environments with synthetic inputs. Keep secrets and
personal data out of prompts, commits, logs, screenshots and fixtures.
Obtain [specific approval](CONTRIBUTING.md#who-decides) before changing
access, data flows or retention. Use an [SDR](docs/decisions/sdr/template.md)
for lasting changes to trust boundaries. Test both allowed and denied
behavior and explain how to revoke access.

## Application boundary

The accepted boundary is one Supabase Auth administrator, private reads and
database-enforced authorization. See
[SDR-0002](docs/decisions/sdr/0002-google-administrator-sign-in.md) and the
[access matrix](docs/data-model.md#access-matrix). Verified server/database
checks are in [release status](docs/release-status.md). Public visibility
would require a new maintainer choice.

Use provider-managed authentication and the user's session. Never implement
a client-visible shared administrator password or expose a service-role key.
The administrator registry must not be writable by application identities.
Round history must not be rewritable through normal application access.

Store local credentials in ignored environment files and hosting credentials
in provider secret storage. `.gitignore` also excludes local operator notes
and private `backups/` exports. An ignored file is not a substitute for checking
what enters Git, logs, screenshots or a prompt.

An authentication change must include positive and negative checks at both
server and database boundaries. Verify account recovery before real use and
verify revocation with an existing session, not only after signing out.
