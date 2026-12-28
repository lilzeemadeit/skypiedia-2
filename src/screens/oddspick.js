/* Pick what the odds are about (Lvl5.5): any card in the deck, or a group like blockers or +2000 counters. Tapping one picks it and
   goes back to the odds. */
SCREENS.oddspick=p=>{
  const d=LIB.byId(p.id);if(!d||d.type!=='deck')return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('deckGone'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>`;
  const now=nav.cur().params[p.slot]||(p.slot==='x'?LAB.first(d):null),cs=LAB.cards(d),gs=LAB.GROUPS.map(g=>LAB.pick(d,'g:'+g[0])).filter(Boolean);
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('odPick'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">${p.slot==='y'&&now?`<button class="btn dark" data-odpick="">${esc(W('odNoSecond'))}</button>`:''}
    <div class="lib-label">${esc(W('odGroups'))}</div><div class="fl-row">${gs.map(g=>`<button class="lb-pill${g.v===now?' on':''}" data-odpick="${g.v}">${esc(W('odCopies',g.name,g.n))}</button>`).join('')}</div>
    <div class="lib-label">${esc(W('odCards'))}</div><div class="od-grid">${cs.map(k=>`<button class="ph ls-tile${'c:'+k.c.id===now?' od-now':''}" data-odpick="c:${esc(k.c.id)}" aria-label="${esc(k.c.name)}"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(DK.art(d,k.c.id))}" alt="" onerror="${NOIMG}"><span class="dk-n">×${k.n}</span></button>`).join('')}</div></div>`;
};
SCREENS.oddspick.popup=true;
document.addEventListener('click',e=>{const t=(nav.cur().pops||[]).slice(-1)[0],b=t&&t.name==='oddspick'&&e.target.closest('[data-odpick]');if(!b)return;e.preventDefault();
  nav.under({[t.params.slot]:b.dataset.odpick||null});nav.close()});
