/* The tags in the search bar (regular search; signed-off mockup "Phone · search (regular)").
   A tag is {k: kind, v: value, op: 'and' | 'or' | 'not'} — op is the little word in front of it, the one you tap to switch.
   How a row of tags reads: "or" ties neighbours together first, then everything must be true, and "not" leaves cards out.
   So  has rush  or  has blocker  and  red  not  has trigger  =  (rush or blocker) + red + no trigger.
   Kinds: name (name includes) · named (exactly this name) · type · has · attr · ctype · color · num (cost / power / counter) ·
   status (legal, banned, rotated out, pair ban) · block (the block number it counts as today, or X) · our (ourtags.js) · mine (your own leader / color tag on a card) ·
   text (words on the card) · any (whatever you typed: name, number, type or effect) ·
   mention (an ability named in the effect or the trigger) · set and rar (one printing's set and rarity) · ncol (one or two colors).
   at = whose turn an effect works on (y = yours, o = your opponent's), only on 'our'.
   w = where on the card to look (eff / trg / name / type), m = how the words match (phrase / all / anyw). filters.js sets those. */
const TERMS={
  OPS:['and','or','not'],
  STATUS:{legal:c=>E.legal(c),banned:c=>E.BANNED.has(c.id),'rotated out':c=>!E.legal(c)&&!E.BANNED.has(c.id),'pair ban':c=>E.PAIRS.some(p=>p.includes(c.id))},
  /* set and rarity belong to one printing, not to the card, so "op-05" and "secret rare" together mean a secret rare from OP-05.
     A printing is [number, rarity, set]. */
  VER:{rar:1,set:2},
  byVer(ts){return (ts||[]).some(t=>TERMS.VER[t.k])},
  /* the printings of a card that fit; all of them when no tag is about the printing */
  vers(ts,c){if(TERMS.byVer(ts))return c.ver.filter(v=>TERMS.pass(ts,c,v));
    /* "op05" typed: a card from another set that was printed again in op05 shows that printing */
    const s=(ts||[]).find((t,i)=>t.k==='idset'&&!TERMS.isNot(ts,i));return s&&!c.id.startsWith(s.v+'-')?c.ver.filter(v=>SB.b.inSet(v[2],s.v)):c.ver},
  test(t,c,v,not){
    switch(t.k){
      case 'color':return c.col.includes(t.v);
      case 'named':{const q=E.norm(t.v);return c.n===q||c.an.includes(q)}
      case 'status':return !!TERMS.STATUS[t.v]&&TERMS.STATUS[t.v](c);
      case 'block':return String(c.blk)===String(t.v);
      case 'our':{const o=OURTAGS.find(o=>o.id===t.v);return !!o&&OURTAGS.hit(E,o,c,t.w,t.at)}
      case 'rar':case 'set':{const i=TERMS.VER[t.k];return v?v[i]===t.v:c.ver.some(x=>x[i]===t.v)}
      case 'ncol':return t.v===1?c.col.length===1:c.col.length>1;
      case 'mine':return CTAGS.of(c.id).includes(t.v);
      case 'any':return TERMS.words(t.v,c)||!!t.tx&&TERMS.inText(t.v,c);
      /* what the shared search bar makes from typing (brain.js) */
      case 'id':case 'idset':case 'idpart':case 'wide':case 'has':case 'num':case 'word':case 'inname':case 'said':return SB.b.test(t,c,not);
      default:return E.termTest(t.k==='name'?{k:'nameinc',v:t.v}:t,c);
    }
  },
  /* what quick search looks at: name, card number, type (3+ letters), then the card's text by the start of a word */
  words(q,c){const nq=E.norm(q);return !!nq&&(c.n.includes(nq)||c.an.some(a=>a.includes(nq))||c.id.toLowerCase().includes(q.trim().toLowerCase())||nq.length>2&&c.types.some(x=>E.norm(x).includes(nq)))},
  inText(q,c){const pq=E.pn(q).trim();return pq.length>2&&(c.pe+c.pt).includes(' '+pq)},
  groups(ts){const g=[];(ts||[]).forEach((t,i)=>{if(i&&t.op==='or')g[g.length-1].ts.push(t);else g.push({not:t.op==='not',ts:[t]})});return g},
  pass(ts,c,v){if(!v&&TERMS.byVer(ts))return c.ver.some(x=>TERMS.pass(ts,c,x));return TERMS.groups(ts).every(g=>g.not!==g.ts.some(t=>TERMS.test(t,c,v,g.not)))},
  /* is this tag left out? (it, or the first of the "or" row it's in, says not) */
  isNot(ts,i){while(i>0&&ts[i].op==='or')i--;return ts[i].op==='not'},
  /* take one tag off; if an "or" follows it, that one takes over its little word so the rest still reads the same */
  off(ts,i){return ts.filter((t,j)=>j!==i).map((t,j)=>j===i&&t.op==='or'&&ts[i].op!=='or'?{...t,op:ts[i].op}:t)},
  /* what a tag is called: in the bar ("has rush"), and in the line under it ("rush") */
  label(t,short){
    const at=s=>t.w==='eff'?W('inEffect',s):t.w==='trg'?W('inTrigger',s):s;
    switch(t.k){
      case 'has':return short?lc(t.v):W('trHas',lc(t.v));
      case 'color':return lc(E.CNAME[t.v]);
      case 'num':{if(t.f==='counter'&&!t.v)return W('noCounter');const n=W(t.f+'Is',t.m==='bt'?W('fromTo',t.v,t.v2):t.v);return t.m==='le'?W('orLess',n):t.m==='ge'?W('orMore',n):n}
      case 'block':return W('blockN',lc(String(t.v)));
      case 'our':{const o=OURTAGS.find(o=>o.id===t.v)||{},s=at(o.say||o.name||t.v);return t.at?W(t.at==='y'?'onYours':'onTheirs',s):s}
      case 'rar':return W('rar'+t.v);
      case 'set':return TERMS.setName(t.v);
      case 'ncol':return W(t.v===1?'oneColor':'twoColors');
      case 'id':return `${lc(E.BY[t.v].name)} ${t.v}`;
      case 'idpart':return W('numberIs',lc(t.v));
      case 'inname':return W('sbAny',lc(t.v));
      case 'said':return `“${t.v}”`;
      case 'mine':{const g=LIB.tag(t.v);return W('trMine',g?lc(g.name):t.v)}
      case 'mention':return at(lc(t.v));
      case 'text':{const s=t.m==='all'?W('allOf',t.v):t.m==='anyw'?W('anyOf',t.v):`“${t.v}”`;return t.w==='name'?W('nameHas',s):t.w==='type'?W('typeHas',s):at(s)}
      default:return lc(t.v);
    }
  },
  /* the whole search in plain words: "rush or blocker · red · no trigger" */
  says(ts){return TERMS.groups(ts).map(g=>{const s=g.ts.map(t=>TERMS.label(t,1)).join(` ${W('opor')} `);return g.not?W('trNo',s):s}).join(' · ')},
  same(a,b){return a.k===b.k&&String(a.v)===String(b.v)&&a.f===b.f&&a.v2===b.v2&&(a.m||'phrase')===(b.m||'phrase')&&(a.w||'any')===(b.w||'any')&&(a.at||'')===(b.at||'')},
  setName(v){return v==='Promotion card'?W('promoCards'):v==='Other Product Card'?W('otherCards'):lc(v)},

  /* everything you can pick, once: [tag, words it's found by, kind shown beside it] */
  cat(){return this._cat||(this._cat=[
    ...Object.entries(E.CNAME).map(([k,n])=>[{k:'color',v:k},[n],'kColor']),
    ...E.HAS.map(v=>[{k:'has',v},[v],'kHas']),
    ...E.CTYPES.map(v=>[{k:'ctype',v},[v],'kCard']),
    ...OURTAGS.map(o=>[{k:'our',v:o.id},[o.name,...(o.also||[])],'kOur']),
    ...E.TYPES.map(v=>[{k:'type',v},[v],'kType']),
    ...E.ATTRS.map(v=>[{k:'attr',v},[v],'kAttr']),
    ...Object.keys(TERMS.STATUS).map(v=>[{k:'status',v},[v],'kStatus']),
    ...E.BLOCKS.map(v=>[{k:'block',v},['block '+v],'kBlock']),
    [{k:'ncol',v:1},['one color','single color'],'kColor'],[{k:'ncol',v:2},['two colors','dual color','multicolor'],'kColor'],
    ...E.RARS.map(([v,s])=>[{k:'rar',v},[v==='Special'?'special rare':v==='Leader'?'leader rarity':v.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase(),s],'kRar']),
    ...E.SETS.map(v=>[{k:'set',v},[v==='Promotion card'?'promo cards':v==='Other Product Card'?'other cards':v],'kSet'])])},
  mine(){return [...new Set(Object.values(CTAGS.all()).flat())].map(id=>[id,LIB.tag(id)]).filter(x=>x[1]).map(([id,g])=>[{k:'mine',v:id},[g.name],'kMine'])},
  /* how many cards have this type or attribute */
  many(t){if(!this._many){this._many={};E.CARDS.forEach(c=>[...c.types,...c.attrs].forEach(x=>{this._many[x]=(this._many[x]||0)+1}))}return this._many[t.v]||1},
  names(){if(!this._names){this._cards={};E.CARDS.forEach(c=>{this._cards[c.name]=(this._cards[c.name]||0)+1});this._names=Object.keys(this._cards)}return this._names},
  /* "cost 4", "5000 power", "4 cost or less", "power 6000+", "cost 3 to 5" */
  num(s){const k=x=>+x.replace(/k$/,'000'),r=s.trim().toLowerCase().match(/^(?:(cost|power|counter|life) )?(\d+k?) ?(?:-|to) ?(\d+k?)(?: (cost|power|counter|life))?$/);
    if(r&&!r[1]!==!r[4]){const [a,b]=[k(r[2]),k(r[3])].sort((x,y)=>x-y);return a===b?{k:'num',f:r[1]||r[4],v:a}:{k:'num',f:r[1]||r[4],v:a,m:'bt',v2:b}}
    const m=s.trim().toLowerCase().match(/^(?:(cost|power|counter|life) (\d+k?)|(\d+k?) (cost|power|counter|life))(?: ?(\+)| or (less|more|under|over|higher|lower))?$/);if(!m)return null;
    const f=m[1]||m[4],v=+String(m[2]||m[3]).replace(/k$/,'000'),w=m[6];
    return {k:'num',f,v,...(m[5]||/more|over|higher/.test(w||'')?{m:'ge'}:w?{m:'le'}:{})}},
  /* "effect: k.o.", "trigger: draw", "name: nami", "set: op-05", "rarity: sr": a word that says where to look, then what for */
  place(s){const m=s.trim().match(/^(effect|trigger|text|name|type|set|rarity|does|has|cost|power|counter|life|block): ?(.+)$/i);if(!m||/\s(and|or|not)(\s|$)/i.test(m[2]))return null;
    const k=m[1].toLowerCase(),v=m[2].replace(/["“”]/g,'').trim(),q=E.norm(v);if(!v)return null;
    if(/^(cost|power|counter|life)$/.test(k))return TERMS.num(k+' '+v);
    if(k==='block')return (TERMS.cat().find(x=>x[0].k==='block'&&E.norm(x[1][0])===k+q)||[null])[0];
    const kind={set:'set',rarity:'rar',does:'our',has:'has',type:'type'}[k],of=kind&&TERMS.cat().filter(x=>x[0].k===kind),fit=f=>of.find(x=>x[1].some(w=>f(E.norm(w)))),hit=kind&&q&&(fit(w=>w===q)||k!=='type'&&fit(w=>w.startsWith(q)));
    return hit?hit[0]:kind&&k!=='type'?null:{k:'text',v,w:{effect:'eff',trigger:'trg',name:'name',type:'type',text:'any'}[k],m:'phrase'}},
  /* a piece of typing that is exactly one known thing, or null */
  known(s,noNames){
    const n=TERMS.num(s)||TERMS.place(s);if(n)return n;
    const q=E.norm(s);if(!q)return null;const one=q.replace(/s$/,'');
    const hit=TERMS.cat().find(([t,ws])=>t.k!=='set'&&!(noNames&&t.k==='type')&&(t.k==='rar'?ws.slice(0,1):ws).some(w=>{const x=E.norm(w);return x===q||(t.k==='has'||t.k==='ctype')&&x===one}));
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
    const pl=TERMS.place(last);if(pl)add(pl);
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
