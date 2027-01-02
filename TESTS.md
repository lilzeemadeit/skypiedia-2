# Skypiedia 2 — running test checklist

Run every check after each change: `sh tests/run-all.sh` (build, plain checks, engine vs Skypiedia 1, safety, browser at phone + desktop). Nothing is finished until all pass.
The checks themselves live in `tests/checks.mjs` and `tests/browser.cjs`; this file is the human-readable record.

## Latest full run
2027-01-01 (every effect says whose cards and whose turn; test version only, NOT live): 158/158 plain checks, safety, 1,342/1,342 browser (671 phone + 671 desktop), 596/596 piece checks. The engine-vs-v1 comparison did NOT run (no Skypiedia 1 checkout here); `src/engine.js` is unchanged.

2027-01-01 (typing what a card does drops down every kind of it, by whose card; test version only, NOT live): 158/158 plain checks, safety, 1,338/1,338 browser (669 phone + 669 desktop), 532/532 piece checks. The engine-vs-v1 comparison did NOT run (no Skypiedia 1 checkout here); `src/engine.js` is unchanged since it last passed.

2027-01-01 (every search compared with the written text of every card; test version only, NOT live): ALL CHECKS PASS — 158/158 plain checks, 1,051/1,051 engine-vs-v1, safety, 1,338/1,338 browser (669 phone + 669 desktop), 518/518 piece checks.

2027-01-01 (banish, rush, blocker… also find cards that give it; test version only, NOT live): ALL CHECKS PASS — 155/155 plain checks, 1,051/1,051 engine-vs-v1, safety, 1,338/1,338 browser (669 phone + 669 desktop), 465/465 piece checks.

2027-01-01 (searches that skipped cards, cost buttons back in full search; test version only, NOT live): ALL CHECKS PASS — 152/152 plain checks, 1,051/1,051 engine-vs-v1, safety, 1,338/1,338 browser (669 phone + 669 desktop), 403/403 piece checks.

2027-01-01 (promo arts priced by picture; test version only, NOT live): ALL CHECKS PASS — 146/146 plain checks, 1,051/1,051 engine-vs-v1, safety, 1,338/1,338 browser (669 phone + 669 desktop), 389/389 piece checks.

2027-01-01 (color dots in the pop-up from card text, the price of the art you opened; test version only, NOT live): ALL CHECKS PASS — 145/145 plain checks, 1,051/1,051 engine-vs-v1, safety, 1,338/1,338 browser (669 phone + 669 desktop), 385/385 piece checks.

2026-12-29 (leader deck rules + price links under search pictures, test version only, NOT live): ALL CHECKS PASS — 130/130 plain checks, 1,051/1,051 engine-vs-v1, safety, 1,312/1,312 browser (656 phone + 656 desktop), 163/163 piece checks.

2026-12-29 (new search + home extras + themes + missing arts together, test version only, NOT live): ALL CHECKS PASS — 125/125 plain checks, 1,051/1,051 engine-vs-v1, safety, 1,306/1,306 browser (653 phone + 653 desktop), 117/117 piece checks.

2026-12-29 (missing arts, on a branch, NOT live, waiting on Z): ALL CHECKS PASS — 120/120 plain checks, 1,051/1,051 engine-vs-v1, safety, 1,306/1,306 browser (653 phone + 653 desktop).
New: Kaya OP03-044 shows all 6 pictures in "all arts", tapping one opens that picture, back keeps the results; extra arts are real cards, never repeat, never become a card's main picture, and stay a small picked group (`tools/arts.py`).

2026-12-28 (add cards: full search, from decks, from lists, paste / import): ALL CHECKS PASS — 56/56 plain checks, 1,051/1,051 engine-vs-v1, safety, 966/966 browser (483 phone + 483 desktop, run side by side).

Re-run every line after each change. Sizes: **phone 390×844**, **desktop 1440×900**.
Mark each run with the date. A screen is "finished" only after Z signs it off.

## Always (every change)
| Check | How | Last run | Result |
|---|---|---|---|
| Engine matches Skypiedia 1 | `node tests/engine-parity.mjs ../skypiedia` | 2026-12-09 | ✓ 1,051 of 1,051 |
| Storage keys are all `skypiedia2.*`, no hard-coded site address, no Bounty Board | `sh tests/static-checks.sh` | 2026-12-09 | ✓ |
| Page loads with no console errors (phone + desktop) | open the site (local file until Pages is on) | 2026-12-09 | ✓ local, phone + desktop |
| Skypiedia 1 data untouched: v2 writes no `skypiedia.*` keys | browser storage | 2026-12-09 | ✓ placeholder writes no keys at all |
| Newer version out: the page reloads itself once (never loops) and keeps your place; no newer version = no reload; version.json matches the built page | browser + plain | 2026-12-11 | ✓ both |

## Engine (set up 2026-12-09)
| Check | Last run | Result |
|---|---|---|
| 3,031 cards, 5,215 versions, 64 sets load | 2027-01-01 | ✓ |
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
Each screen gets its own section here: buttons, back, refresh, pop-ups, phone and desktop.

### Home (built 2026-12-09, waiting on Z's sign-off)
| Check (phone 390×844 + desktop 1440×900) | Last run | Result |
|---|---|---|
| Home is the first screen; shows "search cards", "create new", "your library" | 2026-12-09 | ✓ both |
| Name pill reads "sign in" when signed out | 2026-12-09 | ✓ both |
| Your library counts "0 decks · 0 lists" on a fresh start (1 deck / 1 list singular) | 2026-12-09 | ✓ both |
| All home buttons fit on screen without scrolling | 2026-12-09 | ✓ both |
| Each button (search, create, library, name pill) opens its screen | 2026-12-09 | ✓ both |
| Refresh on each of those screens stays there | 2026-12-09 | ✓ both |
| Back arrow on each returns home | 2026-12-09 | ✓ both |
| Browser back / swipe returns home; forward goes back to search | 2026-12-09 | ✓ both |
| Back on a screen with nothing behind it goes home, never off the app | 2026-12-09 | ✓ both |
| Moving around home writes no saved data | 2026-12-09 | ✓ both |
| Every word has a casual and a formal version; never "loops" / "wish list" | 2026-12-09 | ✓ |

