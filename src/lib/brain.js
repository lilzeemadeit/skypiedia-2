/* One set of search rules for every search bar (quick, full, pick a leader, advanced).
   The kinds of thing it makes, on top of the ones in terms.js: id (one card), idset (every number starting op05), word (the start of a
   word in a name or type), inname (the same, names only), said (these words in the card's text).
   more = what the app adds: {items() → [{t, ws, g}] extra things to know, known(s) → a tag or null, test(t, c), label(t)}.

   How typing is read:
   1. Every word has to be true of the card. The order you type them in never matters.
   2. A word is first tried as something the app knows: a card number, cost / power / counter / life, a color, a kind of card,
      an ability, what the card does (our own tags), an attribute, a status, a set; then as the start of a word in a name or type.
   3. Words that are none of those are looked for, together, in the card's text.
      If names and types leave only a few cards, cards that say the word in their text come after them ("trash", "sanji"; find below).
      Words next to each other that no card has in its name, but that a card says together, are a sentence ("cannot attack").
   4. or ties the two things beside it together, not leaves the next thing out. "Quote marks" = exactly these words in the text.
   Suggestions are made from the last thing you're typing, and each says how many cards you'd get. For what a card does, any word
   of it brings it up, in any order ("trash", "opponent life"), sorted by whose cards it's about. That only adds suggestions; it
   never changes what the typing itself finds, with one exception: words no card says together ("cost reduction") are read as every
   effect they fit, one or the other. "on my turn" / "on opponent's turn" after an effect keeps only where it works then. */
