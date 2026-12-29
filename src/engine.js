/* Skypiedia 2 — engine.
   Card data, search and filters, legality, keywords, sorting, set release order, prices and art names.
   Carried over from Skypiedia 1 (src/app1.js, app2.js, app3.js, app4.js) with the logic unchanged.
   The only difference: nothing here reads screen state or saved data directly. Anything that came
   from the old global ST (sort choice, list being added to, TCGplayer picks, your own arts) is passed in.
   tests/engine-parity.mjs runs the old code and this file side by side to prove they agree. */
function makeEngine(DATA, today = new Date()) {
  /* ---- text helpers ---- */
  /* normalised card text: "[On K.O.]" -> " on ko ", "-2000 power" -> " minus 2000 power " so players can type it loosely */
  function pn(s){return ' '+String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\b([a-z])\.(?=[a-z]\b)/g,'$1').replace(/[−–]\s*(?=\d)/g,' minus ').replace(/\+/g,' plus ').replace(/(^|\s)-(?=\d)/g,'$1 minus ').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim()+' '}
  function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')}

  /* ---- cards ---- */
  const CARDS=DATA.cards.map(r=>({id:r[0],name:r[1],cat:r[2],col:r[3],cost:r[4],power:r[5],counter:r[6],block:r[7],text:r[8],trig:r[9],types:r[10],attrs:r[11],has:r[12],alias:r[13],ver:r[14]}));
  const BY={};CARDS.forEach(c=>{c.n=norm(c.name);c.an=c.alias.map(norm);c.tl=(c.text+' '+c.trig).toLowerCase();c.pe=pn(c.text);c.pt=pn(c.trig);BY[c.id]=c});
  /* the block number a card counts as today (Bandai's list): "X" never rotates out, and some older cards count as a newer block.
     c.block stays the number printed on the card. */
  const BLK={};(DATA.blockX||[]).forEach(id=>{BLK[id]='X'});Object.entries(DATA.blockAs||{}).forEach(([n,ids])=>ids.forEach(id=>{BLK[id]=+n}));
  CARDS.forEach(c=>{c.blk=BLK[c.id]??c.block});
  const BLOCKS=[...new Set(CARDS.map(c=>c.blk))].filter(b=>b!=null).sort((a,b)=>(a==='X'?1e9:a)-(b==='X'?1e9:b));
  const VB={},VI={};CARDS.forEach(c=>c.ver.forEach(v=>{VB[v[0]]=c.id;VI[v[0]]=v}));
  const VER0={};CARDS.forEach(c=>VER0[c.id]=c.ver.length);
  const baseOf=k=>VB[k]||String(k).split('~')[0].split('@')[0].replace(/_[pr]\d+$/,'');
  const tcgPid=k=>{const m=String(k).match(/~t(\d+)$/);return m?+m[1]:0};

  /* ---- legality (Standard, as of DATA.asOf) ---- */
  const BANNED=new Set(DATA.banned);
  const PAIRS=[['EB05-001','OP13-001'],['EB05-001','OP01-002'],['OP07-115','EB04-058'],['OP11-040','OP11-067'],['OP11-040','OP08-069']];
  /* the oldest block still legal: 2 from April 1, 2026, then one more rotates out every April 1 (Bandai's topics/013 page).
     Goes by the block a card counts as, so block X and the older cards moved to block 4 are covered. No number yet = legal. */
  const FIRSTBLOCK=2+today.getFullYear()-2026-(today.getMonth()<3?1:0);
  const legal=c=>!BANNED.has(c.id)&&(c.blk==null||c.blk==='X'||c.blk>=FIRSTBLOCK);
  /* blocks with no legal card left */
  const BLOCKSOUT=BLOCKS.filter(b=>!CARDS.some(c=>c.blk===b&&legal(c)));
  const maxCopies=c=>/you may have any number of this card in your deck/i.test(c.text||'')?Infinity:4;
  /* four Leaders limit what their deck may hold ("you cannot include cards with a cost of 5 or more", "you can only include {East Blue} type cards"):
     {takes(card), say} read from the Leader's text, or null. New in Skypiedia 2 (2026-12-29); Skypiedia 1 didn't know these. */
  const DECKRULE={};
  const deckRule=id=>{if(id in DECKRULE)return DECKRULE[id];const c=BY[id],t=c&&c.cat==='Leader'&&c.text||'';let r=null,m;
    if(m=t.match(/you cannot include (cards|Events|Characters|Stages) with a cost of (\d+) or more in your deck/)){const kind=m[1]==='cards'?null:m[1].slice(0,-1),n=+m[2];r={takes:x=>!((!kind||x.cat===kind)&&x.cost>=n),say:`this Leader can't have ${m[1]} with a cost of ${n} or more`}}
    else if(m=t.match(/you can only include \{([^}]+)\} type cards in your deck/)){const k=norm(m[1]);r={takes:x=>x.types.some(y=>norm(y)===k),say:`this Leader can only have ${m[1]} cards`}}
    return DECKRULE[id]=r};

  /* ---- colors ---- */
  const HEX={R:'#D92D20',Y:'#E8B400',G:'#2E9E5B',B:'#2F6FD6',P:'#8A4FC7',K:'#1D1D1F'};
  const CNAME={R:'Red',B:'Blue',G:'Green',P:'Purple',Y:'Yellow',K:'Black'};
  const colorNames=c=>c.col.split('').map(x=>CNAME[x]).join(' · ');

  /* ---- catalog for suggestions and filters ---- */
  const TYPES=[...new Set(CARDS.flatMap(c=>c.types))].sort();
  const ATTRS=[...new Set(CARDS.flatMap(c=>c.attrs))].sort();
  const HAS=['Trigger','Rush','Blocker','Banish','Double Attack','Unblockable','On Play','When Attacking','On K.O.','Activate: Main','Main','Counter','End of Your Turn',"On Your Opponent's Attack"];
  const CTYPES=['Character','Event','Stage','Leader'];
  const RARS=[['Common','C'],['Uncommon','UC'],['Rare','R'],['SuperRare','SR'],['SecretRare','SEC'],['Special','SP'],['TreasureRare','TR'],['Promo','P'],['Leader','L']];
  /* a rarity that shows up later on new cards joins the list by itself */
  CARDS.forEach(c=>c.ver.forEach(v=>{if(v[1]&&!RARS.some(r=>r[0]===v[1]))RARS.push([v[1],v[1].replace(/([a-z])([A-Z])/g,'$1 $2')])}));
  const SETS=[...new Set(CARDS.flatMap(c=>c.ver.map(v=>v[2])))].sort((a,b)=>{const k=x=>(/^OP-/.test(x)?0:/^EB/.test(x)?1:/^ST-/.test(x)?2:/^P[RE]B/.test(x)?3:4)+x.replace(/\D/g,'').padStart(3,'0');return k(a)<k(b)?-1:1});
  /* "what the card does" presets */
  const FX=[['draw','Draws cards',/draw \d+ cards?/i],['search','Looks at the top of your deck',/look at \d+ cards? from the top of your deck/i],['ko','K.O.s a Character',/k\.o\. up to \d+ of your opponent/i],['rest','Rests an opponent’s Character',/rest up to \d+ of your opponent/i],['bounce','Returns Characters to hand',/return (up to \d+ )?.{0,80}to the owner['’]s hand/i],['costdown','Gives −cost',/[−-]\d+ cost/i],['powerup','Gives +power',/\+\d{3,5} power/i],['powerdown','Gives −power',/[−-]\d{3,5} power/i],['donadd','Adds DON!! (ramp)',/add up to \d+ don!! card/i],['donminus','DON!! −N cost',/don!! [−-]\d/i],['playhand','Plays from hand',/play up to \d+ .{0,80}from your hand/i],['playtrash','Plays from trash',/play up to \d+ .{0,80}from your trash/i],['trashhand','Trashes cards from hand',/trash \d+ cards? from your hand/i],['trashdeck','Trashes from top of deck',/trash \d+ cards? from the top of your deck/i],['life','Touches Life cards',/life cards?|top of your life|your life/i],['noko','Can’t be K.O.’d',/cannot be k\.o\.['’]d|can['’]t be k\.o\.|not be k\.o\.['’]d/i],['unblock','Can’t be blocked',/cannot be blocked|can['’]t be blocked/i],['unlimited','Any number in a deck',/any number of (cards named|this card)|deck can have any number/i]];
  const FXBY=Object.fromEntries(FX.map(f=>[f[0],f]));

  /* ---- search state ---- */
  const newX=()=>({ctypes:[],attrs:[],cmode:'any',dual:'any',trig:'any',sets:[],rars:[],not:[],ops:{}});
  /* noLeaders replaces Skypiedia 1's addTo lookup: true while adding to a deck, so Leaders don't show */
  const newS=()=>({colors:[],cost:[0,10],power:null,counter:'any',legal:true,versions:false,groups:[{terms:[],mode:'and'}],q:'',nameQ:'',addTo:null,noLeaders:false,tab:'all',x:newX()});
  const hasX=s=>{const x=s.x;return !!x&&(x.ctypes.length||x.attrs.length||x.cmode!=='any'||x.dual!=='any'||x.trig!=='any'||x.sets.length||x.rars.length||x.not.length)};
  const tkey=t=>[t.k,t.v,t.w||'',t.m||''].join('|');
  const inList=(arr,t)=>arr.some(x=>tkey(x)===tkey(t));

  /* ---- term labels ---- */
  const WL={any:'Text',eff:'Effect text',trg:'Trigger text',name:'Name',type:'Type line'};
  const termLabel=t=>t.k==='text'?(WL[t.w||'any']+({all:' has all of',anyw:' has any of'}[t.m]||' includes')):t.k==='mention'?({eff:'Effect mentions',trg:'Trigger mentions'}[t.w]||'Text mentions'):t.k==='fx'?({eff:'Effect does',trg:'Trigger does'}[t.w]||'Card does'):({name:'Name',type:'Type',has:'Has',attr:'Attribute',ctype:'Card type',nameinc:'Name includes'}[t.k]);
  const termVal=t=>(t.k==='text'||t.k==='nameinc')?'“'+t.v+'”':t.k==='mention'?'['+t.v+']':t.k==='fx'?(FXBY[t.v]||[0,t.v])[1]:t.v;

  /* ---- matching ---- */
  function textHit(c,t){
    const w=t.w||'any',m=t.m||'phrase',v=t.v;
    if(w==='name'||w==='type'){
      const hay=w==='name'?[c.n,...c.an]:c.types.map(norm);
      const ws=m==='phrase'?[norm(v)]:String(v).split(/\s+/).map(norm).filter(Boolean);if(!ws.length||!ws[0])return false;
      const one=x=>hay.some(h=>h.includes(x));
      return m==='anyw'?ws.some(one):m==='all'?ws.every(x=>w==='name'?hay.some(h=>h.includes(x)):one(x)):one(ws[0])}
    const f=w==='eff'?[c.pe]:w==='trg'?[c.pt]:[c.pe,c.pt];
    const qn=pn(v);if(qn.trim()==='')return false;
    if(m==='phrase')return f.some(h=>h.includes(qn));
    const ws=qn.trim().split(' ').map(x=>' '+x+' ');
    return m==='anyw'?ws.some(x=>f.some(h=>h.includes(x))):ws.every(x=>f.some(h=>h.includes(x)))}
  const fields=(c,w)=>w==='eff'?[c.text]:w==='trg'?[c.trig]:[c.text,c.trig];
  function termTest(t,c){
    const v=t.v,q=norm(v);
    switch(t.k){
      case 'type':return c.types.includes(v);
      case 'has':return c.has.includes(v);
      case 'attr':return c.attrs.includes(v);
      case 'ctype':return c.cat===v;
      case 'mention':return fields(c,t.w).some(f=>f.includes('['+v+']'));
      case 'fx':{const f=FXBY[v];return !!f&&fields(c,t.w).some(x=>f[2].test(x))}
      case 'text':return textHit(c,t);
      case 'nameinc':return c.n.includes(q)||c.an.some(a=>a.includes(q));
      case 'neg':return !termTest(t.of,c);
    }return false}
  const verOK=(v,x)=>(!x.sets.length||x.sets.includes(v[2]))&&(!x.rars.length||x.rars.includes(v[1]));
  function baseFilter(c,s){
    if(s.colors.length&&!c.col.split('').some(x=>s.colors.includes(x)))return false;
    if(s.legal&&!legal(c))return false;
    if(s.cost[0]>0||s.cost[1]<10){if(c.cost==null||c.cost<s.cost[0]||c.cost>s.cost[1])return false}
    if(s.power){if(c.power==null||c.power<s.power[0]||c.power>s.power[1])return false}
    if(s.counter!=='any'){if(s.counter===0?(c.counter||0)!==0:c.counter!==s.counter)return false}
    if(s.nameQ){const q=norm(s.nameQ);if(!(c.n.includes(q)||c.an.some(a=>a.includes(q))))return false}
    if(s.noLeaders&&c.cat==='Leader')return false;
    const x=s.x;if(x&&hasX(s)){
      if(x.ctypes.length&&!x.ctypes.includes(c.cat))return false;
      if(x.attrs.length&&!c.attrs.some(a=>x.attrs.includes(a)))return false;
      const cc=c.col.split('');
      if(x.dual==='mono'&&cc.length!==1)return false;if(x.dual==='multi'&&cc.length<2)return false;
      if(s.colors.length){if(x.cmode==='all'&&!s.colors.every(k=>cc.includes(k)))return false;if(x.cmode==='only'&&!(cc.length===s.colors.length&&cc.every(k=>s.colors.includes(k))))return false}
      if(x.trig==='yes'&&!c.trig)return false;if(x.trig==='no'&&c.trig)return false;
      if((x.sets.length||x.rars.length)&&!c.ver.some(v=>verOK(v,x)))return false;
      if(x.not.length&&x.not.some(t=>termTest(t,c)))return false}
    return true}
  function groupTest(g,c){
    if(!g.terms.length)return true;
    return g.mode==='or'?g.terms.some(t=>termTest(t,c)):g.terms.every(t=>termTest(t,c))}
  /* does one card pass this search? (used by the deck "Show only…" filter, so it matches the main search exactly) */
  function matches(c,s){const used=s.groups.filter(g=>g.terms.length);return baseFilter(c,s)&&(!used.length||used.some(g=>groupTest(g,c)))}

  /* ---- sorting (main search) ---- */
  const CORD={R:0,Y:1,G:2,B:3,P:4,K:5};
  const SORTS=[['cost','Cost'],['colorcost','Color'],['powerup','Power, low to high'],['powerdn','Power, high to low']];
  function sortCards(list,mode){
    mode=mode||'cost';
    const ck=c=>[...c.col].map(x=>CORD[x]??9);
    const cc=(a,b)=>{const x=ck(a),y=ck(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]??-1)-(y[i]??-1);if(d)return d}return 0};
    const co=(a,b)=>(a.cost??-1)-(b.cost??-1);
    const pw=dir=>(a,b)=>{const x=a.power,y=b.power;if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return dir*(x-y)};
    const nm=(a,b)=>a.name<b.name?-1:a.name>b.name?1:0;
    const cmp={colorcost:[cc,co],cost:[co,cc],powerup:[pw(1),cc,co],powerdn:[pw(-1),cc,co]}[mode]||[cc,co];
    return list.slice().sort((a,b)=>{for(const f of cmp){const d=f(a,b);if(d)return d}return nm(a,b)})}
  function runSearch(s,sortMode){
    const used=s.groups.filter(g=>g.terms.length);
    const out=[];
    for(const c of CARDS){
      if(!baseFilter(c,s))continue;
      if(used.length&&!used.some(g=>groupTest(g,c)))continue;
      out.push(c)}
    return sortCards(out,sortMode)}
  /* one row per card, or one per version */
  function expand(list,s){
    const f=s.x&&(s.x.sets.length||s.x.rars.length);
    const vs=c=>{const a=f?c.ver.filter(v=>verOK(v,s.x)):c.ver;return a.length?a:c.ver};
    if(!s.versions)return list.map(c=>{const v=vs(c)[0];return {c,v:v[0],vl:f?(v[1]+' · '+v[2]):''}});
    const o=[];list.forEach(c=>vs(c).forEach((v,i)=>o.push({c,v:v[0],vl:(i||f)?(v[1]+' · '+v[2]):''})));return o}
  /* a plain-words summary of a search */
  function readsAs(s){
    const parts=[];
    if(s.colors.length)parts.push(s.colors.map(x=>CNAME[x]).join(' or '));
    parts.push(s.legal?'Legal cards':'All cards');
    if(s.cost[0]>0||s.cost[1]<10)parts.push('cost '+(s.cost[0]===s.cost[1]?s.cost[0]:s.cost[0]+'–'+s.cost[1]));
    if(s.power)parts.push('power '+(s.power[0]===s.power[1]?s.power[0]:s.power[0]+'–'+s.power[1]));
    if(s.counter!=='any')parts.push('counter '+(s.counter||'none'));
    const x=s.x;if(x&&hasX(s)){
      if(x.ctypes.length)parts.push(x.ctypes.join('/')+'s only');
      if(x.attrs.length)parts.push(x.attrs.join('/')+' attribute');
      if(x.dual==='mono')parts.push('one color');if(x.dual==='multi')parts.push('two colors');
      if(x.cmode==='all'&&s.colors.length>1)parts.push('all of those colors');if(x.cmode==='only'&&s.colors.length)parts.push('only those colors');
      if(x.trig==='yes')parts.push('has a [Trigger]');if(x.trig==='no')parts.push('no [Trigger]');
      if(x.sets.length)parts.push('from '+x.sets.join(', '));
      if(x.rars.length)parts.push(x.rars.map(r=>(RARS.find(a=>a[0]===r)||[0,r])[1]).join('/')+' printings')}
    const g=s.groups.filter(g=>g.terms.length).map(g=>g.terms.map(t=>termLabel(t)+': '+termVal(t)).join(' '+g.mode+' '));
    let r=parts.join(', ');
    if(g.length)r+=' where '+g.join(', or else ');
    if(x&&x.not.length)r+=' — leaving out '+x.not.map(t=>termLabel(t).toLowerCase()+' '+termVal(t)).join(', ');
    return r}
  /* suggestions while typing in the search bar (punctuation-tolerant) */
  function suggest(q){
    const w=q.toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return[];
    const nq=norm(q);
    const m=(l,nl)=>{const lw=l.toLowerCase().split(/[\s:.]+/);if(w.every(x=>lw.some(y=>y.startsWith(x))))return true;
      nl=nl||norm(l);return nq.length>=3?nl.includes(nq):nl.startsWith(nq)};
    const out=[];
    const add=(k,list,h)=>{const it=list.filter(x=>m(x)).slice(0,3);if(it.length)out.push({h,items:it.map(v=>({k,v}))})};
    /* card names first: a name hit should outrank a type/ability hit */
    const seen=new Set(),names=[];
    for(const c of CARDS){if(names.length>=3)break;if(m(c.name,c.n)&&!seen.has(c.name)){seen.add(c.name);names.push(c.name)}}
    if(names.length)out.push({h:'Card name',items:[{k:'nameinc',v:q},...names.filter(n=>n.toLowerCase()!==q.trim().toLowerCase()).slice(0,2).map(v=>({k:'nameinc',v}))]});
    add('type',TYPES,'Type');add('has',HAS,'Has');add('attr',ATTRS,'Attribute');add('ctype',CTYPES,'Card type');
    add('mention',HAS,'Text mentions');
    if(nq.length>=3){const strong=g=>g.items.some(i=>norm(i.v).includes(nq));['Attribute','Type','Has'].forEach(h=>{const i=out.findIndex(g=>g.h===h);if(i>0&&strong(out[i])){const[g]=out.splice(i,1);out.unshift(g)}})}
    out.push({h:names.length?'Search the card text':'Search the card text or name',items:names.length?[{k:'text',v:q}]:[{k:'text',v:q},{k:'nameinc',v:q}]});
    return out}
  /* typed shortcuts (advanced search) -> changes the search state s in place; returns the bits it didn't understand */
  function range(v){
    let m;v=v.replace(/k$/i,'000');
    if(m=v.match(/^>=?(\d+)$/))return[+m[1],99999];if(m=v.match(/^<=?(\d+)$/))return[0,+m[1]];
    if(m=v.match(/^(\d+)-(\d+)$/))return[+m[1],+m[2]];if(m=v.match(/^(\d+)$/))return[+m[1],+m[1]];return null}
  function applyTyped(S,txt){
    const toks=[...txt.matchAll(/(-?)(\w+):("([^"]*)"|[^\s]+)|(-?)"([^"]+)"|(\bor\b)|(\S+)/gi)];
    const bad=[];let sawOr=false;
    const put=(t,neg)=>{const arr=neg?S.x.not:S.groups[0].terms;if(!inList(arr,t))arr.push(t)};
    for(const m of toks){
      if(m[7]){sawOr=true;continue}
      if(m[2]){
        const key=m[2].toLowerCase(),val=(m[4]??m[3]).trim(),neg=m[1]==='-',nv=norm(val);
        const find=list=>list.find(x=>norm(x)===nv)||list.find(x=>norm(x).startsWith(nv));
        let t=null;
        if(key==='type'){const v=find(TYPES);t=v&&{k:'type',v}}
        else if(key==='has'){const v=find(HAS);t=v&&{k:'has',v}}
        else if(key==='attr'||key==='attribute'){const v=find(ATTRS);t=v&&{k:'attr',v}}
        else if(key==='card'||key==='kind'){const v=find(CTYPES);t=v&&{k:'ctype',v}}
        else if(key==='text'||key==='effect'||key==='trigger'||key==='name')t={k:'text',v:val,w:{text:'any',effect:'eff',trigger:'trg',name:'name'}[key],m:'phrase'};
        else if(key==='mention'){const v=find(HAS);t=v&&{k:'mention',v}}
        else if(key==='does'){const f=FX.find(f=>f[0]===val.toLowerCase())||FX.find(f=>norm(f[1]).includes(nv));t=f&&{k:'fx',v:f[0]}}
        else if(key==='set'){const v=SETS.find(x=>norm(x)===nv)||SETS.find(x=>norm(x).includes(nv));if(v){if(!S.x.sets.includes(v))S.x.sets.push(v);continue}}
        else if(key==='rarity'){const r=RARS.find(a=>a[1].toLowerCase()===val.toLowerCase())||RARS.find(a=>norm(a[0]).startsWith(nv));if(r){if(!S.x.rars.includes(r[0]))S.x.rars.push(r[0]);continue}}
        else if(key==='power'||key==='cost'){const r=range(val);if(r){if(key==='cost'){S.cost=[r[0],Math.min(10,r[1])];S.x.ops.cost=null}else{S.power=[r[0],Math.min(13000,r[1])];S.x.ops.power=null}continue}}
        else if(key==='counter'){const r=range(val);if(r&&r[0]===r[1]&&[0,1000,2000].includes(r[0])){S.counter=r[0];continue}}
        if(t)put(t,neg);else bad.push(m[0])}
      else if(m[6])put({k:'text',v:m[6],w:'any',m:'phrase'});
      else if(m[8]){const w=m[8];const col=Object.entries(CNAME).find(([k,n])=>n.toLowerCase()===w.toLowerCase());if(col){if(!S.colors.includes(col[0]))S.colors.push(col[0])}else put({k:'nameinc',v:w.replace(/^-/,'')},w.startsWith('-'))}}
    if(sawOr)S.groups[0].mode='or';
    return bad}

  /* ---- set release order, newest first (TCGplayer's publish order) ---- */
  const RELORDER=['ST-37','ST-38','OP-18','EB-05','OP-17','ST-31','ST-32','ST-33','ST-34','ST-35','ST-36','OP-16','ST-30','OP15-EB04','EB-03','OP14-EB04','ST-29','OP-13','PRB-02','ST-22','OP-12','OP-11','ST-23','ST-24','ST-25','ST-26','ST-27','ST-28','EB-02','OP-10','ST-21','OP-09','PRB-01','ST-15','ST-16','ST-17','ST-18','ST-19','ST-20','OP-08','ST-14','OP-07','EB-01','ST-13','OP-06','ST-12','ST-11','OP-05','ST-10','OP-04','ST-08','ST-09','OP-03','ST-07','OP-02','ST-06','ST-05','OP-01','ST-01','ST-02','ST-03','ST-04'];
  /* a set the list above doesn't know yet arrived with a card update, so it is newer than all of them */
  RELORDER.unshift(...SETS.filter(s=>/^(OP|EB|ST|PRB|PEB)-?\d/.test(s)&&!RELORDER.includes(s)));
  let RELR=null;function relRank(c){if(!RELR){RELR={};const bmax={};CARDS.forEach(x=>{const i=RELORDER.indexOf(x.ver[0][2]);if(i>=0)bmax[x.block]=Math.max(bmax[x.block]??-1,i)});CARDS.forEach(x=>{const i=RELORDER.indexOf(x.ver[0][2]);RELR[x.id]=i>=0?i:(bmax[x.block]??RELORDER.length)+0.5})}return RELR[c.id]}
  /* rank of a set label like "OP-16" (0 = newest); unknown sets go last */
  const setRank=s=>{const i=RELORDER.indexOf(s);return i<0?RELORDER.length:i};

  /* ---- quick-search sorts (Add cards pop-up): Cost / Color / Name / Newest ---- */
  const LQCO='RGBPKY',lqc=(a,b)=>(a.cost??99)-(b.cost??99),lqk=(a,b)=>LQCO.indexOf(a.col[0])-LQCO.indexOf(b.col[0])||a.col.length-b.col.length,lqn=(a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id);
  const lqnum=c=>{const m=c.id.match(/-(\d+)/);return m?+m[1]:0};
  const LQSORTS={cost:['cost','Cost',(a,b)=>lqc(a,b)||lqk(a,b)||lqn(a,b)],color:['color','Color',(a,b)=>lqk(a,b)||lqc(a,b)||lqn(a,b)],name:['name','Name',(a,b)=>lqn(a,b)],newest:['newest','Newest',(a,b)=>relRank(a)-relRank(b)||lqnum(b)-lqnum(a)||lqn(a,b)]};
  const lqDirLabel=(sort,dir)=>{const t={cost:['↑ Low to high','↓ High to low'],color:['↑ Red first','↓ Yellow first'],name:['↑ A to Z','↓ Z to A'],newest:['↓ Newest first','↑ Oldest first']}[sort];return t[dir>0?0:1]};

  /* ---- decks ---- */
  const listCount=l=>l.type==='buy'?Object.values(l.cards).reduce((a,x)=>a+x.need,0):Object.values(l.cards).reduce((a,x)=>a+x,0);
  const dver=(d,id)=>{const c=BY[id],v=d&&d.vers&&d.vers[id];return v&&c.ver.some(x=>x[0]===v)?v:c.ver[0][0]};
  function deckCards(d){return Object.entries(d.cards).map(([id,n])=>({c:BY[id],n,v:dver(d,id)})).sort((a,b)=>(a.c.cost??99)-(b.c.cost??99)||a.c.name.localeCompare(b.c.name))}
  /* legality check: 50 cards, 4 copies, Leader colors, banned/not legal, banned pairs */
  function deckCheck(d){
    const issues=[];const n=listCount(d);const ld=BY[d.leader];
    if(n!==50)issues.push(`${n} of 50 cards${n<50?` — ${50-n} to go`:` — ${n-50} too many`}`);
    const lc=ld.col.split(''),rule=deckRule(d.leader);
    Object.entries(d.cards).forEach(([id,k])=>{const c=BY[id];
      if(k>maxCopies(c))issues.push(`${c.name}: ${k} copies (the limit is 4)`);
      if(!c.col.split('').some(x=>lc.includes(x)))issues.push(`${c.name} (${colorNames(c)}) doesn't match the Leader's colors`);
      if(rule&&!rule.takes(c))issues.push(`${c.name}: ${rule.say}`);
      if(BANNED.has(id))issues.push(`${c.name} is banned`);else if(!legal(c))issues.push(`${c.name} isn't legal in Standard`)});
    const ids=new Set([d.leader,...Object.keys(d.cards)]);
    PAIRS.forEach(([a,b])=>{if(ids.has(a)&&ids.has(b))issues.push(`Banned pair: ${BY[a]?.name} + ${BY[b]?.name}`)});
    if(BANNED.has(d.leader))issues.push(`${ld.name} (Leader) is banned`);
    return issues}
  /* the numbers behind the Stats tab (Skypiedia 1 built HTML here; v2 gets the numbers and draws them fresh) */
  function deckNumbers(d){
    const cs=deckCards(d);const curve=Array(11).fill(0);let ch=0,ev=0,st=0,trig=0,c1=0,c2=0,blk=0,rush=0,pw=0,pn=0;
    cs.forEach(({c,n})=>{if(c.cost!=null)curve[Math.min(10,c.cost)]+=n;if(c.cat==='Character'){ch+=n;if(c.power){pw+=c.power*n;pn+=n}}if(c.cat==='Event')ev+=n;if(c.cat==='Stage')st+=n;if(c.has.includes('Trigger'))trig+=n;if(c.counter===1000)c1+=n;if(c.counter===2000)c2+=n;if(c.has.includes('Blocker'))blk+=n;if(c.has.includes('Rush'))rush+=n});
    return {curve,characters:ch,events:ev,stages:st,trigger:trig,counter1000:c1,counter2000:c2,blocker:blk,rush,avgPower:pn?Math.round(pw/pn):null}}
  function shuffleHand(d){const a=[];Object.entries(d.cards).forEach(([id,n])=>{for(let i=0;i<n;i++)a.push(id)});for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,5)}

  /* ---- import ---- */
  const NAMEIDX=(()=>{const m={},sc=c=>(c.cat!=='Leader')*4+legal(c)*2+(c.ver.length>2);for(const c of CARDS){const k=norm(c.name);if(!m[k]||sc(c)>sc(m[k]))m[k]=c}return m})();
  function normId(s){s=String(s).toUpperCase().replace(/_[PR]\d+$/,'');const m=s.match(/^([A-Z]{1,3})(\d{1,2})-(\d{3})$/);if(m)return m[1]+m[2].padStart(2,'0')+'-'+m[3];return s}
  function parseDeckText(text){
    const out={cards:{},leader:null,bad:[]};const bump=(c,n)=>{if(c.cat==='Leader'){if(!out.leader)out.leader=c.id}else out.cards[c.id]=(out.cards[c.id]||0)+n};
    let arr=null;try{const j=JSON.parse(text);if(Array.isArray(j))arr=j}catch(e){}
    if(arr){for(const x of arr){const id=normId(typeof x==='string'?x:(x&&(x.id||x.cardNumber||x.card))||'');const c=BY[id];if(c)bump(c,(x&&x.count)||1);else out.bad.push(String(typeof x==='string'?x:JSON.stringify(x)).slice(0,40))}return out}
    for(let line of text.split(/\r?\n/)){
      line=line.trim().replace(/(\d)\s*[x×]\s*(?=[A-Za-z])/g,'$1 ');if(!line||/^(\/\/|#)/.test(line))continue;
      if(/^(leader|characters?|events?|stages?|deck|main deck|extra|sideboard|don.*)\b[^a-z0-9]*[\d()\s]*$/i.test(line))continue;
      const im=line.toUpperCase().match(/(?<![A-Z])([A-Z]{1,3}\d{1,2}-\d{3})(?:_[PR]\d+)?(?!\d)/);
      let rest=im?line.replace(im[0],' ').replace(/\(\s*\)/g,' '):line;
      const cm=rest.match(/(\d+)\s*[x×]|[x×]\s*(\d+)\b|^\s*(\d+)\b|\b(\d+)\s*$/i);
      const n=cm?+(cm[1]||cm[2]||cm[3]||cm[4]):1;
      let c=im?BY[normId(im[1])]:null;
      if(!c){const nm=rest.replace(/(\d+)\s*[x×]|[x×]\s*(\d+)\b|^\s*\d+\b|\b\d+\s*$/gi,' ').replace(/[()\[\]:,]/g,' ');c=NAMEIDX[norm(nm.trim())]}
      if(c)bump(c,Math.max(1,Math.min(n,50)));else out.bad.push(line.slice(0,40))}
    return out}

  /* ---- prices (prices.json from the daily job) ---- */
  /* P = the loaded prices.json, picks = your "which art is this?" answers ({versionKey: productId}) */
  const money=n=>n==null?'':'$'+(+n).toFixed(2);
  const tcgCands=(P,k)=>(P&&P.c&&P.c[baseOf(k)])||[];
  function priceOf(P,k,picks){if(!P)return null;const tp=tcgPid(k);if(tp){const c=tcgCands(P,k).find(x=>x[0]===tp);return {pid:tp,m:c?c[2]:null}}const p=P.v&&P.v[k];if(p)return {pid:p[0],m:p[1]!=null?p[1]:p[2]};
    const pk=picks&&picks[k];if(pk){const c=tcgCands(P,k).find(x=>x[0]===pk);return {pid:pk,m:c?c[2]:null,picked:true}}return null}
  function tcgOwnVer(P,cid,pid,picks){if(VB[cid+'~t'+pid])return cid+'~t'+pid;const v=P&&P.v||{};for(const k in v)if(baseOf(k)===cid&&v[k][0]===pid)return k;const t=picks||{};for(const k in t)if(baseOf(k)===cid&&t[k]===pid)return k;return null}

  /* ---- art names and extra arts (extras.json from the daily job, admin-approved arts, your own arts) ---- */
  let EXLAB={},EXNAME={};const ARTTOUCH=new Set();
  const artName=n=>{const t=[...String(n).matchAll(/\(([^()]*)\)|\[([^\[\]]*)\]/g)].map(m=>(m[1]||m[2]||'').trim()).filter(x=>x&&!/^(\d{3}|[A-Z]{1,3}\d{0,2}-\d{3})$/.test(x));return t.join(' · ')};
  const shortSet=s=>/Promotion/.test(s||'')?'Promo':(s||'TCGplayer');
  /* added = approved arts for everyone [{card_id,tcg_pid,label,set_name}], myarts = {cardId:[[pid,label,set]]}, picks = tcgpick */
  function applyArts(added,myarts,picks){
    ARTTOUCH.forEach(cid=>{const c=BY[cid];if(c&&c.ver.length>VER0[cid]){c.ver.slice(VER0[cid]).forEach(v=>{delete VB[v[0]];delete VI[v[0]]});c.ver.length=VER0[cid]}});ARTTOUCH.clear();
    const pickedSet=new Set(Object.values(picks||{}).map(Number));
    const seen=new Set();const add=(cid,pid,lab,set,mine)=>{const c=BY[cid],k=cid+'~t'+pid;if(!c||seen.has(k)||pickedSet.has(+pid))return;seen.add(k);const v=[k,mine?'Your art':'Added',shortSet(set)];c.ver.push(v);VB[k]=cid;VI[k]=v;if(lab)EXLAB[k]=lab;ARTTOUCH.add(cid)};
    (added||[]).forEach(a=>add(a.card_id,a.tcg_pid,a.label,a.set_name,false));
    Object.entries(myarts||{}).forEach(([cid,arr])=>arr.forEach(([pid,lab,set])=>add(cid,pid,lab,set,true)))}
  function applyExtras(X,added,myarts,picks){if(!X||!X.x)return;
    EXLAB={};EXNAME=X.lab||{};
    for(const cid in X.x){if(!BY[cid])continue;X.x[cid].forEach(([pid,lab])=>{EXLAB[cid+'~t'+pid]=lab})}applyArts(added,myarts,picks)}
  const verLabel=k=>{if(k===baseOf(k))return '';if(tcgPid(k))return (EXLAB[k]||'TCGplayer version')+' · TCGplayer';const v=VI[k];if(!v)return '';return (EXNAME[k]||(/_p\d/.test(k)?'Alt art':/_r\d/.test(k)?'Reprint':'Version'))+' · '+v[2]};
  const artLabel=v=>{if(tcgPid(v))return EXLAB[v]||'TCGplayer version';const vi=VI[v];if(!vi)return '';const base=baseOf(v);if(v===base||v.split('@')[0]===base)return 'Regular';return (EXNAME[v]||(/_r\d/.test(v)?'Reprint':'Alt art'))+' · '+vi[2]};

  return {DATA,CARDS,BY,VB,VI,baseOf,tcgPid,pn,norm,
    BANNED,PAIRS,legal,maxCopies,deckRule,HEX,CNAME,colorNames,
    TYPES,ATTRS,HAS,CTYPES,RARS,SETS,FX,FXBY,
    newS,newX,hasX,tkey,inList,termLabel,termVal,textHit,termTest,verOK,baseFilter,groupTest,matches,
    BLOCKS,BLOCKSOUT,CORD,SORTS,sortCards,runSearch,expand,readsAs,suggest,range,applyTyped,
    RELORDER,relRank,setRank,LQSORTS,lqDirLabel,
    listCount,dver,deckCards,deckCheck,deckNumbers,shuffleHand,normId,parseDeckText,
    money,tcgCands,priceOf,tcgOwnVer,artName,shortSet,applyArts,applyExtras,verLabel,artLabel};
}
if(typeof module!=='undefined')module.exports={makeEngine};