### Card window + all versions & prices (built 2026-12-09, waiting on Z's sign-off)
Opens over any screen; for now reachable with an address ending `#card=OP05-119` until search is built.
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| #card=ID opens that card's window over the current screen | 2026-12-09 | ✓ both |
| Shows cost/life, power, counter, color, type, attribute | 2026-12-09 | ✓ both |
| Shows the TCGplayer price for the picked art | 2026-12-09 | ✓ both |
| Art strip = every TCGplayer version of the card (same list, order and prices as "all versions & prices"), price under each | 2026-12-11 | ✓ both |
| At first the regular print is picked (even when a reprint is cheaper) and the big price is its price | 2026-12-11 | ✓ both |
| Tapping an art shows that version big with its own price; refresh keeps that art | 2026-12-11 | ✓ both |
| The big price always matches the picked art, never another art's price | 2026-12-11 | ✓ both |
| Tapping the price or "all prices ›" opens "all versions & prices" on top | 2026-12-11 | ✓ both |
| Tapping the picture shows it big (same art), fits the screen; tap it, ×, back or Escape closes only it; refresh keeps it open | 2026-12-11 | ✓ both |
| ‹ › on either side (and arrow keys) go to the card before / after in set order, or in the order a screen gives (search later); next card starts on its own regular art | 2026-12-11 | ✓ both |
| Going card to card adds no back steps: back closes the card window; refresh keeps the card; first card has no ‹, last has no › | 2026-12-11 | ✓ both |
| Prices pop-up lists every TCGplayer version, cheapest first, each linking to its TCGplayer page, with the prices' date | 2026-12-09 | ✓ both |
| Refresh keeps both pop-ups open | 2026-12-09 | ✓ both |
| Back/swipe and the back arrow close only the top pop-up; Escape too | 2026-12-09 | ✓ both |
| × in the prices pop-up closes both; × on the card window closes only it | 2026-12-09 | ✓ both |
| "add to deck" opens the library; back returns to the still-open card window | 2026-12-09 | ✓ both |
| Banned / rotated out / pair ban: soft see-through tag, top-center of the picture, plus a line saying why | 2026-12-09 | ✓ both |
| Legal cards show no tag; leaders show life and "build a deck" | 2026-12-09 | ✓ both |
| Nothing spills off the side | 2026-12-09 | ✓ both |

### Add to deck / add to list pop-up (built 2026-12-11 from the signed-off mockups, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| Opens on top of the card window (or the big picture) on the right tab, naming the art you were looking at | 2026-12-11 | ✓ both |
| No decks: says so, "+ new deck" lists only leaders the card can go with; typing filters them; picking one makes "Leader v1 M/D" with 1 copy | 2026-12-11 | ✓ both |
| Decks and lists keep the exact art you picked | 2026-12-11 | ✓ both |
| Leader is the shaded head, its decks plain underneath; + stops at 4 copies and at 50 cards; − down to 0 never deletes the deck | 2026-12-11 | ✓ both |
| Decks whose leader can't hold the card fold under "other colors" with + greyed out | 2026-12-11 | ✓ both |
| "+ new list" makes a list with this art; lists take any number | 2026-12-11 | ✓ both |
| "show all lists ⌄" at the top (only when tags exist): every tag in use in its color with counts; picking one filters; refresh keeps it | 2026-12-11 | ✓ both |
| Refresh keeps it open; back, × and done close only it; card window keeps its art | 2026-12-11 | ✓ both |
| Two tabs open: saving in one never wipes a list made in the other | 2026-12-11 | ✓ both |
| Big picture: add to deck / add to list open the pop-up on top; ‹ › and arrow keys move cards staying big; closing (even after refresh) lands the card window on that card; leaders show "build a deck" | 2026-12-11 | ✓ both |

### A list's page + add cards (built 2026-12-11 from the signed-off mockups, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| Library's lists tab shows your lists; tapping one opens its page (name, ⋯, pictures / rows, notes, cards with − / +, add cards) | 2026-12-11 | ✓ both |
| Notes save as you type (refresh keeps them) | 2026-12-11 | ✓ both |
| Tags: + opens a type-ahead with your tags, colors and leaders; "+ new tag" with a color you pick; chips show in their color; × takes a tag off this list only | 2026-12-11 | ✓ both |
| Card notes: tap a name to write a little note under it (Enter or save); refresh keeps it; empty removes it; copies keep them | 2026-12-11 | ✓ both |
| + / − change counts; at 0 the card leaves, the list stays; pictures view with counts, refresh keeps the view | 2026-12-11 | ✓ both |
| Tapping a card opens the card window on it; ‹ › follow the list's order; back returns to the list | 2026-12-11 | ✓ both |
| ⋯: rename (refresh keeps it), pin, move to archive, make a copy (opens it; back returns), delete asks first ("keep it" keeps it; "yes, delete" removes only that list) | 2026-12-11 | ✓ both |
| Add cards: quick search (bar, colors, cost 0–10, legal / all, 1 art / all arts, sort); typing keeps focus and refresh keeps it; cost and color narrow; + adds right away; all arts keeps the exact art | 2026-12-11 | ✓ both |
| Adding to a deck only shows cards its leader can hold | 2026-12-11 | ✓ both |
| Tags made on a list show in the add-to-list filter | 2026-12-11 | ✓ both |

### A deck's page, part 1 (built 2026-12-11 from the signed-off mockups, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| Library's decks tab shows the deck under its leader; tapping it opens its page: name, ☆, ⋯, legal ✓, 50 / 50 and the leader | 2026-12-11 | ✓ both |
| Cards tab: leader + one picture per card with ×count; add cards · import · share along the bottom | 2026-12-11 | ✓ both |
| ☆ opens a few symbols (★ ♥ 🔥 ⚑ ◆, meaning whatever you want); picking one shows it (refresh keeps it); none takes it off | 2026-12-11 | ✓ both |
| ⋯ › mark as completed shows "completed ✓" next to legal, separate from the symbol; move back to cooking takes it off | 2026-12-11 | ✓ both |
| ☰ rows with − / +; + greyed out at 4 copies; − gives 49 / 50 and "⚠ 1 to fix", which opens the list; + makes it legal again | 2026-12-11 | ✓ both |
| "show only ▾" by cost (and type) with "showing N of 50"; refresh keeps it; show all clears it | 2026-12-11 | ✓ both |
| Stats: cost curve adds up to 50; card types, counters + abilities; sample hand of 5; tapping a bar shows only that cost on the cards tab | 2026-12-11 | ✓ both |
| Hand: 5 cards from this deck with names; refresh keeps the hand; one mulligan; draw again gives the mulligan back | 2026-12-11 | ✓ both |
| Card window from a deck: "in this deck" with − / +, window stays open; › goes to the next card in the deck; closing lands on the same tab | 2026-12-11 | ✓ both |
| The deck keeps the art you picked (its picture and the card window) | 2026-12-11 | ✓ both |
| + tag adds a deck tag; refresh keeps it | 2026-12-11 | ✓ both |
| Import: refresh keeps what you pasted; adds cards and lists lines it couldn't read; replace asks first ("keep them" keeps every card) | 2026-12-11 | ✓ both |
| Share: sim list (leader first), names + numbers, copy says copied!, a picture to screenshot; refresh keeps the tab | 2026-12-11 | ✓ both |
| ⋯: rename (Enter), mark as completed, cover card, make a copy (opens it), delete asks first ("keep it" keeps it; "yes, delete" removes only that deck and goes back) | 2026-12-11 | ✓ both |
| Back from the deck page goes to where you came from | 2026-12-11 | ✓ both |

