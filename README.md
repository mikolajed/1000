# Tysiac Scorebook

A small scorebook for games of Tysiąc. Record every point, continue an unfinished
game later, and see each player's history. One administrator manages the data.
The interface supports Polish and English, with Polish as the default.

**Live: [tysiac-scorebook.vercel.app](https://tysiac-scorebook.vercel.app)**

Implemented, deployed and verified on Supabase Free and Vercel Hobby. All five
initial decisions were explicitly accepted. See [release status](docs/release-status.md)
for observed checks and operating limits. The site is private; administrator
sign-in details are in the ignored owner-only `admin-access.local.json` file.
Repository documentation, code and commit messages use English.

## Features

- Record signed whole-number scores with no rounding to multiples of five.
- Save each complete round to the database and resume games across devices.
- Reuse player profiles and calculate statistics from recorded results.
- Correct mistakes without losing the previous values.
- Use a polished, mobile-friendly score sheet in Polish or English.
- Sign in with Google or the existing administrator password.
- Keep editing exclusive to one account and operate within free hosting plans.

Stack: Next.js, TypeScript, Supabase Postgres and Auth, Vercel Hobby.
The accepted rationale, costs and alternatives are in the
[architecture proposal](docs/decisions/adr/0001-free-hosted-stack.md).

## Start here

| Reader or task | Document |
| --- | --- |
| Maintainer reviewing what to build | [Project plan](docs/project-plan.md) |
| Maintainer reviewing decisions | [Decision index](docs/decisions/README.md) |
| LLM taking an assignment | [AGENTS.md](AGENTS.md), then [development guide](docs/development.md) |
| Product behavior and statistics | [Requirements](docs/requirements.md) |
| Visual design and screen layouts | [Design guide](docs/design.md) |
| Technical boundaries and data | [Architecture](docs/architecture.md), [data model](docs/data-model.md) |
| Using the application | [User guide](docs/usage.md) |
| Deploying and operating it | [Deployment guide](docs/deployment.md) |
| Checking changes | [Verification](docs/verification.md) |

## Check the documentation

Python 3 is the only dependency needed at this stage:

```sh
python3 scripts/check_docs.py
```

For application setup and working commands, use the
[development guide](docs/development.md). Development and tests use an isolated
local Supabase stack and synthetic data. Production is private to the single
administrator; players do not need login accounts.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

[Third-party notices](THIRD_PARTY_NOTICES.md)
