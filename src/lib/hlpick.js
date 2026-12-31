/* A highlight button beside a card's amount, on decks and lists (Z, 2026-12-31). Tap it and the theme's colors open in a row
   right under that card, with no pop-up (Z, 2026-12-09); one tap on a color sets it and closes the row.
     HLP.btn(l, id)        the button; filled with the card's color when it has one
     HLP.tray(l, id, p)    the row of colors, when it's open for this card (p.hlc)
     HLP.look(l, id)       the glow or stripe, as style="" */
const HLP={
  btn(l,id){const h=HL.of(l,id),p=(nav.cur()||{}).params||{};return `<button class="hl-btn${h?' set':''}" ${h?`style="background:${HL.COLORS[h.c]}"`:''} data-hlopen="${esc(id)}" aria-expanded="${p.hlc===id}" aria-label="${esc(W('hlCard',E.BY[id].name))}">${h?'':ICON.pen}</button>`},
  tray(l,id,p){if(p.hlc!==id)return '';const h=HL.of(l,id);
    return `<div class="hl-tray dark"><span class="sub">${esc(E.BY[id].name)}</span><div class="cw-hl-dots">${HL.COLORS.map((x,i)=>`<button class="cw-hl-dot${h&&h.c===i?' on':''}" style="background:${x}" data-hlset="${i}" aria-label="${esc(W('hlColor',i+1))}" aria-pressed="${!!(h&&h.c===i)}"></button>`).join('')}<button class="cw-hl-dot cw-hl-none${h?'':' on'}" data-hlset="-1" aria-label="${esc(W('noHl'))}" aria-pressed="${!h}"></button></div></div>`},
  look:(l,id)=>HL.style(HL.of(l,id)),
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-hlopen],[data-hlset]'),s=nav.cur();if(!b||(s.pops||[]).length||s.name!=='deck'&&s.name!=='list')return;
  e.preventDefault();const p=s.params,l=LIB.byId(p.id);if(!l)return;
  if(b.dataset.hlopen){nav.update({hlc:p.hlc===b.dataset.hlopen?null:b.dataset.hlopen});const t=document.querySelector('.hl-tray');if(t)t.scrollIntoView({block:'nearest'});return}
  HL.set(l,p.hlc,+b.dataset.hlset);l.ts=Date.now();store.save();nav.update({hlc:null,...(p.hloff?{hloff:0}:{})})});
