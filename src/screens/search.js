/* Search cards, opened from home: Skypiedia 1's quick search on its own page (the same bar, colors, cost 0-10,
   legal / all, 1 art / all arts and sort as the add cards pop-up). Starts on all cards and all arts (Z, 2026-12-09),
   so cards that aren't legal wear their soft tag. Before you search, it lists what you can search by; tap an example to try it.
   Tapping a picture opens the same card window as everywhere, on that exact art; ‹ › follow these results.
   Back goes to where you opened search from.
   Regular search (signed-off mockup "Phone · search (regular)"): what you type can become tags in the bar, linked by a small
   and / or / not you tap to switch. Suggestions sit in one line under the bar; Enter or a tap makes the tag. terms.js reads them. */
const SC={
  /* nothing picked, nothing typed */
  NONE:{q:'',terms:null,cols:null,cmode:null,cost:null,n:0},
  STEP:60,
  p(x){return {all:1,arts:1,...(x||{})}},
  /* the pop-up that card text opens (found.js) starts with one picture per card */
  fp(x){return {all:1,arts:0,...(x||{})}},
  /* the bar: tags with their little words, then the typing */
  tags(ts,op='data-scop',off='data-scoff'){return (ts||[]).map((t,i)=>{const n=TERMS.label(t);
    return `<span class="sc-term">${i||t.op==='not'?`<button class="sc-op" ${op}="${i}" aria-label="${esc(W('opSwitch',W('op'+t.op)))}">${esc(W('op'+t.op))}</button>`:''}<span class="sc-tag"><span>${esc(n)}</span><button ${off}="${i}" aria-label="${esc(W('trOff',n))}">×</button></span></span>`}).join('')},
  /* and → or → not → and; the first tag only has "not" to take off */
  turn(ts,i){return ts.map((t,j)=>j===i?{...t,op:i?TERMS.OPS[(TERMS.OPS.indexOf(t.op)+1)%3]:'and'}:t)},
  bar(p){return inp=>`<div class="sc-bar">${SC.tags(p.terms)}${inp}</div>
    <div class="sc-sug" id="sc-sug">${SC.sug(p)}</div>`},
  sug(p){return TERMS.suggest(p.q||'',p.terms).map(([t,k])=>`<button data-scadd="${esc(JSON.stringify(t))}"><b>${esc(TERMS.label(t,1))}</b>${k?` <i>${esc(W(k))}</i>`:''}</button>`).join('')},
  /* one entry per picture shown: [card, art key] */
  tiles(p){const res=QS.run(p,null);if(!res)return res;const ts=QS.terms(p),vs=c=>QS.vers(ts,c);return res.flatMap(c=>p.arts?vs(c).map(v=>[c,v[0]]):[[c,vs(c)[0][0]]])},
  tile(p,[c,k]){const n=c.ver.length,own=(PRICES.of(k)||{}).m,low=k===c.ver[0][0]?PRICES.cheapest(c.id):null;
    const sub=p.arts?[c.id,own!=null?money(own):'']:[low!=null?W('fromPrice',money(low)):k!==c.ver[0][0]&&own!=null?money(own):c.id,n>1?W('nArts',n):''];
    return `<button class="sc-tile" data-scart="${esc(k)}"><span class="ph">${picImg(k)}${statusTag(c)}</span><b>${esc(c.name)}</b><span class="sub">${sub.filter(Boolean).map(x=>`<i>${esc(x)}</i>`).join(' · ')}</span></button>`},
  count(p,ts,plain){if(!ts)return '';const cards=new Set(ts.map(t=>t[0].id)).size;
    const bits=[W('nCards',cards),p.arts&&ts.length!==cards?W('nArts',ts.length):'',...SC.colors(p),(p.cost||[]).length?W('costN',[...p.cost].sort((a,b)=>a-b).map(n=>n===10?'10+':n).join(', ')):'',plain?'':TERMS.says(QS.terms(p))];
    return esc(bits.filter(Boolean).join(' · '))+(plain?'':` · <button class="lb-clear" data-scclear>${esc(W('clear'))}</button>`)},
  /* "red · blue" (any of them), "red + blue" (all of them), "only red + blue" */
  colors(p){const ns=(p.cols||[]).map(k=>E.CNAME[k].toLowerCase());return ns.length&&p.cmode?[p.cmode==='only'?W('onlyCols',ns.join(' + ')):ns.join(' + ')]:ns},
  moreLink(){return `<button class="lb-clear sc-mf" data-pop="filters">${esc(W('moreFilters'))} ›</button>`},
  shown(p){return Math.max(SC.STEP,p.n||0)},
  more(p,ts){return ts&&ts.length>SC.shown(p)?`<button class="btn dark" data-scmore>${esc(W('showMore',ts.length-SC.shown(p)))}</button>`:''},
  start(){return `<div class="sc-start"><p class="sub">${esc(W('scStart'))}</p>${[['scName','nami'],['scNumber','OP05-060'],['scType','straw hat crew'],['scEffect','draw 2 cards'],['scMix','rush or blocker']].map(([w,x])=>`<div class="sc-ex"><span class="lb-fh">${esc(W(w))}</span><button data-sctry="${esc(x)}">${esc(x)}</button></div>`).join('')}<p class="sub">${esc(W('scOrTap'))}</p></div>`},
  body(p,ts){if(!ts)return SC.start();if(!ts.length)return `<p class="sub lib-empty">${esc(W('qsNone'))}</p>`;
    return `<div class="sc-grid">${ts.slice(0,SC.shown(p)).map(t=>SC.tile(p,t)).join('')}</div><div class="sc-more">${SC.more(p,ts)}</div>`},
  /* only the results change while you type, so the keyboard stays up */
  paint(p){const ts=SC.tiles(p),n=document.getElementById('sc-n'),r=document.getElementById('sc-res'),s=document.getElementById('sc-sug');if(s)s.innerHTML=SC.sug(p);if(n)n.innerHTML=SC.count(p,ts);if(r)r.innerHTML=SC.body(p,ts)},
};
SCREENS.search=x=>{
  PRICES.load();
  const p=SC.p(x),ts=SC.tiles(p);
  return `<div class="page lb-page sc-page">${topBar(W('search'))}
    <div class="lb-panel sc-panel">${QS.controls(p,p.cols||[],'scPh',SC.bar(p))}
      ${SC.moreLink()}
      <div class="lb-cnt" id="sc-n" aria-live="polite">${SC.count(p,ts)}</div>
      <div id="sc-res">${SC.body(p,ts)}</div></div></div>`;
};
/* prices arriving must not redraw the bar you're typing in */
SCREENS.search.refresh=x=>SC.paint(SC.p(x));

