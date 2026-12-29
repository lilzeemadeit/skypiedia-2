// Skypiedia 2 — plain checks. Every check is one sentence that must stay true.
// Add a check for every new thing we build. Never weaken a check to make it pass:
// if a check is wrong, change it on purpose and say why in the commit.
// Run everything with: sh tests/run-all.sh
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const dataSrc = read('src/data.js');
const DATA = JSON.parse(dataSrc.slice(dataSrc.indexOf('{'), dataSrc.lastIndexOf('}') + 1));
const { makeEngine } = require(path.join(ROOT, 'src/engine.js'));
const E = makeEngine(DATA);

const results = [];
const check = (name, fn) => { let ok = false, note = ''; try { const r = fn(); ok = r === true || (Array.isArray(r) && r[0] === true); if (Array.isArray(r)) note = r[1] || ''; } catch (e) { note = 'error: ' + e.message; } results.push({ name, ok, note }); };
const search = (typed, opts = {}) => { const s = E.newS(); Object.assign(s, opts); if (typed) E.applyTyped(s, typed); return E.runSearch(s, opts.sort); };
const n = x => x.toLocaleString('en-US');

// ---- card data ----
// at least, not exactly: new cards arrive by themselves (.github/workflows/cards.yml), but cards must never disappear
check('The card data has at least 3,004 cards', () => [E.CARDS.length >= 3004, n(E.CARDS.length)]);
check('The card data has more than 5,000 versions (alt arts, reprints)', () => { const v = E.CARDS.reduce((a, c) => a + c.ver.length, 0); return [v > 5000, n(v)]; });
check('Every card has a number, name and card type', () => E.CARDS.every(c => c.id && c.name && ['Leader', 'Character', 'Event', 'Stage'].includes(c.cat)));
check('OP-18 is in the card data', () => E.SETS.includes('OP-18'));
check('ST-37 and ST-38 are in the card data with all 17 cards each', () => ['ST37', 'ST38'].every(p => E.CARDS.filter(c => c.id.startsWith(p + '-')).length === 17));
check('A brand-new set counts as the newest without anyone editing the release order', () => { const d = JSON.parse(JSON.stringify(DATA)); const c = JSON.parse(JSON.stringify(d.cards.find(r => r[0] === 'OP18-001'))); c[0] = 'OP99-001'; c[14] = [['OP99-001', 'L', 'OP-99']]; d.cards.push(c); const N = makeEngine(d); return N.setRank('OP-99') === 0 && N.setRank('OP-18') > 0; });
check('A new set, set line, type and rarity all reach the filters without anyone editing them', () => { const d = JSON.parse(JSON.stringify(DATA)); const c = JSON.parse(JSON.stringify(d.cards.find(r => r[0] === 'OP18-001'))); c[0] = 'PEB01-001'; c[10] = ['Brand New Crew']; c[14] = [['PEB01-001', 'DreamRare', 'PEB-01']]; d.cards.push(c); const N = makeEngine(d); const f = t => { const s = N.newS(); N.applyTyped(s, t); return N.runSearch(s).map(x => x.id).join(); };
  return N.SETS.includes('PEB-01') && N.TYPES.includes('Brand New Crew') && N.RARS.some(r => r[0] === 'DreamRare') && f('set:peb-01') === 'PEB01-001' && f('type:"Brand New Crew"') === 'PEB01-001' && f('rarity:dreamrare') === 'PEB01-001'; });
check('Every set sits in exactly one group in the set filter, and premium extra boosters sit with extra + best sets', () => { const rows = eval(read('src/lib/filters.js').match(/SETROWS:(\[\[.*\]\]),/)[1]); const hit = s => rows.filter(r => r[1].test(s)).map(r => r[0]); return E.SETS.every(s => hit(s).length === 1) && hit('PEB-01').join() === 'setExtra'; });
check('Every card in the "added" record is a real card', () => DATA.added.length > 0 && DATA.added.every(([d, ids]) => /^\d{4}-\d\d-\d\d$/.test(d) && ids.every(i => E.BY[i])));
check('Every set in the card data has a place in the release order', () => { const m = E.SETS.filter(s => /^(OP|EB|ST|PRB)/.test(s) && !E.RELORDER.includes(s)); return [m.length === 0, m.join(', ')]; });

// ---- search ----
check('Searching "has:Rush" returns more than 50 cards', () => { const r = search('has:Rush'); return [r.length > 50, n(r.length) + ' cards']; });
check('Every card found by "has:Rush" really has Rush', () => search('has:Rush').every(c => c.has.includes('Rush')));
check('Searching "has:Blocker" returns more than 100 cards', () => { const r = search('has:Blocker'); return [r.length > 100, n(r.length) + ' cards']; });
check('Searching "type:Revolutionary Army" finds only Revolutionary Army cards', () => { const r = search('type:"Revolutionary Army"'); return [r.length > 20 && r.every(c => c.types.includes('Revolutionary Army')), n(r.length) + ' cards']; });
check('Searching a name ("luffy") finds Luffy cards', () => { const r = search('luffy'); return [r.length > 30 && r.every(c => /luffy/i.test(c.name + ' ' + c.alias.join(' '))), n(r.length) + ' cards']; });
check('Searching text ("draw 2 cards") finds cards whose text says it', () => { const r = search('"draw 2 cards"'); return [r.length > 20 && r.every(c => /draw 2 cards/i.test(c.text + ' ' + c.trig)), n(r.length) + ' cards']; });
check('Legal only shows fewer cards than All cards', () => { const a = search('', { legal: true }).length, b = search('', { legal: false }).length; return [a < b, `${n(a)} legal of ${n(b)}`]; });
check('Banned cards never show in Legal only', () => search('', { legal: true }).every(c => !E.BANNED.has(c.id)));
check('Red filter shows only cards that are at least partly red', () => search('', { colors: ['R'] }).every(c => c.col.includes('R')));
check('Cost 1–3 shows only cards costing 1, 2 or 3', () => search('cost:1-3').every(c => c.cost >= 1 && c.cost <= 3));
check('Counter 2000 shows only +2000 counter cards', () => { const r = search('counter:2000'); return [r.length > 50 && r.every(c => c.counter === 2000), n(r.length) + ' cards']; });
check('Power ≥ 7000 shows only cards with 7000 power or more', () => search('power:>=7000').every(c => c.power >= 7000));
check('"-has:Blocker" leaves out every Blocker', () => search('has:Rush -has:Blocker').every(c => !c.has.includes('Blocker')));
check('"luffy or zoro" finds both Luffy and Zoro cards', () => { const r = search('luffy or zoro'); return r.some(c => /luffy/i.test(c.name)) && r.some(c => /zoro/i.test(c.name)); });
check('Typing a word the search doesn\'t know ("nonsense:zzz") is reported back, not silently dropped', () => { const s = E.newS(); return E.applyTyped(s, 'nonsense:zzz').length === 1; });
check('While adding to a deck, Leaders don\'t show in results', () => search('', { noLeaders: true }).every(c => c.cat !== 'Leader'));
check('All versions shows more rows than One per card', () => { const s = E.newS(); const l = E.runSearch(s); const one = E.expand(l, s).length; s.versions = true; const all = E.expand(l, s).length; return [all > one, `${n(one)} → ${n(all)}`]; });
check('Sort by Cost puts cheaper cards first', () => { const r = search('', { sort: 'cost' }).filter(c => c.cost != null); return r.every((c, i) => i === 0 || r[i - 1].cost <= c.cost); });
check('Sort by Power, high to low puts the strongest first', () => { const r = search('', { sort: 'powerdn' }).filter(c => c.power != null); return r.every((c, i) => i === 0 || r[i - 1].power >= c.power); });
check('Newest sort puts an OP-18 card before an OP-01 card', () => { const a = E.CARDS.find(c => c.ver[0][2] === 'OP-18'), b = E.CARDS.find(c => c.ver[0][2] === 'OP-01'); return E.relRank(a) < E.relRank(b); });
check('Typing "rev" suggests the Revolutionary Army type', () => E.suggest('rev').some(g => g.items.some(i => i.k === 'type' && i.v === 'Revolutionary Army')));
check('"Reads as" describes a search in plain words', () => { const s = E.newS(); s.colors = ['R']; return E.readsAs(s) === 'Red, Legal cards'; });

