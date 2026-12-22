# DDR-0002 — Four collectible-deck themes

**Status** — Accepted

**Maintainer decision and date** — 2026-12-22 — Accepted DDR-0002 — maintainer reply, with Heritage as the default

## Design and intent

The maintainer finds the current theme too plain and requests four distinctive
themes inspired by collectible playing-card decks, with a visual review before
implementation. This record supersedes the single green-felt
direction in [DDR-0001](0001-score-sheet-on-felt.md).

Keep the recognizable scorebook, exact signed points and practical table-side
controls. Give each theme an original two-way card back, a distinct material,
display typography, score treatment and action styling.
Use the same sample game in every concept to make the comparison meaningful.

| Theme | Palette | Typography and composition | Distinctive motif |
| --- | --- | --- | --- |
| Heritage | Carmine `#73152B`, paper `#FFFCF5`, ink `#2C2025`, gold `#F3CE8D`, red `#A6273E` | Literata headings and totals, Source Sans 3 controls. Framed scores above a two-page ledger. | A king in profile with a sword, patterned cloak, fine engraving and interlaced curves |
| Astral | Midnight `#0E192F`, surface `#182945`, ivory `#FFF5DF`, foil `#EFCA81`, rose `#FFA2AD` | Light Literata numerals, Source Sans 3 controls. Open columns with a gold rule for the leader. | A crescent with a face set into a celestial chart, surrounded by constellations and orbital scales |
| Botanica | Sage `#E5EDDF`, forest `#113E32`, paper `#FFFDF3`, ink `#17392F`, berry `#9B2B51` | Italic Literata headings, Source Sans 3 controls. Curved opposite corners and botanical borders. | A moth with patterned wings, hand-drawn leaves, blush flowers and fine veins |
| Prism | Violet `#20143D`, surface `#302154`, frost `#FCF7FF`, cyan `#83F1E4`, coral `#FFACC3` | Heavy Source Sans 3 display and lighter controls. Cut corners and a cyan leader panel. | A symmetrical tiger in angular facets with split-color rays and sharp corner details |

The second review keeps the four directions and brings the artwork into the
score sheet. Give the main illustration room beside the game title. Repeat a
small detail in the corners, section dividers and save button. Keep artwork
clear of names, numbers and fields. On narrow screens, show one suit above
each name and put score entry before the history.

Use the same suit for a seat throughout the current game. Names remain the
primary identifier. A crown and a translated label mark a sole leader. Other
players show their signed change from the last round. Omit the crown for a tie.

Use **Heritage** as the default for new visitors, with all four choices
available in a compact theme picker beside language settings. Remember the
choice on the current device as a local visual preference. Do not add a
database table, account permission, network call or paid service for theming.


## Scope and prototype

The conversational preview is
an isolated mockup with synthetic names and scores, not an application route.
Selecting the deck name opens an enlarged card back for review. Returning to
the sheet preserves draft points. This preview interaction does not commit
the application to a separate gallery. Its simulated saves stay in memory.
No production styling, deployment, commit or push is part of this review.

Theme application covers login, games, score entry,
players, statistics and feedback. Theme names may stay as collection names;
controls and messages retain matching Polish/English translations and Polish
as the default. Keep the existing privacy and arithmetic boundaries.

## Review

The first review found enough variety across the decks but too little fine
detail. The small back in the corner left most of the sheet visually generic.
The revised design uses a mirrored illustration on each back and a single
upright portrait in the header. Avoid card fans covering content, continuous
animation and decorative texture under table values.

Use original illustrations rather than Bicycle logos or copied deck artwork.
The collectible-deck reference includes the cosmic character of
[Bicycle Stargazer](https://de.bicyclecards.com/produkt/bicycle-stargazer/) and
the contrasting color of
[Bicycle Cybercity](https://de.bicyclecards.com/produkt/bicycle-cyberpunk-cybercity/).
The theme designs and names above are original proposals.

Review every concept at desktop and 360px, keyboard focus, negative values,
Polish diacritics, both languages, restrained ornament and clear save feedback.
Before implementation can ship, verify actual contrast pairs, four-player and
long-name cases, loading/error/disabled states and reduced motion. A mockup is
not evidence that the full themed application is implemented or accessible.

Author checks covered all four layouts at 320, 360, 768 and 1024 CSS pixels
without horizontal overflow in the direct preview. The embedded preview
rejected an empty round and added 0, 100 and −17 to produce 351, 387 and −60
in all four themes. Both languages, returning from an enlarged card with a
draft, keyboard submission and a change of leader were exercised. Primary,
secondary and negative text on the paper swatches each measured at least
6:1. Input borders against paper measured at least 3.5:1. These are sample
token checks, not a full accessibility audit.