### A deck's page, part 2: packages + highlights (built 2026-12-11 from the signed-off mockups, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| + packages lists only lists tagged for this leader or its colors ("N cards · for …"); empty lists can't be added; peek › shows every card with its count | 2026-12-11 | ✓ both |
| add asks "highlight these N cards?" with the next unused color picked; another color can be tapped; "no highlight" adds without color | 2026-12-11 | ✓ both |
| Adding copies the list's cards at their counts (never more than 4), the list doesn't change, the pop-up stays open with "added ✓" | 2026-12-11 | ✓ both |
| Highlighted cards glow (pictures) / get a stripe (rows); color chips count and filter; "no highlight · N" | 2026-12-11 | ✓ both |
| The highlights switch hides them for this visit (refresh keeps it off); opening the deck again brings them back | 2026-12-11 | ✓ both |
| Card window from a deck: color, "from <list>", strength slider (off stops the glow, strong brings it back), dashed circle removes the color; deck only, list unchanged | 2026-12-11 | ✓ both |
| clear ›: groups with counts and cards one by one; clear N / clear all take only the color off (every card stays); pop-up stays open | 2026-12-11 | ✓ both |
| A card taken down to 0 drops its highlight | 2026-12-11 | ✓ both |

### Add cards: the other four tabs (built 2026-12-28, waiting on Z's OK)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| All five tabs are in view: quick search · full search · from decks · from lists · paste / import | 2026-12-28 | ✓ both |
| Full search: tags with and / or / not, colors, cost, power, counter, legal / all, arts, sort; a deck only gets cards its leader can hold; + keeps the search; refresh keeps the tags; clear empties it without closing the pop-up | 2026-12-28 | ✓ both |
| From decks / from lists: never lists the one you're adding to; single cards with −/+ or "add all"; a deck stops at 4 copies and 50 cards and says what was left out; undo puts it back; the one you copy from never changes | 2026-12-28 | ✓ both |
| Tapping a picture opens the card on top; back returns to the same place | 2026-12-28 | ✓ both |
| Paste reads OPTCG Sim, Egman Events, Limitless, number-first, commas, one line, JSON, spreadsheets, deck links, headings, promo numbers and alternate arts; lines it can't read and a second leader are listed, never dropped quietly; refresh keeps what you pasted | 2026-12-28 | ✓ both |

### Regular search + tappable card text (built 2026-12-28, waiting on Z's OK)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| Suggestions in one line under the bar as you type: colors, abilities, kinds of card, what it does (our own tags), types, attributes, legality, names, cost / power, words in the text; a tag added to src/lib/ourtags.js shows up by itself | 2026-12-28 | ✓ both |
| A tap or Enter makes a tag; Enter never changes what was found; the cursor stays in the bar; backspace or × takes a tag off; clear takes all off; refresh keeps them | 2026-12-28 | ✓ both |
| The little word between tags switches and → or → not when tapped; "or" ties neighbours together first, "not" leaves cards out; the line under the filters says it in plain words | 2026-12-28 | ✓ both |
| Typing it all works too, with exactly the right cards: rush or blocker not trigger · red nami · blocker cost 4 or less · 7000 power or more · banned · draw 2 cards and trash 1 | 2026-12-28 | ✓ both |
| Tags work with the colors, cost, legal / all and arts; a cost never counts a leader's life | 2026-12-28 | ✓ both |
| In the card window and on a leader's page, types, names, abilities and descriptions in the text are tappable; the text itself never changes; every tappable word finds at least one card | 2026-12-28 | ✓ both |
| Tapping one opens every card it covers on top of the card; a card opened there stacks on top; ‹ › follow those results and the first card keeps its own order; back and × go one step at a time; refresh keeps them all open | 2026-12-28 | ✓ both |

### Search page: home + quick search (built 2026-12-28, waiting on Z's OK)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| "search cards" opens search with the cursor in the bar; before you search it lists name · number · type · effect · mix with an example each; tapping one finds every match | 2026-12-28 | ✓ both |
| Starts on all cards and all arts; 6 colors, cost 0 to 10, legal / all, 1 art / all arts, sort + direction (same parts as the add cards pop-up); leaders show up too | 2026-12-28 | ✓ both |
| Results change as you type and the keyboard stays up; the line counts every card and art and names the colors and cost picked; clear puts the cursor back in the bar | 2026-12-28 | ✓ both |
| All arts: card number + that picture's price; 1 art: lowest price + number of arts; never a broken price | 2026-12-28 | ✓ both |
| "all" shows a soft tag on cards that aren't legal; "legal" leaves banned and rotated out cards away | 2026-12-28 | ✓ both |
| 60 pictures at a time, "show more" adds the next ones without jumping | 2026-12-28 | ✓ both |
| Tapping a picture opens the card window over search; ‹ › follow the results; closing it and refreshing both bring you back to the same spot on the page | 2026-12-28 | ✓ both |
| Nothing found says so; back returns home; opening search again starts fresh; nothing is saved to decks or lists | 2026-12-28 | ✓ both |

### Your library, round 3 (built 2026-12-13 after Z's OK of the round 3 draft)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| Home counts decks and lists (archived left out) | 2026-12-13 | ✓ both |
| Decks: one row per leader with color dots, most recent first; first open ("6 decks ⌄"), others closed ("1 deck ›"), refresh keeps which are open; open leader lists every deck as a row with its cover, stamp, "N/50 · when", "completed ✓" | 2026-12-13 | ✓ both |
| Tabs carry counts (decks 8 · lists 3); no top "+"; bottom has "+ new" (opens create new over the library) and "archive · N" | 2026-12-13 | ✓ both |
| filter ▾ opens one panel: sort (newest · oldest · A–Z · Z–A) · show · stamps, plus tags on lists (decks have none); rows stay one line; footer "N of M"; button says "filter · N" | 2026-12-13 | ✓ both |
| Decks show: all · working on · completed ✓; a stamp shows only its decks, tap again clears; A–Z / Z–A sort the leaders; done closes the panel and leaves "N of M · clear"; refresh keeps it; clear takes everything off | 2026-12-13 | ✓ both |
| Search button opens the box with the keyboard up; typing gives plain rows and "N of M · clear"; card names ("has …") and tag names ("tagged …") match too; refresh keeps it; × closes it | 2026-12-13 | ✓ both |
| Tapping a leader's name opens its page | 2026-12-13 | ✓ both |
| Deck ⋯ › move to archive (stays on the page); archived decks leave the library and add-to-deck; "archive · N" opens the archive page, edit › restore brings it back, back returns to the library | 2026-12-13 | ✓ both |
| edit: tapping picks instead of opening; delete asks first ("keep them" / "yes, delete" removes only the picked) | 2026-12-13 | ✓ both |
| Lists: pinned first (📌) then newest; card count, tags as colored outlines, small card pictures, ★ when a favorite (a stamp saved before counts as one); gallery style: never a cover box, even with one saved from before (Z, 2026-12-28) | 2026-12-13 | ✓ both |
| Lists: WANTED in the western font says the bounty board is coming soon; show just every list · ★ favorites (Z, 2026-12-28); a leader / color tag in the tags row finds a package (archived not counted); "nothing matches" when nothing fits | 2026-12-13 | ✓ both |
| Lists filter (Z, 2026-12-28): only sort · show · colors · tags, no stamps and no and / or; ★ favorites shows favorite lists, favorites + a tag shows lists that are both, refresh keeps it; clear in the panel; 10 most used tags then "see all ›" (wraps, refresh keeps), "less" back to 10; A–Z / Z–A with pinned on top | 2026-12-13 | ✓ both |
| Lists colors (Z, 2026-12-28): 6 color dots, no extra switch; pick 1 or more and every list holding any of them shows (also when it holds other colors), lists without them are left out; refresh keeps it; tapping again or clear takes them off | 2026-12-28 | ✓ both |
| List ⋯: pin, move to archive, delete asks first; archived lists show on the archive page; tapping a list opens it and back returns to the lists tab | 2026-12-13 | ✓ both |
| Cover picture (Z, 2026-12-12; decks only since 2026-12-28): deck ⋯ › cover picture opens the picker over the page; 1 card swaps, 4 cards fills numbered spots with see-through ones left; reset; refresh keeps it open; done / × close it | 2026-12-13 | ✓ both |
| List page ☆: one tap makes it a favorite ★ (no picker), refresh keeps it, tap again takes it off; list ⋯ has add to my bounty board and no cover picture | 2026-12-13 | ✓ both |
| Card window: tapping a leader tag opens that leader page on its cards tab; a leader's card window has "leader page ›"; back returns to the card window each time | 2026-12-11 | ✓ both |
| Leader on top of the deck page (Z, 2026-12-12 and 12-28): photo, name, dots, life · power, and its effect written out beside it; "less ⌃" folds it to a small line, remembered after refresh; tapping the photo or the leader tile shows just the card, very large (refresh keeps it; × or a tap goes back); the name opens its card window | 2026-12-28 | ✓ both |
| Card text keywords styled ([On Play] blue, [Once Per Turn] pink, [Trigger] yellow, {types} bold, no code). Count-only problems show a red "49 / 50 !" with no big warning; real problems (colors, banned…) still show "⚠ N to fix" listing only those. Decks have no "+ tag" | 2026-12-12 | ✓ both |

