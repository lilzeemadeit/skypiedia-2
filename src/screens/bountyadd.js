/* Put decks and lists on your bounty board: a pop-up over the board, or over a deck or list (its ⋯ menu).
   1 pick: tick decks and lists (newest · ★ first · a–z). 2 lower: everything goes on at full count, then you lower what you
   already have ("have it" for all copies), and can keep those as a list. Every tap saves; done just closes. */
SCREENS.bountyadd=p=>{
  const head=t=>`<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W(t))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>`;
  if(p.ids){const rows=BB.rows(p.ids).sort(BB.SORT.set),have=rows.reduce((a,r)=>a+r.of-r.need,0),many=p.ids.length>1;
    return `${head('bbLower')}<div class="pop-body"><p class="sub" style="margin:0">${esc(W('bbLowerHint'))}</p>
      <div class="lib-col">${rows.map(r=>`<div class="lib-row dark lib-card${r.need?'':' bb-have'}"><button class="ph ls-pic" data-bacard="${esc(r.art)}" aria-label="${esc(r.c.name)}">${picImg(r.art)}</button><div class="lib-mid"><b>${esc(r.c.name)}</b><span class="sub">${esc(W('bbNeedOf',r.need,r.of))}${many&&r.need?' · '+esc(BB.why(r.art,p.ids)):''}</span><button class="bb-all" data-baall="${esc(r.art)}" data-n="${r.need?0:1}">${esc(W(r.need?'bbHaveIt':'bbNeedIt'))}</button></div>
        <span class="lib-step"><button class="dark" data-bastep="${esc(r.art)}" data-d="-1" ${r.need?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b>${r.need}</b><button class="accent" data-bastep="${esc(r.art)}" data-d="1" ${r.need<r.of?'':'disabled'} aria-label="${esc(W('oneMore'))}">+</button></span></div>`).join('')}</div>
      ${p.saved?`<p class="th-tip" role="status">${esc(W('bbHaveSaved',p.saved))}</p>`:have?`<p class="th-tip"><button data-basave>${esc(W('bbHaveSave',have))}</button></p>`:''}</div>
      <div class="lib-foot bb-foot">${nav.cur().name==='bounty'?'':`<button class="btn dark" data-go="bounty">${esc(W('bbSee'))} ›</button>`}<button class="btn accent" data-close>${esc(W('done'))}</button></div>`}
  const pick=p.pick||[],sort=p.sort||'new',fav=l=>l.type==='deck'?!!l.mark:LIB.isFav(l);
  const cmp=(a,b)=>(sort==='fav'?fav(b)-fav(a):sort==='az'?(a.leader?E.BY[a.leader].name:a.name).localeCompare(b.leader?E.BY[b.leader].name:b.name):0)||(b.ts||0)-(a.ts||0);
  const row=l=>{const on=pick.includes(l.id);return `<button class="pk-pick dark${on?' on':''}" data-bapick="${esc(l.id)}" role="checkbox" aria-checked="${on}"><span class="pk-box">${on?'✓':''}</span><span class="lib-mid"><b>${l.type==='deck'?dots(E.BY[l.leader].col)+' ':''}${esc(l.name)}${l.type==='deck'?(l.mark?' '+esc(l.mark):''):LIB.isFav(l)?' ★':''}</b><span class="sub">${esc([W('nCards',LIB.size(l)),BB.has(l.id)?W('bbOn'):''].filter(Boolean).join(' · '))}</span></span></button>`};
  const ds=LIB.decks().filter(l=>LIB.size(l)).sort(cmp),ls=LIB.lists().filter(l=>LIB.size(l)).sort(cmp);
  if(!ds.length&&!ls.length)return `${head('bbPick')}<div class="pop-body"><p class="sub lib-empty">${esc(W('bbNoSrc'))}</p></div>`;
  return `${head('bbPick')}<div class="pop-body"><div class="dk-chips">${[['new','bbRecent'],['fav','bbFave'],['az','bbLeaderAZ']].map(([k,w])=>`<button class="chip${sort===k?' on':''}" data-baset='{"sort":"${k}"}' aria-pressed="${sort===k}">${esc(W(w))}</button>`).join('')}</div>
    ${ds.length?`<div class="th-label">${esc(W('tabDecks'))}</div><div class="lib-col">${ds.map(row).join('')}</div>`:''}${ls.length?`<div class="th-label">${esc(W('tabLists'))}</div><div class="lib-col">${ls.map(row).join('')}</div>`:''}</div>
    <div class="lib-foot bb-foot"><button class="btn accent" data-baadd ${pick.length?'':'disabled'}>${esc(W('bbAddN',pick.length))}</button></div>`;
};
SCREENS.bountyadd.popup=true;
/* from a deck's or list's ⋯ menu: straight to "lower what you have" */
BB.open=id=>{BB.put([id]);nav.pop('bountyadd',{ids:[id]})};
(()=>{
  const top=()=>{const t=(nav.cur().pops||[]).slice(-1)[0];return t&&t.name==='bountyadd'?t.params:null};
  document.addEventListener('click',e=>{const p=top();if(!p)return;const x=e.target.closest('[data-baset],[data-bapick],[data-baadd],[data-bastep],[data-baall],[data-basave],[data-bacard]');if(!x)return;e.preventDefault();const d=x.dataset;
    if(d.baset)return nav.update(JSON.parse(d.baset));
    if(d.bapick){const a=p.pick||[];return nav.update({pick:a.includes(d.bapick)?a.filter(i=>i!==d.bapick):[...a,d.bapick]})}
    if('baadd' in d){BB.put(p.pick);return nav.update({ids:p.pick})}
    if(d.bacard){CARDSEQ.set([...new Set(BB.rows(p.ids).sort(BB.SORT.set).map(r=>r.c.id))]);return nav.pop('card',artParams(d.bacard))}
    if('basave' in d)return nav.update({saved:BB.saveHave(p.ids).name});
    if(d.baall)BB.parts(d.baall,p.ids).forEach(([id,,of])=>BB.set(id,d.baall,+d.n?of:0));
    else BB.step(d.bastep,+d.d,p.ids);
    if(p.saved)return nav.update({saved:null});nav.redraw()});
})();
