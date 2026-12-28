/* The leader at the top of whatever deck you're building (deck page and add cards): its picture, name, color dots,
   life · power, and its effect written out beside it (Z, 2026-12-28). Not one big block: only the effect sits in a soft
   see-through bubble, and "less" folds it all down to a small line (Z, 2026-12-12). Folding is remembered, separately
   for the deck page (starts open) and add cards (starts folded, so the cards have room).
   Tapping the picture opens the card itself, very large (src/screens/leadercard.js); the name opens its card window. */
const LHEAD={
  open(at){const u=store.get().ui||{};return at==='add'?!!u.leadAdd:!u.leadFold},
  html(d,at){const L=E.BY[d.leader];if(!L)return '';const open=this.open(at)||!L.text;
    return `<div class="dk-lead-h${open?'':' fold'}"><button class="dk-lpic" data-lhbig="${esc(d.id)}" aria-label="${esc(W('seeBig'))} · ${esc(L.name)}">${picImg(DK.art(d,L.id))}</button><div class="dk-lcol">
      <div class="dk-ldr"><span class="dk-dots">${[...L.col].map(c=>`<i style="background:${E.HEX[c]}"></i>`).join('')}</span>${at==='add'?`<b class="dk-lname">${esc(L.name)}</b>`:`<button class="dk-link" data-dkcard="${esc(L.id)}">${esc(L.name)}</button>`}<span class="dk-lstat">${esc(W('lifePower',L.cost,L.power))}</span></div>
      ${L.text?`<button class="dk-ab${open?'':' fold'}" data-lhfold="${at}" aria-expanded="${open}"><span class="t">${CTEXT.html(L.text)}</span> <b class="more">${esc(W(open?'abLess':'abMore'))}</b></button>`:''}</div></div>`},
  /* the big card, with the art this deck uses */
  big(d){nav.pop('leadercard',{...artParams(DK.art(d,d.leader)),deck:d.id})},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-lhbig],[data-lhfold]');if(!b)return;e.preventDefault();
  if(b.dataset.lhbig){const d=LIB.byId(b.dataset.lhbig);if(d)LHEAD.big(d);return}
  const s=store.get(),u={...(s.ui||{})},add=b.dataset.lhfold==='add',k=add?'leadAdd':'leadFold';u[k]=!u[k];s.ui=u;store.save();nav.redraw()});