### A leader's page + card tags (built 2026-12-11 from the signed-off mockups, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| Tapping a leader in the library opens its page: name, colors · id · life · power, picture, ability text; opens on decks with tab counts | 2026-12-11 | ✓ both |
| Decks tab: this leader's decks and + new build; ⋯ › build a deck makes one and opens it | 2026-12-11 | ✓ both |
| Lists tab: lists tagged to the leader or its colors only; slim rows (name · count · why, ↑ ↓, remove ×, card strip) | 2026-12-11 | ✓ both |
| ↑ and dragging ⠿ reorder lists; the order is kept after refresh | 2026-12-11 | ✓ both |
| Tap a name → cards bigger; tap a card → card window, back returns | 2026-12-11 | ✓ both |
| remove × takes a list off this leader only (keeps the list and its color tag); tagging it with the leader again brings it back | 2026-12-11 | ✓ both |
| Card window "+ tag": offers only leaders and colors; the tag shows under the name (refresh keeps it) | 2026-12-11 | ✓ both |
| Cards tab: cards tagged to the leader or its colors; sort by cost; drag ⠿ in my order (kept); tap picks (move to list / deck opens the add pop-up; remove tag), tap again opens the card window | 2026-12-11 | ✓ both |
| remove tag: off this leader only for a color-tagged card (color tag kept); taken off for a leader-tagged card | 2026-12-11 | ✓ both |

### Create new + pick a leader (built 2026-12-11 from the signed-off mockups, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| create new pops up over home (and over the library from + new): deck, list, bounty board; no name to fill in; deck goes straight to the leaders | 2026-12-28 | ✓ both |
| pick a leader: legal leaders only, newest release first, each release under its heading, color dots + life on each; typing narrows and keeps the keyboard up, with rotated-out ones greyed after the legal ones; pair-ban leaders count as legal; colors; life; all leaders; refresh keeps filters | 2026-12-28 | ✓ both |
| pick a leader: sort by most / least life with a heading for each life, block ▾ next to life ▾; block 1 turns on all leaders and legal leaders lets go of it; refresh keeps both | 2026-12-28 | ✓ both |
| A rotated-out leader asks "build anyway?" on its big card, always in view however far you scrolled; "pick another" goes back to the same spot | 2026-12-28 | ✓ both |
| Tapping a leader makes nothing: just its card, very large, its other arts with prices and "build this deck", all fitting on screen; ‹ › and arrow keys follow the list; × returns to the same spot; refresh keeps the leader and the art | 2026-12-28 | ✓ both |
| "build this deck" makes one self-named deck with the art you picked; back returns to the card; building again opens the same empty deck, not a second one; "name it ✎" opens the name box and goes away once named | 2026-12-28 | ✓ both |
| Add cards on a deck: the leader stays on top, folded small; more ⌄ writes out the effect; its picture shows the big card and × returns to add cards at the same spot | 2026-12-28 | ✓ both |
| Back from the new deck → its leader's card → pick a leader → home with create new still open | 2026-12-28 | ✓ both |
| list: name it, make it (Enter too) opens the list; back returns to create new; bounty board says coming soon; × closes | 2026-12-11 | ✓ both |
| A leader's card window "build a deck" makes the deck and opens it; back returns to the card window | 2026-12-11 | ✓ both |

### Your account + themes, the parts that need no sign-in (built 2026-12-28 from the signed-off mockup, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| Six ready-made themes; tapping one changes the whole app at once; refresh keeps it and the line you had open | 2026-12-28 | ✓ both |
| Changing a ready-made theme makes your own copy ("my night sea"), the original stays; up to 5 of your own, a sixth is turned down with the reason | 2026-12-28 | ✓ both |
| Title on home: skypiedia, a hello for the time of day, nothing, or your words; tapping out of a name box never swallows the tap | 2026-12-28 | ✓ both |
| Wording casual / formal changes every word; highlight colors change in decks too | 2026-12-28 | ✓ both |
| Accent that gets lost, or two highlight colors that look alike: says so and offers one that works | 2026-12-28 | ✓ both |
| Pop-up look glass / solid / your background, dark / light; "see a pop-up" shows it and × returns to the same line | 2026-12-28 | ✓ both |
| Your photo: shrunk, saved on its own, drag, zoom, take off; a file that isn't a picture, or no room left, says so and loses nothing | 2026-12-28 | ✓ both |
| Make one, name it, copy it; delete asks first and goes back to the theme it came from | 2026-12-28 | ✓ both |
| Every word reads at 4.5 to 1 or better (big titles 3 to 1) in all six themes on 22 screens and pop-ups, and over a photo in all six pop-up looks (`tests/readable.js` measures what the browser paints) | 2026-12-28 | ✓ both |
| Any accent color (216 tried) stays readable on every ready-made theme | 2026-12-28 | ✓ plain checks |

Last full run 2026-12-28 with themes: 66/66 plain, 1,051/1,051 engine, safety, 514/514 phone + 514/514 desktop.
Still to come: picking the site's default theme and publishing themes for everyone.

