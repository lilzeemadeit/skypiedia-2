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
check('The card data has 2,969 cards', () => [E.CARDS.length === 2969, n(E.CARDS.length)]);
check('The card data has more than 5,000 versions (alt arts, reprints)', () => { const v = E.CARDS.reduce((a, c) => a + c.ver.length, 0); return [v > 5000, n(v)]; });
check('Every card has a number, name and card type', () => E.CARDS.every(c => c.id && c.name && ['Leader', 'Character', 'Event', 'Stage'].includes(c.cat)));
check('OP-18 is in the card data (newest set)', () => E.SETS.includes('OP-18'));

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
  const mkTheme = () => { const s = {}, ls = {}; return new Function('store', 'localStorage', 'CONFIG', 'PHOTO', 'document', 'W', [read('src/lib/color.js'), read('src/lib/theme.js')].join('\n') + '; THEME.apply=()=>{}; return {COLOR,THEME,HLSET};')({ get: () => s, save() {} }, { getItem: k => ls[k] || null, setItem: (k, v) => { ls[k] = v; }, removeItem: k => { delete ls[k]; } }, { keys: { photo: 'skypiedia2.photo.' } }, { keep: (id, d) => { ls['skypiedia2.photo.' + id] = d; return true; } }, {}, (k, a) => a ? k + ' ' + a : k); };
  const { COLOR, THEME, HLSET } = mkTheme();
  const writing = t => { const c = THEME.colors(t), v = c.vars, w = (n, ink, ons) => [n, COLOR.worst(ink, ons)]; return [w('title', v['--p-t'], c.page), w('small on background', v['--p-s'], c.page), w('accent on background', v['--p-a'], c.page), w('panel', v['--g-t'], c.gl), w('small on panel', v['--g-s'], c.gl), w('accent on panel', v['--g-a'], c.gl), w('delete', v['--danger'], c.gl), w('WANTED', v['--wanted'], c.gl), w('main button', v['--a-t'], c.aon), w('small on main button', v['--a-s'], c.aon), w('name button', v['--g-t'], [v['--pill']])]; };
  const weak = t => writing(t).filter(([, n]) => n < 4.5).map(([n, x]) => `${t.name}: ${n} ${x.toFixed(2)}`);
  check('Black on white has the most contrast there is (21 to 1)', () => Math.abs(COLOR.contrast('#000000', '#ffffff') - 21) < .01);
  check('Every ready-made theme is easy to read everywhere (titles, small words, buttons, pop-ups, at least 4.5 to 1)', () => { const bad = THEME.READY.flatMap(weak); return [bad.length === 0, bad.join(', ') || THEME.READY.map(t => t.name).join(', ')]; });
  check('Any accent color stays readable on every ready-made theme, dark or light, in all three pop-up looks (216 accents)', () => { const bad = []; for (const t of THEME.READY) for (const look of ['glass', 'solid', 'photo']) for (const panel of ['dark', 'light']) for (let r = 0; r < 256; r += 51) for (let g = 0; g < 256; g += 51) for (let b = 0; b < 256; b += 51) { if (bad.length < 5) bad.push(...weak({ ...t, look, panel, accent: COLOR.hex([r, g, b]) })); } return [bad.length === 0, bad.join(', ')]; });
  check('A photo with bright white next to black still gets readable words', () => { const bad = []; for (const panel of ['dark', 'light']) for (const look of ['glass', 'solid', 'photo']) bad.push(...weak({ ...THEME.READY[0], photo: 1, panel, look, tone: ['#000000', '#404040', '#808080', '#c0c0c0', '#ffffff'] })); return [bad.length === 0, bad.join(', ')]; });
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
  check('Every "type it instead" example is understood and finds cards', () => { const bad = FL.TRY.filter(q => { const r = TERMS.read(q); return !r || r.some(x => x.k === 'any') || !find(r).length; }); return [bad.length === 0, bad.join(', ')]; });
}

const pass = results.filter(r => r.ok).length;
for (const r of results) console.log(`${r.ok ? '✓' : '✗'} ${r.name}${r.note ? '  (' + r.note + ')' : ''}`);
console.log(`\n${pass} of ${results.length} checks pass`);
process.exit(pass === results.length ? 0 : 1);
