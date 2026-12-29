/* Store mode: your bounty board while you're at the shop.
   - how many are still needed, about what they cost (once-a-day TCGplayer prices with their date; the newest are fetched when it opens)
   - which buy lists to look for (all of them, or tap some off), one chip per set, and your notes (a switch hides them)
   - each card: big picture, how many under it, every okay version with its price, a "live price ↗" link to its page
     (Z, 2026-12-28: TCGplayer lets no new apps read live prices), "got one" and "− undo". Every tap saves at once.
   - "show the shop": a full screen of only what you still need with big counts, to hand to the seller.
   - done (or back) goes where you came from; the board asks before taking what you got off it. */
const STORE={
  every(){return [...(BB.rows(['bounty']).length?['bounty']:[]),...BB.ids().filter(i=>BB.rows([i]).length)]},
  ids(p){const a=STORE.every(),x=(p.ids||a).filter(i=>a.includes(i));return x},
  notes:(r,p)=>p.nonotes?'':r.notes.map(t=>`<span class="st-note">${esc(t)}</span>`).join(''),
};
SCREENS.store=p=>{
  PRICES.load();
  const every=STORE.every(),ids=STORE.ids(p),all=BB.rows(ids).sort(BB.SORT),left=all.filter(r=>r.left),n=left.reduce((a,r)=>a+r.left,0),bySet={};
  all.forEach(r=>BB.sets(r).forEach(s=>{bySet[s]=(bySet[s]||0)+r.left}));
  const pick=bySet[p.set]!=null?p.set:null,show=all.filter(r=>!pick||BB.sets(r).includes(pick)).sort((a,b)=>!a.left-!b.left),hasNotes=all.some(r=>r.notes.length);
  const tile=r=>{const q=BB.price(r);
    return `<div class="st-tile${r.left?'':' got'}"><button class="ph st-pic" data-stcard="${esc(r.art)}" aria-label="${esc(r.c.name)}">${BB.pic(r)}</button>
      <b class="st-need">${esc(r.left?W('stNeedN',r.left):W('stHave'))}</b><span class="st-name">${esc(r.c.name)} <span class="sub">${esc(r.c.id)}</span></span>${BB.prices(r)}
      ${ids.length>1?`<span class="sub">${esc(W('byFor',r.parts.length>1?BB.why(r):BB.short(r.parts[0].id)))}</span>`:''}${STORE.notes(r,p)}
      <a class="st-live" href="${esc(q?tcgUrl(q.pid):tcgSearchUrl(r.c))}" target="_blank" rel="noopener">${esc(W('stLive'))} ↗</a>
      <div class="st-btns"><button class="btn dark" data-stgot="-1" data-art="${esc(r.k)}" ${r.got?'':'disabled'}>${esc(W('stUndo'))}</button>${r.left?`<button class="btn accent" data-stgot="1" data-art="${esc(r.k)}">${esc(W('stGot'))}</button>`:''}</div></div>`};
  return `<div class="page st-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(W('storeMode'))}</h1><button class="chip" data-stdone>${esc(W('done'))}</button></div>
    ${!every.length?`<p class="sub lib-empty">${esc(W('stEmpty'))}</p>`:`<div class="card accent bb-sum"><span class="bb-tot"><b>${esc(n?W('stNeed',n):W(ids.length?'bbAllGot':'stPickOne'))}</b><span class="sub">${esc([ids.length===1?BB.name(ids[0]):W('stLists',ids.length),BB.about(left)].filter(Boolean).join(' · '))}</span></span>${n?`<button class="btn dark" data-go="showshop" data-params="${esc(JSON.stringify({ids,nonotes:p.nonotes||0}))}">${esc(W('stShow'))}</button>`:''}</div>
    ${every.length>1?`<div class="dk-chips">${every.map(i=>`<button class="chip${ids.includes(i)?' on':''}" data-stlist="${esc(i)}" aria-pressed="${ids.includes(i)}">${ids.includes(i)?'✓ ':''}${esc(BB.name(i))}</button>`).join('')}</div>`:''}
    <span class="sub">${esc(PRICES.P?W('stAsOf',PRICES.P.asOf||''):PRICES.failed?W('stNoPrices'):W('loading'))}</span>
    ${hasNotes?`<div class="nm-put"><span>${esc(W('byShowNotes'))}</span><button class="dk-switch${p.nonotes?'':' on'}" data-stnotes role="switch" aria-checked="${!p.nonotes}" aria-label="${esc(W('byShowNotes'))}"><i></i></button></div>`:''}
    ${Object.keys(bySet).length>1?`<div class="dk-chips"><button class="chip${pick?'':' on'}" data-stset="" aria-pressed="${!pick}">${esc(W('stAll'))}</button>${Object.entries(bySet).sort((a,b)=>a[0].localeCompare(b[0])).map(([s,k])=>`<button class="chip${pick===s?' on':''}" data-stset="${esc(s)}" aria-pressed="${pick===s}">${esc(s)} · ${k||'✓'}</button>`).join('')}</div>`:''}
    <div class="st-grid">${show.map(tile).join('')}</div>`}</div>`;
};
SCREENS.store.opened=()=>PRICES.fresh();
/* only what you still need, big, for the seller */
SCREENS.showshop=p=>{const rows=BB.rows(STORE.ids(p)).filter(r=>r.left).sort(BB.SORT);
  return `<div class="page"><div class="top"><h1>${esc(W('stLooking'))}</h1><button class="round dark" data-back aria-label="${esc(W('close'))}">${ICON.x}</button></div>
    ${rows.length?`<div class="ss-grid">${rows.map(r=>{const a=r.arts.map(BB.label).join(' '+W('byOr')+' ');return `<div class="ss-tile"><span class="ph">${BB.pic(r)}</span><b class="ss-n">×${r.left}</b><b>${esc(r.c.name)}</b><span class="sub">${esc([r.c.id,a!==W('regular').toLowerCase()?a:''].filter(Boolean).join(' · '))}</span>${STORE.notes(r,p)}</div>`}).join('')}</div>`:`<p class="sub lib-empty">${esc(W('bbAllGot'))}</p>`}</div>`};
document.addEventListener('click',e=>{const s=nav.cur();if(s.name!=='store'||(s.pops||[]).length)return;const x=e.target.closest('[data-stgot],[data-stset],[data-stcard],[data-stdone],[data-stlist],[data-stnotes]');if(!x)return;e.preventDefault();const d=x.dataset,p=s.params,ids=STORE.ids(p);
  if('stdone' in d)return s.depth>0?nav.back():nav.replace({name:'bounty',params:{},pops:[],depth:0});
  if('stset' in d)return nav.update({set:d.stset||null});
  if('stnotes' in d)return nav.update({nonotes:p.nonotes?0:1});
  if(d.stlist)return nav.update({ids:ids.includes(d.stlist)?ids.filter(i=>i!==d.stlist):[...ids,d.stlist],set:null});
  if(d.stcard){CARDSEQ.set([...new Set(BB.rows(ids).sort(BB.SORT).map(r=>r.c.id))]);return nav.pop('card',artParams(d.stcard))}
  BB.pick(d.art,+d.stgot,ids);nav.redraw()});
