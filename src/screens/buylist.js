/* A buy list, or several looked at together (Z, 2026-12-28). Pop-up "buylist" {ids}: over the bounty board.
   Color dots and a set drop-down with counts, to go through a shop's boxes: a version that came out in another set than the
   one on its number shows under both. One list: − / +, change version (more than one can be okay), a note per card, add cards.
   Several: one row per card, with how many each list wants. Your most wanted opens the same way (ids: ['bounty']).
   At 0 a card stays in view until you close this, so a slip is easy to put right. */
const BUY={
  /* one card's row, the same here and in "what are you missing" (buysend.js) */
  row(id,r,p){const x=r.parts[0],n=x.need,note=x.note,ed=p.noting===x.k,a=`data-by="${esc(x.k)}"`;
    return `<div class="lib-row dark lib-card by-row${n?'':' by-zero'}"><button class="ph ls-pic" data-bycard="${esc(r.art)}" aria-label="${esc(r.c.name)}">${BB.pic(r)}</button><div class="lib-mid"><b>${esc(r.c.name)}</b><span class="sub">${esc(r.c.id)}${x.of?' · '+esc(W('byRuns',x.of)):''}${OWN.of(r.c.id)?' · '+esc(W('byOwn',OWN.of(r.c.id))):''}</span>${BB.prices(r)}</div>
      <span class="lib-step"><button class="dark" ${a} data-d="-1" ${n?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b>${n}</b><button class="accent" ${a} data-d="1" aria-label="${esc(W('oneMore'))}">+</button></span>
      <div class="by-acts"><button class="by-ver" data-pop="version" data-params="${esc(JSON.stringify({for:'buy',id,k:x.k}))}">${esc(W('vrChange'))}</button><button class="by-link" data-bynote="${esc(x.k)}" aria-expanded="${ed}">${esc(W(note?'byNoteEdit':'byNote'))}</button></div>
      ${ed?`<span class="ls-noteedit"><input class="lib-input" id="by-note" value="${esc(note)}" placeholder="${esc(W('byNotePh'))}" maxlength="80" autocomplete="off" enterkeyhint="done"><button class="btn accent" data-bynotesave="${esc(x.k)}">${esc(W('byNoteSave'))}</button></span>`:note?`<p class="by-note">“${esc(note)}”</p>`:''}</div>`},
  /* taps in a row; true if it was one */
  tap(e,id,p){const x=e.target.closest('[data-by],[data-bynote],[data-bynotesave],[data-bycard]');if(!x)return false;e.preventDefault();const d=x.dataset,b=BB.get(id);
    if(d.bycard){CARDSEQ.set([...new Set(BB.rows(p.ids||[id],1).sort(BB.SORT).map(r=>r.c.id))]);nav.pop('card',artParams(d.bycard));return true}
    if(d.by){BB.set(id,d.by,(b.cards[d.by]||0)+ +d.d);nav.update({z:[...new Set([...(p.z||[]),d.by])]});return true}
    if(d.bynote){nav.update({noting:p.noting===d.bynote?null:d.bynote});const i=document.getElementById('by-note');if(i)i.focus();return true}
    BB.note(id,d.bynotesave,(document.getElementById('by-note')||{}).value);nav.update({noting:null});return true},
  top(n){const t=(nav.cur().pops||[]).slice(-1)[0];return t&&t.name===n?t.params:null},
};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='by-note'){e.preventDefault();document.querySelector('[data-bynotesave]').click()}});
SCREENS.buylist=p=>{
  PRICES.load();
  const ids=(p.ids||[]).filter(i=>BB.get(i)),one=ids.length===1?ids[0]:null,x=one&&BB.get(one),close=`<button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button>`;
  if(!ids.length)return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('listGone'))}</div></div>${close}</div>`;
  const all=BB.rows(ids,1).filter(r=>r.need||r.parts.some(y=>(p.z||[]).includes(y.k))).sort(BB.SORT),n=all.reduce((a,r)=>a+r.left,0),cnt={};all.forEach(r=>{if(r.left)BB.sets(r).forEach(s=>{cnt[s]=(cnt[s]||0)+r.left})});
  const cols=p.cols||[],set=cnt[p.set]?p.set:null,rows=all.filter(r=>(!cols.length||r.c.col.split('').some(k=>cols.includes(k)))&&(!set||BB.sets(r).includes(set))),m=rows.reduce((a,r)=>a+r.left,0),src=one&&one!=='bounty'&&LIB.byId(one);
  const sub=m!==n?W('byShown',m,n):ids.length>1?W('byFrom',n,ids.length):[W('byToGet',n),BB.about(all)].filter(Boolean).join(' · ');
  const multi=r=>{return `<div class="lib-row dark lib-card by-row"><button class="ph ls-pic" data-bycard="${esc(r.art)}" aria-label="${esc(r.c.name)}">${BB.pic(r)}</button><div class="lib-mid"><b>${esc(r.c.name)}</b><span class="sub">${esc(r.c.id)}</span>${BB.prices(r)}<span class="sub">${esc(W('byFor',r.parts.length>1?BB.why(r):BB.short(r.parts[0].id)))}</span></div><b class="bb-n">×${r.left}</b>${r.notes.map(t=>`<p class="by-note">“${esc(t)}”</p>`).join('')}</div>`};
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${x&&x.leader&&E.BY[x.leader]?dots(E.BY[x.leader].col)+' ':''}${esc(BB.title(ids))}</div><div class="sub" id="by-n">${esc(sub)}</div></div>${close}</div>
  <div class="pop-body">
    ${one?`<div class="dk-chips"><button class="chip" data-pop="addcards" data-id="${esc(one==='bounty'?one:'buy:'+one)}">＋ ${esc(W('addCards'))}</button>${src?`<button class="chip" data-byact="missing">${esc(W('byMissing'))}</button>`:''}${one!=='bounty'&&!src?`<button class="chip" data-byact="name">${esc(W('mRename'))}</button>`:''}${one!=='bounty'?`<button class="chip" data-byact="ask">${esc(W('bbTakeOff'))}</button>`:''}</div>`:''}
    ${p.ask?`<div class="ls-menu sheet"><b>${esc(W('byOffAsk',BB.title(ids)))}</b><p class="sub">${esc(W(src?'byOffDeck':'byOffOwn'))}</p><div class="lib-foot"><button class="btn accent" data-byact="keep">${esc(W('keepIt'))}</button><button class="btn dark ls-danger" data-byact="off">${esc(W('bbTakeOff'))}</button></div></div>`:''}
    ${all.length?`<div class="by-filter"><div class="qs-dots">${'RYGBPK'.split('').map(k=>`<button class="qs-dot${cols.includes(k)?' on':''}" style="--c:${E.HEX[k]}" data-bycol="${k}" aria-label="${esc(E.CNAME[k])}" aria-pressed="${cols.includes(k)}">${cols.includes(k)?'✓':''}</button>`).join('')}</div>
      <select class="qs-num${set?' on':''}" id="by-set" aria-label="${esc(W('bbSet'))}"><option value="">${esc(W('byAllSets',n))}${set?'':' ▾'}</option>${Object.keys(cnt).sort().map(s=>`<option value="${esc(s)}"${s===set?' selected':''}>${esc(s)} (${cnt[s]})</option>`).join('')}</select></div>`:''}
    <div class="lib-col">${(one?rows.flatMap(r=>r.parts.map(y=>({...r,parts:[y]}))).filter(r=>r.parts[0].need||(p.z||[]).includes(r.parts[0].k)).map(r=>BUY.row(one,r,p)):rows.filter(r=>r.need).map(multi)).join('')||`<p class="sub lib-empty">${esc(W(all.length?'byNoMatch':'byNone'))}</p>`}</div></div>
  ${n?`<div class="lib-foot bb-foot"><button class="btn dark" data-pop="buyshare" data-params="${esc(JSON.stringify({ids}))}">${esc(W('share'))}</button><button class="btn accent" data-go="store" data-params="${esc(JSON.stringify({ids}))}">${esc(W('storeMode'))} ›</button></div>`:''}`;
};
SCREENS.buylist.popup=true;
document.addEventListener('click',e=>{const p=BUY.top('buylist');if(!p)return;const one=p.ids.length===1?p.ids[0]:null;if(BUY.tap(e,one,p))return;const x=e.target.closest('[data-byact],[data-bycol]');if(!x)return;e.preventDefault();const d=x.dataset,c=p.cols||[];
  if(d.bycol)return nav.update({cols:c.includes(d.bycol)?c.filter(k=>k!==d.bycol):[...c,d.bycol]});
  if(d.byact==='ask')return nav.update({ask:1});if(d.byact==='keep')return nav.update({ask:0});
  if(d.byact==='name')return nav.pop('naming',{buy:one});
  if(d.byact==='missing'){BB.draft(one);return nav.pop('buysend',{id:one})}
  if(d.byact==='off'){const s=nav.cur(),n=BB.name(one);BB.off(one);if(s.name==='bounty')nav.carry({'screen:bounty':{...s.params,did:n}},'buylist');nav.close()}});
document.addEventListener('change',e=>{if(e.target.id==='by-set'&&BUY.top('buylist'))nav.update({set:e.target.value||null})});
