# Skypiedia 2 — running test checklist

Run every check after each change: `sh tests/run-all.sh` (build, plain checks, engine vs Skypiedia 1, safety, browser at phone + desktop). Nothing is finished until all pass.
The checks themselves live in `tests/checks.mjs` and `tests/browser.cjs`; this file is the human-readable record.

## Latest full run
2026-12-09: ALL CHECKS PASS — 49/49 plain checks, 1,051/1,051 engine-vs-v1, safety, 12/12 browser (phone + desktop).

Re-run every line after each change. Sizes: **phone 390×844**, **desktop 1440×900**.
Mark each run with the date. A screen is "finished" only after Z signs it off.

## Always (every change)
| Check | How | Last run | Result |
|---|---|---|---|
| Engine matches Skypiedia 1 | `node tests/engine-parity.mjs ../skypiedia` | 2026-12-09 | ✓ 1,051 of 1,051 |
| Storage keys are all `skypiedia2.*`, no hard-coded site address, no Bounty Board | `sh tests/static-checks.sh` | 2026-12-09 | ✓ |
| Page loads with no console errors (phone + desktop) | open the site (local file until Pages is on) | 2026-12-09 | ✓ local, phone + desktop |
| Skypiedia 1 data untouched: v2 writes no `skypiedia.*` keys | browser storage | 2026-12-09 | ✓ placeholder writes no keys at all |

## Engine (set up 2026-12-09)
| Check | Last run | Result |
|---|---|---|
| 2,969 cards, 5,119 versions, 62 sets load | 2026-12-09 | ✓ |
| 240 random searches (colors, cost, power, counter, legal, typed shortcuts) give the same cards in the same order as v1, for all 4 sorts | 2026-12-09 | ✓ |
| Typed shortcuts change the search the same way, and reject the same words | 2026-12-09 | ✓ |
| "Reads as" summaries match | 2026-12-09 | ✓ |
| Search-bar suggestions match | 2026-12-09 | ✓ |
| Adding to a deck hides Leaders | 2026-12-09 | ✓ |
| Set release order (Newest sort) matches | 2026-12-09 | ✓ |
| Deck legality check (50 cards, 4 copies, Leader colors, banned, banned pairs) matches on 80 random decks | 2026-12-09 | ✓ |
| Card pictures load through the Skypiedia 2 relay | — | — |
| prices.json / extras.json load from next to the page | — | — |

## Finished screens
_None yet. Each screen gets its own section here: buttons, back, refresh, pop-ups, phone and desktop._
