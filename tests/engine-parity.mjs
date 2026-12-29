// Proves the Skypiedia 2 engine gives the same answers as Skypiedia 1.
// Usage: node tests/engine-parity.mjs <path to a checkout of the old skypiedia repo>
// It loads the old search code (src/app1.js core, range/applyTyped from app2.js, deck check from app3.js,
// release order from app3.js) in a sandbox, runs a few hundred searches through both, and compares.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const OLD = process.argv[2];
if (!OLD) { console.error('Give the path to the old skypiedia repo'); process.exit(2); }
const here = path.dirname(new URL(import.meta.url).pathname);
const dataSrc = fs.readFileSync(path.join(here, '../src/data.js'), 'utf8');
const DATA = JSON.parse(dataSrc.slice(dataSrc.indexOf('{'), dataSrc.lastIndexOf('}') + 1));
const { makeEngine } = require(path.join(here, '../src/engine.js'));
const E = makeEngine(JSON.parse(JSON.stringify(DATA)));

// ---- old code in a sandbox ----
const a1 = fs.readFileSync(path.join(OLD, 'src/app1.js'), 'utf8').split('\n');
const a2 = fs.readFileSync(path.join(OLD, 'src/app2.js'), 'utf8').split('\n');
const a3 = fs.readFileSync(path.join(OLD, 'src/app3.js'), 'utf8').split('\n');
const grab = (lines, startRe, endRe) => { const s = lines.findIndex(l => startRe.test(l)); let e = s; while (!endRe.test(lines[e])) e++; return lines.slice(s, e + 1).join('\n'); };
const core = a1.slice(0, a1.findIndex(l => l.startsWith('/* nav */'))).join('\n')
  .replace(/let ST=null;try\{[^\n]*/, 'let ST={lists:[],owned:{},sort:"cost"};');
const oldSrc = [
  core,
  grab(a2, /^const tkey=/, /^const tkey=/),
  grab(a2, /^const inList=\(arr/, /^const inList=\(arr/),
  grab(a2, /^function range\(v\)/, /return null\}$/),
  grab(a2, /^function applyTyped\(/, /^  return bad\}$/),
  grab(a2, /^const listCount=/, /^const listCount=/),
  grab(a3, /^const maxCopies=/, /^const maxCopies=/),
  'const dprog=l=>listCount(l);',
  grab(a3, /^function deckCheck\(d\)/, /^  return issues\}$/),
  // ST-37 and ST-38 came out Dec 18, 2026, after Skypiedia 1's list was written, so they are added to its list here
  grab(a3, /^const RELORDER=/, /^const RELORDER=/).replace("RELORDER=['OP-18'", "RELORDER=['ST-37','ST-38','OP-18'"),
  grab(a3, /^let RELR=null/, /^let RELR=null/),
  'globalThis.O={CARDS,runSearch,newS,applyTyped,deckCheck,relRank,suggest,readsAs,setST:v=>{ST=v},getS:()=>S,setS:v=>{S=v}};',
].join('\n');
const ctx = { window: {}, DATA: JSON.parse(JSON.stringify(DATA)), localStorage: { getItem: () => null, setItem() {} }, document: { querySelector: () => null }, console };
ctx.window.DATA = ctx.DATA; ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(oldSrc, ctx);
const O = ctx.O;

let fails = 0, checks = 0;
const same = (label, a, b) => { checks++; const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) { fails++; if (fails <= 10) console.log('DIFF', label, '\n old:', x.slice(0, 300), '\n new:', y.slice(0, 300)); } };

// random searches built from real values
let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
const pick = a => a[rnd(a.length)];
const COLS = ['R', 'G', 'B', 'P', 'K', 'Y'];
const typed = ['type:rev army', 'has:banish', 'effect:"K.O."', 'trigger:"draw"', 'name:nami', 'does:draw', 'power:>=5000', 'cost:1-3', 'counter:2000', 'set:op-16', 'rarity:sec', '-has:blocker', 'luffy or zoro', 'red', '"on play"', 'attr:slash', 'card:event', 'mention:rush', 'nonsense:zzz'];
for (const sortMode of ['cost', 'colorcost', 'powerup', 'powerdn']) {
  for (let i = 0; i < 60; i++) {
    const s = E.newS();
    if (rnd(2)) s.colors = [pick(COLS)];
    if (rnd(3) === 0) s.colors.push(pick(COLS));
    s.legal = !!rnd(2);
    if (rnd(3) === 0) { const a = rnd(8); s.cost = [a, a + rnd(4)]; }
    if (rnd(4) === 0) s.counter = pick([0, 1000, 2000]);
    if (rnd(4) === 0) s.power = [pick([0, 3000, 5000]), pick([6000, 8000, 13000])];
    const t = [pick(typed)]; if (rnd(2)) t.push(pick(typed));
    const bad = E.applyTyped(s, t.join(' '));
    const so = JSON.parse(JSON.stringify(s)); delete so.noLeaders;
    O.setST({ lists: [], owned: {}, sort: sortMode });
    O.setS(so);
    const badOld = O.applyTyped(t.join(' '));
    same('typed ' + t, badOld, bad);
    same('state ' + t, (() => { const x = JSON.parse(JSON.stringify(O.getS())); return x; })(), (() => { const x = JSON.parse(JSON.stringify(s)); delete x.noLeaders; return x; })());
    same(`search ${sortMode} ${t}`, O.runSearch(O.getS()).map(c => c.id), E.runSearch(s, sortMode).map(c => c.id));
    same('reads ' + t, O.readsAs(O.getS()), E.readsAs(s));
  }
}
// adding to a deck hides Leaders (old: addTo a deck list; new: noLeaders)
{ const s = E.newS(); s.noLeaders = true; const so = O.newS(); so.addTo = 'd1'; O.setST({ lists: [{ id: 'd1', type: 'deck', cards: {} }], owned: {}, sort: 'cost' });
  same('no leaders', O.runSearch(so).map(c => c.id), E.runSearch(s, 'cost').map(c => c.id)); }
// suggestions
for (const q of ['luf', 'rev', 'blocker', 'on k.o', 'slash', 'zoro', 'big mom', 'draw 2', 'imu']) same('suggest ' + q, O.suggest(q), E.suggest(q));
// release order
same('release order', O.CARDS.map(c => O.relRank(c)), E.CARDS.map(c => E.relRank(c)));
// deck check on random decks. Skypiedia 1 didn't know the four Leaders that limit their own deck (OP12-001, OP13-079, P-117, ST37-001),
// so only those lines are set aside here; tests/checks.mjs checks them.
const ids = E.CARDS.filter(c => c.cat !== 'Leader').map(c => c.id), leaders = E.CARDS.filter(c => c.cat === 'Leader').map(c => c.id);
for (let i = 0; i < 80; i++) { const d = { type: 'deck', leader: pick(leaders), cards: {} }; const k = 8 + rnd(12); for (let j = 0; j < k; j++) d.cards[pick(ids)] = 1 + rnd(5); same('deck ' + i, O.deckCheck(d), E.deckCheck(d).filter(x => !/: this Leader can/.test(x))); }

console.log(`${E.CARDS.length} cards, ${E.CARDS.reduce((a, c) => a + c.ver.length, 0)} versions, ${E.SETS.length} sets`);
console.log(`${checks - fails} of ${checks} checks match Skypiedia 1`);
process.exit(fails ? 1 : 0);
