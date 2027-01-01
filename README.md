# Skypiedia 2

One Piece TCG deck builder, list keeper and card searcher, rebuilt screen by screen.
Skypiedia 1 (repo `skypiedia`) stays as it is; nothing here touches it.

## Layout
- `src/engine.js` — the engine carried over from Skypiedia 1: card data model, search and filters, legality, keywords, sorting, set release order, deck check, import, prices, art names. No screen code.
- `src/config.js` — storage keys (all `skypiedia2.*`), Supabase project, data file paths.
- `src/app.js` — app core and start-up. `src/screens/*.js` — one file per screen. `src/style.css` — styles.
- `src/data.js` — card data (3,031 cards, 5,215 versions), built by `tools/build_cards.py` from punk-records English plus `tools/extra-cards.json` (promos Bandai's own list leaves out).
- `src/build.py` — inlines everything into `index.html`. Run `python3 src/build.py` after any change in `src/`.
- `tools/prices.py` + `.github/workflows/prices.yml` — daily TCGplayer prices → `prices.json`, `extras.json`, `prices-report.txt`.
- `supabase/functions/card-img` — card picture relay, deployed to the Skypiedia 2 Supabase project.
- `TESTS.md` — the running checklist of finished screens and what was tested.

- `tools/update_cards.py` + `.github/workflows/cards.yml` — daily check for new cards. Rebuilds and publishes only if there are changes, no card went missing, and the plain checks pass. The legal and banned lists are still updated by hand.

## Checks
- `sh tests/run-all.sh` — runs everything below plus the browser checks. Nothing is finished until all pass.
- `node tests/checks.mjs` — plain checks, one sentence each.
- `node tests/browser.cjs` — opens the app at phone and desktop size.
- `node tests/engine-parity.mjs <path to a skypiedia 1 checkout>` — the engine gives the same answers as Skypiedia 1.
- `sh tests/static-checks.sh` — storage keys, no hard-coded site address, never the Bounty Board database.