(()=>{
  const cur=()=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t?t.name==='found'?SC.fp(t.params):null:s.name==='search'?SC.p(s.params):null};
  /* the bar with tags: this page's, or full search in the add cards pop-up */
  const barAt=()=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t?t.name==='addcards'&&t.params.tab==='full'?t.params:null:s.name==='search'?SC.p(s.params):null};
  const last=s=>[...document.querySelectorAll(s)].pop();
  /* a new tag goes after the ones there; typing before it ("rush or bl…") becomes tags too */
  const add=(p,t)=>{const own=p.terms||[],s=TERMS.split(p.q||'',own.length>0);nav.update({terms:[...own,...s.pre,{...t,op:s.op}],q:'',n:0});focus()};
  const enter=p=>{const q=(p.q||'').trim(),own=p.terms||[];if(!q)return;const live=QS.terms(p).slice(own.length);
    if(live.length){nav.update({terms:[...own,...live],q:'',n:0});return focus()}
    /* keep exactly what's on screen: the card text joins in only when names, numbers and types found few */
    const tx=E.CARDS.filter(c=>(p.all||E.legal(c))&&TERMS.words(q,c)&&TERMS.pass(own,c)).length<15?1:0;
    nav.update({terms:[...own,{k:'any',v:q,tx,op:'and'}],q:'',n:0});focus()};
  document.addEventListener('keydown',e=>{const p=e.target.id==='qs-q'&&barAt();if(!p)return;
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();enter(p)}
    else if(e.key==='Backspace'&&!e.target.value&&(p.terms||[]).length){e.preventDefault();nav.update({terms:p.terms.slice(0,-1),n:0});focus()}});
  const focus=()=>{const i=document.getElementById('qs-q');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}};
  SCREENS.search.opened=focus;
  document.addEventListener('click',e=>{
    const p=cur()||barAt();if(!p)return;
    const b=e.target.closest('[data-scart],[data-sctry],[data-scclear],[data-scmore],[data-scadd],[data-scop],[data-scoff]');if(!b)return;e.preventDefault();
    const d=b.dataset;
    if(d.scart){const lv=(nav.cur().pops||[]).filter(x=>x.name==='card').length;CARDSEQ.set([...new Set(SC.tiles(p).map(t=>t[0].id))],lv);
      return nav.pop('card',{...artParams(d.scart),...(lv?{lv}:{})})}
    if(d.scadd)return add(p,JSON.parse(d.scadd));
    if(d.scop)return nav.update({terms:SC.turn(p.terms,+d.scop),n:0});
    if(d.scoff){nav.update({terms:TERMS.off(p.terms,+d.scoff),n:0});return focus()}
    if(d.sctry)return nav.update({q:d.sctry,n:0});
    if('scclear' in d){nav.update(SC.NONE);return focus()}
    /* add the next pictures under the ones already there */
    const ts=SC.tiles(p),from=SC.shown(p),n=from+SC.STEP,np={...p,n};nav.quiet({n});
    last('.sc-grid').insertAdjacentHTML('beforeend',ts.slice(from,n).map(t=>SC.tile(np,t)).join(''));
    last('.sc-more').innerHTML=SC.more(np,ts);
  });
})();