### Your bounty board + store mode (built 2026-12-28 from the signed-off mockups, on the recommended answers to Z's open questions, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| WANTED (lists tab) and create new both open the board; back returns to where you were | 2026-12-28 | ✓ both |
| From decks / lists: tick (newest, ★ first, a–z), everything goes on at full count, then lower or "have it"; decks and lists never change; "cards i have" list | 2026-12-28 | ✓ both |
| "luffy 3 + luffy 4", two different Yamatos get their colors, cards you add yourself show as extra | 2026-12-28 | ✓ both |
| Sort by set, cost, color, name; tap a name to change each deck's count; picture opens the card window and back keeps your place | 2026-12-28 | ✓ both |
| Taking a deck or list off, taking found cards off and clearing (asks first) can all be undone | 2026-12-28 | ✓ both |
| Quick add, import, WANTED on top of any card's add to list, a deck's or list's ⋯ menu; adding a deck again keeps what you have | 2026-12-28 | ✓ both |
| Store mode: still needed, about what it costs, date of the prices, got one / undo, sets, refresh loses nothing | 2026-12-28 | ✓ both |
| Every card in store mode has a "live price ↗" link to its TCGplayer page (Z, 2026-12-28: once-a-day prices + live link) | 2026-12-28 | ✓ both |
| Show the shop: only what's still needed, nothing to tap by accident; done asks before taking cards off | 2026-12-28 | ✓ both |
| Readable in all six themes; nothing spills off the side, casual or formal | 2026-12-28 | ✓ both |

Last full run 2026-12-28 with the bounty board: 71/71 plain, 1,051/1,051 engine, safety, 544/544 phone + 544/544 desktop.

### Your own deck stamps (built 2026-12-28 on the recommended answer to Z's open question, waiting on Z's sign-off)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| ☆ on a deck › edit your stamps: add any emoji (one whole emoji at a time), no doubles, 7 at most, ★ always stays | 2026-12-28 | ✓ both |
| Taking a stamp off your row keeps it on decks that wear it; refresh keeps everything | 2026-12-28 | ✓ both |

Last full run 2026-12-28 with own stamps: 71/71 plain, 1,051/1,051 engine, safety, 548/548 phone + 548/548 desktop.

### More filters, the advanced search (built 2026-12-28 as a first version for Z to trim)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| "more filters ›" on the search page and in full search: folded groups, one open at a time, "show N cards" pinned and counting as you pick | 2026-12-28 | ✓ both |
| One tap includes, two leaves out, three takes off; everything picked is a tag in the search bar and the other way round | 2026-12-28 | ✓ both |
| Words, abilities and "what it does" can look anywhere, in the effect or in the trigger; same cards as Skypiedia 1 | 2026-12-28 | ✓ both |
| Cost, power from / to, counter, leader life, colors (any / all / only), kind, attribute, rarity, set, banned / rotated out / pair ban | 2026-12-28 | ✓ both |
| A set or rarity shows only those printings | 2026-12-28 | ✓ both |
| Refresh keeps it open; ×, back and "show" all keep the picks; clear leaves the pop-up open | 2026-12-28 | ✓ both |
| Block number (Z, 2026-12-28): pick one or several, blocks 1 to 5 and x; numbers follow Bandai's list (41 block X: the 40 listed plus EB04-061, reprinted as X in OP-17; 15 older cards that count as block 4); block 1 switches to all; "block 3" can be typed too; refresh keeps it | 2026-12-28 | ✓ both |

Last full run 2026-12-28 with more filters: 82/82 plain, 1,051/1,051 engine, safety, 573/573 phone + 573/573 desktop.

### Lvl5.5, the beta lab: odds and jobs (built 2026-12-28 as a first draft for Z to react to)
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| The tiny ◇ on deck stats is the only way in; back returns to stats; nothing here changes a deck | 2026-12-28 | ✓ both |
| Odds of X, or X and Y together, match counting every possible hand; practice games land within 1.2 points of the exact number | 2026-12-28 | ✓ |
| Searchers are read from the card text (172 of them), only take what the text says, and wait until you can pay for them | 2026-12-28 | ✓ |
| Picking cards or groups, each turn, first / second, mulligan, switching searchers off, the math ending on the same number, refresh | 2026-12-28 | ✓ both |
| Jobs: how many cards do each job, how often each searcher hits, types you share | 2026-12-28 | ✓ both |

Last full run 2026-12-28 with the live price link and the 0-power fix in Lvl5.5: 100/100 plain, 1,051/1,051 engine, safety, 595/595 phone + 595/595 desktop.

### Google sign-in + syncing (built 2026-12-28 from the signed-off account mockup, waiting on Z's sign-off)
The checks use a stand-in for Google and the database. The real Google page and a real sign-in are checked by hand.
| Check (phone + desktop) | Last run | Result |
|---|---|---|
| "continue with Google" goes to Google and comes back to the same address, signed in, address cleaned; back goes home; refresh stays signed in | 2026-12-28 | ✓ both |
| Decks made before signing in are kept; two devices end up with everything from both; changes to the same deck on both are both kept | 2026-12-28 | ✓ both |
| A save from another device at the same moment is never overwritten; a deck deleted on one goes away on the other without moving you | 2026-12-28 | ✓ both |
| No internet: says so, keeps everything, saves when it's back; expired, failed or cancelled sign in says so and loses nothing | 2026-12-28 | ✓ both |
| Own name, own theme and its photo follow you; the newer photo always wins | 2026-12-28 | ✓ both |
| Sign out asks: keep a copy / take them off / stay signed in; not offered to take off anything that isn't saved yet | 2026-12-28 | ✓ both |
| Somebody else signing in on the same device is asked first; the first person's account is untouched | 2026-12-28 | ✓ both |
| Database: each person can only read and change their own rows, an out-of-date save is refused, signed-out visitors see nothing | by hand, two made-up people, undone after | ✓ |

Last full run 2026-12-28 with Google sign-in: 109/109 plain, 1,051/1,051 engine, safety, 623/623 phone + 623/623 desktop.
Last full run 2026-12-28 with the block number filter and life sort: 114/114 plain, 1,051/1,051 engine, safety, 632/632 phone + 632/632 desktop.
Last full run 2026-12-28 with the big leader card: 114/114 plain, 1,051/1,051 engine, safety, 650/650 phone + 650/650 desktop.

## New cards arrive by themselves (2026-12-28)
| Check | Last run | Result |
|---|---|---|
| New set, new set line (PEB-01), new type and new rarity reach search and filters with no edits | plain | ✓ |
| Every set is in exactly one group of the set filter; a set the release order doesn't know counts as newest | plain | ✓ |
| The updater adds missing cards and writes down the day; does nothing when nothing is new; stops and restores if a card is missing from the source | run by hand on old / same / broken data | ✓ |

## The new search (test version, 2026-12-29)
Checks: `tests/pieces/search.cjs`, plus the older search checks in `tests/browser.cjs`.

