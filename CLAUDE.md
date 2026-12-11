# Working on Skypiedia 2

Read `TESTS.md` before changing anything. Run `sh tests/run-all.sh` before and after every change.

Rules from Z (the owner):
1. One screen or feature at a time. Show a mockup and wait for Z's OK before building it.
2. Before each change, save the current version on a branch (`git branch before-<change> main && git push origin before-<change>`).
3. After building, test on a phone-sized (390×844) and desktop-sized (1440×900) screen: every button, back, refresh, inside pop-ups. Screenshots to Z. Z signs off.
4. After every change, re-run everything in `TESTS.md` and update it.
5. Never close a pop-up the user didn't ask to close; never lose their place. Back, refresh and swipe always go somewhere sensible.
6. Nothing deletes decks or lists without asking first.
7. When unsure, ask Z one short question.
8. Tests: every new thing gets plain checks in `tests/checks.mjs` (logic) or `tests/browser.cjs` (taps, back, refresh, pop-ups), written as sentences like "searching Rush returns more than 50 cards" or "tapping Done in the cost picker leaves the Add cards window open". Run ALL of them after every change with `sh tests/run-all.sh`. Nothing is finished until they all pass. Never weaken a check to make it pass. Tell Z what ran and what passed.
9. One file per screen in `src/screens/` (home.js, search.js, card.js, buylist.js, themes.js…), each registering itself in `SCREENS`. Shared helpers go in their own small files, not into a screen. Edit the lines that need changing; don't regenerate whole functions or files.

Hard limits:
- Never modify the old repo `lilzeemadeit/skypiedia` or its site.
- Browser storage keys are all `skypiedia2.*` (both apps share one web address while building).
- Don't hard-code the site's own address (it will move to Z's domain). Data files are read relative to the page.
- Supabase: only project "skypiedia" (ref `bqprvejfkspwboofazfh`). Never write to "Bounty Board". New tables need explicit `grant` to `anon` and `authenticated` as well as row security policies.
- Don't bring back v1's heavy "Tag to a Leader" or showing every TCGplayer-only art in search results. (Z deliberately approved a light version on 2026-12-09: "+ tag" under the name in the card window → the leader page's cards tab, with no search there. Keep it that light.)
- The engine (`src/engine.js`) is carried over from Skypiedia 1. Change its logic only on purpose, and keep `tests/engine-parity.mjs` passing (or update it with the reason).
- Plain words in the app, never jargon.