// ---- decks ----
const leader = E.BY['OP01-001'];
const legalFill = (col, skip = []) => E.CARDS.filter(c => c.cat !== 'Leader' && E.legal(c) && c.col === col && !skip.includes(c.id) && E.maxCopies(c) === 4);
const makeDeck = () => { const d = { type: 'deck', leader: leader.id, cards: {} }; let left = 50; for (const c of legalFill(leader.col[0])) { if (!left) break; const k = Math.min(4, left); d.cards[c.id] = k; left -= k; } return d; };
check('A 50-card, single-color, legal deck passes the legality check', () => { const d = makeDeck(); const i = E.deckCheck(d); return [i.length === 0, i.join('; ')]; });
check('A deck with 49 cards says "1 to go"', () => { const d = makeDeck(); const k = Object.keys(d.cards)[0]; d.cards[k]--; return E.deckCheck(d).some(t => /49 of 50 cards — 1 to go/.test(t)); });
check('5 copies of a card is flagged', () => { const d = makeDeck(); const ks = Object.keys(d.cards); d.cards[ks[0]] = 5; d.cards[ks[1]]--; return E.deckCheck(d).some(t => /5 copies/.test(t)); });
check('A card that doesn\'t match the Leader\'s colors is flagged', () => { const d = makeDeck(); const off = legalFill('B')[0]; const ks = Object.keys(d.cards); d.cards[ks[0]]--; d.cards[off.id] = 1; return E.deckCheck(d).some(t => /doesn't match the Leader's colors/.test(t)); });
check('The four leaders that limit their deck are read right, and no leader with such a rule is missed', () => {
  const want = { 'OP12-001': c => !(c.cost >= 5), 'OP13-079': c => !(c.cat === 'Event' && c.cost >= 2), 'P-117': c => c.types.includes('East Blue'), 'ST37-001': c => c.types.includes('Alabasta') };
  const has = E.CARDS.filter(c => c.cat === 'Leader' && /\binclude\b[^.]*\bin your deck/i.test(c.text)).map(c => c.id).sort(), got = E.CARDS.filter(c => E.deckRule(c.id)).map(c => c.id).sort();
  const wrong = Object.keys(want).filter(l => E.CARDS.some(c => c.cat !== 'Leader' && E.deckRule(l).takes(c) !== want[l](c)));
  return [has.join() === Object.keys(want).sort().join() && got.join() === has.join() && !wrong.length, `${has} / ${got} / ${wrong}`]; });
check('A deck names every card its leader\'s own rule forbids, and says nothing about the ones it allows', () => {
  const two = (l, bad, ok) => { const i = E.deckCheck({ type: 'deck', leader: l, cards: { [bad.id]: 1, [ok.id]: 1 } }).filter(x => /this Leader can/.test(x)); return i.length === 1 && i[0].startsWith(bad.name); };
  const f = (col, t) => E.CARDS.find(c => c.cat !== 'Leader' && c.col === col && t(c));
  return two('OP12-001', f('R', c => c.cost === 5), f('R', c => c.cost === 4)) && two('OP13-079', f('K', c => c.cat === 'Event' && c.cost === 2), f('K', c => c.cat === 'Character' && c.cost === 9)) && two('P-117', f('B', c => !c.types.includes('East Blue')), f('B', c => c.types.includes('East Blue'))) && two('ST37-001', f('R', c => !c.types.includes('Alabasta')), f('B', c => c.types.includes('Alabasta'))); });
check('A banned card is flagged', () => { const d = makeDeck(); const b = [...E.BANNED].map(id => E.BY[id]).find(c => c && c.cat !== 'Leader'); d.cards[b.id] = 1; return E.deckCheck(d).some(t => /is banned/.test(t)); });
check('Deck stats count the cost curve to 50', () => { const s = E.deckNumbers(makeDeck()); return s.curve.reduce((a, b) => a + b, 0) === 50; });
check('A sample hand is 5 cards from the deck', () => { const d = makeDeck(); const h = E.shuffleHand(d); return h.length === 5 && h.every(id => d.cards[id]); });
check('Importing "4xOP01-016" reads 4 copies of OP01-016', () => E.parseDeckText('4xOP01-016').cards['OP01-016'] === 4);
check('Importing "4 Nami (OP01-016)" reads 4 copies of OP01-016', () => E.parseDeckText('4 Nami (OP01-016)').cards['OP01-016'] === 4);
check('Importing a list with the Leader sets the Leader', () => E.parseDeckText('1xOP01-001\n4xOP01-016').leader === 'OP01-001');

