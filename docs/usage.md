# User guide

This guide describes the implemented application. See [release status](release-status.md)
for the production address and verification results.
Polish is the default; `English` switches to English and remembers the choice.

## Choose a deck

Use the layers icon beside the language switch on the sign-in page or in
the header. Select Heritage (default), Astral, Botanica or Prism. You can
switch while entering a round without losing the numbers. The preference
stays in this browser, so choose a deck separately on each device.

The same suit identifies a seat across the sheet. A crown marks the sole
leader. The other active players show their score change in the latest
non-voided round.

## Sign in

Open the application and choose `Zaloguj się` / `Sign in` below the cards.
The Tysiąc wordmark on the login screen returns to the welcome screen.
An administrator already signed in goes straight to the games list.

Choose `Zaloguj się przez Google` / `Sign in with Google`, then select the
Google account linked to the existing administrator.
Email and the privately configured password remain available as a fallback.
There is no public registration. Player profiles do not need email addresses
or accounts.

The site is private, as accepted in
[SDR-0002](decisions/sdr/0002-google-administrator-sign-in.md). A successful
Google login alone does not unlock data or editing; the account must match the
existing administrator registry. Sign out on shared devices.

## Start a game

1. Choose `Nowa gra` / `New game`.
2. Select 2–4 distinct players, normally three. Add a profile if needed.
3. Check their order and the target, normally 1000, then choose
   `Rozpocznij grę` / `Start game`.

Player order stays fixed for that game. The score sheet starts at zero.

## Save a round

Enter each player's final points for the round, including penalties. For
example, `67`, `33`, `-100`. Use the minus toggle if the phone keyboard does
not show a minus sign. Enter `0` explicitly for a zero score.

Choose `Zapisz rozdanie` / `Save round`. Wait for `Zapisano rozdanie` /
`Round saved` before entering the next round. The application adds exact
integers: it never changes `67` to `65` or `70`.

The scorebook does not calculate declarations, melds or beczka rules. Include
their final effect in the points you enter. Blank and fractional inputs cannot
be saved. If the connection fails, keep the page open and use its retry/check
status action; do not enter the same round as a new one.

## Continue or correct a game

Open `Rozgrywki` / `Games` and find an unfinished game. Its saved participants,
rounds and totals are available after login, including on another device.
Leaving the page pauses play naturally; only confirmed rounds are saved.
Unsaved form values are not a cross-device backup.

Choose a round's `Edytuj` / `Edit` action to correct points. Choose
`Unieważnij rozdanie` / `Void round` for an accidental round. Voided rounds
stay visible in history and stop contributing to totals. Corrections preserve
the previous saved values in history.

## Finish, reopen or archive

At the target the application offers `Zakończ grę` / `Finish game`; finishing
is explicit. The highest exact total wins. Tied highest totals are recorded as
a draw, or you can keep playing to resolve the tie.

A completed game contributes to player statistics. Use `Wznów grę` /
`Reopen game` before changing it; its statistics return when completed again.
Archive an accidental or abandoned game to keep it out of the active list
and statistics while retaining its history.

## Player statistics and backup

Open `Gracze` / `Players`, then choose a person to see games played, wins,
draws, win rate, total points, best score and recent completed games.
Unfinished and archived games are excluded. An empty sample shows a dash
for unavailable averages and rates. A player's name can change without
splitting the profile's statistics.

Use the administrator-only `Pobierz kopię danych` / `Download data backup`
action periodically, especially after a session. Store the JSON file privately.
It is a data export, not an automatic restore button. The operator restore
procedure is described in the [deployment guide](deployment.md).

If the database has been paused by the free hosting plan, ask the deployment
operator to restore it in Supabase. An outage must appear as an error rather
than an empty scorebook or a successful save.
