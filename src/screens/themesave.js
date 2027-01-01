/* Leaving the themes page with changes you haven't saved: this asks what to do with them. × , back or a tap outside keeps you editing.
   p.next = where you were going: {back: how many steps} · {go:[screen, params]} · {use: theme id} · {new:1}. */
SCREENS.themesave=p=>`<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('tsTitle',THEME.name(THEME.saved())))}</div><span class="sub">${esc(W(THEME.locked(THEME.saved())?'tsLock':THEME.saved().net?'svNet':'tsSub'))}</span></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="ts-body">${SAVEBAR.html(p,1)}${p.full||p.rep?'':`<button class="btn dark" data-sv="drop">${esc(W('tsDrop'))}</button><button class="th-undo" data-close>${esc(W('tsStay'))}</button>`}</div>`;
SCREENS.themesave.popup=true;
(()=>{
  const go=n=>{const c=nav.cur();
    if(n.back)return history.go(-(n.back+1));
    if(n.go){nav.replace({name:n.go[0],params:n.go[1]||{},pops:[],depth:c.depth});const d=SCREENS[n.go[0]];if(d&&d.opened)d.opened();return}
    let to={msg:'',del:''};if(n.use)THEME.use(n.use);else if(THEME.copy(THEME.cur(),W('thMine',THEME.mine().length+1)))to.open='name';else to={msg:'thFull'};
    nav.carry({'screen:themes':{...c.params,...to}},'themesave');nav.close()};
  document.addEventListener('click',e=>{const x=e.target.closest('.ts-body [data-sv]');if(!x)return;e.preventDefault();const p=nav.cur().pops.slice(-1)[0].params,k=x.dataset.sv;
    if(k==='drop'){THEME.undo();THEME.apply();SAVEBAR.st={};return go(p.next)}
    const r=SAVEBAR.act(k,x.dataset.v);if(r.ok){SAVEBAR.st={};return go(p.next)}nav.update({msg:'',full:0,rep:'',...r})});
})();