// ---- prices ----
const P = JSON.parse(read('prices.json'));
const X = JSON.parse(read('extras.json'));
check('prices.json has a date', () => [!!P.asOf, P.asOf]);
check('prices.json prices more than 3,000 card versions', () => { const k = Object.keys(P.v).length; return [k > 3000, n(k)]; });
check('A regular print (EB01-001) has a TCGplayer price', () => { const p = E.priceOf(P, 'EB01-001'); return [!!p && p.pid > 0, p ? `product ${p.pid}, $${p.m}` : 'none']; });
check('extras.json lists extra TCGplayer arts and art names', () => Object.keys(X.x).length > 50 && Object.keys(X.lab).length > 50);
check('Art names drop number tags ("Black Maria (Illustration Box Vol.2) (119)" → "Illustration Box Vol.2")', () => E.artName('Black Maria (Illustration Box Vol.2) (119)') === 'Illustration Box Vol.2');
check('No two versions of a card share one TCGplayer listing', () => { const seen = {}, bad = []; for (const [k, v] of Object.entries(P.v)) { const key = k.split('_')[0] + ':' + v[0]; if (seen[key]) bad.push(seen[key] + '+' + k); seen[key] = k; } return [bad.length === 0, bad.slice(0, 5).join(', ')]; });
check('version.json names the same version as the built page, so open pages can tell when a newer one is out', () => { const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).v, m = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/window\.VER='([^']+)'/); return [!!m && m[1] === v, `${m && m[1]} vs ${v}`]; });
// ---- the arts Bandai's list leaves out (arts.json) ----
const A = JSON.parse(read('arts.json'));
const artsEngine = () => { const N = makeEngine(JSON.parse(JSON.stringify(DATA))); new Function('E', 'CONFIG', 'PRICES', read('src/lib/arts.js') + ';return ARTS')(N, {}, { P: null }).put(A); return N; };
check('Both full-art Kaya promos (Winner Pack and Celebration Pack) are among her arts', () => { const v = artsEngine().BY['OP03-044'].ver.map(x => x[0]); return [v.includes('OP03-044~t537443') && v.includes('OP03-044~t580044'), v.length + ' arts']; });
check('Every extra art belongs to a card we have and is on that card\'s TCGplayer list', () => { const bad = Object.entries(A.x).flatMap(([c, l]) => l.filter(a => !E.BY[c] || !(P.c[c] || []).some(x => x[0] === a[0])).map(a => c + ' ' + a[0])); return [!bad.length, bad.slice(0, 5).join(', ')]; });
check('No extra art repeats a version the card already has', () => { const N = artsEngine(), bad = N.CARDS.filter(c => { const k = c.ver.map(v => v[0]); return new Set(k).size !== k.length; }); return [!bad.length, bad.map(c => c.id).join(', ')]; });
check('Extra arts stay a small, picked group: under a quarter of the TCGplayer-only listings', () => { const n1 = Object.values(A.x).flat().length, n2 = Object.values(X.x).flat().length; return [n1 > 200 && n1 < n2 / 4, `${n1} of ${n2}`]; });
check('Extra arts never become the main picture of a card', () => artsEngine().CARDS.every(c => !E.tcgPid(c.ver[0][0])));
check('The promo set filter finds the extra promo arts', () => artsEngine().BY['OP03-044'].ver.find(v => v[0] === 'OP03-044~t537443')[2] === 'Promotion card');

check('The price job runs every day', () => /cron: '43 21 \* \* \*'/.test(read('.github/workflows/prices.yml')));
check('The price job has saved prices in the last 3 days', () => { const d = new Date(P.asOf + ' UTC'); const days = (Date.now() - d) / 864e5; return [days < 3, P.asOf]; });

