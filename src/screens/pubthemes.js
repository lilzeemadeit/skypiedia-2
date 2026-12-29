/* Themes for everyone (admin): what people can pick from, and which one new people see first. ⋯ opens a theme's choices;
   taking one down always asks first. The saving is in lib/pubthemes.js. */
SCREENS.pubthemes=p=>{
  const def=PUB.def(),b=(k,w,c='')=>`<button data-pu="${k}" class="${c}">${esc(W(w))}</button>`;
  const pic=x=>{const ph=THEME.photo(x);return `<i class="pu-pic" style="background:${ph?`url(${ph}) ${x.px??50}% ${x.py??50}%/cover`:THEME.colors(x).vars['--bg']}"></i>`};
  const row=x=>{const open=p.id===x.id;return `<div class="pu-row" data-puid="${x.id}">${pic(x)}<div class="pu-mid">${open&&p.nm?`<input class="lib-input" id="pu-name" maxlength="30" value="${esc(x.name)}" aria-label="${esc(W('thName'))}">`:`<b>${esc(THEME.name(x))}</b>`}<span class="sub">${esc(W(x.id===def?'puDef':'puAll'))}</span>
      ${open?p.ask?`<span>${esc(W('puAsk',THEME.name(x)))}</span><span class="pu-acts">${b('yes','puYes','ls-danger')}${b('no','thDelNo')}</span>`:`<span class="pu-acts">${b('edit','puEdit')}${x.pub?b('name','puName'):''}${x.id===def?'':b('def','puSet')}${THEME.pub().length>1?b('down','puDown'):''}</span>`:''}</div>
      <button class="round dark ls-more" data-pu="open" aria-label="${esc(W('menu'))}" aria-expanded="${open}">⋯</button></div>`};
  const off=THEME.READY.filter(x=>!THEME.pub().includes(x)),mine=THEME.mine();
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('adPub'))}</div><span class="sub">${esc(W('puSub'))}</span></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body"><div class="card dark pu-list">${THEME.pub().map(row).join('')}</div>
    ${off.length?`<div class="th-label">${esc(W('puOff'))}</div><div class="card dark pu-list">${off.map(x=>`<div class="pu-row" data-puid="${x.id}">${pic(x)}<div class="pu-mid"><b>${esc(THEME.name(x))}</b></div><span class="pu-acts">${b('back','puBack')}</span></div>`).join('')}</div>`:''}
    <p class="sub th-note">${esc(W('puNote'))}</p>${p.msg?`<p class="th-tip" role="status">${esc(W(p.msg))}</p>`:''}
    ${p.up&&mine.length?`<div class="th-label">${esc(W('puWhich'))}</div><div class="card dark pu-list">${mine.map(x=>`<button class="pu-row" data-puup="${x.id}">${pic(x)}<b class="pu-mid">${esc(x.name)}</b><span>+</span></button>`).join('')}</div>`:`<button class="btn accent cp-use" data-pu="up">${esc(W('puUp'))}</button>`}</div>`;
};
SCREENS.pubthemes.popup=true;
(()=>{
  const top=()=>{const t=(nav.cur().pops||[]).slice(-1)[0];return t&&t.name==='pubthemes'?t.params:null};
  document.addEventListener('click',e=>{const p=top(),x=e.target.closest('[data-pu],[data-puup]');if(!p||!x)return;e.preventDefault();
    const r=x.closest('[data-puid]'),id=r&&r.dataset.puid,set=o=>nav.update({ask:0,nm:0,msg:'',...o});
    if(x.dataset.puup)return set({up:0,msg:PUB.up(THEME.byId(x.dataset.puup))?'':'thNoRoom'});
    switch(x.dataset.pu){
      case 'open':return set({id:p.id===id?'':id});
      case 'edit':THEME.use(id);return nav.closeAll();
      case 'name':set({nm:1});{const i=document.getElementById('pu-name');i.focus();i.select()}return;
      case 'def':PUB.setDef(id);return set({id:''});
      case 'down':return set({ask:1});
      case 'no':return set({});
      case 'yes':PUB.down(id);return set({id:''});
      case 'back':PUB.back(id);return set({});
      case 'up':return set(THEME.mine().length?{up:1}:{msg:'puNone'})}});
  const done=()=>{const i=document.getElementById('pu-name');if(!i||!top())return;PUB.rename(i.closest('[data-puid]').dataset.puid,i.value.trim());nav.update({nm:0})};
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='pu-name')e.target.blur()});
  document.addEventListener('focusout',e=>{if(e.target.id==='pu-name')done()});
})();