| Check | Last run | Result |
|---|---|---|
| Words in any order find the same cards; "4 cost blocker", "straw hat blocker" and "rush or blocker not trigger" find exactly the right ones | 2026-12-29 | ✓ |
| A card number works with a dash, a space or neither; full names find every card with that name; "did you mean" for misspellings | 2026-12-29 | ✓ |
| One shared bar and drop-down on the search page, add cards, advanced search and pick a leader; the number beside a suggestion is what tapping it gives | 2026-12-29 | ✓ |
| Full search opens first on the search page and for decks, quick search first for lists; tabs switch and keep what you typed | 2026-12-29 | ✓ |
| Add buttons sit under the pictures; status tags are small, see-through and clear of cost, power, life and name | 2026-12-29 | ✓ |
| Cards locked to another leader: 18 known cards read right (all of it, one part, none), no "if your leader…" skipped, every leader asked for exists | 2026-12-29 | ✓ |
| In a deck those cards are faded, say which leader they need, can still be added, and one checkbox hides them; refresh keeps it; lists don't show it | 2026-12-29 | ✓ |
| Card types: untick any kind to hide it, tick to bring it back; decks browse everything at once; refresh keeps it | 2026-12-29 | ✓ |
| Sort is plain text above the cards, apart from the filters; the size buttons beside it switch two / three / four across or a list, and each place remembers its own | 2026-12-29 | ✓ |
| Three across is the start for browsing and decks; a list is the start only when adding to a list; every filter is there in every view | 2026-12-29 | ✓ |
| Leaders that limit their own deck (OP12-001, OP13-079, P-117, ST37-001): adding cards only offers what they may hold, and the deck names any card that breaks the rule | 2026-12-29 | ✓ |
| Every price under a search picture is a link to that exact version on TCGplayer ("from" opens the cheapest one); tapping it doesn't open the card | 2026-12-29 | ✓ |
| The pop-up from tapping card text has the six color dots at the top; one or more colors, refresh, back, and "show all colors" when a color has no cards | 2027-01-01 | ✓ |
| Opening any art whose TCGplayer listing we know shows that listing's price and marks it in the row; a listing TCGplayer has no picture for says "no picture yet" | 2027-01-01 | ✓ |
| 495 arts that showed a dash are paired with the TCGplayer listing that has the same picture (`tools/pairs.py`, run by hand when new promos are out); look-alikes nobody can tell apart keep the dash; a listing that isn't paired still adds as itself | 2027-01-01 | ✓ |
| Every word in the search pieces is easy to read in all six themes with glass, solid and picture pop-ups | 2026-12-29 | ✓ |

Older checks changed with the design (same strength): cost on the search page is a drop-down; suggestions come in groups; the "nami" count now checks whole-word starts in names, types and text; pick a leader uses the shared bar; "more filters" is "advanced".

### Extras on home: new cards + dates (built 2026-12-29 for the test version, waiting on Z's OK)
Checks in `tests/pieces/comingup.cjs` (phone).
| Check | Last run | Result |
|---|---|---|
| Both off on a fresh home; both switches sit on your account page under "home page" (in themes until 2027-01-01); each works alone; off again brings back the simple home; refresh keeps them | 2026-12-29 | ✓ |
| New cards row: tap shows the card big, arrows, refresh, back, × and tapping it; the row stays where you left it; a missing picture shows the card's name | 2026-12-29 | ✓ |
| Calendar page: five kinds to check, several at once, remembered for you (not the theme) after refresh; by month or everything; tap a day; every date opens its own page; back and the home button go home; home shows only checked kinds | 2027-01-01 | ✓ |
| Cards leave the row when their set comes out, passed dates hide, and nothing breaks when nothing is left | 2026-12-29 | ✓ |
| Readable in all six themes, casual and formal, nothing spills off the side | 2026-12-29 | ✓ |
| All 18 card pictures load and match their names (looked at each) | 2026-12-29 | ✓ |
| Pre-orders shows the day shops must order EB-07 by, and says none are announced once it has passed; every date is a real day, in order | 2026-12-31 | ✓ |
| Daily look at Bandai's pages (`tools/bandai_watch.py`): reads everything, a second look says nothing new, a made-up change shows, a page that can't be read is said out loud | 2026-12-29 | ✓ |


### Bandai's card rules (2026-12-29, test version; compared with Bandai's own pages)
| Check | Last run | Result |
|---|---|---|
| Block X list, block 4 list, 6 bans, 5 banned pairs, and every card and version match Bandai's site | 2026-12-29 | ✓ |
| EB04-061 counts as block X (its OP-17 printing says X) | 2026-12-29 | ✓ |
| Rotation goes by the date: block 2 leaves on April 1, 2027, then one block every April 1; block X stays | 2026-12-29 | ✓ |
| The 9 corrected cards Bandai's own list still shows the old way (tools/corrections.json) show the corrected words | 2026-12-29 | ✓ |

### The big test-version round (2026-12-29, /test only)
Checks: `tests/checks.mjs`, `tests/browser.cjs` (phone and desktop), `tests/pieces/naming.cjs`, `listtools.cjs`, `cardtile.cjs`, `buylists.cjs`, `finds.cjs`.
| Check | Last run | Result |
|---|---|---|
| Naming pop-up everywhere a list, deck or buy list gets a name | 2026-12-29 | ✓ both |
| Library edit: merge, add to a deck, tag; cards you own; send as a picture | 2026-12-29 | ✓ both |
| Counts sit under card pictures, same size buttons on decks and lists, every price opens its TCGplayer page | 2026-12-29 | ✓ both |
| Bounty board: most wanted + buy lists; a board saved before keeps everything | 2026-12-29 | ✓ both |
| "show buy list" starts at 0, send stays, send and view lands on the board, nothing you tapped is lost | 2026-12-29 | ✓ both |
| Several buy lists together, color dots, set drop-down with counts, notes, two okay versions in one picture | 2026-12-29 | ✓ both |
| Change version on buy lists (many), decks, lists and pasted cards (one) | 2026-12-29 | ✓ both |
| Store mode by list, notes switch, got one / undo; what you got counts as yours and can be undone | 2026-12-29 | ✓ both |
| Pasting: check every card first, "find it" / "later", nothing goes in until "add", replace asks | 2026-12-29 | ✓ both |
| Lvl5.5 finds: two separate readers agree on every card in the game; every name in the texts is a real card | 2026-12-29 | ✓ |

