/* Store mode: your bounty board while you're at the shop. From the signed-off "shop mode" mockup:
   - how many are still needed, about what they cost (once-a-day TCGplayer prices with their date; the newest are fetched when it opens)
   - "live price ↗" on every card opens its TCGplayer page (Z, 2026-12-28: TCGplayer lets no new apps read live prices)
   - one chip per set, big pictures two across: need · owned · price, "got one" and "− undo". Every tap saves at once.
   - "show the shop": a full screen of only what you still need with big counts, to hand to the seller.
   - done (or back) goes to your board, which asks before taking what you got off it. */
SCREENS.store=p=>{
  PRICES.load();
  const all=BB.rows().filter(r=>r.need).sort(BB.SORT.set),left=all.filter(r=>r.left),n=left.reduce((a,r)=>a+r.left,0),bySet={};
  all.forEach(r=>{const s=BB.set_(r.c);bySet[s]=(bySet[s]||0)+r.left});
  const pick=bySet[p.set]!=null?p.set:null,show=all.filter(r=>!pick||BB.set_(r.c)===pick).sort((a,b)=>!a.left-!b.left),sets=Object.values(bySet).filter(Boolean).length,co=BB.cost(left);
  const tile=r=>{const q=PRICES.of(r.art),own=r.of-r.need+r.got,mine=BB.parts(r.art).every(x=>x[0]==='bounty');
    return `<div class="st-tile${r.left?'':' got'}"><button class="ph st-pic" data-stcard="${esc(r.art)}" aria-label="${esc(r.c.name)}">${picImg(r.art)}${r.left?`<b>×${r.left}</b>`:''}</button>
      <span><b>${esc(r.left?W('stNeedN',r.left):W('stHave'))}</b>${mine?'':` <span class="sub">· ${esc(W('stOwned',own,r.of))}</span>`}</span>
      <span class="sub st-id">${esc(r.c.id)}${q&&q.m!=null?` · <b>${money(q.m)}</b>`:''}</span>
      <a class="st-live" href="${esc(q?tcgUrl(q.pid):tcgSearchUrl(r.c))}" target="_blank" rel="noopener">${esc(W('stLive'))} ↗</a>
      <div class="st-btns"><button class="btn dark" data-stgot="-1" data-art="${esc(r.art)}" ${r.got?'':'disabled'}>${esc(W('stUndo'))}</button>${r.left?`<button class="btn accent" data-stgot="1" data-art="${esc(r.art)}">${esc(W('stGot'))}</button>`:''}</div></div>`};
  return `<div class="page st-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(W('storeMode'))}</h1><button class="chip" data-stdone>${esc(W('done'))}</button></div>
    ${!all.length?`<p class="sub lib-empty">${esc(W('bbEmpty'))}</p>`:`<div class="card accent bb-sum"><span class="bb-tot"><b>${esc(n?W('stNeed',n):W('bbAllGot'))}</b>${n?`<span class="sub">${esc([W('stSets',sets),PRICES.P?W('stAbout',money(co.sum),co.no):''].filter(Boolean).join(' · '))}</span>`:''}</span>${n?`<button class="btn dark" data-go="showshop">${esc(W('stShow'))}</button>`:''}</div>
    <span class="sub">${esc(PRICES.P?W('stAsOf',PRICES.P.asOf||''):PRICES.failed?W('stNoPrices'):W('loading'))}</span>
    ${Object.keys(bySet).length>1?`<div class="dk-chips"><button class="chip${pick?'':' on'}" data-stset="" aria-pressed="${!pick}">${esc(W('stAll'))}</button>${Object.entries(bySet).map(([s,k])=>`<button class="chip${pick===s?' on':''}" data-stset="${esc(s)}" aria-pressed="${pick===s}">${esc(s)} · ${k||'✓'}</button>`).join('')}</div>`:''}
    <div class="st-grid">${show.map(tile).join('')}</div>`}</div>`;
};
SCREENS.store.opened=()=>PRICES.fresh();
/* only what you still need, big, for the seller */
SCREENS.showshop=()=>{const rows=BB.rows().filter(r=>r.left).sort(BB.SORT.set);
  return `<div class="page"><div class="top"><h1>${esc(W('stLooking'))}</h1><button class="round dark" data-back aria-label="${esc(W('close'))}">${ICON.x}</button></div>
    ${rows.length?`<div class="ss-grid">${rows.map(r=>{const a=E.artLabel(r.art);return `<div class="ss-tile"><span class="ph">${picImg(r.art)}<b>×${r.left}</b></span><b>${esc(r.c.name)}</b><span class="sub">${esc([r.c.id,a&&a!=='Regular'?a.split(' · ')[0].toLowerCase():''].filter(Boolean).join(' · '))}</span></div>`}).join('')}</div>`:`<p class="sub lib-empty">${esc(W('bbAllGot'))}</p>`}</div>`};
(()=>{
  document.addEventListener('click',e=>{const s=nav.cur();if(s.name!=='store'||(s.pops||[]).length)return;const x=e.target.closest('[data-stgot],[data-stset],[data-stcard],[data-stdone]');if(!x)return;e.preventDefault();const d=x.dataset;
    if('stdone' in d)return s.depth>0?nav.back():nav.replace({name:'bounty',params:{},pops:[],depth:0});
    if('stset' in d)return nav.update({set:d.stset||null});
    if(d.stcard){CARDSEQ.set([...new Set(BB.rows().filter(r=>r.need).sort(BB.SORT.set).map(r=>r.c.id))]);return nav.pop('card',artParams(d.stcard))}
    BB.pick(d.art,+d.stgot);nav.redraw()});
})();
