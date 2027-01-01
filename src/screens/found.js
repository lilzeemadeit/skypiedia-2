/* Tapping a word in a card's text (a type, a name, an ability, "Smoke type Character with a cost of 5 or less"):
   every card it covers, as a pop-up on top of the card you were reading (Z, 2026-12-12). Same pictures, count and sort as
   the search page, and the same color dots at the top (Z, 2027-01-01). × or back closes only this and returns to that card. Tapping a picture opens its card window on top. */
SCREENS.found=x=>{
  PRICES.load();
  const p=SC.fp(x),ts=SC.tiles(p);
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(TERMS.says(p.terms))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body sc-panel sc-found">${QS.dots(QS.cols(p,null))}${QS.ctl(p)}<div class="lb-cnt">${SC.count({...p,terms:null},ts,1)}</div>${QS.line(p,null)}${SC.body(p,ts)}</div>`;
};
SCREENS.found.popup=true;
document.addEventListener('click',e=>{const t=e.target.closest('[data-found]');if(!t)return;e.preventDefault();nav.pop('found',{terms:JSON.parse(t.dataset.found)})});