function makeBrain(E,OURTAGS,more={}){
  const flat=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,''),norm=s=>E.norm(flat(s)),OPS=['and','or','not'];
  const split=s=>String(s).split(/[\s.&"“”'’,!?:()·\-\/]+/).filter(Boolean);
  /* "Monkey.D.Luffy" can be found from any word in it: monkeydluffy, dluffy, luffy */
  const starts=s=>{const a=split(s);return a.map((_,i)=>norm(a.slice(i).join(''))).filter(Boolean)};
  const uniq=a=>[...new Set(a)];
  const N=new Map(),T=new Map();
  E.CARDS.forEach(c=>{N.set(c.id,uniq([c.name,...(c.alias||[])].flatMap(starts).concat(c.an||[])));T.set(c.id,uniq(c.types.flatMap(starts)))});
  const count=f=>{const m={};E.CARDS.forEach(c=>f(c).forEach(x=>{m[x]=(m[x]||0)+1}));return m};
  const NAMES=count(c=>[c.name]),TYPES=count(c=>c.types);
  const NST=Object.keys(NAMES).map(n=>[n,starts(n)]),TST=Object.keys(TYPES).map(n=>[n,starts(n)]);
  const IDS=E.CARDS.map(c=>[norm(c.id),c.id]);
  const setsBy=uniq(E.CARDS.map(c=>c.id.split('-')[0])).map(s=>[norm(s),s]);
  const lc=s=>String(s).toLowerCase();

  /* ---- is this one thing true of the card? ---- */
  const STATUS={legal:c=>E.legal(c),banned:c=>E.BANNED.has(c.id),'rotated out':c=>!E.legal(c)&&!E.BANNED.has(c.id),'pair ban':c=>E.PAIRS.some(p=>p.includes(c.id))};
  /* "rush", "banish"… also finds cards that give it to another card ("Up to 1 of your Characters gains [Rush]"), and [Rush: Character];
     not cards that only name it ("your opponent cannot activate [Blocker]"). Leaving it out ("not blocker") leaves out only cards that have it. */
  const GIVEN={};['Rush','Blocker','Banish','Double Attack','Unblockable'].forEach(k=>{const r=new RegExp(`\\bgains? [^.[]*(?:\\[[^\\]]+\\](?:, or |, | and | or | ))*\\[${k}(?:: Character)?\\]`,'i');
    GIVEN[k]=new Set(E.CARDS.filter(c=>r.test(c.text+' '+c.trig)||k==='Rush'&&/\[Rush: Character\]/.test(c.text)).map(c=>c.id))});
  /* typed words as cards write them: cant → cannot, opponents → opponent's, ko'd → k.o.'d */
  const asSaid=s=>E.pn(s).replace(/ can ?t /g,' cannot ').replace(/ (opponent|owner)s /g,' $1 s ').replace(/ ko ?ed | kod /g,' ko d ').trim();
  const gets=(c,k)=>c.has.includes(k)||!!GIVEN[k]&&GIVEN[k].has(c.id);
  /* "OP-05" is OP05; "OP14-EB04" is both OP14 and EB04 */
  const inSet=(name,s)=>{const m=String(name).replace(/^([A-Z]+)-(?=\d)/,'$1');return m===s||m.split('-').includes(s)};
  function test(t,c,not){switch(t.k){
    case 'id':return c.id===t.v;
    /* a set: cards numbered that way, and cards from other sets printed again in it */
    case 'idset':return c.id.split('-')[0]===t.v||c.ver.some(v=>inSet(v[2],t.v));
    /* part of a card number: 060 is every card numbered 060, op05-0 every number starting that way */
    case 'idpart':return /^\d/.test(t.v)?c.id.endsWith('-'+t.v):norm(c.id).startsWith(norm(t.v));
    case 'num':{const lead=c.cat==='Leader',n=t.f==='life'?(lead?c.cost:null):t.f==='cost'&&lead?null:t.f==='power'&&c.cat==='Character'?c.power||0:c[t.f]; /* a character printed with 0 power has none in the data */
      if(t.f==='counter'&&!t.v)return !n;
      return n!=null&&(t.m==='le'?n<=t.v:t.m==='ge'?n>=t.v:t.m==='bt'?n>=t.v&&n<=t.v2:n===t.v)}
    case 'color':return c.col.includes(t.v);
    case 'ncol':return t.v===1?c.col.length===1:c.col.length>1;
    case 'ctype':return c.cat===t.v;
    case 'has':return not?c.has.includes(t.v):gets(c,t.v);
    case 'attr':return c.attrs.includes(t.v);
    case 'status':return STATUS[t.v](c);
    case 'our':{const o=OURTAGS.find(o=>o.id===t.v);return OURTAGS.hit(E,o,c,t.w,t.at)}
    case 'type':return c.types.includes(t.v);
    case 'named':return c.name===t.v||(c.alias||[]).includes(t.v);
    case 'inname':return N.get(c.id).some(s=>s.startsWith(norm(t.v)));
    case 'word':{const q=norm(t.v);return N.get(c.id).some(s=>s.startsWith(q))||T.get(c.id).some(s=>s.startsWith(q))}
    /* a word in a name or type, or in the text */
    case 'wide':return test({k:'word',v:t.v},c)||test({k:'said',v:t.v},c);
    case 'said':{const q=asSaid(t.v);return !!q&&(c.pe+' '+c.pt).includes(' '+q)}
  }return more.test?more.test(t,c):false}
  const groups=ts=>{const g=[];ts.forEach((t,i)=>{if(i&&t.op==='or')g[g.length-1].ts.push(t);else g.push({not:t.op==='not',ts:[t]})});return g};
  const pass=(ts,c)=>groups(ts).every(g=>g.not!==g.ts.some(t=>test(t,c,g.not)));

  /* every card that fits, in two lots: the ones that fit as named, then, when a typed word leaves fewer than FEW, the ones that say it in their text */
  const FEW=15,isNot=(ts,i)=>{while(i&&ts[i].op==='or')i--;return ts[i].op==='not'};
  function find(ts,keep,ps=pass){
    const all=keep?E.CARDS.filter(keep):E.CARDS,hits=all.filter(c=>ps(ts,c));
    if(hits.length>=FEW||!ts.some((t,i)=>t.k==='word'&&!isNot(ts,i)))return [hits,[]];
    const had=new Set(hits),wide=ts.map((t,i)=>t.k==='word'&&!isNot(ts,i)?{...t,k:'wide'}:t);
    return [hits,all.filter(c=>!had.has(c)&&ps(wide,c))]}

  /* ---- things the app knows ---- */
  let KNOWN=[],size=-1;const memo=new Map(),fmemo=new Map();
  const know=(t,ws,g)=>KNOWN.push({t,ws:ws.map(w=>[w,norm(w)]),g});
  const learn=()=>{if(size===OURTAGS.length)return KNOWN;size=OURTAGS.length;KNOWN=[];memo.clear();fmemo.clear();
  Object.entries(E.CNAME).forEach(([k,n])=>know({k:'color',v:k},[n],'color'));
  know({k:'ncol',v:1},['one color','single color'],'color');know({k:'ncol',v:2},['two colors','dual color','multicolor'],'color');
  E.CTYPES.forEach(v=>know({k:'ctype',v},[v,v+'s'],'kind of card'));
  E.HAS.forEach(v=>know({k:'has',v},[v,...(/^(Trigger|Blocker|Counter)$/.test(v)?[v+'s']:[]),...(v==='On K.O.'?['on ko']:[])],'ability'));
  OURTAGS.forEach(o=>know({k:'our',v:o.id},[o.name,...(o.also||[])],'what it does'));
  E.ATTRS.forEach(v=>know({k:'attr',v},[v],'attribute'));
  Object.keys(STATUS).forEach(v=>know({k:'status',v},[v],'legal or not'));
  return KNOWN};
  const all=()=>[...learn(),...(more.items?more.items().map(x=>({t:x.t,ws:x.ws.map(w=>[w,norm(w)]),g:x.g})):[])];
  const nk=x=>+String(x).replace(/k$/,'000');
  function num(s){s=lc(s).trim();let m;
    if(m=s.match(/^([12])k$/))return {k:'num',f:'counter',v:+m[1]*1000};
    if(m=s.match(/^(\d+)k$/))return {k:'num',f:'power',v:+m[1]*1000};
    if(m=s.match(/^(\d{1,2}) ?(?:drop|c)$/))return {k:'num',f:'cost',v:+m[1]};
    if(/^no counter$/.test(s))return {k:'num',f:'counter',v:0};
    const F='(cost|power|counter|life)';
    if((m=s.match(new RegExp(`^${F} (\\d+k?) ?(?:-|to) ?(\\d+k?)$`)))||(m=s.match(new RegExp(`^(\\d+k?) ?(?:-|to) ?(\\d+k?) ${F}$`)))){
      const [f,a,b]=isNaN(nk(m[1]))?[m[1],nk(m[2]),nk(m[3])]:[m[3],nk(m[1]),nk(m[2])];return {k:'num',f,m:'bt',v:Math.min(a,b),v2:Math.max(a,b)}}
    m=s.match(new RegExp(`^(?:${F} (\\d+k?)|(\\d+k?) ${F})(?: ?(\\+)| or (less|under|lower|more|over|higher))?$`))||s.match(new RegExp(`^()(\\d+k?)()()(\\+) ?${F}$`));if(!m)return null;
    if(m[6]&&!m[1]&&!m[4]&&/cost|power|counter|life/.test(m[6]))return {k:'num',f:m[6],v:nk(m[2]),m:'ge'};
    return {k:'num',f:m[1]||m[4],v:nk(m[2]||m[3]),...(m[5]||/more|over|higher/.test(m[6]||'')?{m:'ge'}:m[6]?{m:'le'}:{})}}
  const ID=/^(op|eb|st|prb)\d{5}$|^p\d{3}$/;
  function known(s){
    const n=num(s);if(n)return n;const q=norm(s);if(!q)return null;
    if(ID.test(q)){const h=IDS.find(x=>x[0]===q);if(h)return {k:'id',v:h[1]}}
    const st=/\d/.test(q)&&setsBy.find(x=>x[0]===q||x[0]===q.replace(/^(\D+)(\d)$/,'$10$2'));if(st)return {k:'idset',v:st[1]};
    const sn=E.SETS.find(x=>norm(x)===q);if(sn)return {k:'set',v:sn};
    if(/^\[?rush: ?character\]?$/i.test(s.trim()))return {k:'said',v:'rush: character'};
    if((/^\d{3}$/.test(s.trim())||/^(op|eb|st|prb)-?\d\d-?\d{1,2}$|^p-\d{1,2}$/i.test(s.trim()))&&E.CARDS.some(c=>test({k:'idpart',v:s.trim()},c)))return {k:'idpart',v:s.trim()};
    const h=learn().find(x=>x.ws.some(w=>w[1]===q));if(!h){const tn=turned(s),e=tn&&known(tn[0]);if(e&&e.k==='our')return {...e,at:tn[1]}}return h?h.t:more.known?more.known(s):null}
  const wordHit=s=>{const q=norm(s);return !!q&&!/^\d+$/.test(q)&&(NST.some(x=>x[1].some(y=>y.startsWith(q)))||TST.some(x=>x[1].some(y=>y.startsWith(q))))};
  const TX=E.CARDS.map(c=>c.pe+' '+c.pt);
  const textHit=s=>{const q=asSaid(s);return q.length>1&&TX.some(x=>x.includes(' '+q))};

  /* ---- typing → things. Best reading = everything known first, then the fewest pieces. ---- */
  const FILL=/^(with|that|has|have|having|a|an|the|is|are|cards?)$/i;
  function read(q){
    learn();const key=q.trim();if(memo.has(key))return memo.get(key);
    const toks=[];key.replace(/["“]([^"”]+)["”]?|(\S+)/g,(m,a,b)=>{toks.push(a?{q:a}:b)});
    /* a card name with quote marks of its own, like "Buddha" Sengoku */
    if(/["“]/.test(key)&&!/^["“][^"”]*["”]?$/.test(key)&&wordHit(key)){const w=[{t:{k:'word',v:key,op:'and'},s:key}];w.tailOp='';memo.set(key,w);return w}
    const n=toks.length,best=Array(n+1).fill(null);best[n]=[0,[]];
    const str=(i,j)=>toks.slice(i,j).join(' ');
    for(let i=n-1;i>=0;i--){let b=null;
      const go=(cost,j,seg)=>{if(!best[j])return;const c=cost+best[j][0];if(!b||c<b[0]-1e-9)b=[c,[seg,...best[j][1]]]};
      if(toks[i].q)go(1,i+1,{t:{k:'said',v:toks[i].q},s:toks[i].q,quoted:1});
      else{
        if(OPS.includes(lc(toks[i])))go(.01,i+1,{op:lc(toks[i])});
        for(let j=n;j>i;j--){if(toks.slice(i,j).some(t=>t.q))continue;const s=str(i,j),l=j-i;if(l>12)continue;
          const op1=l===1&&OPS.includes(lc(s));
          const k=known(s);if(k){go(1,j,{t:k,s});continue}
          if(op1)continue;
          /* "character with rush": little joining words don't count, unless you're still typing them */
          if(l===1&&n>1&&i<n-1&&FILL.test(s))go(1.01,j,{skip:1});
          if(!OPS.includes(lc(toks[i]))&&!OPS.includes(lc(toks[j-1]))&&wordHit(s))go(1.02,j,{t:{k:'word',v:s},s});
          /* card text: a phrase that's really on a card. Costs more than known things, so "4 cost blocker" is never read as a sentence */
          if(textHit(s))go(l===1?20:10,j,{t:{k:'said',v:s},s});
          else if(l===1)go(100,j,{t:{k:'said',v:s},s,lost:1})}}
      best[i]=b}
    /* two or more name words in a row that no card has, said together on a card: that's a sentence */
    let segs=best[0]?best[0][1]:[];
    for(let i=0;i<segs.length;i++){let j=i;while(segs[j]&&segs[j].t&&segs[j].t.k==='word')j++;if(j-i<2)continue;
      const run=segs.slice(i,j),s=run.map(x=>x.s).join(' ');if(textHit(s)&&!E.CARDS.some(c=>run.every(x=>test(x.t,c))))segs=[...segs.slice(0,i),{t:{k:'said',v:s},s},...segs.slice(j)]}
    /* five words or more that a card says just like that, and the pieces above would miss that card: it's the sentence */
    if(n>4&&segs.length>1){const q=' '+asSaid(key),g=segs.filter(x=>x.t).map(x=>({...x.t,op:'and'}));
      if(E.CARDS.some((c,i)=>TX[i].includes(q)&&!pass(g,c)))segs=[{t:{k:'said',v:key},s:key}]}
    /* "cost reduction", "reduce cost": words no card says together, but an effect they fit: every one that fits, one or the other */
    const plain=segs.filter(x=>!x.skip);
    if(plain.length>1&&plain.every(x=>x.t&&(x.t.k==='said'&&!x.quoted||x.t.k==='word'))&&(plain.some(x=>x.lost)||!E.CARDS.some(c=>plain.every(x=>test(x.t,c)&&x.t.k==='word')))&&!textHit(key)){
      const d=doing(key).filter(x=>x[2]!=='any');if(d.length&&d.length<5)segs=d.flatMap(([t],i)=>i?[{op:'or'},{t,s:key}]:[{t,s:key}])}
    const out=[];let op='and';segs.forEach(x=>{if(x.skip)return;if(x.op){op=x.op;return}
      out.push({...x,t:{...x.t,op:op==='or'&&!out.length?'and':op}});op='and'});
    out.tailOp=op!=='and'||/\s(and)$/i.test(' '+key)?op:'';
    if(memo.size>400)memo.clear();memo.set(key,out);return out}
  const terms=(tags,q)=>[...(tags||[]),...read(q||'').map(x=>x.t)];
  const run=(tags,q,keep)=>{const ts=terms(tags,q);return E.CARDS.filter(c=>(!keep||keep(c))&&pass(ts,c))};

  /* ---- a misspelled word → the nearest real one ---- */
  let VOC=null;const voc=()=>VOC||(VOC=(()=>{const m={};[[NAMES,1],[TYPES,1]].forEach(([o])=>Object.entries(o).forEach(([s,k])=>split(s).forEach(w=>{const x=norm(w);if(x.length>2){(m[x]=m[x]||[w,0])[1]+=k}})));
    learn().forEach(x=>x.ws.forEach(([w])=>split(w).forEach(p=>{const y=norm(p);if(y.length>3){(m[y]=m[y]||[lc(p),0])[1]+=20}})));return Object.entries(m)})());
  function dist(a,b,max){if(Math.abs(a.length-b.length)>max)return 9;let p2=null,p=[...Array(b.length+1).keys()];
    for(let i=1;i<=a.length;i++){const r=[i];for(let j=1;j<=b.length;j++){r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])r[j]=Math.min(r[j],p2[j-2]+1)}p2=p;p=r}return p[b.length]}
  function meant(w){const q=norm(w);if(q.length<4)return null;const max=q.length>6?2:1;let b=null;
    voc().forEach(([x,[s,k]])=>{const d=dist(q,x,max);if(d&&d<=max){const v=d*1000-k;if(!b||v<b[0])b=[v,s]}});return b?lc(b[1]):null}

  /* ---- suggestions ---- */
  function labelOf(t){switch(t.k){
    case 'num':if(t.f==='counter'&&!t.v)return 'no counter';{const n=t.m==='bt'?`${t.v} to ${t.v2}`:t.v,s=t.f==='counter'?`${n} counter`:`${t.f} ${n}`;return t.m==='le'?s+' or less':t.m==='ge'?s+' or more':s}
    case 'color':return lc(E.CNAME[t.v]);case 'ncol':return t.v===1?'one color':'two colors';
    case 'our':{const o=OURTAGS.find(o=>o.id===t.v);return (o.say||o.name)+(t.at?t.at==='y'?', on your turn':", on opponent's turn":'')}case 'said':return `“${t.v}”`;case 'idpart':return 'number '+lc(t.v);case 'inname':return `any “${lc(t.v)}”`;
    case 'id':return `${E.BY[t.v].name} ${t.v}`;case 'idset':return lc(t.v);case 'has':return lc(t.v);
    default:return more.label?more.label(t):lc(t.v)}}
  const HEADS={type:'type',name:'card name',ability:'ability','what it does':'what it does',opp:"effects on opponent's side",you:'effects on your side',any:'effects on either side, or both',color:'color','kind of card':'kind of card',number:'cost, power, counter',id:'card number',set:'set',attribute:'attribute',rarity:'rarity',block:'block','your tag':'your tag','legal or not':'legal or not',text:'in the card text'};
  /* the last thing being typed: the longest ending that fits a name, a type or something known; what's before it is kept */
  function tail(q){if(/\S\s+\S/.test(q)&&!known(q)&&doing(q).length)return {pre:'',s:q.trim()};const R=read(q),L=R[R.length-1];
    /* the end is a sentence off a card ("draw 2 cards"): keep it whole */
    if(L&&L.t.k==='said'&&!L.lost&&/\s/.test(L.s)&&q.trim().endsWith(L.s))return {pre:q.trim().slice(0,-L.s.length).trim(),s:L.s};
    const toks=q.trim().split(/\s+/).filter(Boolean);
    for(let i=0;i<toks.length;i++){const s=toks.slice(i).join(' ');if(OPS.includes(lc(toks[i])))continue;
      if(fits(s).length){const pre=toks.slice(0,i).join(' '),r=read(pre);if(i&&r.some(x=>x.lost))continue;return {pre,s}}}
    const r=read(q),l=r[r.length-1];return l&&!l.lost?{pre:q.trim().slice(0,q.trim().length-l.s.length).trim(),s:l.s}:{pre:'',s:q.trim()}}
  /* what a card does, by any words of its name (or its find words), in any order. 1 = the name starts that way, 1.2 = a word in it does, 2 = a find word */
  const words=s=>lc(flat(s)).replace(/k\.? ?o\.?(?=$|[^a-z])(?:'?[sd]\b)?/g,'ko').replace(/['’!.]/g,'').split(/[^a-z0-9]+/).filter(Boolean),SIDE=w=>/^(?:opp(?:onents?)?|their|theirs|them|enemys?|foes?)$/.test(w)?'opp':/^(?:my|mine|your|yours|own)$/.test(w)?'you':null;
  let DW=null;const does=()=>DW&&DW.size===OURTAGS.length?DW:(DW={size:OURTAGS.length,l:OURTAGS.map(o=>({o,a:words(o.name),b:[...(o.also||[]),o.find||''].flatMap(words)}))});
  /* "lowers power on my turn" → ["lowers power", 'y'] */
  const turned=s=>{const m=lc(s).trim().match(/^(.*\S)\s+(?:(?:on|during|in)\s+)?(my|your|our|own|his|her|their|the opponent['’]?s?|opp\w*(?:['’]s?)?|(?:my |your )opponent['’]?s?) turn$/);
    return m?[m[1].replace(/\s+(?:on|during|in)$/,''),/^(?:my|your|our|own)$/.test(m[2])?'y':'o']:null};
  function doing(s0){const tn=turned(s0),s=tn?tn[0]:s0,all=words(s).filter(w=>!/^(?:a|an|the|of|from|to|in|into|on|with|that|cards?)$/.test(w)||words(s).length===1);if(!all.length)return [];
    const sides=uniq(all.map(SIDE).filter(Boolean)),side=sides.includes('opp')?'opp':sides[0],ws=all.filter(w=>!SIDE(w));if(!ws.length&&norm(s).length<3||/^(?:op?|yo?)$/.test(norm(s)))return [];
    /* trashes, trashing → trash */
    const stem=w=>w.length>6?w.replace(/(?:tions?|ing|ed|es|s)$/,''):w.length>5?w.replace(/(?:ing|ed|es|s)$/,''):w.length>3?w.replace(/s$/,''):w;
    const out=[];does().l.forEach(({o,a,b})=>{if(o.both||side&&o.side!==side&&(o.side!=='any'||!ws.length))return;let sc=1;
      for(const w of ws){const q=stem(w);if(a[0].startsWith(q))continue;if(a.some(x=>x.startsWith(q))){sc=Math.max(sc,1.2);continue}
        if(b.some(x=>w.length>3?x.startsWith(q):x===w)){sc=2;continue}return}
      if(ws.length||side)out.push([{k:'our',v:o.id,...(tn?{at:tn[1]}:{})},ws.length?sc:2,o.side])});return out}
  const sideOf=t=>{const o=t.k==='our'&&OURTAGS.find(o=>o.id===t.v);return o&&o.side||null};
  function fits(s){
    learn();const mk=s+'|'+(more.items?more.items().length:0);if(fmemo.has(mk))return fmemo.get(mk);
    const q=norm(s),out=[];if(!q)return out;
    const add=(t,g,score)=>{const was=out.find(o=>JSON.stringify(o.t)===JSON.stringify(t));if(was)was.score=Math.min(was.score,score);else out.push({t,g:g==='what it does'&&sideOf(t)||g,score})};
    const n=num(s);if(n){add(n,'number',0);if(!n.m&&n.v){add({...n,m:'le'},'number',0);add({...n,m:'ge'},'number',0)}}
    else if(/^\d{1,2}$/.test(q)&&+q<=10){add({k:'num',f:'cost',v:+q},'number',1)}
    if(/^(op|eb|st|prb|p)\d/.test(q)){const st=known(s);if(st&&st.k==='idset')add(st,'set',0);
      IDS.filter(x=>x[0].startsWith(q)||x[0].startsWith(q.replace(/^(op|eb|st)(\d)$/,'$10$2'))).slice(0,3).forEach(x=>add({k:'id',v:x[1]},'id',x[0]===q?0:1))}
    all().forEach(x=>{let b=9;x.ws.forEach(([w,nw],j)=>{const f=nw===q?0:nw.startsWith(q)?1:!j&&x.t.k!=='our'&&starts(w).some(y=>y.startsWith(q))?2:9;b=Math.min(b,f)});
      /* one that doesn't say whose never comes up; the ones that do are right there */
      if(x.t.k==='our'&&(OURTAGS.find(o=>o.id===x.t.v)||{}).both)return;if(b<9)add(x.t,x.g,b)});
    doing(s).forEach(([t,score])=>add(t,'what it does',score));
    if(!/^\d+$/.test(q)){const pick=(list,cnt)=>list.map(([v,st])=>[v,st[0]===q?0:st.includes(q)?.6:(st[0]||'').startsWith(q)||st.some(y=>y.startsWith(q))?1:9,cnt[v]]).filter(x=>x[1]<9).sort((a,b)=>b[2]-a[2]||a[1]-b[1]);
      const ns=pick(NST,NAMES),ty=pick(TST,TYPES);
      if(ns.length>1)add({k:'inname',v:s},'name',Math.min(...ns.map(x=>x[1])));
      ns.slice(0,ns.length>1?2:1).forEach(x=>add({k:'named',v:x[0]},'name',x[1]));ty.slice(0,3).forEach(x=>add({k:'type',v:x[0]},'type',x[1]))}
    if(fmemo.size>400)fmemo.clear();fmemo.set(mk,out);return out}
  const DO=['what it does','opp','you','any'];
  const RANK=['your tag','id','number','color','ability','kind of card','what it does','opp','you','any','type','name','set','attribute','rarity','block','legal or not'];
  /* → {pre, op, groups:[{head, items:[{t, n}]}], meant, does, at} ; n = how many cards you'd get if you tap it.
     at = whose turn effects have to work on ('y', 'o' or any); does = there are effects to pick from; at comes back when the typing says it */
  function suggest(tags,q,keep,only,at){
    if(!q.trim())return null;const {pre,s}=tail(q),before=read(pre),op=before.tailOp||'and',base=[...(tags||[]),...before.map(x=>x.t)];
    /* picking a leader (only) stays with names and types */
    const many=ts=>only?E.CARDS.filter(c=>(!keep||keep(c))&&pass(ts,c)).length:find(ts,keep).flat().length;
    const n=t=>{const ts=[...base,{...t,op}];return many(ts)};
    const g={},tn=turned(s),does=!only&&fits(s).some(x=>x.t.k==='our');fits(s).filter(x=>!only||only.includes(x.g)).forEach(x=>{if(at&&x.t.k==='our'&&!x.t.at)x={...x,t:{...x.t,at}};(g[x.g]=g[x.g]||[]).push(x)});
    let gs=Object.entries(g).map(([k,xs])=>({k,score:Math.min(...xs.map(x=>x.score)),items:xs.slice().sort((a,b)=>a.score-b.score).slice(0,DO.includes(k)&&(norm(s).length>2||norm(s)==='ko')?99:3)}))
      .sort((a,b)=>Math.round(a.score)-Math.round(b.score)||RANK.indexOf(a.k)-RANK.indexOf(b.k));
    /* the kinds of effect count as one, so they never push a name or a type out */
    let left=4;const first=gs.find(x=>DO.includes(x.k));if(first)left--;gs=gs.filter(x=>DO.includes(x.k)||left-->0);
    if(first){const mine=gs.filter(x=>DO.includes(x.k)).sort((a,b)=>DO.indexOf(a.k)-DO.indexOf(b.k)),at=gs.indexOf(first);gs=[...gs.slice(0,at),...mine,...gs.slice(at).filter(x=>!DO.includes(x.k))]}
    gs=gs
      .map(x=>({head:(more.head||(k=>HEADS[k]))(x.k),items:x.items.map(y=>({t:{...y.t,op},n:n(y.t)})).filter(y=>y.n)})).filter(x=>x.items.length);
    /* "any nami" next to "nami" with the same cards says the same thing twice */
    gs.forEach(x=>{const i=x.items.findIndex(y=>y.t.k==='inname');if(i>=0&&x.items.some(y=>y.t.k==='named'&&y.n===x.items[i].n))x.items.splice(i,1)});
    const text=lc(q.trim())!==lc(s)&&textHit(q)&&!OPS.some(o=>lc(q).split(/\s+/).includes(o))?q.trim():s;
    if(!only&&textHit(text)&&E.pn(text).trim().length>2){const whole=text!==s,b=whole?(tags||[]):base,t={k:'said',v:text,op:whole?'and':op};
      const k=many([...b,t]);if(k)gs.push({head:(more.head||(k=>HEADS[k]))('text'),items:[{t,n:k,whole}]})}
    const lost=read(q).find(x=>x.lost),m=lost&&meant(lost.s);
    return {pre:before.map(x=>x.t),op,does,at:does&&tn?tn[1]:at||'',groups:gs,lost:lost?lost.s:null,meant:m?{word:m,q:q.replace(lost.s,m)}:null}}
  /* the search in plain words, so you can see how it was read */
  const says=ts=>groups(ts).map(g=>{const s=g.ts.map(labelOf).join(' or ');return g.not?'no '+s:s}).join(' · ');
  const unturn=q=>{const m=turned(q);return m?q.trim().slice(0,m[0].length):q};
  return {unturn,test,gets,inSet,pass,find,read,terms,run,suggest,label:labelOf,says,known,fits,tail,meant,num};
}