### Card versions (Z, 2026-12-31, /test only)
Checks: `tests/pieces/versionbtn.cjs` (31; the last ones: a printing saved under its TCGplayer number is never shown or added twice now that it has its own name), plus everything above run again.
| Check | Last run | Result |
|---|---|---|
| A small version button beside every amount on lists and decks, in all three picture sizes | 2026-12-31 | ✓ |
| Several versions of one card are one card with split art and one total; − / + under each version sets how many | 2026-12-31 | ✓ |
| A deck still never holds more than 4 copies; notes stay; refresh and back lose nothing; copying brings every version | 2026-12-31 | ✓ |
| Highlight button beside the amount on every card, lists and decks: colors open in a row under the card, one tap sets it (`tests/pieces/hlbtn.cjs`) | 2026-12-31 | ✓ |
| − and + under every picture on decks and lists, in all three sizes; with two versions in they open the version pop-up (`tests/pieces/tilestep.cjs`) | 2026-12-31 | ✓ |
| All 119 OP05 cards are block 2 (Bandai's card list types 1 for 55 of them, but the cards are printed 2); one block number per set; the daily update keeps it | 2026-12-31 | ✓ |
| "export/share" on the deck page: text in three formats, or a picture to save, send or print, sharp enough for paper, with TCGplayer prices, the total and the date on it if you switch them on (`tests/pieces/export.cjs`) | 2026-12-31 | ✓ |
| Back and home at the top left of every page, still there when you scroll (`tests/pieces/homebtn.cjs`) | 2026-12-31 | ✓ |
| Themes for everyone, kept online: only the admin's sign-in can change them, everyone can pick them (`tests/pieces/pubthemes.cjs`, against a stand-in database). The test version now shares the real site's sign-in for this only; it still never syncs decks. The account page says who is signed in, with the email, and can switch account or sign out | 2026-12-31 | ✓ |

## Account page, saving a theme, pop-up picture, tapping beside a pop-up (Z, 2026-12-31 and 2027-01-01, test version)

Checks: `tests/pieces/themesave.cjs`, plus the theme parts of `tests/browser.cjs`, `themes.cjs`, `pubthemes.cjs` and `comingup.cjs`.
The older theme checks changed on purpose: Z asked that a change sticks only once it's saved, and that themes get their own page.

| What | When | Result |
|---|---|---|
| Account page in parts: who you are, home page switches, themes on their own page, the admin's part | 2027-01-01 | ✓ |
| What shows on home belongs to the person, not the theme; what a theme had on came along | 2027-01-01 | ✓ |
| A change to a theme is a preview until "save" or "save as new copy"; undo; refresh keeps it; with five of your own it asks which to replace | 2027-01-01 | ✓ |
| Leaving with unsaved changes asks (back, swipe, home button, another theme); nothing is lost whichever you pick | 2027-01-01 | ✓ |
| A change to one of everyone's themes reaches nobody until the admin saves it | 2027-01-01 | ✓ |
| The pop-up picture fills the pop-up or sits smaller in any spot: nine spots, or drag it on the sample | 2027-01-01 | ✓ |
| "soften the picture" is a real blur that starts gently and grows with every step, no blocks | 2027-01-01 | ✓ |
| The same picture, faint, behind menus and search suggestions; readable in every theme | 2027-01-01 | ✓ |
| Tapping beside a pop-up closes the top one only; a drag doesn't; typed words are asked about first | 2027-01-01 | ✓ |

## Logging out and switching accounts (Z's yes, 2027-01-01; in the test version, not on the real site yet)

Checks: the sign-in part of `tests/browser.cjs` (against a stand-in database) and `tests/pieces/testver.cjs` (the practice account).
Changed on purpose: "keep a copy on this device?" is gone, and decks made before signing in now wait for a yes.

| What | When | Result |
|---|---|---|
| Log out saves to the account first, then clears the device; logging in brings everything back | 2027-01-01 | ✓ both |
| If anything didn't reach the account, nothing is cleared, you stay logged in and it says why | 2027-01-01 | ✓ both |
| Switch account: each account sees only its own decks; changes that never reached the first account are asked about, never lost | 2027-01-01 | ✓ both |
| Decks made while logged out are offered at sign-in; left out, they come back when you log out | 2027-01-01 | ✓ both |
| The test version's practice account lives on the device; nothing goes online, the real decks stay exactly as they were | 2027-01-01 | ✓ |


## The hands-on theme editor (Z, 2027-01-01, test version)

Checks: `tests/pieces/builder.cjs`. The little sample pop-up in "pop-up look" became the "a pop-up" example, so the older sample checks now look there.

| What | When | Result |
|---|---|---|
| Example home, deck and pop-up: tapping a part opens its settings under it, and changes show on it right away | 2027-01-01 | ✓ |
| Dragging the background or pop-up picture on the example moves it; pulling a corner resizes it; a drag is never taken for a tap | 2027-01-01 | ✓ |
| Same save / save as new copy; the list of settings still works on its own; readable in every theme | 2027-01-01 | ✓ |

## Missing cards (Z, 2027-01-01, test version)

Checks: the "card data" part of `tests/checks.mjs` and `tests/pieces/promos.cjs`.

| What | When | Result |
|---|---|---|
| The 27 English promos Bandai's own list leaves out are in, typed from the printed cards, with block numbers and TCGplayer's pictures | 2027-01-01 | ✓ |
| The daily card update keeps them, and the official card takes over by itself once it's listed | 2027-01-01 | ✓ |
| A promo opens in the card window, stays on refresh, shows all its printings, and has a picture in a deck | 2027-01-01 | ✓ |
| Searching by ability (on K.O., on play, blocker…) finds every card that has it, not only those that start with it (643 cards were skipped) | 2027-01-01 | ✓ |

## Missing cards, second look: searches that skipped cards (Z, 2027-01-01, test version)

Checks: "Missing cards" in `tests/checks.mjs`, the rules part of `tests/pieces/search.cjs`, and full search in `tests/browser.cjs`.
Changed on purpose: cost in full search is the 0 to 10 buttons again, as on the real site (it had become a drop-down), so the checks that used the drop-down now tap the buttons.

| What | When | Result |
|---|---|---|
| Purple + on K.O. finds all 24 legal cards (31 with "all") that have it written on them, on the search page and in add cards | 2027-01-01 | ✓ |
| Cards that give themselves blocker, rush or banish are found however it's worded (8 cards were skipped, like EB03-018 Tashigi) | 2027-01-01 | ✓ |
| A word few names have ("trash", "sanji") also finds the cards that say it, names first; suggestion numbers include them | 2027-01-01 | ✓ |
| "cannot attack", "060", "op05-0", and "leader" while adding to a deck find their cards | 2027-01-01 | ✓ |
| Rush, blocker, banish, double attack and unblockable also find cards that give it to another card (O-Nami, Gaimon, Izo for banish), but not cards that only name it ("cannot activate blocker"); "not" leaves out only cards that have it. The older "rush or blocker" checks follow this on purpose | 2027-01-01 | ✓ both |
| Cost 0 to 10: one tap each, as many as you like, in quick and full search | 2027-01-01 | ✓ both |

## Every search against every card's text (Z, 2027-01-01, test version)

Checks: `tests/pieces/complete.cjs` and two in `tests/checks.mjs`. Why cards were skipped: each ability or tag followed a wording rule, and a card worded another way was skipped with nothing to warn us.
Now `tools/read_effects.cjs` reads every sentence on every card and writes the lists our tags use (`src/lib/does_data.js`). It runs with every card update. A card that mentions something but isn't found by it, an ability in [brackets] search doesn't know, or a word no card has used before goes in `tools/needs-a-look.json` and turns the daily card run red (the new cards are still saved). Looked at and fine: add it to `tools/looked-at.json`.
Changed on purpose: the power range check counts characters printed with 0 power (the data leaves them empty); "k.o.s a character" and "rests their characters" no longer count stages or DON!!.

| What | When | Result |
|---|---|---|
| Every name, type, attribute, color, kind, number, set, block, rarity, ability and timing finds every card that has it | 2027-01-01 | ✓ |
| Our own tags (18) find what the reader found: plays from trash 50 → 89, protected from k.o. 45 → 142, trashes from hand 333 → 441, trashes from deck 59 → 85, plays from hand 193 → 217, searcher 243 → 268, and 11 more that gained 1 to 17 | 2027-01-01 | ✓ |
| "power 2000 or less" includes 0 power characters (414 → 591) | 2027-01-01 | ✓ |
| A set name also finds cards printed again in that set and shows that printing (prb-01: 1 → 111) | 2027-01-01 | ✓ |
| A sentence copied from a card finds that card (every 9th sentence tried, 572) | 2027-01-01 | ✓ |
| "cant", "opponents" and "koed" read like the card's own spelling | 2027-01-01 | ✓ |
| A made-up card with a new word, a new ability or a new banish wording is flagged | 2027-01-01 | ✓ |

## Sorting, and going live (Z, 2027-01-01)

Checks: `tests/pieces/cardsort.cjs` (38) and `tests/pieces/fromtest.cjs` (20).

| What | When | Result |
|---|---|---|
| Lists and decks sort by cost, color, name or newest, either way around; each remembers its own; the card window, picture and text follow it | 2027-01-01 | ✓ |
| Sorting by cost puts 0 before 1 on lists, decks, search and add cards, and the cost 0 button finds those cards. 26 Events that Bandai prints with "-" had no cost in the card data; they are 0 now, and new ones will be too (`cost0` in `tools/build_cards.py`) | 2027-01-01 | ✓ |
| On a computer the picture size buttons show a big, medium and small card (more than two or three fit across there) | 2027-01-01 | ✓ |
| The real site offers what you only made in the test version; nothing already there is changed or replaced | 2027-01-01 | ✓ |
| Practice run: the old real page with a deck, list, tag, theme, photo and account, then the new page on top, a second device, and back to the old page: everything still there | 2027-01-01 | ✓ by hand |

## Adding to the deck or list you're in (Z, 2027-01-01)

Checks: `tests/pieces/here.cjs` (37), phone and computer. The old "in this deck − n +" row moved into this bar, so those checks in `tests/browser.cjs` now look there.

| What | Checked | OK |
|---|---|---|
| The card window and big picture opened inside a deck or list (from its page or from "add cards") have one big "add to this deck / list" button, always in view, with − and how many are in it; "add to others ›" opens the full add pop-up; anywhere else the two buttons stay | 2027-01-01 | ✓ |
| No two words files use the same name for a word (five old repeats removed; one had muddled "can't hold purple cards" in the add pop-up, another "leader: Zoro" when you search your library) | 2027-01-01 | ✓ |

## Pair bans you can tap (Z, 2027-01-01)

Checks: `tests/pieces/pairban.cjs` (25), phone and computer.

| What | Checked | OK |
|---|---|---|
| Wherever a pair ban is explained (card window, a deck's "to fix") each card named is a link that opens it on top; ×, back and refresh keep your place; a card with two pair bans names both (only the first showed before) | 2027-01-01 | ✓ |

## Naming a new deck, and a quieter "you own" (Z, 2027-01-01)

Checks: `tests/pieces/newdeck.cjs`. This changed on purpose, at Z's word: decks used to name themselves, so the older checks for that now expect the naming pop-up first.

| What | Checked | OK |
|---|---|---|
| Every new deck (add to deck, create new, a leader's "build a deck") asks for its name after the leader, one suggested; nothing is made before that | 2027-01-01 | ✓ |
| Made while adding a card (deck or list): it says it's made with the card in it, "open it" or stay; the leaders are their own step, so back goes one step back | 2027-01-01 | ✓ |
| The card window says "you have 0 in your collection" in one quiet line; "edit" opens − / + right there | 2027-01-01 | ✓ |
| A deck's "to fix" text is readable on light pages | 2027-01-01 | ✓ |

## Typing what a card does shows every kind of it (Z, 2027-01-01, test version)

Checks: "typing what a card does" in `tests/pieces/search.cjs`. The kinds are in `src/lib/ourtags.js`; which cards have them comes from `tools/read_effects.cjs`.

| Check | Date | Result |
|---|---|---|
| Typing trash, k.o., life or cost drops down every kind of it (opponent's character, your own, life, hand, deck), under "effects on opponent's side" and "effects on your side" | 2027-01-02 | ✓ |
| "trash opponents life" or "trash your character" goes straight to that one; the number beside each choice is what tapping it gives | 2027-01-01 | ✓ |
| No card that says it trashes an opponent's character, its own, a life or a hand card is missing from its choice | 2027-01-01 | ✓ |
| Typing trash and leaving it there finds the same cards as before; names, colors and abilities still come first when that's what you typed | 2027-01-01 | ✓ |
| The same choices on the search page and in advanced search; refresh keeps the one you picked | 2027-01-01 | ✓ |

## Whose cards, and whose turn (Z, 2027-01-01, test version)

Checks: "whose cards, and whose turn" in `tests/pieces/search.cjs`. How a turn is read is in `tools/read_effects.cjs` (turnOf): [On Play], [Main], [When Attacking]… are yours; [Counter], [Trigger], [On Block]… are your opponent's; [On K.O.] and effects that are always on are both; something that lasts into your opponent's next turn is both.
Read by hand: 120 cards picked at random, in two lots of 60. First lot: 4 had something wrong or missing. Second lot, after fixing those: 1 on the wrong turn, 3 with an effect that had no name yet. All fixed.

| Check | Date | Result |
|---|---|---|
| "cost reduction" asks which: lowers cost of opponent's characters, or costs you less to play; left alone it finds both | 2027-01-01 | ✓ |
| No effect you can pick leaves out whose cards it means; cards the older, vaguer ones found are all under one that says | 2027-01-01 | ✓ |
| A card that lets you pick either side is under yours, your opponent's and "either side" | 2027-01-01 | ✓ |
| Every card of every effect works on your turn, your opponent's, or both; none lost in the split; 22 cards read by hand are right | 2027-01-01 | ✓ |
| The turn buttons keep the keyboard and the drop-down, change the numbers, go on the tag, survive refresh, start over with the next search; typing the turn works too | 2027-01-01 | ✓ |
| Advanced search has the same turn choice, and changing it there changes the tag | 2027-01-01 | ✓ |

## Search effects in exact game terms (Z, 2027-01-02)
| What | Checked | Result |
|---|---|---|
| Every effect is named in the cards' own words, none casual; one effect per line | 2027-01-02 | ✓ |
| One that covers several (Remove opponent's Character, Protect your Character…) names each, with commas, and finds exactly those added up | 2027-01-02 | ✓ |
| Typing "cost" only offers effects that say cost (resting your DON!! no longer shows) | 2027-01-02 | ✓ |
| Resting your Character, Leader, Stage and DON!! are apart; so are can't be K.O.'d in battle, by effects, can't be removed, and "instead"; 24 cards read by hand | 2027-01-02 | ✓ |
| Older names and short words (searcher, mill, plays from trash) still work; a plain word by itself is still just that word | 2027-01-02 | ✓ |
| Headings are bigger, in another color, with a bar; card counts are smaller; easy to read in all six themes | 2027-01-02 | ✓ |
| Advanced lists them by side, then Character / cost and power / hand, deck, trash / Life / DON!!; nothing runs off the screen | 2027-01-02 | ✓ |
