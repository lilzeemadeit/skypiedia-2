/* "cards you own" for one deck or list: every card in it with −/+ for how many you have, and "i have all of these".
   Opened from ⋯ on a deck or list, or from "you own 38 of 50" on a deck. The same number shows in the card window. */
SCREENS.owned=p=>{
  const l=LIB.byId(p.id);if(!l)return '';
  const rows=OWN.needs(l).map(([cid,n])=>({c:E.BY[cid],n,art:l.type==='deck'?DK.art(l,cid):Object.keys(l.cards).find(k=>E.baseOf(k)===cid)})).sort((a,b)=>(b.c.cat==='Leader')-(a.c.cat==='Leader')||(a.c.cost??99)-(b.c.cost??99)||a.c.name.localeCompare(b.c.name)),s=OWN.sum(l);
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('owTitle'))}</div><div class="sub">${esc(l.name)} · ${esc(W('owOf',s.have,s.of))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body"><div class="lib-foot">${p.all&&OWN._was!=null?`<button class="btn dark" data-owdo="undo">${esc(W('undo'))}</button>`:`<button class="btn dark" data-owdo="all" ${rows.some(r=>OWN.of(r.c.id)<r.n)?'':'disabled'}>${esc(W('owAll'))}</button>`}</div>
    <div class="lib-col">${rows.map(({c,n,art})=>`<div class="lib-row dark lib-card ls-row"><span class="ph ls-pic">${picImg(art)}</span><div class="lib-mid"><b>${esc(c.name)}</b><span class="sub">${esc(c.id)} · ${esc(W('owShort',Math.min(n,OWN.of(c.id)),n))}</span></div>${OWN.stepper(c.id)}</div>`).join('')}</div>
    <p class="sub">${esc(W('owHint'))}</p></div>`;
};
SCREENS.owned.popup=true;
document.addEventListener('click',e=>{const t=e.target.closest('[data-owdo]'),top=(nav.cur().pops||[]).slice(-1)[0];if(!t||!top||top.name!=='owned')return;e.preventDefault();
  if(t.dataset.owdo==='all'){OWN.allOf(LIB.byId(top.params.id));return nav.update({all:1})}OWN.undo();nav.update({all:0})});
