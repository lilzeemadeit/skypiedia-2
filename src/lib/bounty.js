/* Your bounty board: the cards you're hunting (Z, 2026-12-12: "WANTED" opens it). One board, saved in store.bounty:
     me    cards you added yourself, shaped like a list so the add cards pop-up works on it ({cards:{art:how many}})
     from  what came from each deck or list: {id: {name, leader, cards:{art: still need}, of:{art: how many it runs}}}
     got   copies picked up in store mode and not taken off the board yet: {art:n}
   Adding a deck or list copies it at full count, then you lower what you already have. The deck or list itself never changes;
   adding it again brings the board up to date and keeps what you said you have. */
const BB={
  _b(){const s=store.get();return s.bounty||(s.bounty={from:{},got:{}})},
  me(){const b=BB._b();b.me=b.me||{cards:{}};return Object.assign(b.me,{id:'bounty',type:'list',name:W('bbTitle')})},
  peek(){return store.get().bounty||{from:{},got:{}}},
  /* the cards of a deck (its leader too) or list, by exact art */
  cardsOf(l){return l.type==='deck'?Object.fromEntries([[DK.art(l,l.leader),1],...Object.entries(l.cards).filter(([id])=>E.BY[id]).map(([id,n])=>[DK.art(l,id),n])]):Object.fromEntries(Object.entries(l.cards).filter(([k])=>E.BY[E.baseOf(k)]))},
  has(id){return !!BB.peek().from[id]},
  put(ids){const b=BB._b();ids.forEach(id=>{const l=LIB.byId(id);if(!l||id==='bounty')return;
      const of=BB.cardsOf(l),old=b.from[id],cards={};
      for(const k in of)cards[k]=Math.max(0,of[k]-(old&&old.of[k]?old.of[k]-old.cards[k]:0));
      b.from[id]={name:l.name,...(l.type==='deck'?{leader:l.leader}:{}),cards,of}});store.save()},
  off(id){BB.keep();delete BB._b().from[id];BB.tidy();store.save()},
  /* every place a card is wanted from: [source id, still need, how many it runs] */
  parts(art,only){const b=BB.peek(),out=Object.entries(b.from).filter(([id,s])=>s.of[art]&&(!only||only.includes(id))).map(([id,s])=>[id,s.cards[art],s.of[art]]);
    const m=!only&&b.me&&b.me.cards[art];if(m)out.push(['bounty',m,m]);return out},
  /* [{art, c, need, of, got, left}] for the whole board, or only what came from some decks and lists */
  rows(only){const b=BB.peek(),arts=new Set();Object.entries(b.from).forEach(([id,s])=>{if(!only||only.includes(id))Object.keys(s.of).forEach(k=>arts.add(k))});
    if(!only&&b.me)Object.keys(b.me.cards).forEach(k=>arts.add(k));
    return [...arts].map(art=>{const p=BB.parts(art,only),need=p.reduce((a,x)=>a+x[1],0),got=Math.min(need,b.got[art]||0);
      return {art,c:E.BY[E.baseOf(art)],need,of:p.reduce((a,x)=>a+x[2],0),got,left:need-got}}).filter(r=>r.c)},
  left(){return BB.rows().reduce((a,r)=>a+r.left,0)},
  gotN(){return BB.rows().reduce((a,r)=>a+r.got,0)},
  /* change how many one place still needs (a deck or list never needs more than it runs) */
  set(id,art,n){const b=BB._b();if(id==='bounty'){const m=BB.me();if(n>0)m.cards[art]=n;else delete m.cards[art]}
    else{const s=b.from[id];if(!s)return;s.cards[art]=Math.max(0,Math.min(s.of[art],n))}BB.tidy();store.save()},
  /* one less / one more across these decks and lists */
  step(art,d,only){const p=BB.parts(art,only),x=d<0?p.reverse().find(x=>x[1]>0):p.find(x=>x[1]<x[2]);if(x)BB.set(x[0],art,x[1]+d)},
  pick(art,d){const b=BB._b(),r=BB.rows().find(r=>r.art===art);if(!r)return;const n=Math.max(0,Math.min(r.need,(b.got[art]||0)+d));if(n)b.got[art]=n;else delete b.got[art];store.save()},
  /* take what you got in the store off the board */
  finish(){BB.keep();const b=BB._b();for(const k in b.got){let n=b.got[k];for(const [id,need] of BB.parts(k)){const t=Math.min(n,need);if(t)BB.set(id,k,need-t);n-=t}}
    b.got={};BB.tidy();store.save()},
  /* nothing got for cards that left the board */
  tidy(){const b=BB._b();for(const k in b.got){const n=BB.parts(k).reduce((a,x)=>a+x[1],0);if(b.got[k]>n){if(n)b.got[k]=n;else delete b.got[k]}}},
  clear(){BB.keep();store.get().bounty={from:{},got:{}};store.save()},
  /* undo for the last thing taken off */
  keep(){BB._was=JSON.stringify(BB._b())},
  undo(){if(!BB._was)return;store.get().bounty=JSON.parse(BB._was);BB._was=null;store.save()},
  /* where a card is wanted, short: "luffy 3 + luffy 4"; two different leaders with one name get their colors: "yamato(y) 3 + yamato(gy) 2" */
  first(name){return name.replace(/["“”]/g,' ').split('&').map(x=>x.trim().split(/[\s.]+/).pop()).join(' & ').toLowerCase()},
  short(id){const b=BB.peek(),s=b.from[id];if(!s)return W('bbExtra');if(!s.leader||!E.BY[s.leader])return s.name;
    const n=BB.first(E.BY[s.leader].name),twin=Object.values(b.from).some(x=>x.leader&&x.leader!==s.leader&&E.BY[x.leader]&&BB.first(E.BY[x.leader].name)===n);
    return twin?`${n}(${E.BY[s.leader].col.toLowerCase()})`:n},
  why(art,only){return BB.parts(art,only).filter(x=>x[1]).map(x=>`${BB.short(x[0])} ${x[1]}`).join(' + ')},
  set_(c){return c.id.split('-')[0]},
  SORT:{set:(a,b)=>a.c.id.localeCompare(b.c.id)||a.art.localeCompare(b.art),cost:(a,b)=>(a.c.cat==='Leader'?-1:a.c.cost??99)-(b.c.cat==='Leader'?-1:b.c.cost??99)||a.c.name.localeCompare(b.c.name),
    color:(a,b)=>'RGBPKY'.indexOf(a.c.col[0])-'RGBPKY'.indexOf(b.c.col[0])||a.c.id.localeCompare(b.c.id),name:(a,b)=>a.c.name.localeCompare(b.c.name)||a.c.id.localeCompare(b.c.id)},
  /* about what the rest costs, and how many of those cards have no price */
  cost(rows){let sum=0,no=0;rows.forEach(r=>{if(!r.left)return;const p=PRICES.of(r.art);if(p&&p.m!=null)sum+=p.m*r.left;else no+=r.left});return {sum,no}},
  /* what you already have of these decks and lists, kept as a normal list called "cards i have" (counts only ever go up) */
  saveHave(only){const name=W('bbHaveList'),l=LIB.lists().find(l=>l.name.toLowerCase()===name.toLowerCase())||LIB.mkList(name);
    BB.rows(only).forEach(r=>{const h=r.of-r.need;if(h>(l.cards[r.art]||0))l.cards[r.art]=h});l.ts=Date.now();store.save();return l},
  text(){return BB.rows().filter(r=>r.left).sort(BB.SORT.set).map(r=>{const a=E.artLabel(r.art);return `${r.left}x ${r.c.id} ${r.c.name}${a&&a!=='Regular'?` (${a})`:''}`}).join('\n')},
};
