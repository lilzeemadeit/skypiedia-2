/* What Lvl5.5's pages work out from a deck: the groups you can ask about, who helps you find a card, and the odds. */
const LAB={
  GROUPS:[['blocker','gBlocker',c=>c.has.includes('Blocker')],['rush','gRush',c=>c.has.includes('Rush')],['c2','gC2',c=>c.counter===2000],['c1','gC1',c=>c.counter===1000],['low','gLow',c=>c.cat==='Character'&&(c.cost===1||c.cost===2)],
    ['search','gSearch',c=>TERMS.test({k:'our',v:'searcher'},c)],['removal','gRemoval',c=>TERMS.test({k:'our',v:'removal'},c)],['trigger','gTrigger',c=>!!c.trig],['event','gEvent',c=>c.cat==='Event'],['stage','gStage',c=>c.cat==='Stage']],
  cards(d){return E.deckCards(d)},
  /* a pick is "c:OP01-016" or "g:blocker"; null when the deck no longer has it */
  pick(d,v){if(!v)return null;const id=v.slice(2),cs=LAB.cards(d);let name,fit;
    if(v[0]==='c'){if(!E.BY[id])return null;fit=c=>c.id===id;const same=cs.filter(x=>x.c.name===E.BY[id].name).length>1;name=E.BY[id].name+(same?` (${id})`:'')}else{const g=LAB.GROUPS.find(g=>g[0]===id);if(!g)return null;fit=g[2];name=W(g[1])}
    const n=cs.filter(x=>fit(x.c)).reduce((a,x)=>a+x.n,0);return n?{v,name,fit,n}:null},
  /* to start: the card you run the most of, the biggest one first */
  first(d){const cs=[...LAB.cards(d)].sort((a,b)=>b.n-a.n||(b.c.cost||0)-(a.c.cost||0));return cs.length?'c:'+cs[0].c.id:null},
  /* cards (and the leader) that look for X or Y, or draw, when you choose to. on = counted */
  helpers(d,p,x,y){const ld=E.BY[d.leader],flip=p.flip||[],want=c=>x.fit(c)||!!y&&y.fit(c),cs=LAB.cards(d);
    return [{c:ld,n:1,lead:1},...cs].map(o=>{const acts=FIND.of(o.c,ld).filter(a=>a.draw||cs.some(k=>want(k.c)&&a.fit(k.c)));if(!acts.length)return null;
      const maybe=acts.every(a=>a.maybe),finds=[x,y].filter(Boolean).filter((g,i,a)=>a.findIndex(h=>h.v===g.v)===i&&acts.some(k=>k.look&&cs.some(z=>g.fit(z.c)&&k.fit(z.c)))).map(g=>g.name);
      return {...o,acts,maybe,finds,on:flip.includes(o.c.id)?maybe:!maybe}}).filter(Boolean)},
  _seen:{},
  odds(d,p){const x=LAB.pick(d,p.x||LAB.first(d)),y=LAB.pick(d,p.y);if(!x)return null;
    const cs=LAB.cards(d),N=cs.reduce((a,k)=>a+k.n,0),sum=f=>cs.filter(k=>f(k.c)).reduce((a,k)=>a+k.n,0),fy=c=>!!y&&y.fit(c);
    const w={a:sum(c=>x.fit(c)&&!fy(c)),b:sum(c=>!x.fit(c)&&fy(c)),c:sum(c=>x.fit(c)&&fy(c))},o={two:!!y,first:!p.second,mull:!p.keep};
    const help=LAB.helpers(d,p,x,y),on=help.filter(h=>h.on),plain=[...Array(ODDS.TURNS+1).keys()].map(t=>ODDS.plain(N,w,t,o));let deal=null;
    if(on.length){const key=JSON.stringify([d.leader,cs.map(k=>[k.c.id,k.n]),x.v,y&&y.v,o,on.map(h=>h.c.id)]);
      const acts=(c,list)=>list.filter(a=>!a.maybe||(p.flip||[]).includes(c.id)).map(a=>({every:a.every,stage:c.cat==='Stage',don:a.don,draw:a.draw,look:a.look,take:a.take,fit:a.look?cs.map(k=>a.fit(k.c)):null}));
      const f=c=>{const h=on.find(h=>!h.lead&&h.c.id===c.id);return h?acts(c,h.acts):[]},ld=on.find(h=>h.lead);
      deal=LAB._seen[key]||(LAB._seen={[key]:ODDS.deal(cs.map(k=>({n:k.n,x:x.fit(k.c),y:fy(k.c),cost:k.c.cost||0,stage:k.c.cat==='Stage',acts:f(k.c)})),ld?acts(ld.c,ld.acts):[],o)})[key]}
    return {x,y,N,w,o,help,plain,deal,by:plain.map((v,t)=>deal?Math.max(v,deal.by[t]):v)}},
  pc(v){return v>0&&v<.005?'<1%':v<1&&v>.995?'>99%':Math.round(v*100)+'%'},
  /* "46/50 × 45/49 × … × 39/43" */
  chain(N,k,h){const f=i=>`${Math.max(0,N-k-i)}/${N-i}`;return h>5?[f(0),f(1),'…',f(h-1)].join(' × '):[...Array(h).keys()].map(f).join(' × ')},
  /* the math in plain lines, for turn t */
  math(r,t){const {x,y,N,w,o}=r,h=Math.min(N,ODDS.seen(t,o.first)),T=w.a+w.b+w.c,pc=LAB.pc,no=k=>ODDS.none(N,k,h),out=[W('mSeen',N,h,t?W('odBy',t):W('odFirst5'))],p=ODDS.has(N,w,h,o.two);
    if(!y)out.push(W('mNone',x.name,LAB.chain(N,T,h),pc(no(T))),W('mSo',pc(p)));
    else if(x.v===y.v){out.push(W('mNone',x.name,LAB.chain(N,T,h),pc(no(T))),W('mTwo',w.c,pc(1-no(T)-p)),W('mSo',pc(p)))}
    else{const A=no(w.a+w.c),B=no(w.b+w.c),C=no(T),one=1-A-B+C-p;out.push(W('mNone',x.name,LAB.chain(N,w.a+w.c,h),pc(A)),W('mNone',y.name,LAB.chain(N,w.b+w.c,h),pc(B)),W('mNeither',pc(C)));if(w.c)out.push(W('mOne',w.c,pc(one)));out.push(W('mBoth',pc(A)+(w.c?' − '+pc(one):''),pc(B),pc(C),pc(p)))}
    if(o.mull)out.push(W('mAgain',pc(ODDS.none(N,T,5)),pc(r.plain[t])));
    if(r.deal)out.push(W('mGames',ODDS.GAMES,pc(r.deal.used[t]),r.deal.more[t].toFixed(1),pc(r.by[t])));
    return out},
  /* what each searcher can hit in this deck: how many of the other cards, and how often it finds at least one */
  hits(d){const ld=E.BY[d.leader],cs=LAB.cards(d),N=cs.reduce((a,k)=>a+k.n,0);
    return [{c:ld,lead:1},...cs].flatMap(k=>FIND.of(k.c,ld).filter(a=>a.look).map(a=>{const n=cs.filter(z=>a.fit(z.c)).reduce((s,z)=>s+z.n,0)-(!k.lead&&a.fit(k.c)?1:0),M=N-(k.lead?0:1);return {c:k.c,look:a.look,n,N:M,p:1-ODDS.none(M,n,Math.min(M,a.look))}}))},
  jobs(d){const cs=LAB.cards(d);return OURTAGS.filter(o=>!('find' in o)).map(o=>{const on=cs.filter(k=>TERMS.test({k:'our',v:o.id},k.c));return {id:o.id,name:o.name,cards:on,n:on.reduce((a,k)=>a+k.n,0)}}).concat([['blocker','gBlocker','Blocker'],['rush','gRush','Rush']].map(([id,w,h])=>{const on=cs.filter(k=>k.c.has.includes(h));return {id,name:W(w),cards:on,n:on.reduce((a,k)=>a+k.n,0)}})).filter(j=>j.n).sort((a,b)=>b.n-a.n)},
  types(d){const m={};LAB.cards(d).forEach(k=>k.c.types.forEach(x=>{m[x]=(m[x]||0)+k.n}));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,4)},
};
