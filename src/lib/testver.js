/* The test version's own saved data. It only ever READS the real site's decks, lists and theme photos, to make a copy the
   first time you open it (and when you ask for a fresh copy). It never writes to them. You can be signed in
   (the same sign-in as the real site), but only so the admin can change themes for everyone: syncing is off (sync.js),
   so nothing you try here can reach your real decks or the ones in your account. On the real site none of this runs. */
const TESTV={
  on:!!window.TESTVER,
  begin(){if(TESTV.on&&localStorage.getItem(CONFIG.keys.state)===null)TESTV.copy()},
  copy(){const real=localStorage.getItem(REALKEYS.state);let s={};try{s=JSON.parse(real)||{}}catch(e){}
    for(const k of Object.keys(localStorage))if(k.startsWith(CONFIG.keys.photo))localStorage.removeItem(k);
    localStorage.setItem(CONFIG.keys.state,JSON.stringify(s));store._s=null;THEME.undo();
    for(const t of (s.themes||{}).mine||[])for(const x of THEME.pics(t)){const ph=localStorage.getItem(REALKEYS.photo+x.id);if(ph)PHOTO.keep(x.id,ph)}},
  /* the top of the account page: who's signed in (with the email, since you can have several), then what the test version is */
  card(p){const b=(k,w,c)=>`<button class="btn ${c}" data-testv="${k}">${esc(W(w))}</button>`,a=AUTH.cur(),n=AUTH.name(),go=`data-acdo="in" ${AUTH.busy?'disabled':''}`;
    const msg=AUTH.msg?`<p class="ac-ask" role="status" id="ac-msg">${esc(W(AUTH.msg))}</p>`:'';
    return `<div class="card dark ac-card" id="tv-in">${a?`<div class="ac-me"><span class="ac-pic accent">${esc([...n][0]||'')}</span><span><b>${esc(W('tvIn',n))}</b><span class="sub tv-mail">${esc([a.user.email,PUB.admin()?W('tvAdmin'):''].filter(Boolean).join(' · '))}</span></span></div>${msg}
      ${p.tvout?`<p class="ac-ask">${esc(W('tvOutAsk'))}</p><div class="ac-btns">${b('outyes','siOut','accent')}${b('no','soStay','dark')}</div>`:`<div class="ac-btns"><button class="btn dark" ${go}>${esc(W(AUTH.busy?'siBusy':'tvSwitch'))}</button>${b('out','siOut','dark')}</div>`}`
      :`<div class="ac-me">${ICON.user}<span><b>${esc(W('tvOut'))}</b><span class="sub">${esc(W('tvWhy'))}</span></span></div>${msg}<button class="ac-g" ${go}>${GLOGO}<span>${esc(W(AUTH.busy?'siBusy':'siGo'))}</span></button>`}</div>
    <div class="card dark ac-card" id="tv-card"><div class="ac-me"><span><b>${esc(W('tvTitle'))}</b><span class="sub">${esc(W('tvSub'))}</span></span></div>
    ${p.tv?`<p class="ac-ask">${esc(W('tvAsk'))}</p><div class="ac-btns">${b('yes','tvYes','accent')}${b('no','tvNo','dark')}</div>`:`<div class="ac-btns">${b('ask','tvFresh','dark')}</div>`}</div>`},
};
if(TESTV.on)document.addEventListener('click',e=>{const x=e.target.closest('[data-testv]');if(!x)return;e.preventDefault();const k=x.dataset.testv;
  if(k==='yes'){TESTV.copy();THEME.apply()}if(k==='outyes')AUTH.out();nav.update({tv:k==='ask'?1:0,tvout:k==='out'?1:0})});
