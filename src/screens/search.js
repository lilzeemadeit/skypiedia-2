/* Search cards, opened from home: Skypiedia 1's quick search on its own page (the same bar, colors, cost 0-10,
   legal / all, 1 art / all arts and sort as the add cards pop-up). Starts on all cards and all arts (Z, 2026-12-09),
   so cards that aren't legal wear their soft tag. Before you search, it lists what you can search by; tap an example to try it.
   Tapping a picture opens the same card window as everywhere, on that exact art; ‹ › follow these results.
   Back goes to where you opened search from.
   Full search (signed-off mockup "Phone · search (regular)"): what you type can become tags in the bar, linked by a small
   and / or / not you tap to switch. The bar and its drop-down are the shared ones (searchbar.js). Cost, power and counter are
   drop-downs, as in Skypiedia 1's full search; advanced search is its own pop-up. */
const SC={
  /* nothing picked, nothing typed */
  NONE:{q:'',terms:null,cols:null,cmode:null,cost:null,hide:null,n:0},
  STEP:60,
  p(x){return {all:1,arts:1,...(x||{})}},
  /* the pop-up that card text opens (found.js) starts with one picture per card */
  fp(x){return {all:1,arts:0,...(x||{})}},
  /* the bar: tags with their little words, then the typing */
  tags(ts,op='data-scop',off='data-scoff',link=1){return (ts||[]).map((t,i)=>{const n=TERMS.label(t);
    return `<span class="sc-term">${(i&&link)||t.op!=='and'?`<button class="sc-op" ${op}="${i}" aria-label="${esc(W('opSwitch',W('op'+t.op)))}">${esc(W('op'+t.op))}</button>`:''}<span class="sc-tag"><span>${esc(n)}</span><button ${off}="${i}" aria-label="${esc(W('trOff',n))}">×</button></span></span>`}).join('')},
  /* and → or → not → and; the first tag only has "not" to take off */
  turn(ts,i){return ts.map((t,j)=>j===i?{...t,op:i?TERMS.OPS[(TERMS.OPS.indexOf(t.op)+1)%3]:'and'}:t)},
  /* one entry per picture shown: [card, art key] */
  tiles(p){const res=QS.run(p,null);if(!res)return res;const ts=QS.terms(p),vs=c=>QS.vers(ts,c);return res.flatMap(c=>p.arts?vs(c).map(v=>[c,v[0]]):[[c,vs(c)[0][0]]])},
  /* only the picture is a button: the price under it is its own link to that exact version */
  tile(p,[c,k]){const n=c.ver.length,q=PRICES.of(k)||{},own=q.m,low=k===c.ver[0][0]?PRICES.all(c.id).find(x=>x[2]!=null):null;
    const sub=p.arts?[esc(c.id),px(q.pid,own)]:[low?esc(W('fromPrice','~')).replace('~',()=>px(low[0],low[2])):k!==c.ver[0][0]&&own!=null?px(q.pid,own):esc(c.id),n>1?esc(W('nArts',n)):''];
    return `<div class="sc-tile" data-scart="${esc(k)}"><button class="ph" aria-label="${esc(c.name)}">${picImg(k)}${statusTag(c)}</button><b>${esc(c.name)}</b><span class="sub">${sub.filter(Boolean).map(x=>`<i>${x}</i>`).join(' · ')}</span></div>`},
  count(p,ts,plain){if(!ts)return '';const cards=new Set(ts.map(t=>t[0].id)).size;
    const bits=[W('nCards',cards),p.arts&&ts.length!==cards?W('nArts',ts.length):'',...SC.colors(p),(p.cost||[]).length?W('costN',[...p.cost].sort((a,b)=>a-b).map(n=>n===10?'10+':n).join(', ')):'',(p.hide||[]).length?lc(QS.kindsSay(p)):'',plain?'':TERMS.says(QS.terms(p))];
    return esc(bits.filter(Boolean).join(' · '))+(plain?'':` · <button class="lb-clear" data-scclear>${esc(W('clear'))}</button>`)},
  /* "red · blue" (any of them), "red + blue" (all of them), "only red + blue" */
  colors(p){const ns=(p.cols||[]).map(k=>E.CNAME[k].toLowerCase());return ns.length&&p.cmode?[p.cmode==='only'?W('onlyCols',ns.join(' + ')):ns.join(' + ')]:ns},
  /* advanced search: its own pop-up, always one tap away */
  moreLink(){return `<button class="sb-adv dark" data-pop="filters">${esc(W('advanced'))} ›</button>`},
  shown(p){return Math.max(SC.STEP,p.n||0)},
  more(p,ts){return ts&&ts.length>SC.shown(p)?`<button class="btn dark" data-scmore>${esc(W('showMore',ts.length-SC.shown(p)))}</button>`:''},
  start(){return `<div class="sc-start"><p class="sub">${esc(W('scStart'))}</p>${[['scName','nami'],['scNumber','OP05-060'],['scType','straw hat crew'],['scEffect','draw 2 cards'],['scMix','rush or blocker']].map(([w,x])=>`<div class="sc-ex"><span class="lb-fh">${esc(W(w))}</span><button data-sctry="${esc(x)}">${esc(x)}</button></div>`).join('')}<p class="sub">${esc(W('scOrTap'))}</p></div>`},
  body(p,ts){if(!ts)return SC.start();if(!ts.length)return SB.none(p,null);
    return `<div class="sc-grid ${GAL.cls('browse')}">${ts.slice(0,SC.shown(p)).map(t=>SC.tile(p,t)).join('')}</div><div class="sc-more">${SC.more(p,ts)}</div>`},
  /* only the results change while you type, so the keyboard stays up */
  paint(p){const ts=SC.tiles(p),n=document.getElementById('sc-n'),r=document.getElementById('sc-res');if(n)n.innerHTML=SC.count(p,ts);if(r)r.innerHTML=SC.body(p,ts)},
};
SCREENS.search=x=>{
  PRICES.load();
  const p=SC.p(x),ts=SC.tiles(p);
  return `<div class="page lb-page sc-page">${topBar(W('search')).replace('</h1>',`</h1>${SC.moreLink()}`)}
    <div class="sc-panel">${SB.html(p,{link:1})}${QS.under(p,null,1)}
      <div class="lb-cnt" id="sc-n" aria-live="polite">${SC.count(p,ts)}</div>${QS.line(p,null)}
      <div id="sc-res">${SC.body(p,ts)}</div></div></div>`;
};
/* prices arriving must not redraw the bar you're typing in */
SCREENS.search.refresh=x=>SC.paint(SC.p(x));

(()=>{
  const cur=()=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t?t.name==='found'?SC.fp(t.params):null:s.name==='search'?SC.p(s.params):null};
  const last=s=>[...document.querySelectorAll(s)].pop();
  const focus=()=>SB.focus();
  SCREENS.search.opened=focus;
  document.addEventListener('click',e=>{
    const p=cur();if(!p)return;
    const b=e.target.closest('[data-scart],[data-sctry],[data-scmore]');if(!b)return;e.preventDefault();
    const d=b.dataset;
    if(d.scart){const lv=(nav.cur().pops||[]).filter(x=>x.name==='card').length;CARDSEQ.set([...new Set(SC.tiles(p).map(t=>t[0].id))],lv);
      return nav.pop('card',{...artParams(d.scart),...(lv?{lv}:{})})}
    if(d.sctry)return nav.update({q:d.sctry,n:0});
    /* add the next pictures under the ones already there */
    const ts=SC.tiles(p),from=SC.shown(p),n=from+SC.STEP,np={...p,n};nav.quiet({n});
    last('.sc-grid').insertAdjacentHTML('beforeend',ts.slice(from,n).map(t=>SC.tile(np,t)).join(''));
    last('.sc-more').innerHTML=SC.more(np,ts);
  });
})();
