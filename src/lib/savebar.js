/* Saving a theme (Z, 2026-12-31): what you change shows right away but sticks only when you tap "save" or "save as new copy".
   The same choices sit in the bar on the themes page and in the pop-up that asks when you leave (screens/themesave.js).
   st = {msg: a word, full: 1 (pick one to replace), rep: id (sure?), done: what was just saved} */
const SAVEBAR={
  st:{},
  /* the buttons. Ready-made themes never change, so there it's always your own copy */
  html(st,leaving){const t=THEME.saved(),b=(k,w,c='dark',v='')=>`<button class="btn ${c}" data-sv="${k}" data-v="${v}">${esc(w)}</button>`,lock=THEME.locked(t),msg=st.msg?`<p class="th-tip" role="status" id="sv-msg">${esc(W(st.msg,THEME.MAX))}</p>`:'';
    if(st.rep){const r=THEME.byId(st.rep);return `<b>${esc(W('svRep',r?r.name:''))}</b><div class="ac-btns">${b('repyes',W('svRepYes'),'accent',st.rep)}${b('full',W('thDelNo'))}</div>`}
    if(st.full)return `<b>${esc(W('svFull',THEME.MAX))}</b><div class="sv-full">${THEME.mine().filter(x=>x.id!==t.id).map(x=>b('rep',x.name,'dark',x.id)).join('')}</div><button class="th-undo" data-sv="back">${esc(W('svBack'))}</button>`;
    return `${leaving?'':`<div class="sv-top"><b>${esc(W(lock?'svLock':t.net?'svNet':'svNot'))}</b><button class="th-undo" data-sv="undo">${esc(W('svUndo'))}</button></div>`}${msg}<div class="ac-btns">${lock?b('new',W('svMine'),'accent'):b('save',W(t.net?'svSaveNet':'svSave'),'accent')+b('new',W('svNew'))}</div>`},
  /* the bar, redrawn only when it has something else to say, so it never blinks while you slide */
  show(st){const el=document.getElementById('th-save');if(st)SAVEBAR.st=st;if(!el)return;const d=THEME.dirty();if(d&&SAVEBAR.st.done)SAVEBAR.st={};
    const h=d?SAVEBAR.html(SAVEBAR.st):SAVEBAR.st.done?`<b id="sv-done" role="status">✓ ${esc(W('svDone',SAVEBAR.st.done))}</b>`:'';if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}},
  /* one tap. Returns {ok:1} when it's saved, or what to show next */
  act(k,v){
    if(k==='save'||k==='new'){const m=k==='save'?THEME.save():THEME.saveNew(THEME.locked(THEME.saved())?W('thMyCopy',THEME.saved().name):'');return m==='thFull'?{full:1}:m?{msg:m}:{ok:1}}
    if(k==='rep')return {rep:v};if(k==='full')return {full:1};
    if(k==='repyes'){const m=THEME.swap(v);return m?{msg:m}:{ok:1}}
    return {}},
};
document.addEventListener('click',e=>{const x=e.target.closest('#th-save [data-sv]');if(!x)return;e.preventDefault();const k=x.dataset.sv;
  if(k==='undo'){THEME.undo();THEME.apply();SAVEBAR.st={};return nav.update({msg:'',del:''})}
  const r=SAVEBAR.act(k,x.dataset.v);SAVEBAR.st=r.ok?{done:THEME.saved().name}:r;if(r.ok)nav.update({msg:'',del:''});else SAVEBAR.show()});
