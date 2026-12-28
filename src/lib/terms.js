/* The tags in the search bar (regular search; signed-off mockup "Phone · search (regular)").
   A tag is {k: kind, v: value, op: 'and' | 'or' | 'not'} — op is the little word in front of it, the one you tap to switch.
   How a row of tags reads: "or" ties neighbours together first, then everything must be true, and "not" leaves cards out.
   So  has rush  or  has blocker  and  red  not  has trigger  =  (rush or blocker) + red + no trigger.
   Kinds: name (name includes) · named (exactly this name) · type · has · attr · ctype · color · num (cost / power / counter) ·
   status (legal, banned, rotated out, pair ban) · our (ourtags.js) · mine (your own leader / color tag on a card) ·
   text (words on the card) · any (whatever you typed: name, number, type or effect). */
const TERMS={
  OPS:['and','or','not'],
  STATUS:{legal:c=>E.legal(c),banned:c=>E.BANNED.has(c.id),'rotated out':c=>!E.legal(c)&&!E.BANNED.has(c.id),'pair ban':c=>E.PAIRS.some(p=>p.includes(c.id))},
  test(t,c){
    switch(t.k){
      case 'color':return c.col.includes(t.v);
      case 'num':{const lead=c.cat==='Leader',n=t.f==='life'?(lead?c.cost:null):t.f==='cost'&&lead?null:c[t.f];return t.f==='counter'&&!t.v?!n:n!=null&&(t.m==='le'?n<=t.v:t.m==='ge'?n>=t.v:n===t.v)}
      case 'named':{const q=E.norm(t.v);return c.n===q||c.an.includes(q)}
      case 'status':return !!TERMS.STATUS[t.v]&&TERMS.STATUS[t.v](c);
      case 'our':{const o=OURTAGS.find(o=>o.id===t.v);if(!o)return false;
        return !!((o.cards||[]).includes(c.id)||(o.fx||[]).some(f=>E.termTest({k:'fx',v:f},c))||o.rx&&o.rx.test(c.text+' '+c.trig))}
      case 'mine':return CTAGS.of(c.id).includes(t.v);
      case 'any':return TERMS.words(t.v,c)||!!t.tx&&TERMS.inText(t.v,c);
      default:return E.termTest(t.k==='name'?{k:'nameinc',v:t.v}:t,c);
    }
  },
  /* what quick search looks at: name, card number, type (3+ letters), then the card's text by the start of a word */
  words(q,c){const nq=E.norm(q);return !!nq&&(c.n.includes(nq)||c.an.some(a=>a.includes(nq))||c.id.toLowerCase().includes(q.trim().toLowerCase())||nq.length>2&&c.types.some(x=>E.norm(x).includes(nq)))},
  inText(q,c){const pq=E.pn(q).trim();return pq.length>2&&(c.pe+c.pt).includes(' '+pq)},
  groups(ts){const g=[];(ts||[]).forEach((t,i)=>{if(i&&t.op==='or')g[g.length-1].ts.push(t);else g.push({not:t.op==='not',ts:[t]})});return g},
  pass(ts,c){return TERMS.groups(ts).every(g=>g.not!==g.ts.some(t=>TERMS.test(t,c)))},
  /* what a tag is called: in the bar ("has rush"), and in the line under it ("rush") */
  label(t,short){
    switch(t.k){
      case 'has':return short?lc(t.v):W('trHas',lc(t.v));
      case 'color':return lc(E.CNAME[t.v]);
      case 'num':{if(t.f==='counter'&&!t.v)return W('noCounter');const n=W(t.f+'Is',t.v);return t.m==='le'?W('orLess',n):t.m==='ge'?W('orMore',n):n}
      case 'our':return (OURTAGS.find(o=>o.id===t.v)||{}).name||t.v;
      case 'mine':{const g=LIB.tag(t.v);return W('trMine',g?lc(g.name):t.v)}
      case 'text':case 'mention':return `“${t.v}”`;
      default:return lc(t.v);
    }
  },
  /* the whole search in plain words: "rush or blocker · red · no trigger" */
  says(ts){return TERMS.groups(ts).map(g=>{const s=g.ts.map(t=>TERMS.label(t,1)).join(` ${W('opor')} `);return g.not?W('trNo',s):s}).join(' · ')},
  same(a,b){return a.k===b.k&&String(a.v)===String(b.v)&&a.f===b.f&&a.m===b.m},

  /* everything you can pick, once: [tag, words it's found by, kind shown beside it] */
  cat(){return this._cat||(this._cat=[
    ...Object.entries(E.CNAME).map(([k,n])=>[{k:'color',v:k},[n],'kColor']),
    ...E.HAS.map(v=>[{k:'has',v},[v],'kHas']),
    ...E.CTYPES.map(v=>[{k:'ctype',v},[v],'kCard']),
    ...OURTAGS.map(o=>[{k:'our',v:o.id},[o.name,...(o.also||[])],'kOur']),
    ...E.TYPES.map(v=>[{k:'type',v},[v],'kType']),
    ...E.ATTRS.map(v=>[{k:'attr',v},[v],'kAttr']),
    ...Object.keys(TERMS.STATUS).map(v=>[{k:'status',v},[v],'kStatus'])])},
  mine(){return [...new Set(Object.values(CTAGS.all()).flat())].map(id=>[id,LIB.tag(id)]).filter(x=>x[1]).map(([id,g])=>[{k:'mine',v:id},[g.name],'kMine'])},
  /* how many cards have this type or attribute */
  many(t){if(!this._many){this._many={};E.CARDS.forEach(c=>[...c.types,...c.attrs].forEach(x=>{this._many[x]=(this._many[x]||0)+1}))}return this._many[t.v]||1},
  names(){if(!this._names){this._cards={};E.CARDS.forEach(c=>{this._cards[c.name]=(this._cards[c.name]||0)+1});this._names=Object.keys(this._cards)}return this._names},
  /* "cost 4", "5000 power", "4 cost or less", "power 6000+" */
  num(s){const m=s.trim().toLowerCase().match(/^(?:(cost|power|counter|life) (\d+k?)|(\d+k?) (cost|power|counter|life))(?: ?(\+)| or (less|more|under|over|higher|lower))?$/);if(!m)return null;
    const f=m[1]||m[4],v=+String(m[2]||m[3]).replace(/k$/,'000'),w=m[6];
    return {k:'num',f,v,...(m[5]||/more|over|higher/.test(w||'')?{m:'ge'}:w?{m:'le'}:{})}},
  /* a piece of typing that is exactly one known thing, or null */
  known(s,noNames){
    const n=TERMS.num(s);if(n)return n;
    const q=E.norm(s);if(!q)return null;const one=q.replace(/s$/,'');
    const hit=TERMS.cat().find(([t,ws])=>!(noNames&&t.k==='type')&&ws.some(w=>{const x=E.norm(w);return x===q||(t.k==='has'||t.k==='ctype')&&x===one}));
    if(hit)return hit[0];if(noNames)return null;
    if(/^[a-z]+\d{2}-\d{3}$/i.test(s.trim())&&E.BY[s.trim().toUpperCase()])return {k:'any',v:s.trim().toUpperCase()};
    return q.length>2&&TERMS.names().some(x=>x.toLowerCase().split(/[\s.&"]+/).some((w,i,a)=>E.norm(a.slice(i).join('')).startsWith(q)))?{k:'name',v:s.trim()}:null},
  /* reads typing like "rush or blocker not trigger" or "red nami" into tags; null if any part isn't something it knows
     (so an effect like "draw 2 cards and trash 1" stays plain words). A last bit you're still typing after and / or / not
     counts as plain words. mid = there are tags before it, so it may start with "or". */
  read(q,mid){
    const w=q.trim().split(/\s+/).filter(Boolean),out=[];let i=0,op='';
    while(i<w.length){
      let hit=null,j=w.length;for(;j>i;j--){if(j===i+1&&TERMS.OPS.includes(w[i].toLowerCase()))continue;hit=TERMS.known(w.slice(i,j).join(' '));if(hit)break}
      if(hit){out.push({...hit,op:op||'and'});op='';i=j;continue}
      const x=w[i].toLowerCase();
      if(TERMS.OPS.includes(x)&&(out.length||mid||x==='not')){op=x;i++;continue}
      if(!op)return null;out.push({k:'any',v:w.slice(i).join(' '),tx:1,op});op='';break}
    return out.length?out:null},
  /* the tags a line of typing stands for, or null when it's just words to look for */
  typed(q,mid){if(!q.trim())return null;if(TERMS.hasOp(q)&&!TERMS.num(q))return TERMS.read(q,mid);const k=TERMS.known(q,true);return k?[{...k,op:'and'}]:null},
  /* what's before the last and / or / not (as tags), that word, and the bit you're typing now */
  split(q,mid){const m=!TERMS.num(q)&&q.match(/^(.*?)(?:^|\s+)(and|or|not)\s+((?:(?!\s(?:and|or|not)\s).)*)$/i);
    if(m){const pre=m[1].trim()?TERMS.read(m[1],mid):[];if(pre&&(pre.length||mid||m[2].toLowerCase()==='not'))return {pre,op:m[2].toLowerCase(),last:m[3]}}
    return {pre:[],op:'and',last:q}},
  hasOp(q){return /(^|\s)(and|or|not)\s/i.test(q)},
  /* tags that fit what you're typing, best first */
  suggest(q,ts,max=8){
    const last=TERMS.split(q,(ts||[]).length>0).last.trim(),nq=E.norm(last),w=last.toLowerCase().split(/\s+/).filter(Boolean);if(!nq)return [];
    const out=[],has=t=>(ts||[]).some(x=>TERMS.same(x,t))||out.some(x=>TERMS.same(x[0],t)),add=(t,kind)=>{if(!has(t))out.push([t,kind])};
    const fit=l=>{const lw=l.toLowerCase().split(/[\s:.&"]+/);if(w.every(x=>lw.some(y=>y.startsWith(x))))return E.norm(l)===nq?0:E.norm(l).startsWith(nq)?1:2;return nq.length>2&&E.norm(l).includes(nq)?3:9};
    const num=TERMS.num(last);if(num){add(num);if(!num.m){add({...num,m:'le'});add({...num,m:'ge'})}}
    else if(/^\d{1,2}$/.test(last)&&+last<=10)add({k:'num',f:'cost',v:+last});
    /* same fit: colors, abilities, kinds of card and what it does come first, then names and types, the ones on the most cards first.
       A tag's other words only count from their start. */
    const cat=[...TERMS.mine(),...TERMS.cat()].map(([t,ws,k])=>[Math.min(...ws.map((w,j)=>{const f=fit(w);return j&&f>1?9:f})),/^(color|has|ctype|our|mine)$/.test(t.k)?-1e6:-this.many(t),t,k]).filter(x=>x[0]<9);
    const names=TERMS.names().map(n=>[Math.min(1,fit(n)),n]).filter(x=>x[0]<3&&fit(x[1])<3).sort((a,b)=>a[0]-b[0]||this._cards[b[1]]-this._cards[a[1]]).slice(0,3).map(x=>[x[0],-this._cards[x[1]],{k:'name',v:x[1]},'kName']);
    [...cat,...names].sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,max-out.length-1).forEach(x=>add(x[2],x[3]));
    if(E.CARDS.some(c=>TERMS.inText(last,c)))add({k:'text',v:last},'kText');
    return out},
};
