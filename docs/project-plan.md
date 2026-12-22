# Project plan

This plan preceded implementation. The maintainer explicitly accepted all five
initial records in the [decision index](decisions/README.md), then authorized
implementation and free deployment. See [release status](release-status.md)
for the current delivery state and verification. The later accepted
[SDR-0002](decisions/sdr/0002-google-administrator-sign-in.md) adds Google for
the same administrator with password fallback. The tables below retain the
initial planning context.

## Brief and recommendations

| User requirement | Proposed response |
| --- | --- |
| Simple score entry | Enter the final score delta for each player in a round |
| Precision of one point | Signed integers throughout; never round scores |
| Continue games later | Persist each saved round; list unfinished games |
| Statistics per player | Stable player identities, game history and derived statistics |
| Attractive application | Four collectible-deck themes with Heritage as default, designed for phone use at the table |
| One person can edit | One Supabase email/password account, authorized by its user ID |
| Free with little data | Supabase Free, Vercel Hobby and the supplied hosting subdomain |
| LLM implementation, human decisions | Short agent instructions, task handoffs and explicit decision records |
| English project; bilingual UI | English documentation/code, Polish default UI and English switch |

The email supplied in the brief will be used privately for account setup. It
will not be copied into tracked documentation or application source.

## Decisions to review

These rows capture the accepted initial defaults. Automatic house-rule
calculation remains outside the release; the operator enters final points.

| Question | Recommendation | Effect if changed |
| --- | --- | --- |
| What does the operator enter? | Final signed points per player | Automatic contract scoring adds a rules engine and more tests |
| How many players? | Support 2–4; preselect three | The score sheet and validation must use the chosen participant count |
| When does a game end? | Target 1000 as a hint; administrator finishes explicitly | Automatic finishing requires confirmed house rules |
| What happens at a tie? | Completed game is a draw; continuing play remains possible | Winner and win-rate definitions change |
| Beczka, declarations, penalties? | Include their effects in manually entered points | Do not enforce unconfirmed regional rules |
| Who can read? | Keep private until visibility is confirmed | Public reading needs explicit publication rules and RLS changes |
| How does the administrator log in? | Email and password through Supabase Auth | Google is an optional later provider; it needs Google-side configuration |

The maintainer accepted this default scope through the five-record batch:
manual final-point entry, 2–4 players, explicit completion, draws and private
access. Future changes require a new maintainer choice where material.

## Delivery order

| Phase | Deliverable | Exit condition |
| --- | --- | --- |
| 0. Plan | This handbook and linked proposals | Maintainer reviews pending choices |
| 1. Foundation | Next.js shell, translations, tokens and local Supabase | Polish default, language switch, reproducible local setup |
| 2. First working flow | Login, players, game creation, round entry and resume | Exact scores survive reload and a second-device login; unauthorized requests fail |
| 3. Complete scorebook | Corrections, voiding, completion, reopening and statistics | Totals, winners and statistics update together after corrections |
| 4. Release preparation | JSON backup export, accessibility and mobile review | Checks in the verification guide pass on synthetic data |
| 5. Deploy | Free-plan database and Vercel deployment | Production smoke checks pass; working URL and operating notes recorded |

Each phase is an outcome, not a calendar estimate. Implement one verified
vertical slice at a time rather than parallel screen-only mockups.

## First implementation assignment

After the relevant proposals are accepted, build a local slice that lets the
administrator sign in, create three player profiles, start a game, record
`67`, `33`, `-100`, and reload the saved score sheet. Include database access
policies, loading/error states, and Polish/English copy in the same slice.
Defer charts, decorative motion and additional login providers.

## Outside the first release

Multiplayer editing, player accounts, live synchronization, automatic bidding
or meld calculations, offline synchronization, native apps, tournaments,
social features, paid services and bulk import are outside the proposed MVP.
An interruption in connectivity must never look like a successful save.

## Release prerequisites

- Confirm the pending decisions and house-rule assumptions.
- Identify a Supabase organization with a free project slot and a Vercel Hobby
  account; verify the actual quoted cost before creating resources.
- Provision the single administrator through the provider dashboard using
  private account details. Never request a password in chat.
- Implement and verify the application before provisioning production data.
- Follow the [deployment runbook](deployment.md), including the rollback and
  backup steps. Publishing was requested in the brief; ask again only if scope,
  permissions or costs require a new decision.
