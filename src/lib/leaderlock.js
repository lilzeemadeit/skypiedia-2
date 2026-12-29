/* Leader-locked cards: does anything a card does work with the leader you're building? (Z, 2026-12-29)
   A card is a list of separate effects (each keyword, each [On Play], [Main]…, each always-on sentence, the [Trigger]). A card is
   "out" only when every one of them needs a leader you don't have. One effect that still works, even just [Blocker], and it's in.
   The rules behind it, from the official rulebook:
     8-3-3, 4-10-1  "If your Leader is X, do A. Then, do B": without X neither A nor B happens
     4-10-2         "Do A. Then, if your Leader is X, do B": A still happens
   Only what never changes about a leader counts: name, type, attribute, color. Its power, or being active, can change in a game,
   so those never lock a card. "Your {X} type Leader or Character" isn't locked either: a Character can take it.
   When a text can't be read for sure, the card counts as working: better shown than wrongly faded. */
const LOCK={
  TAG:/\[(?:On Play|When Attacking|Activate: Main|Main|Counter|Trigger|On K\.O\.|On Block|On Your Opponent's Attack|End of (?:Your|Your Opponent's) Turn|Your Turn|Opponent's Turn|Once Per Turn|DON!! ?[x×] ?\d+)\]/,
  KEY:/^\[(?:Blocker|Rush|Rush: Character|Double Attack|Banish|Unblockable)\]/,
  /* names have dots in them, [Monkey.D.Luffy], K.O. too: hide those before cutting at full stops */
  sentences(s){return s.replace(/\[[^\]]*\]|\{[^}]*\}|"[^"]*"|K\.O\./g,m=>m.replace(/\./g,'·')).split(/(?<=\.)\s+/).map(x=>x.replace(/·/g,'.').trim()).filter(Boolean)},
  clean(s){let t=(s||'').replace(/[“”]/g,'"').replace(/[’]/g,"'").replace(/\s+/g,' '),b;do{b=t;t=t.replace(/\([^()]*\)/g,' ')}while(t!==b);
    t=t.replace(/\s+([.,:])/g,'$1').replace(/\.\[/g,'. [').replace(/\s+/g,' ').trim();return t==='-'?'':t},
  /* the separate effects on a card, as text */
  parts(c){const out=[];
    const cut=s=>{const tag=LOCK.TAG.source,rx=new RegExp(`(^|[.\\]] |- )(?=(?:${tag}))`,'g');let last=0,m,at=[0];
      while((m=rx.exec(s))){const i=m.index+m[0].length;if(i>last&&!new RegExp(`${tag}(?:/| )$`).test(s.slice(0,i)))at.push(i);last=i;if(rx.lastIndex===m.index)rx.lastIndex++}
      return at.map((a,i)=>s.slice(a,at[i+1]).trim()).filter(Boolean)};
    const lead=s=>{let k;s=s.replace(/^- /,'');while((k=s.match(LOCK.KEY))&&!/^\/|^ (?:and|or) /.test(s.slice(k[0].length))){out.push(k[0]);s=s.slice(k[0].length).trim()}return s};
    [LOCK.clean(c.text),LOCK.clean(c.trig)].forEach(t=>cut(t).forEach(p=>{p=lead(p);if(!p)return;
      if(new RegExp('^'+LOCK.TAG.source).test(p)){
        /* a tagged effect runs to the next tag */
        out.push(p)}
      else LOCK.sentences(p).forEach(x=>{x=lead(x);if(!x||/^Under the rules of this game|^Also treat this card's name/.test(x))return;
        /* always-on sentences are separate effects, unless they carry on from the one before */
        /^(?:Then|If you do|In addition)\b/.test(x)&&out.length?out[out.length-1]+=' '+x:out.push(x)})}));
    return out},
  /* what a stretch of text asks of the leader: {test(ld), needs:'words'}; null when it asks nothing lasting */
  ask(s){
    const has=[],add=(needs,test)=>has.push({needs,test}),same=(ld,n)=>ld.n===E.norm(n)||ld.an.includes(E.norm(n));
    s=s.replace(/type including ((?:"[^"]+"(?:,? or |, )?)+)/g,(m,a)=>{[...a.matchAll(/"([^"]+)"/g)].forEach(x=>add(x[1],ld=>ld.types.some(t=>t.toLowerCase().includes(x[1].toLowerCase()))));return ''})
       .replace(/type includes ((?:"[^"]+"(?:,? or |, )?)+)/g,(m,a)=>{[...a.matchAll(/"([^"]+)"/g)].forEach(x=>add(x[1],ld=>ld.types.some(t=>t.toLowerCase().includes(x[1].toLowerCase()))));return ''});
    [...s.matchAll(/\{([^}]+)\}/g)].forEach(x=>add(x[1],ld=>ld.types.some(t=>E.norm(t)===E.norm(x[1]))||/ is \{/.test(s)&&same(ld,x[1])));
    [...s.matchAll(/\[([^\]]+)\]/g)].forEach(x=>add(x[1],ld=>same(ld,x[1])));
    [...s.matchAll(/<([^>]+)>/g)].forEach(x=>add(x[1],ld=>ld.attrs.some(a=>a.toLowerCase()===x[1].toLowerCase())));
    if(/multicolored/.test(s))add('multicolored',ld=>ld.col.length>1);
    const col=s.match(/colors? includes? (\w+)/);if(col){const k=Object.keys(E.CNAME).find(k=>E.CNAME[k].toLowerCase()===col[1].toLowerCase());if(k)add(E.CNAME[k].toLowerCase(),ld=>ld.col.includes(k))}
    return has.length?{needs:has.map(x=>x.needs),test:ld=>has.some(x=>x.test(ld))}:null},
  Q:String.raw`(?:\{[^}]+\}(?:,? or |, )?)+ type|(?:\[[^\]]+\](?:,? or |, )?)+|(?:<[^>]+>(?:,? or |, )?)+ attribute`,
  /* the leader part of an "if", up to "and …" or the comma: "if your Leader has the {A} or {B} type and you have 3 cards" */
  COND:/\byour Leader(?:'s (?:type includes|colors? includes?)| has| is) (?:\d+ power or (?:more|less) and )?(?:(?!\band (?:you|your|the|this|is|has)\b)(?:\[[^\]]*\]|\{[^}]*\}|"[^"]*"|<[^>]*>|[^,"[{<]))*/i,
  /* one effect → {ask, some}: ask = the leader the whole effect needs; some = only a later piece needs one */
  effect(p){
    let s=p;const tag=new RegExp('^(?:'+LOCK.TAG.source+'[/ ]*)+');s=s.replace(tag,'').trim();
    /* the price in front of ":" (a price can need a leader too, but every one so far also takes a Stage or DON!!) */
    const plain=s.replace(/\[[^\]]*\]|"[^"]*"/g,m=>'x'.repeat(m.length)),co=plain.search(/: ?(?!Main)/);const price=co>=0?s.slice(0,co):'';if(co>=0)s=s.slice(co+1).trim();
    /* "If your Leader is X, you may …: do A" and "If your Leader is X, choose one:": it all hangs on the leader */
    const lead=price.match(LOCK.COND);if(lead&&/^(?:When .*, ?)?if (?:.* and )?$/i.test(price.slice(0,lead.index))){const a=LOCK.ask(lead[0]);if(a)return {ask:a}}
    if(/^Choose one$/i.test(price.split(': ').pop().trim())||/^Choose one: ?/i.test(s)||/•/.test(s)){
      const os=s.replace(/^[^•]*?Choose one: ?/i,'').split('•').map(x=>x.trim()).filter(Boolean).map(LOCK.effect),all=os.length&&os.every(o=>o.ask);
      return all?{ask:{needs:[...new Set(os.flatMap(o=>o.ask.needs))],test:ld=>os.some(o=>o.ask.test(ld))}}:{ask:null,some:os.map(o=>o.ask||o.some).find(Boolean)||null}}
    const ss=LOCK.sentences(s),asks=[];
    for(let i=0;i<ss.length;i++){const x=ss[i],m=x.match(LOCK.COND),before=m?x.slice(0,m.index):'';
      /* "if your Leader …" before anything has been done: this and everything after it hangs on it */
      if(m&&/\bif (?:(?!,).)*$/i.test(before)&&/^(?:Then, )?(?:(?:When|During|At) .*, ?)?if (?:.* and )?$/i.test(before)){const a=LOCK.ask(m[0]);if(a){asks.push(a);if(i===0){
          /* "if your Leader is multicolored, your {Straw Hat Crew} type Leader …" (ST26-005) needs both */
          const o=ss.length===1&&LOCK.only(x.slice(m.index+m[0].length).replace(/^[^,]*, /,''));
          return {ask:o?{needs:[[...a.needs,...o.needs].join(' and ')],test:ld=>a.test(ld)&&o.test(ld)}:a}}continue}}
      const w=x.match(/^When your Leader with a type including "[^"]+" (?:attacks|is attacked)/);if(w&&!i)return {ask:LOCK.ask(w[0])};
      /* the only thing it does is to a leader of a certain kind */
      asks.push(LOCK.only(x));
    }
    if(ss.length&&asks.every(Boolean))return {ask:{needs:[...new Set(asks.flatMap(a=>a.needs))],test:ld=>asks.some(a=>a.test(ld))}};
    return {ask:null,some:asks.find(Boolean)||null}},
  only(x){x=x.replace(/^Then, /,'');const q=LOCK.Q,L=`your (${q}) Leader(?! or| and| cards)`,W=`your Leader with (?:the \\{[^}]+\\} type or )?a type including "[^"]+"(?! or (?:up to )?1)`;
    const rx=[`^Give up to \\d+ rested DON!! cards? to (?:1 of )?(?:${L}|${W})\\.$`,`^(?:If (?:(?!Leader)[^,])*, )?[Ss]et (?:up to 1 of )?${L} as active\\.$`,`^(?:Up to 1 of )?(?:${L}|${W})(?:'s base power becomes| gains| can also attack).*\\.$`,`^The base power of (?:${L}|${W}) becomes.*\\.$`,`^The base power of your (?:active )?(${q}) Leader with .* becomes.*\\.$`];
    for(const r of rx){const m=x.match(new RegExp(r,'i'));if(m){const k=m.slice(1).find(Boolean);return LOCK.ask(k||x.match(/your Leader with .*?"[^"]+"/i)[0])}}return null},
  /* its only effect is a drawback that needs that leader, so without the leader the card is only better: never faded */
  DRAWBACK:['ST15-001'],
  _m:new Map(),
  read(c){let r=LOCK._m.get(c.id);if(!r){const ps=LOCK.parts(c);let es=ps.map(LOCK.effect);
      /* "Activate this card's [Main] effect": as good as that effect */
      es=es.map((e,i)=>{const m=ps[i].match(/^\[Trigger\] Activate this card's (\[[^\]]+\]) effect\.$/);if(!m)return e;const j=ps.findIndex(p=>(p.match(new RegExp('^(?:'+LOCK.TAG.source+'[/ ]*)+'))||[''])[0].includes(m[1])&&!/^\[Trigger\]/.test(p));return j<0?e:es[j]});
      LOCK._m.set(c.id,r=es.map((e,i)=>({text:ps[i],...e})))}return r},
  /* every effect needs another leader */
  out(c,ld){if(c.cat==='Leader'||!ld||LOCK.DRAWBACK.includes(c.id))return false;const r=LOCK.read(c);return r.length>0&&r.every(e=>e.ask&&!e.ask.test(ld))},
  /* some of it doesn't work, the rest does */
  part(c,ld){return !!ld&&!LOCK.out(c,ld)&&LOCK.read(c).some(e=>{const a=e.ask||e.some;return a&&!a.test(ld)})},
  /* which leaders the parts that don't work ask for */
  needs(c,ld){return [...new Set(LOCK.read(c).flatMap(e=>{const a=e.ask||e.some;return a&&!a.test(ld)?a.needs:[]}))]},
};
