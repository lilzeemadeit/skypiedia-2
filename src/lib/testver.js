/* The test version's own saved data. It only ever READS the real site's decks, lists and theme photos, to make a copy the
   first time you open it (and when you ask for a fresh copy). It never writes to them. You can be signed in
   (the same sign-in as the real site), but only so the admin can change themes for everyone: syncing is off (sync.js),
   so nothing you try here can reach your real decks or the ones in your account. On the real site none of this runs. */
const TESTV={
  on:!!window.TESTVER,
  begin(){if(TESTV.on&&localStorage.getItem(CONFIG.keys.state)===null)TESTV.copy()},
  copy(){const real=localStorage.getItem(REALKEYS.state);let s={};try{s=JSON.parse(real)||{}}catch(e){}
    for(const k of Object.keys(localStorage))if(k.startsWith(CONFIG.keys.photo))localStorage.removeItem(k);
    localStorage.setItem(CONFIG.keys.state,JSON.stringify(s));store._s=null;
    for(const t of (s.themes||{}).mine||[])for(const x of THEME.pics(t)){const ph=localStorage.getItem(REALKEYS.photo+x.id);if(ph)PHOTO.keep(x.id,ph)}},
  /* the top card on the account page, in place of signing in */
  card(p){const b=(k,w,c)=>`<button class="btn ${c}" data-testv="${k}">${esc(W(w))}</button>`;
    return `<div class="card dark ac-card"><div class="ac-me">${ICON.user}<span><b>${esc(W('tvTitle'))}</b><span class="sub">${esc(W('tvSub'))}</span></span></div>
    ${AUTH.msg?`<p class="ac-ask" role="status" id="ac-msg">${esc(W(AUTH.msg))}</p>`:''}${AUTH.on()?`<p class="sub th-note" id="tv-in">${esc(W(PUB.admin()?'tvAdmin':'tvIn',AUTH.name()))}</p>`:`<p class="sub th-note">${esc(W('tvWhy'))}</p><button class="ac-g" data-acdo="in" ${AUTH.busy?'disabled':''}>${GLOGO}<span>${esc(W(AUTH.busy?'siBusy':'siGo'))}</span></button>`}
    ${p.tv?`<p class="ac-ask">${esc(W('tvAsk'))}</p><div class="ac-btns">${b('yes','tvYes','accent')}${b('no','tvNo','dark')}</div>`:`<div class="ac-btns">${b('ask','tvFresh','dark')}</div>`}</div>`},
};
if(TESTV.on)document.addEventListener('click',e=>{const x=e.target.closest('[data-testv]');if(!x)return;e.preventDefault();const k=x.dataset.testv;
  if(k==='yes'){TESTV.copy();THEME.apply()}nav.update({tv:k==='ask'?1:0})});
