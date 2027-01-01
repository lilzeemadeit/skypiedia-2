/* The pop-up that brings over what you made in the test version (lib/fromtest.js). Everything is ticked to start with; tap a row to
   leave it out. */
SCREENS.fromtest=p=>{
  const xs=FROMT.items(),off=p.off||[],n=xs.filter(x=>!off.includes(x.id)).length;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('fvTitle'))}</div><div class="sub">${esc(W(p.left?'fvDone':'fvSub'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">${p.left&&p.left.length?`<p class="ac-ask" role="status">${esc(W('fvFull',p.left.join(', ')))}</p>`:''}
    <div class="lib-col">${xs.map(x=>{const on=!off.includes(x.id);return `<button class="lib-row dark lib-card fv-row" role="checkbox" aria-checked="${on}" data-fvrow="${esc(x.id)}"><span class="lib-mid"><b>${esc(x.name)}</b><span class="sub">${esc(x.sub)}</span></span><span class="fv-on${on?' on':''}" aria-hidden="true">${on?'✓':''}</span></button>`}).join('')||`<p class="sub lib-empty">${esc(W('fvNone'))}</p>`}</div></div>
  <div class="lib-foot">${xs.length&&!p.left?`<button class="btn dark" data-fvno>${esc(W('fvNo'))}</button><button class="btn accent" data-fvyes ${n?'':'disabled'}>${esc(W('fvYes',n))}</button>`:`<button class="btn accent" data-close>${esc(W('done'))}</button>`}</div>`;
};
SCREENS.fromtest.popup=true;
document.addEventListener('click',e=>{const x=e.target.closest('[data-fvrow],[data-fvyes],[data-fvno]');if(!x)return;e.preventDefault();
  const p=(nav.cur().pops||[]).slice(-1)[0].params||{},off=p.off||[],id=x.dataset.fvrow;
  if(id)return nav.update({off:off.includes(id)?off.filter(y=>y!==id):[...off,id],left:null});
  if('fvno' in x.dataset){FROMT.note({off:1});return nav.close()}
  const left=FROMT.bring(FROMT.items().map(y=>y.id).filter(y=>!off.includes(y)));if(left.length)nav.update({left});else nav.close()});
