# The test version

Since 2027-01-01 the real site is built from the same source (Z: "publish the test version"). New work still goes here first.
The real site as it was before that is the branch `before-go-live-2027-01-01`. To put a new version on the real site: merge this
branch into `main`, build both (`src/build.py` and `src/build.py --test`), run every check, push.

A second copy of the app that Z tries on their phone before anything replaces the real site.

- **Source:** the branch `claude/project-thread-1285u2`. The real site stays on `main`, unchanged.
- **Address:** the `test/` folder on `main` (the site's own address + `test/`). Only the built page goes there.
- **Saved data:** its own keys (`skypiedia2.test.*`). It starts with a copy of the real decks and only ever reads them. Sign-in is off.
- **Prices:** read from the real site's folder (`../prices.json`), so they stay fresh.

## Building and putting it up

    python3 src/build.py --test        # makes test/index.html + test/version.json
    sh tools/publish-test.sh           # runs the test version's checks, then puts only the test/ folder on main

One thread (the one that owns the test version) puts it up, so two builds never cross.

## Adding a piece from another thread

1. Branch from `claude/project-thread-1285u2`, and work in your own files. Every file in these folders is picked up by itself:
   - `src/lib/<piece>.js` for logic and shared parts, `src/lib/words_<piece>.js` for its words
   - `src/screens/<screen>.js` for a screen or pop-up (register it in `SCREENS`)
   - `src/styles/<piece>.css` for its styles, never `style.css`
2. Show up on a page without editing it, with the lists in `src/lib/plugs.js`: `HOME_PARTS` (something on home) and `THEME_ROWS` (a line in the theme editor).
3. Use the shared pieces (`ui.js`, `topBar`, `nav`, `.dark`, `.accent`, `.sheet`) and the theme's colors (`--t`, `--sub`, `--accent2`), never a fixed color.
4. Put checks in your own file, `tests/pieces/<piece>.cjs` (see the top of `tests/pieces.cjs`).
5. Push your branch and tell the owning thread. It merges and puts the test version up.
