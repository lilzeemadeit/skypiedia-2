/* What a card can reach in your deck, from its exact words (Lvl5.5 "finds", Z 2026-12-28; it must be right): "Look at 5 cards from the
   top of your deck and play up to 1 {Animal} type Character card with 4000 power or less" → looks at 5, plays 1, {animal} · character ·
   0 to 4000 power · any cost. For every card in the deck: does it fit, and if not, what's in the way (its cost, power, kind, name…).
   This reads limits on its own, apart from finders.js; a check goes through every such card in the game and makes sure the two agree. */
const REACH={
  /* one description as its limits; null = no limit */
  spec(s){
    const names=x=>[...x.matchAll(/\[((?!Trigger\])[^\]]+)\]/g)].map(m=>m[1]),notM=[...s.matchAll(/other than ((?:\[[^\]]+\](?:,? (?:or|and) |, )?)+)/g)],not=notM.flatMap(m=>names(m[1]));notM.forEach(m=>{s=s.replace(m[0],' ')});
    const all=(rx,f=m=>m[1])=>[...s.matchAll(rx)].map(f),range=(rx)=>{const m=s.match(rx);if(!m)return null;const a=+m[1];return m[2]!=null?[a,+m[2]]:/less/.test(m[3]||'')?[0,a]:/more/.test(m[3]||'')?[a,Infinity]:[a,a]};
    return {names:names(s),not,types:all(/\{([^}]+)\}/g),incl:all(/type including ["“]([^"”]+)["”]/g),attr:all(/<([^>]+)>/g),cats:E.CTYPES.filter(k=>new RegExp('\\b'+k+'s?\\b').test(s)),
      cols:Object.keys(E.CNAME).filter(k=>new RegExp('\\b'+E.CNAME[k]+'\\b','i').test(s.replace(/\[[^\]]*\]|\{[^}]*\}|["“][^"”]*["”]/g,' '))),trig:/with a \[Trigger\]/.test(s),
      cost:range(/cost of (\d+)(?: to (\d+))?( or (?:less|more))?/),power:range(/(\d{4,5})(?: to (\d{4,5}))?(?: base)? power( or (?:less|more))?/)}},
  specs(s){return FIND.split(s).map(REACH.spec)},
  /* why a card doesn't fit: [kind of reason, words], none = it fits */
  misses(q,c){
    const N=E.norm,out=[],no=(k,w)=>out.push([k,w]),named=a=>a.some(x=>c.n===N(x)||c.an.includes(N(x))),pow=c.power??(c.cat==='Character'?0:null);
    if(q.names.length&&!named(q.names))no('id',W('rcName'));
    if(q.types.length&&!c.types.some(t=>q.types.some(x=>N(x)===N(t)))||q.incl.length&&!c.types.some(t=>q.incl.some(x=>N(t).includes(N(x)))))no('id',W('rcType'));
    if(q.attr.length&&!c.attrs.some(a=>q.attr.includes(a)))no('id',W('rcAttr'));
    if(q.not.length&&named(q.not))no('not',W('rcNot'));
    if(q.cats.length&&!q.cats.includes(c.cat))no('cat',W('kd'+c.cat).toLowerCase());
    if(q.cols.length&&![...c.col].some(k=>q.cols.includes(k)))no('num',E.colorNames(c).toLowerCase());
    if(q.trig&&!c.has.includes('Trigger'))no('num',W('rcTrig'));
    if(q.cost&&(c.cost==null||c.cost<q.cost[0]||c.cost>q.cost[1]))no('num',c.cost==null?W('rcNoCost'):W('costN',c.cost));
    if(q.power&&(pow==null||pow<q.power[0]||pow>q.power[1]))no('num',pow==null?W('rcNoPower'):W('rcPower',pow));
    return out},
  fit:qs=>c=>qs.some(q=>!REACH.misses(q,c).length),
  /* so close: right type (or name, or attribute) but something else is in the way; when any type will do, right kind of card */
  near(qs,c){let best=null;for(const q of qs){const m=REACH.misses(q,c),id=q.names.length+q.types.length+q.incl.length+q.attr.length;if(!m.length)return null;
      if(m.some(x=>x[0]==='id')||!id&&m.some(x=>x[0]==='cat'))continue;if(!best||m.length<best.length)best=m}
    return best&&best.map(x=>x[1]).join(', ')},
  /* the limits in plain words, one per "or" */
  say(q){const r=(x,one,to,up,w)=>!x?null:x[0]===x[1]?one(x[0]):x[1]===Infinity?up(x[0]):to(x[0],x[1]),L=s=>s.toLowerCase(),any=(on,w)=>on&&q.cats.join()==='Character'?W(w):'';
    const id=[...q.names.map(L),...q.types.map(x=>`{${L(x)}}`),...q.incl.map(x=>W('rcIncl',L(x))),...q.attr.map(x=>W('rcAttrIs',L(x)))].join(` ${W('byOr')} `);
    const out=[id,q.cols.length?q.cols.map(k=>L(E.CNAME[k])).join(` ${W('byOr')} `):'',q.cats.map(k=>W('kd'+k).toLowerCase().replace(/s$/,'')).join(` ${W('byOr')} `),q.trig?W('rcHasTrig'):'',
      r(q.cost,n=>W('costN',n),(a,b)=>W('costN',W('rcTo',a,b)),n=>W('costN',W('orMore',n))),r(q.power,n=>W('rcPower',n),(a,b)=>W('rcPower',W('rcTo',a,b)),n=>W('rcPowerUp',n)),any(q.power&&!q.cost,'rcAnyCost'),any(q.cost&&!q.power,'rcAnyPower'),q.not.length?W('rcBut',q.not.map(L).join(' / ')):''].filter(Boolean);
    return out.length?out:[W('rcAny')]},
  WHEN:'On Play|Main|Activate: Main|When Attacking|On K\\.O\\.|Counter|Trigger|End of Your Turn|End of Your Opponent\'s Turn|On Your Opponent\'s Attack|On Block|Opponent\'s Turn|Your Turn',
  /* every place a card reaches into your deck: [{when, look (null = the whole deck), take, verb: add | play | life | check, rested, specs, ok}]
     ok = false when your leader isn't the one it asks for */
  of(c,ld){
    const out=[],txt=((c.text||'')+(c.trig&&!String(c.text||'').includes(c.trig)?' [Trigger] '+c.trig.replace(/^\[Trigger\]\s*/,''):'')).replace(/\[[^\]]*\]|\((?:[^()]*)\)/g,m=>m[0]==='['?m:''),
      D='((?:\\[[^\\]]*\\]|\\{[^}]*\\}|<[^>]*>|"[^"]*"|“[^”]*”|[^.;\\[{<"“])+?)';
    const segs=txt.split(new RegExp(`(?<!with a |\\/)(?=\\[(?:${REACH.WHEN})\\])`));
    for(const seg of segs){
      const when=(seg.match(new RegExp(`^((?:\\[(?:${REACH.WHEN})\\]\\/?)+)`))||[])[1]||'';
      const add=(m,o)=>{const before=seg.slice(0,m.index);out.push({when:when.replace(/[\[\]]/g,'').toLowerCase(),ok:FIND.leaderOk(before,ld)!==false,...o,specs:REACH.specs(o.words)})};
      const top=[...seg.matchAll(new RegExp(`(?:look at|reveal) (?:up to )?(\\d+) cards? from the top of your deck(?:[;,]| and)? ?(reveal|add|play) (?:up to )?(?:a total of )?(?:up to )?(\\d+) ${D}(?= and add| to your hand|, add| to the top of your Life| rested|, and place| and place|, then place|\\.(?:\\s|$)|$)`,'gi'))];
      top.forEach(m=>{const after=seg.slice(m.index+m[0].length,m.index+m[0].length+40);add(m,{look:+m[1],take:+m[3],verb:/^play/i.test(m[2])?'play':/^ to the top of your Life/i.test(after)?'life':'add',rested:/^ rested/.test(after),words:m[4]})});
      if(!top.length)for(const m of seg.matchAll(new RegExp(`reveal (\\d+) cards? from the top of your deck[^.]*\\. If (?:that|the revealed) card(?: is an? ${D}|'s type includes ["“]([^"”]+)["”]| has (a cost of \\d+(?: or (?:less|more))?))(,| and place)([^.]*)`,'gi')))
        add(m,{look:+m[1],take:1,verb:/play that card/.test(m[6])?'play':'check',rested:/rested/.test(m[6]),words:m[2]||(m[3]?`card with a type including "${m[3]}"`:`card with ${m[4]}`)});
      for(const m of seg.matchAll(new RegExp(`(play|reveal) (?:up to )?(?:a total of )?(?:up to )?(\\d+) ${D} from your deck`,'gi')))if(!/top of|from the/.test(m[3]))add(m,{look:null,take:+m[2],verb:/play/i.test(m[1])?'play':'add',rested:false,words:m[3]});
    }
    return out},
  /* talks about the top of your deck, but only to put cards in order, trash them or count them */
  mentions:c=>/(?:look at|reveal) (?:up to )?\d+ cards? from the top of your deck/i.test((c.text||'')+' '+(c.trig||'')),
  /* the whole deck, card by card */
  deck(d){const ld=E.BY[d.leader],cs=E.deckCards(d),N=cs.reduce((a,k)=>a+k.n,0),out=[],odd=[];
    [{c:ld,n:1,lead:1},...cs].forEach(o=>{const rs=REACH.of(o.c,ld);if(!rs.length&&REACH.mentions(o.c))odd.push(o);
      rs.forEach(r=>{const fit=REACH.fit(r.specs),M=N-(o.lead?0:1),left=k=>k.n-(!o.lead&&k.c.id===o.c.id?1:0),yes=cs.filter(k=>fit(k.c)&&left(k)>0).map(k=>({c:k.c,n:left(k)})),n=yes.reduce((a,k)=>a+k.n,0);
        const no=cs.filter(k=>!fit(k.c)).map(k=>({c:k.c,n:k.n,why:REACH.near(r.specs,k.c)})).filter(k=>k.why);
        out.push({...r,c:o.c,copies:o.n,lead:o.lead,N:M,n,yes,no,p:r.look==null?(n?1:0):1-ODDS.none(M,n,Math.min(M,r.look))})})});
    return {list:out,odd}},
};
