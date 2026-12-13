/* Cover picture: a pop-up from a deck's or list's ⋯ › cover picture (the same spot on both pages; Z, 2026-12-12).
   Pick 1 card, or 4 for a quad; spots you haven't filled stay see-through. Every tap saves at once,
   so refresh keeps it; done just closes. Your library shows it. */
SCREENS.cover=p=>{
  const x=LIB.byId(p.id);
  if(!x)return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('mCover'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div><div class="pop-body"><p class="sub">${esc(W('listGone'))}</p></div>`;
  const n=COVER.n(x),pk=COVER.picked(x),all=[...new Set(COVER.choices(x))];
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('mCover'))}</div><div class="sub">${esc(x.name)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body cv-body">
    <div class="cv-top">${COVER.html(x,'cv-prev')}<div class="cv-side"><div class="qs-seg cv-seg"><button class="${n===1?'on':''}" data-cvn="1" aria-pressed="${n===1}">${esc(W('cv1'))}</button><button class="${n===4?'on':''}" data-cvn="4" aria-pressed="${n===4}">${esc(W('cv4'))}</button></div><span class="sub">${esc(W(n===4?'cvHint4':'cvHint1'))}</span></div></div>
    ${all.length?`<div class="cv-grid">${all.map(k=>{const i=pk.indexOf(k);return `<button class="ph cv-card${i>=0?' on':''}" data-cvk="${esc(k)}" aria-pressed="${i>=0}" aria-label="${esc(E.BY[E.baseOf(k)].name)}">${COVER.img(k)}${i>=0?`<b>${n===4?i+1:'✓'}</b>`:''}</button>`}).join('')}</div>`:`<p class="sub">${esc(W('cvEmpty'))}</p>`}
    <div class="lib-foot cv-foot"><span class="sub">${esc(W('cvPicked',Math.min(pk.length,n),n))}</span><button class="btn dark" data-cvreset>${esc(W('cvReset'))}</button><button class="btn accent" data-close>${esc(W('done'))}</button></div>
  </div>`;
};
SCREENS.cover.popup=true;
(()=>{
  const top=()=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t&&t.name==='cover'?t.params:null};
  document.addEventListener('click',e=>{const p=top();if(!p)return;const b=e.target.closest('[data-cvn],[data-cvk],[data-cvreset]');if(!b)return;e.preventDefault();
    const x=LIB.byId(p.id);if(!x)return;
    if(b.dataset.cvn)COVER.setN(x,+b.dataset.cvn);
    else if(b.dataset.cvk){if(!COVER.toggle(x,b.dataset.cvk))return}
    else{x.covers=[];delete x.cover}
    store.save();nav.redraw()});
})();
