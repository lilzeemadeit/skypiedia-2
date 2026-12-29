/* Your bounty board (Z, 2026-12-12: "WANTED" opens it). Two parts (Z, 2026-12-28): your most wanted cards, and buy lists: the
   ordinary cards you still need, one list per deck (or any list you name yourself). Saved in store.bounty:
     me     your most wanted, shaped like a list so the add cards pop-up works on it
     from   the buy lists, by id. The id is the deck's or list's own id, or b… for one you named: {name, leader, cards, of, …}
     draft  a buy list you're still filling in for a deck, before "send": {deck id: same shape}
     g      copies picked up in store mode and not taken off yet: {buy list id: {key: n}}
   Each part has cards:{key: still need}; of:{key: how many the deck runs}; vs:{key:[arts]} the versions that are okay, when that
   isn't just the card's own; notes:{key: words}. A key is the exact art it came in with.
   The deck or list a buy list came from never changes. */
const BB={
  _b(){const s=store.get(),b=s.bounty||(s.bounty={from:{}});b.from=b.from||{};
    /* picked-up copies used to be one number per card: hand them out to the lists that want it */
    if(b.got){const g=b.got;delete b.got;b.g=b.g||{};for(const k in g){let n=g[k];for(const [id,x] of BB.all_(b)){const t=Math.min(n,x.cards[k]||0);if(t>0){(b.g[id]=b.g[id]||{})[k]=t;n-=t}}}}
    return b},
  all_(b){return [...Object.entries(b.from),...(b.me?[['bounty',b.me]]:[])]},
  me(){const b=BB._b();b.me=b.me||{cards:{}};return Object.assign(b.me,{id:'bounty',type:'list',name:W('bbMost')})},
  /* one part by id: 'bounty' = most wanted, 'draft:…' = still being filled in, else a buy list */
  get(id){const b=BB._b();return id==='bounty'?BB.me():String(id).startsWith('draft:')?(b.draft||{})[id.slice(6)]:b.from[id]},
  /* the same, dressed as a list for add cards ('buy:…'); the extra words aren't saved */
  asList(id){const x=BB.get(id);if(!x)return;for(const [k,v] of [['id','buy:'+id],['type','list']])Object.defineProperty(x,k,{value:v,configurable:true});x.name=BB.name(id);return x},
  /* follows the deck's name if you rename it */
  name(id){const x=BB._b().from[id],l=id==='bounty'?null:LIB.byId(id);return id==='bounty'?W('bbMost'):l?l.name:x?x.name:''},
  has(id){return !!BB._b().from[id]},
  /* buy lists, newest first */
  ids(){const f=BB._b().from;return Object.keys(f).sort((a,b)=>(f[b].at||0)-(f[a].at||0))},
  mk(name){const id=LIB.newId('b');BB._b().from[id]={name:name.trim(),cards:{},at:Date.now(),ts:Date.now()};store.save();return id},
  /* the cards of a deck (its leader too) or list, by exact art */
  cardsOf(l){return l.type==='deck'?Object.fromEntries([[DK.art(l,l.leader),1],...Object.entries(l.cards).filter(([id])=>E.BY[id]).map(([id,n])=>[DK.art(l,id),n])]):Object.fromEntries(Object.entries(l.cards).filter(([k])=>E.BY[E.baseOf(k)]))},
  /* start (or go on) filling in what a deck is missing: everything at 0, or what its buy list says now */
  draft(id){const b=BB._b(),l=LIB.byId(id);if(!l)return;const was=(b.draft||{})[id]||b.from[id]||{},of=BB.cardsOf(l),cards={};
    for(const k in of)cards[k]=(was.cards||{})[k]||0;
    /* cards you added to the buy list yourself stay */
    for(const k in was.cards||{})if(!(k in of)&&was.cards[k]&&!(was.of||{})[k])cards[k]=was.cards[k];
    b.draft=b.draft||{};b.draft[id]={name:l.name,...(l.type==='deck'?{leader:l.leader}:{}),cards,of,vs:{...was.vs},notes:{...was.notes}};store.save()},
  send(id){const b=BB._b(),d=(b.draft||{})[id];if(!d)return;const old=b.from[id];b.from[id]={...d,at:old&&old.at||Date.now(),ts:Date.now()};delete b.draft[id];BB.tidy();store.save()},
  /* "i need it all" */
  need(id,all){const x=BB.get(id);if(!x)return;for(const k in x.of||{})x.cards[k]=all?x.of[k]:0;store.save()},
  off(id){BB.keep();const b=BB._b();delete b.from[id];BB.tidy();store.save()},
  arts(x,k){const a=(x.vs||{})[k];return a&&a.length?a:[k]},
  set(id,k,n){const x=BB.get(id);if(!x)return;x.cards[k]=Math.max(0,Math.min(99,n));x.ts=Date.now();BB.tidy();store.save()},
  note(id,k,t){const x=BB.get(id);if(!x)return;x.notes=x.notes||{};t=(t||'').trim();if(t)x.notes[k]=t;else delete x.notes[k];store.save()},
  vers(id,k,arts){const x=BB.get(id);if(!x||!arts.length)return;x.vs=x.vs||{};if(arts.length===1&&arts[0]===k)delete x.vs[k];else x.vs[k]=arts;store.save()},
  /* every card wanted, one row per card and versions: {k, art, arts, c, need, of, got, left, notes, parts:[{id,k,need,got,of,note}]}.
     only = some lists; zero = also the ones at 0 */
  rows(only,zero){const b=BB._b(),out=new Map(),ids=only||[...BB.ids(),...(b.me?['bounty']:[])];
    ids.forEach(id=>{const x=BB.get(id);if(x)Object.keys(x.cards).forEach(k=>{const c=E.BY[E.baseOf(k)],need=x.cards[k];if(!c||!need&&!zero)return;
      const arts=BB.arts(x,k),key=[...arts].sort().join('|'),got=Math.min(need,((b.g||{})[id]||{})[k]||0),of=(x.of||{})[k]||0,note=(x.notes||{})[k]||'';
      const r=out.get(key)||{k:key,art:arts[0],arts,c,need:0,of:0,got:0,left:0,notes:[],parts:[]};out.set(key,r);
      r.need+=need;r.of+=of;r.got+=got;r.left+=need-got;if(note&&!r.notes.includes(note))r.notes.push(note);r.parts.push({id,k,need,got,of,note})})});
    return [...out.values()]},
  left(only){return BB.rows(only).reduce((a,r)=>a+r.left,0)},
  gotN(only){return BB.rows(only).reduce((a,r)=>a+r.got,0)},
  /* got one more (or one less) in the store */
  pick(k,d,only){const r=BB.rows(only).find(r=>r.k===k),p=r&&(d>0?r.parts.find(x=>x.got<x.need):[...r.parts].reverse().find(x=>x.got));if(!p)return;
    const b=BB._b();b.g=b.g||{};const g=b.g[p.id]=b.g[p.id]||{};g[p.k]=p.got+d;if(!g[p.k])delete g[p.k];store.save()},
  /* take what you got off the board, and count it as yours */
  finish(only){BB.keep(1);const own=store.get();own.owned=own.owned||{};
    BB.rows(only).forEach(r=>r.parts.forEach(p=>{if(!p.got)return;const x=BB.get(p.id);x.cards[p.k]=p.need-p.got;if(p.need===p.got&&!(x.of||{})[p.k]){delete x.cards[p.k]}delete BB._b().g[p.id][p.k];own.owned[r.c.id]=Math.min(99,(own.owned[r.c.id]||0)+p.got)}));
    BB.tidy();store.save()},
  /* nothing got for cards that left the board */
  tidy(){const b=BB._b();for(const id in b.g||{}){const x=id==='bounty'?b.me:b.from[id];for(const k in b.g[id]){const n=x&&x.cards[k]||0;if(b.g[id][k]>n)b.g[id][k]=n;if(!b.g[id][k])delete b.g[id][k]}if(!Object.keys(b.g[id]).length)delete b.g[id]}},
  clear(){BB.keep();store.get().bounty={from:{}};store.save()},
  /* undo for the last thing taken off */
  keep(own){BB._was=JSON.stringify([BB._b(),own?store.get().owned||{}:null])},
  undo(){if(!BB._was)return;const [b,o]=JSON.parse(BB._was);store.get().bounty=b;if(o)store.get().owned=o;BB._was=null;store.save()},
  /* where a card is wanted, short: "luffy 3 + ace 1"; two different leaders with one name get their colors: "yamato(y) 3 + yamato(gy) 2" */
  first(name){return name.replace(/["“”]/g,' ').split('&').map(x=>x.trim().split(/[\s.]+/).pop()).join(' & ').toLowerCase()},
  short(id){const b=BB._b(),s=b.from[id];if(!s)return W('bbMost');if(!s.leader||!E.BY[s.leader])return BB.name(id);
    const n=BB.first(E.BY[s.leader].name),same=Object.entries(b.from).filter(([i,x])=>i!==id&&x.leader&&E.BY[x.leader]&&BB.first(E.BY[x.leader].name)===n);
    return same.some(([,x])=>x.leader===s.leader)?BB.name(id):same.length?`${n}(${E.BY[s.leader].col.toLowerCase()})`:n},
  why(r){return r.parts.filter(x=>x.need).map(x=>`${BB.short(x.id)} ${x.need}`).join(' + ')},
  /* the TCGplayer listing behind an art: {pid, m, name, set}, or null */
  tcg(art){const p=PRICES.of(art),x=p&&PRICES.all(E.baseOf(art)).find(x=>x[0]===p.pid);return p?{pid:p.pid,m:p.m,name:x?(E.artName(x[1])||W('regular')).toLowerCase():'',set:x?x[3]:''}:null},
  label(art){const t=BB.tcg(art);return t&&t.name||(E.artLabel(art)||W('regular')).split(' · ')[0].toLowerCase()},
  /* the set boxes a card can be in: the one on its number, and the one each okay version came out in */
  sets(r){const f=s=>{s=String(s||'').replace('-','').toLowerCase();return !s?null:/^[a-z]+\d+$/.test(s)?s:'promo'},s=new Set([f(r.c.id.split('-')[0])==='p'?'promo':f(r.c.id.split('-')[0])]);
    r.arts.forEach(a=>{const t=BB.tcg(a),v=!t&&E.VI[a];const x=f(t?t.set:v&&v[2]);if(x)s.add(x)});return [...s]},
  /* the cheapest okay version */
  price(r){const a=r.arts.map(BB.tcg).filter(x=>x&&x.m!=null).sort((a,b)=>a.m-b.m);return a[0]||null},
  /* about what the rest costs, and how many of those cards have no price */
  cost(rows){let sum=0,no=0;rows.forEach(r=>{const p=BB.price(r);if(p)sum+=p.m*r.left;else no+=r.left});return {sum,no}},
  about(rows){const c=BB.cost(rows);return PRICES.P&&rows.some(r=>r.left)?W('stAbout',money(c.sum),c.no):''},
  SORT:(a,b)=>a.c.id.localeCompare(b.c.id)||a.art.localeCompare(b.art),
  /* the picture; two or more okay versions share it, split corner to corner */
  pic:r=>picImg(r.arts[0])+(r.arts[1]?`<span class="by-split">${picImg(r.arts[1])}</span><i class="by-slash"></i>`:''),
  /* each okay version with its own price, a link to its page */
  prices:r=>r.arts.map(a=>{const t=BB.tcg(a);return `<span class="sub by-v">${esc(BB.label(a))}${t&&t.m!=null?' · '+px(t.pid,t.m):''}</span>`}).join(''),
  title(ids){return ids.map(BB.name).join(' + ')},
  text(ids,notes=true){return BB.rows(ids).filter(r=>r.left).sort(BB.SORT).map(r=>{const a=r.arts.map(BB.label);return `${r.left}x ${r.c.id} ${r.c.name}${a.length>1?` (${a.join(' '+W('byOr')+' ')})`:a[0]!==W('regular').toLowerCase()?` (${a[0]})`:''}${notes&&r.notes.length?' — '+r.notes.join('; '):''}`}).join('\n')},
};
