# Design guide

Accepted direction from [DDR-0002](decisions/ddr/0002-collectible-deck-themes.md).
The product's primary setting is a phone beside a card table. Scores, names
and the next save action deserve the strongest hierarchy.

## Direction and tokens

Heritage is the first-visit default. The native picker beside the language
switch offers Heritage, Astral, Botanica and Prism on every screen. On small
screens the layers icon opens the list. The selection applies immediately,
including to unsaved rounds. It stays in this browser under `tysiac.deck`.
If local storage is unavailable, the current page can still change themes.

Keep the palette and layout variations in `src/app/decks.css`. The shared
decks list and initial paint script live in `src/lib/themes.ts`. Reuse the
original vector artwork in `src/components/deck-art.tsx` for the two-way login
card, heading and score corners. Keep suit order consistent across the form,
scoreboard and table. Show a crown only for a sole leader. Other active
scores show the most recent non-voided change when one exists.

Heritage pairs carmine engraving with ivory paper. Astral uses a gold moon
on navy. Botanica uses italic headings, floral edges and a moth. Prism uses
a faceted tiger, cyan highlights and heavy Source Sans 3 throughout.

Implemented type: **Literata** for the wordmark and large totals, **Source Sans 3**
for forms, navigation and the score table. Self-host the needed Latin and
Latin Extended subsets with licenses retained; include Polish diacritics.
Use tabular numerals for comparable scores and system fallbacks until loaded.
Verify available files, numeral support and licenses during implementation.

Body text starts at 16px with 1.5 line height. Use a restrained scale of
14/16/20/28/40px; compact data labels stay at least 14px. A 4px spacing unit
with 8/12/16/24/32px gaps makes the score sheet dense without crowding controls.
Prose stays under approximately 70 characters per line.

## Welcome screen

Four aces fan out once behind the current deck back on the public welcome
screen. Use the final pose immediately for reduced motion. Keep the sign-in
link available throughout. Short landscape screens place the cards next to
the title. Keep this decoration away from score entry and player statistics.

## Layout options and choice

Option A is a familiar dashboard: stacked summary cards, chart, then game
links. It makes the main action compete with statistics. Option B puts the
unfinished score sheet first and moves player summaries to their own screen.
Choose B: the application opens where a card-table session can continue.

Desktop score sheet:

```text
+----------------------------------------------------------------+
| ♠ Tysiąc          Games  Players              Polski | Sign out  |
| Saturday game                        In progress               |
| Ana  108            Ben  -70            Chris  -20              |
|                                                                |
| Round      Ana      Ben      Chris     | Add round              |
| 1           67       33       -100      | Ana    [       ]       |
| 2           41     -103         80      | Ben    [       ]       |
| Total      108      -70        -20      | Chris  [       ]       |
|                                       | [Save round]           |
| [Finish game]                         |                        |
+----------------------------------------------------------------+
```

Phone score sheet:

```text
+-----------------------------------+
| ♠ Tysiąc      Polski       Menu    |
| Saturday game       In progress   |
| Ana 108    Ben -70    Chris -20    |
|                                   |
| Add round                         |
| Ana    [          ]               |
| Ben    [          ]               |
| Chris  [          ]               |
| [ Save round                    ] |
|                                   |
| Round   Ana    Ben   Chris        |
| 2        41   -103      80         |
| 1        67     33    -100         |
+-----------------------------------+
```

Wireframes use synthetic English labels to explain structure. Actual UI copy
comes from the selected language. Form labels and headings are left aligned;
table scores are right aligned. Recent rounds appear first, with stable round
numbers. Totals remain visible above the form. Do not force a 1000-point
progress bar to represent negative totals or scores above the target.

On small screens, stack participant inputs so four players remain usable.
Allow horizontal scrolling inside the score table only when needed; keep its
first column sticky and expose full names accessibly. The page itself must
not overflow. At larger widths, place round entry beside the history table.

## Interaction and states

- Use explicit labels for each player's input, with a large minus toggle and
  keypad-compatible input. Mobile keypads often omit a minus key; test this
  on iOS and Android. A blank form must not silently save zeroes.
- Saving disables duplicate submissions and keeps the entered values visible.
  Clear the form only after confirmation; focus the first field for the next
  round and announce a localized success message.
- Explain errors beside the field and focus the first invalid input. A failed
  save keeps the complete draft and offers retry/reconciliation.
- Use `role=status` for save feedback and accessible alerts for failures.
  Changes in a leader or a score must not depend on color or animation alone.
- Distinguish viewer, loading, empty, expired-session, offline, save-failure,
  completed, archived and unauthorized states. Never show invented live data.
- Keep a correction/void action next to its round. Confirm voiding, archiving,
  finishing below target and reopening completed games in plain language.

## Review against the brief

The first concept included a full-screen decorative card fan and a grid of
statistic tiles. Remove both: they delay score entry and consume phone space.
Keep the illustrations in the header and margins, clear of the score data.

Check at 360px, 768px and 1440px, plus 200% zoom. Aim for WCAG AA text contrast
and at least 44px main touch controls. Test keyboard order, visible focus,
screen-reader table headers, long Polish labels, negative/large numbers and
reduced motion. Verify contrast numerically rather than assuming these tokens
are accessible in every pairing. Avoid decorative continuous animation.

This planning pass uses the installed `frontend-design` skill and
[Anthropic's published design guidance](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md).
Before shipping, review screenshots with real layout states and simplify any
decoration that competes with the score sheet.