// ---- safety ----
const src = ['src/config.js', 'src/engine.js', 'src/app.js', ...fs.readdirSync(path.join(ROOT, 'src/lib')).map(f => 'src/lib/' + f), ...fs.readdirSync(path.join(ROOT, 'src/screens')).map(f => 'src/screens/' + f)].map(f => [f, read(f)]);
check('Every saved-data key starts with skypiedia2. (never the old app\'s keys)', () => { const bad = src.filter(([, t]) => /['"`]skypiedia\.[a-z]/.test(t)).map(([f]) => f); return [bad.length === 0, bad.join(', ')]; });
check('The site\'s own web address isn\'t written into the app', () => { const bad = src.filter(([, t]) => /github\.io|raw\.githubusercontent\.com/.test(t)).map(([f]) => f); return [bad.length === 0, bad.join(', ')]; });
check('Nothing points at the Bounty Board database', () => { const all = [...src, ['tools/prices.py', read('tools/prices.py')], ['.github/workflows/prices.yml', read('.github/workflows/prices.yml')]]; const bad = all.filter(([, t]) => t.includes('ebsgqefxokkgihfjrvvh')).map(([f]) => f); return [bad.length === 0, bad.join(', ')]; });
check('Card pictures come from the Skypiedia 2 database', () => /bqprvejfkspwboofazfh/.test(read('src/config.js')));
check('index.html is rebuilt from the current files', () => { const h = read('index.html'); return src.every(([f, t]) => f === 'src/app.js' || f.startsWith('src/screens/') || f.startsWith('src/lib/') || f === 'src/config.js' || f === 'src/engine.js' ? h.includes(t.trim().split('\n').slice(-1)[0]) : true); });
check('No shared helper file is longer than 300 lines (small helpers, not a second giant file)', () => { const big = src.filter(([f, t]) => f.startsWith('src/lib/') && t.split('\n').length > 300).map(([f]) => f); return [big.length === 0, big.join(', ')]; });
check('No screen file is longer than 600 lines (one file per screen, no giant files)', () => { const big = src.filter(([f, t]) => f.startsWith('src/screens/') && t.split('\n').length > 600).map(([f]) => f); return [big.length === 0, big.join(', ')]; });

// ---- words (both wording styles) ----
// words.js plus every words_<screen>.js (same format), so every word is checked
const wordsSrc = [read('src/lib/words.js'), ...src.filter(([f]) => /^src\/lib\/words_\w+\.js$/.test(f)).map(([, t]) => t)].join('\n');
const WORDS = new Function('store', wordsSrc + '; return WORDS;')({ get: () => ({}) });
check('Every word in the words files has a casual and a formal version', () => { const bad = Object.entries(WORDS).filter(([, v]) => !Array.isArray(v) || v.length !== 2 || !v[0] || !v[1]).map(([k]) => k); return [bad.length === 0, bad.join(', ')]; });
check('The app never says "loops" or "wish list" (just "lists")', () => { const bad = Object.entries(WORDS).filter(([, v]) => v.some(x => typeof x === 'string' && /loops?|wish ?list/i.test(x))).map(([k]) => k); return [bad.length === 0, bad.join(', ')]; });
check('Home counts read "1 deck · 2 lists" (singular and plural right)', () => WORDS.libCount[0](1, 2) === '1 deck · 2 lists' && WORDS.libCount[1](0, 1) === '0 decks · 1 list');
check('Every screen file registers itself in SCREENS', () => { const bad = src.filter(([f, t]) => f.startsWith('src/screens/') && !/SCREENS\.[a-z]\w*\s*=/.test(t)).map(([f]) => f); return [bad.length === 0, bad.join(', ')]; });

// ---- themes ----
{
  const mkTheme = () => { const s = {}, ls = {}; return new Function('store', 'localStorage', 'CONFIG', 'PHOTO', 'document', 'W', 'TESTV', [read('src/lib/color.js'), read('src/lib/pubthemes.js'), read('src/lib/theme.js')].join('\n') + '; THEME.apply=()=>{}; return {COLOR,THEME,HLSET};')({ get: () => s, save() {} }, { getItem: k => ls[k] || null, setItem: (k, v) => { ls[k] = v; }, removeItem: k => { delete ls[k]; } }, { keys: { photo: 'skypiedia2.photo.' } }, { keep: (id, d) => { ls['skypiedia2.photo.' + id] = d; return true; } }, {}, (k, a) => a ? k + ' ' + a : k, { on: false }); };
  const { COLOR, THEME, HLSET } = mkTheme();
  const writing = t => { const c = THEME.colors(t), v = c.vars, w = (n, ink, ons) => [n, COLOR.worst(ink, ons)]; return [w('title', v['--p-t'], c.page), w('small on background', v['--p-s'], c.page), w('accent on background', v['--p-a'], c.page), w('panel', v['--g-t'], c.gl), w('small on panel', v['--g-s'], c.gl), w('accent on panel', v['--g-a'], c.gl), w('delete', v['--danger'], c.gl), w('WANTED', v['--wanted'], c.gl), w('main button', v['--a-t'], c.aon), w('small on main button', v['--a-s'], c.aon), w('name button', v['--g-t'], [v['--pill']]), w('pop-up words', v['--q-t'], c.pop.gl), w('small in pop-ups', v['--q-s'], c.pop.gl), w('accent in pop-ups', v['--q-a'], c.pop.gl), w('delete in pop-ups', v['--q-danger'], c.pop.gl), w('main button in pop-ups', v['--qa-t'], c.pop.aon), w('small on it', v['--qa-s'], c.pop.aon)]; };
  const weak = t => writing(t).filter(([, n]) => n < 4.5).map(([n, x]) => `${t.name}: ${n} ${x.toFixed(2)}`);
  check('Black on white has the most contrast there is (21 to 1)', () => Math.abs(COLOR.contrast('#000000', '#ffffff') - 21) < .01);
  check('Every ready-made theme is easy to read everywhere (titles, small words, buttons, pop-ups, at least 4.5 to 1)', () => { const bad = THEME.READY.flatMap(weak); return [bad.length === 0, bad.join(', ') || THEME.READY.map(t => t.name).join(', ')]; });
  check('Any accent color stays readable on every ready-made theme, dark or light, in all three pop-up looks (216 accents)', () => { const bad = []; for (const t of THEME.READY) for (const look of ['glass', 'solid', 'photo']) for (const panel of ['dark', 'light']) for (let r = 0; r < 256; r += 51) for (let g = 0; g < 256; g += 51) for (let b = 0; b < 256; b += 51) { if (bad.length < 5) bad.push(...weak({ ...t, look, panel, accent: COLOR.hex([r, g, b]) })); } return [bad.length === 0, bad.join(', ')]; });
  check('A photo with bright white next to black still gets readable words', () => { const bad = []; for (const panel of ['dark', 'light']) for (const look of ['glass', 'solid', 'photo']) bad.push(...weak({ ...THEME.READY[0], photo: 1, panel, look, tone: ['#000000', '#404040', '#808080', '#c0c0c0', '#ffffff'] })); return [bad.length === 0, bad.join(', ')]; });
  check('Glass pop-ups are readable at every spot on the slider, with any tint, on every ready-made theme and on a black-and-white photo', () => { const bad = [], on = [...THEME.READY, { ...THEME.READY[0], name: 'photo', photo: 1, tone: ['#000000', '#404040', '#808080', '#c0c0c0', '#ffffff'] }]; for (const t of on) for (const clear of [10, 25, 40, 60, 80, 100]) for (let r = 0; r < 256; r += 51) for (let g = 0; g < 256; g += 51) for (let b = 0; b < 256; b += 51) if (bad.length < 5) bad.push(...weak({ ...t, look: 'glass', clear, tint: COLOR.hex([r, g, b]) }).map(x => clear + ' ' + COLOR.hex([r, g, b]) + ' ' + x)); return [bad.length === 0, bad.join(', ')]; });
  check('Solid pop-ups and boxes on the page are readable in any color', () => { const bad = []; for (const t of [THEME.READY[0], THEME.READY[2]]) for (const k of [0, 50, 100]) for (let r = 0; r < 256; r += 51) for (let g = 0; g < 256; g += 51) for (let b = 0; b < 256; b += 51) { const c = COLOR.hex([r, g, b]); if (bad.length < 5) bad.push(...weak({ ...t, look: 'solid', tint: c, box: { c, k } }).map(x => k + ' ' + c + ' ' + x)); } return [bad.length === 0, bad.join(', ')]; });
  check('Pop-ups with their own picture stay readable, however faded you make it', () => { const bad = []; for (const tones of [['#000000', '#404040', '#808080', '#c0c0c0', '#ffffff'], ['#f8e0e8', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], ['#000000', '#101010', '#202020', '#303030', '#404040']]) for (const pfade of [0, 30, 60, 100]) for (const tint of ['', '#4a3460', '#f3e6cd', '#c04080']) bad.push(...weak({ ...THEME.READY[0], look: 'photo', pop: 1, popTone: tones, pfade, tint })); return [bad.length === 0, bad.slice(0, 5).join(', ')]; });
  check('The slider really is as see-through as you say: 10 is 10% solid, 100 is solid', () => [10, 55, 100].every(n => THEME.colors({ ...THEME.READY[0], clear: n }).vars['--sheet'].endsWith('/' + n / 100 + ')')));
  check('A dark tint you pick is used exactly as it is', () => ['#4a3460', '#123456', '#68223a', '#f3e6cd'].every(c => THEME.colors({ ...THEME.READY[0], look: 'solid', tint: c }).vars['--sheet'] === `rgb(${COLOR.trio(c)}/1)`));
  check('No ready-made theme needs a color warning', () => { const bad = THEME.READY.filter(t => THEME.accentFix(t) || THEME.hlFix(t)).map(t => t.name); return [bad.length === 0, bad.join(', ')]; });
  check('An accent that gets lost on the panels gets a warning and a closest color that works', () => { const t = { ...THEME.READY[0], accent: '#3a3640' }, f = THEME.accentFix(t); return [!!f && !THEME.accentFix({ ...t, accent: f }), f]; });
  check('Two highlight colors that look alike get a warning and a color that fixes it', () => { const hl = [...HLSET]; hl[3] = '#3dc6b6'; const f = THEME.hlFix({ hl }); if (!f || !f.to) return false; hl[f.b] = f.to; return [!THEME.hlFix({ hl }), f.to]; });
  check('Changing a ready-made theme makes your own copy and never touches the original', () => { const { THEME: T } = mkTheme(); const was = JSON.stringify(T.READY); T.use('sunny'); T.edit({ accent: '#123456' }); return T.mine().length === 1 && T.cur().accent === '#123456' && JSON.stringify(T.READY) === was && !T.cur().ready; });
  check('You can have 5 themes of your own, and a sixth is turned down without losing anything', () => { const { THEME: T } = mkTheme(); for (let i = 0; i < 5; i++) T.copy(T.READY[0], 'n' + i); return T.mine().length === 5 && T.copy(T.READY[0], 'six') === null && (T.use('paper'), T.edit({ accent: '#000000' })) === null && T.mine().length === 5 && T.cur().id === 'paper'; });
  check('Deleting your theme goes back to the ready-made one it came from', () => { const { THEME: T } = mkTheme(); T.use('sunset'); T.edit({ look: 'solid' }); T.remove(T.cur().id); return T.cur().id === 'sunset' && T.mine().length === 0; });
}

// ---- bounty board ----
{
  const board = decks => { const s = {}, all = decks; const LIB = { byId: id => all.find(l => l.id === id), lists: () => [], tags: () => [] }; return new Function('store', 'E', 'LIB', 'DK', 'W', 'PRICES', read('src/lib/bounty.js') + '; return BB;')({ get: () => s, save() {} }, E, LIB, { art: (d, id) => id }, k => k, { of: () => ({ m: 2 }) }); };
  const two = E.CARDS.filter(c => c.cat === 'Leader' && c.name === 'Yamato').slice(0, 2), A = { id: 'a', type: 'deck', name: 'A', leader: two[0].id, cards: { 'OP01-016': 4, 'OP01-025': 2 } }, B = { id: 'b', type: 'deck', name: 'B', leader: two[1].id, cards: { 'OP01-016': 3 } };
  check('A bounty board adds up what every deck needs, leaders too', () => { const b = board([A, B]); b.put(['a', 'b']); return [b.left() === 11, b.left() + ' cards']; });
  check('Putting a deck on the bounty board again keeps what you said you have', () => { const a = JSON.parse(JSON.stringify(A)), b = board([a]); b.put(['a']); b.set('a', 'OP01-016', 1); a.cards['OP01-025'] = 4; b.put(['a']); const r = b.rows().map(x => x.art + x.need).join(); return [r.includes('OP01-0161') && r.includes('OP01-0254'), r]; });
  check('Cards you got in the store never take more off the board than you got', () => { const b = board([A, B]); b.put(['a', 'b']); for (let i = 0; i < 5; i++) b.pick('OP01-016', 1); b.finish(); const r = b.rows().find(x => x.art === 'OP01-016'); return [r.need === 2 && r.got === 0 && b.left() === 6, r.need + ' left']; });
  check('You can\'t get more copies than the board needs, or fewer than none', () => { const b = board([B]); b.put(['b']); for (let i = 0; i < 9; i++) b.pick('OP01-016', 1); const hi = b.gotN(); for (let i = 0; i < 9; i++) b.pick('OP01-016', -1); return hi === 3 && b.gotN() === 0; });
  check('Leaders get their short name on the board: luffy, ace, chopper, newgate, law', () => { const b = board([]); const r = ['Monkey.D.Luffy', 'Portgas.D.Ace', 'Tony Tony.Chopper', 'Edward.Newgate', 'Trafalgar Law'].map(b.first).join(); return [r === 'luffy,ace,chopper,newgate,law', r]; });
}

// ---- more filters (advanced search) ----
{
  const { TERMS, FL } = new Function('E', 'W', 'CTAGS', 'LIB', 'OURTAGS', 'lc', 'QS', 'SC', 'nav', [read('src/lib/terms.js'), read('src/lib/filters.js')].join('\n') + '; return {TERMS,FL};')(E, (k, ...a) => [k, ...a].join(' '), { of: () => [], all: () => ({}) }, {}, new Function(read('src/lib/ourtags.js') + '; return OURTAGS;')(), s => String(s).toLowerCase(), {}, {}, {});
  const find = ts => E.CARDS.filter(c => TERMS.pass(ts, c)), t = (k, v, op = 'and', x = {}) => ({ k, v, op, ...x }), ops = ts => ts.map(x => x.op + ' ' + x.v).join(', ');
  check('Tapping a filter once includes it, twice leaves it out, three times takes it off', () => { const x = { k: 'has', v: 'Rush' }, a = FL.tap([], x), b = FL.tap(a, x), c = FL.tap(b, x); return [FL.on(a, x) === 1 && FL.on(b, x) === -1 && c.length === 0, [ops(a), ops(b), ops(c)].join(' | ')]; });
  check('Two attributes, sets or rarities mean either one; two abilities mean both', () => { const two = (a, b) => ops(FL.tap(FL.tap([], a), b)); const r = [two({ k: 'attr', v: 'Slash' }, { k: 'attr', v: 'Strike' }), two({ k: 'set', v: 'OP-05' }, { k: 'set', v: 'OP-06' }), two({ k: 'has', v: 'Rush' }, { k: 'has', v: 'Blocker' })]; return [r.join('|') === 'and Slash, or Strike|and OP-05, or OP-06|and Rush, and Blocker', r.join(' | ')]; });
  check('Leaving out two attributes leaves out both', () => { const s = { k: 'attr', v: 'Slash' }, k = { k: 'attr', v: 'Strike' }, r = find([s, s, k, k].reduce(FL.tap, [])); return r.length > 0 && r.every(c => !c.attrs.includes('Slash') && !c.attrs.includes('Strike')); });
  check('Taking the first tag off "red, rush or blocker" never turns "and" into "or"', () => { const r = ops(TERMS.off([t('color', 'R'), t('has', 'Rush'), t('has', 'Blocker', 'or')], 1)); return [r === 'and R, and Blocker', r]; });
  check('A set and a rarity together mean one printing that is both', () => { const r = find([t('set', 'OP-05'), t('rar', 'SecretRare')]), w = E.CARDS.filter(c => c.ver.some(v => v[2] === 'OP-05' && v[1] === 'SecretRare')); return [r.length > 0 && r.length === w.length, r.length + ' cards']; });
  check('With a set picked, only that set\'s printings of a card show', () => { const c = E.CARDS.find(c => new Set(c.ver.map(v => v[2])).size > 1), s = c.ver[1][2], r = TERMS.vers([t('set', s)], c); return r.length > 0 && r.length < c.ver.length && r.every(v => v[2] === s); });
  check('Every one of Skypiedia 1\'s "what the card does" filters, abilities, attributes, sets and rarities is still here', () => { const used = new Set(new Function(read('src/lib/ourtags.js') + '; return OURTAGS;')().flatMap(o => o.fx || [])), miss = [...E.FX.map(f => f[0]).filter(f => !used.has(f)), ...E.SETS.filter(s => FL.SETROWS.filter(r => r[1].test(s)).length !== 1)]; return [miss.length === 0, miss.join(', ')]; });
  check('Looking in the trigger finds the same cards Skypiedia 1 does ("draw" in the trigger, K.O. in the effect)', () => { const old = q => search(q, { legal: false }).map(c => c.id).sort().join(), now = q => find([{ ...TERMS.known(q), op: 'and' }]).map(c => c.id).sort().join(); return [old('trigger:draw') === now('trigger: draw') && old('effect:"K.O."') === now('effect: k.o.') && now('trigger: draw').length > 0, find([{ ...TERMS.known('trigger: draw'), op: 'and' }]).length + ' cards']; });
  check('Power from 3000 to 6000, 6000 or more, and the same number twice all find exactly the right cards', () => { const ok = (a, b, f) => { const r = find(FL.setRange([], 'power', a, b)); return r.length > 0 && r.length === E.CARDS.filter(c => c.power != null && f(c.power)).length; }; return ok(3000, 6000, n => n >= 3000 && n <= 6000) && ok(6000, 3000, n => n >= 3000 && n <= 6000) && ok(6000, '', n => n >= 6000) && ok('', 2000, n => n <= 2000) && ok(5000, 5000, n => n === 5000) && FL.setRange([t('num', 5000, 'and', { f: 'power' })], 'power', '', '').length === 0; });
  check('Typing "cost 3 to 5", "3-5 cost" and "cost: 3-5" all mean the same', () => { const r = ['cost 3 to 5', '3-5 cost', 'cost: 3-5'].map(q => JSON.stringify(TERMS.known(q))); return [new Set(r).size === 1 && /"bt"/.test(r[0]), r[0]]; });
  check('Every card has a block number, except new cards Bandai has not numbered yet', () => { const fresh = new Set(DATA.added.flatMap(a => a[1])), miss = E.CARDS.filter(c => c.blk == null && !fresh.has(c.id)); return [miss.length === 0, miss.map(c => c.id).join(', ')]; });
  check('Block numbers match Bandai\'s list: 41 block X cards (40 listed, plus EB04-061, reprinted as X in OP-17), and 15 older cards that count as block 4', () => { const x = E.CARDS.filter(c => c.blk === 'X'), old = ['OP01-039', 'OP01-055', 'OP02-005', 'OP02-068', 'OP03-008', 'OP03-044', 'OP03-048', 'OP03-072', 'OP03-097', 'OP04-016', 'OP04-077', 'OP04-096', 'ST01-011', 'ST02-007', 'ST06-008']; return [x.length === 41 && ['OP01-016', 'EB04-061', 'OP05-119', 'EB05-014', 'OP17-005', 'OP18-065'].every(i => E.BY[i].blk === 'X') && old.every(i => E.BY[i].blk === 4) && E.BY['OP15-096'].blk === 4, x.length + ' block X']; });
  const on = (y, m, d) => makeEngine(DATA, new Date(y, m - 1, d));
  check('Until March 31, 2027, block X and blocks 2 and up are legal unless banned, and nothing in block 1 is', () => { const es = [on(2026, 4, 1), on(2027, 3, 31)]; return [es.every(e => e.BLOCKSOUT.join() === '1' && e.CARDS.every(c => e.legal(c) === (c.blk !== 1 && !e.BANNED.has(c.id)))), es.map(e => e.BLOCKSOUT.join()).join(' | ')]; });
  check('On April 1, 2027, block 2 rotates out by itself, and block X cards printed with a 1 or 2 stay legal', () => { const e = on(2027, 4, 1); return [e.BLOCKSOUT.join() === '1,2' && e.CARDS.every(c => e.legal(c) === (![1, 2].includes(c.blk) && !e.BANNED.has(c.id))) && ['OP01-016', 'EB01-006', 'OP05-119', 'OP01-039'].every(i => e.legal(e.BY[i])), 'blocks out: ' + e.BLOCKSOUT.join()]; });
  check('The older cards that count as block 4 are legal through March 31, 2029, then rotate out; block X never does', () => { const a = on(2029, 3, 31), b = on(2029, 4, 1); return [a.legal(a.BY['ST01-011']) && !b.legal(b.BY['ST01-011']) && b.legal(b.BY['EB04-061'])]; });
  check('Bandai\'s card corrections are in: every one in tools/corrections.json shows its corrected words, not the old ones', () => { const fx = JSON.parse(read('tools/corrections.json')).fixes, bad = fx.filter(([id, f, a, b]) => { const c = E.BY[id], v = f === 'types' ? c.types : c.text; return !(b === '' || v.includes(b)) || v.includes(a); }); return [fx.length >= 9 && !bad.length, bad.map(x => x[0]).join(', ') || fx.length + ' corrections']; });
  check('Picking blocks 3 and 4 finds every card in either one; typing "block 3 or block 4" finds the same cards', () => { const want = E.CARDS.filter(c => c.blk === 3 || c.blk === 4).length, a = find(FL.tap(FL.tap([], { k: 'block', v: 3 }), { k: 'block', v: 4 })), b = find(TERMS.read('block 3 or block 4')); return [want > 0 && a.length === want && b.length === want, `${a.length} / ${b.length} of ${want}`]; });
  check('"block x", "block: x" and "not block 1" are understood, and "blocker" still means the ability', () => { const n = q => find(TERMS.read(q)).length; return n('block x') === 41 && n('block: x') === 41 && find(TERMS.read('not block 1')).every(c => c.blk !== 1) && TERMS.read('blocker')[0].k === 'has'; });
  check('Every "type it instead" example is understood and finds cards', () => { const bad = FL.TRY.filter(q => { const r = TERMS.read(q); return !r || r.some(x => x.k === 'any') || !find(r).length; }); return [bad.length === 0, bad.join(', ')]; });
}

// ---- the odds (Lvl5.5) ----
{
  const ODDS = new Function(read('src/lib/odds.js') + '; return ODDS;')(), FIND = new Function('E', read('src/lib/finders.js') + '; return FIND;')(E), near = (a, b, d = .012) => Math.abs(a - b) <= d, pc = x => (x * 100).toFixed(1) + '%';
  /* the slow, sure way: go through every possible mix of X, Y and both in the cards you see */
  const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
  const count = (N, { a, b, c }, h, two) => { let ok = 0; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) for (let k = 0; k <= c; k++) if (two ? k > 1 || k && i + j || i && j : i + j + k) ok += C(a, i) * C(b, j) * C(c, k) * C(N - a - b - c, h - i - j - k); return ok / C(N, h); };
  const mixes = [[4, 0, 0, 0], [4, 4, 0, 1], [4, 3, 2, 1], [0, 0, 4, 1], [12, 4, 0, 1], [1, 1, 0, 1], [0, 3, 1, 1]];
  check('4 copies in 50 cards: 35% in your first 5, 58% with a mulligan', () => { const w = { a: 4, b: 0, c: 0 }, p = ODDS.plain(50, w, 0, { first: 1 }), q = ODDS.plain(50, w, 0, { first: 1, mull: 1 }); return [Math.round(p * 100) === 35 && Math.round(q * 100) === 58, pc(p) + ', ' + pc(q)]; });
  check('The odds of X, and of X and Y together, match counting every possible hand one by one', () => { const bad = []; for (const [a, b, c, two] of mixes) for (const N of [50, 41]) for (let h = 1; h <= 14; h++) if (Math.abs(ODDS.has(N, { a, b, c }, h, two) - count(N, { a, b, c }, h, two)) > 1e-9) bad.push([a, b, c, h].join('/')); return [bad.length === 0, bad.slice(0, 4).join(' ') || '196 cases']; });
  check('Practice games with no searchers land on the exact odds (within 1.2 points), every turn, with and without a mulligan', () => { let worst = 0; for (const [a, b, c, two] of mixes) for (const mull of [0, 1]) for (const first of [0, 1]) { const o = { two, mull, first }, r = ODDS.deal([{ n: a, x: 1 }, { n: b, y: 1 }, { n: c, x: 1, y: 1 }, { n: 50 - a - b - c }].map(k => ({ cost: 1, acts: [], ...k })), [], o); r.by.forEach((v, t) => { worst = Math.max(worst, Math.abs(v - ODDS.plain(50, { a, b, c }, t, o))); }); } return [worst <= .012, 'furthest off: ' + pc(worst)]; });
  check('A card that draws 2 for free on turn 1 is worth exactly 2 more cards', () => { const o = { first: 0 }, r = ODDS.deal([{ n: 4, x: 1, cost: 9, acts: [] }, { n: 46, cost: 9, acts: [] }], [{ every: false, don: 0, draw: 2 }], { ...o, games: 40000 }); return [near(r.by[1], ODDS.has(50, { a: 4, b: 0, c: 0 }, 8, 0)), pc(r.by[1])]; });
  check('Looking at 5 cards and taking the one you want is worth exactly 5 more cards', () => { const r = ODDS.deal([{ n: 4, x: 1, cost: 9, acts: [] }, { n: 46, cost: 9, acts: [] }], [{ every: true, don: 0, look: 5, take: 1, fit: [true, false] }], { first: 0, games: 40000 }); return [near(r.by[1], ODDS.has(50, { a: 4, b: 0, c: 0 }, 11, 0)) && near(r.by[2], ODDS.has(50, { a: 4, b: 0, c: 0 }, 17, 0)), pc(r.by[1]) + ', ' + pc(r.by[2])]; });
  check('Two copies of a stage never work side by side: a new one replaces the old one', () => { const go = stage => ODDS.deal([{ n: 1, x: 1, cost: 9, acts: [] }, { n: 20, cost: 1, stage, acts: [{ every: true, stage, don: 0, draw: 1 }] }, { n: 29, cost: 9, acts: [] }], [], { first: 1 }).more[6]; const s = go(true), c = go(false); return [s < c * .75, s.toFixed(1) + ' cards, not ' + c.toFixed(1)]; });
  check('A searcher you can\'t pay for yet doesn\'t help yet', () => { const go = cost => ODDS.deal([{ n: 4, x: 1, cost: 9, acts: [] }, { n: 4, cost, acts: [{ look: 5, take: 1, don: 0, fit: [true, false, false] }] }, { n: 42, cost: 9, acts: [] }], [], { first: 1 }); const a = go(1), b = go(5); return [a.used[1] > .2 && b.used[2] === 0 && b.used[3] > .2 && a.by[4] > b.by[4], [a.used[1], b.used[2], b.used[3]].map(pc).join(', ')]; });
  check('Going second sees one more card each turn', () => ODDS.seen(1, true) === 5 && ODDS.seen(1, false) === 6 && ODDS.seen(4, true) === 8 && ODDS.seen(0, false) === 5);
  check('Every searcher you play on your turn is understood: how many cards it looks at and what it can take', () => { const all = E.CARDS.filter(c => /\[(On Play|Main|Activate: Main)\](?:(?!\[(?:On|When|Counter|Trigger|Act|End)).)*look at (?:up to )?\d+ cards? from the top of your deck(?:;| and)[^.]*(?:to|them to|it to) your hand/i.test(c.text)); const bad = all.filter(c => { const l = FIND.of(c, null).find(a => a.look); return !l || !(l.take > 0) || !E.CARDS.some(l.fit); }).map(c => c.id); return [all.length > 140 && bad.length === 0, bad.join(', ') || all.length + ' searchers']; });
  check('A searcher takes only what its text says (type, "other than", color, cost, a name or a type)', () => { const f = s => FIND.fit(s), by = n => E.CARDS.find(n), nami = by(c => c.name === 'Nami' && c.types.includes('Straw Hat Crew') && c.cat === 'Character'), zoro = by(c => c.name === 'Roronoa Zoro' && c.types.includes('Straw Hat Crew') && c.cat === 'Character'); const a = f('{Straw Hat Crew} type card other than [Nami]'), b = f('card with a cost of 2 to 8'), c = f('{Neptunian} or {Fish-Man Island} type Character card'), d = f('[Monkey.D.Luffy] or red Event'); return !a(nami) && a(zoro) && E.CARDS.every(x => b(x) === (x.cost >= 2 && x.cost <= 8)) && E.CARDS.every(x => c(x) === (x.cat === 'Character' && (x.types.includes('Neptunian') || x.types.includes('Fish-Man Island')))) && E.CARDS.filter(d).every(x => x.name.includes('Luffy') || x.an.length || x.cat === 'Event' && x.col.includes('R')); });
  check('A character with 0 power (empty in the card data) counts as "4000 power or less", and never as "5000 power or more"', () => { const lo = FIND.fit('{Animal} type Character card with 4000 power or less'), hi = FIND.fit('Character card with 5000 power or more'), z = E.CARDS.filter(c => c.cat === 'Character' && c.power == null && c.types.includes('Animal')); return [z.length >= 6 && z.every(lo) && !z.some(hi) && !lo(E.BY['OP08-007']) && lo(E.BY['EB01-006']) && !E.CARDS.some(c => c.cat !== 'Character' && lo(c)), z.map(c => c.id).join(', ')]; });
  check('"If your Leader has the {…} type" only counts when the deck\'s leader has it', () => { const t = '[On Play] If your Leader has the {Navy} type, draw 1 card.', c = { cat: 'Character', text: t }, navy = E.CARDS.find(x => x.cat === 'Leader' && x.types.includes('Navy')), not = E.CARDS.find(x => x.cat === 'Leader' && !x.types.includes('Navy')); return FIND.of(c, navy).length === 1 && FIND.of(c, not).length === 0; });
}

// ---- signing in + syncing (2026-12-28) ----
{
  const M = new Function(read('src/lib/merge.js') + '; return MERGE;')(), cp = x => JSON.parse(JSON.stringify(x));
  const deck = (id, cards, more) => ({ id, type: 'deck', name: id, leader: 'OP01-001', cards, vers: {}, ts: 1, ...more }), base = { lists: [deck('a', { X: 4, Y: 2 }), deck('b', { X: 1 })], tags: [{ id: 't1', name: 'fun' }], stamps: ['★', '🔥'] };
  const two = (f, g, b = base) => { const m = cp(b), t = cp(b); f(m); g(t); return M.three(b, m, t, 'mine'); };
  check('A deck made on the phone and another made on the computer are both there after syncing', () => { const r = two(m => m.lists.push(deck('p', { Z: 1 })), t => t.lists.push(deck('c', { Z: 2 }))); return r.lists.map(l => l.id).sort().join() === 'a,b,c,p'; });
  check('Changing different cards of one deck on two devices keeps both changes', () => { const r = two(m => { m.lists[0].cards.X = 3; m.lists[0].ts = 5; }, t => { t.lists[0].cards.Z = 4; delete t.lists[0].cards.Y; t.lists[0].ts = 9; }); return M.same(r.lists[0].cards, { X: 3, Z: 4 }); });
  check('Changing the same card on two devices keeps the later change, whichever side it was on', () => { const go = (x, y) => two(m => { m.lists[0].cards.X = 1; m.lists[0].ts = x; }, t => { t.lists[0].cards.X = 2; t.lists[0].ts = y; }).lists[0]; return go(5, 9).cards.X === 2 && go(9, 5).cards.X === 1 && go(5, 9).ts === 9; });
  check('A deck deleted on one device goes away on the other, but not if you changed it there meanwhile', () => { const del = x => { x.lists.splice(0, 1); }; const r = two(del, () => {}), s2 = two(() => {}, del), k = two(del, t => { t.lists[0].cards.Z = 1; }); return r.lists.length === 1 && s2.lists.length === 1 && k.lists.length === 2 && k.lists.some(l => l.cards.Z === 1); });
  check('Signing in on a device that already has decks adds them to the account\'s, and loses none', () => { const m = { lists: [deck('m', { X: 1 })], themes: { cur: 'sky', mine: [] } }, t = { lists: [deck('t', { X: 2 })], themes: { cur: 'paper', mine: [] } }, r = M.three({}, m, t, 'theirs'); return r.lists.length === 2 && r.themes.cur === 'paper'; });
  check('Stamps and tags taken off or added on two devices come out right', () => { const r = two(m => { m.stamps = ['★', '🔥', '🐟']; m.tags = []; }, t => { t.stamps = ['★', '⚓']; t.tags.push({ id: 't2', name: 'new' }); }); return r.stamps.join('') === '★🐟⚓' && r.tags.map(x => x.id).join() === 't2'; });
  check('A theme\'s colors stay a set: 7 highlight colors never turn into more or fewer', () => { const b = { themes: { mine: [{ id: 't1', hl: ['1', '2', '3', '4', '5', '6', '7'], bg: ['a', 'b', 'c'] }] } }, r = two(m => { m.themes.mine[0].hl[0] = '9'; }, t => { t.themes.mine[0].hl[6] = '8'; t.themes.mine[0].bg = ['x', 'y', 'z']; }, b).themes.mine[0]; return r.hl.length === 7 && r.hl[0] === '9' && r.bg.join('') === 'xyz'; });
  check('In 3,000 made-up mix-ups between two devices, no card, deck or list that anyone added is ever lost, and both devices end up the same', () => { let s = 7; const R = n => (s = s * 16807 % 2147483647) % n, bad = [];
    for (let i = 0; i < 3000; i++) { const b = { lists: Array.from({ length: R(4) }, (_, k) => deck('d' + k, Object.fromEntries(Array.from({ length: R(4) }, (_, j) => ['C' + j, 1 + R(4)])))) }, sides = ['m', 't'].map(w => { const x = cp(b), added = []; for (let q = R(4); q >= 0; q--) { const k = R(3), l = x.lists[R(x.lists.length || 1)]; if (k === 0) { const id = w + i + q; x.lists.push(deck(id, { N: 1 })); added.push([id, 'N']); } else if (l && k === 1) { l.cards[w + q] = 1; l.ts = 2 + R(50); added.push([l.id, w + q]); } else if (l) { x.lists.splice(x.lists.indexOf(l), 1); for (let z = added.length; z--;) if (added[z][0] === l.id) added.splice(z, 1); } } return { x, added }; });
      const r = M.three(b, sides[0].x, sides[1].x, 'mine'); for (const sd of sides) for (const [id, c] of sd.added) { const l = r.lists.find(x => x.id === id); if (!l || !l.cards[c]) bad.push(i); }
      const live = cp(sides[1].x); M.into(live, r); if (!M.same(live, r) || !M.same(M.three(sides[1].x, live, r, 'mine'), r)) bad.push('same ' + i); }
    return [bad.length === 0, bad.slice(0, 5).join(', ') || '3,000 tried']; });
  check('What arrives from your account goes into the deck you have open, not into a copy of it', () => { const live = cp(base), open = live.lists[0]; M.into(live, two(() => {}, t => { t.lists[0].name = 'renamed'; t.lists.reverse(); })); return open.name === 'renamed' && live.lists.includes(open); });
}

const pass = results.filter(r => r.ok).length;
for (const r of results) console.log(`${r.ok ? '✓' : '✗'} ${r.name}${r.note ? '  (' + r.note + ')' : ''}`);
console.log(`\n${pass} of ${results.length} checks pass`);
process.exit(pass === results.length ? 0 : 1);
