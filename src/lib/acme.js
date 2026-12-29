/* The top card on your account page, from the signed-off mockup: who you are, "synced just now", sign out.
   Signed out, it's the Google button. Signing out asks what to do with the decks on this device; decks from another
   account are never mixed in without asking. */
const GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
const ACME=p=>{
  if(TESTV.on)return TESTV.card(p);
  const say=AUTH.msg?`<p class="ac-ask" role="status" id="ac-msg">${esc(W(AUTH.msg))}</p>`:'',b=(k,w,c='dark')=>`<button class="btn ${c}" data-acdo="${k}">${esc(W(w))}</button>`;
  if(!AUTH.on())return `<div class="card dark ac-card"><div class="ac-me">${ICON.user}<span><b>${esc(W('acHere'))}</b><span class="sub">${esc(W('acHereSub'))}</span></span></div>${say}
    <button class="ac-g" data-acdo="in" ${AUTH.busy?'disabled':''}>${GLOGO}<span>${esc(W(AUTH.busy?'siBusy':'siGo'))}</span></button></div>`;
  const n=AUTH.name(),more=SYNC.other()?`<p class="ac-ask">${esc(W('moAsk'))} <span class="sub">${esc(W('moWhy'))}</span></p><div class="ac-btns">${b('mix','moMix','accent')}${b('not','moNot')}</div>`
    :p.out?`<p class="ac-ask">${esc(W(SYNC.safe()?'soAsk':'soNotYet'))}</p><div class="ac-btns">${SYNC.safe()?b('keep','soKeep','accent')+b('take','soTake'):b('keep','siOut','accent')}${b('stay','soStay')}</div>`:'';
  return `<div class="card dark ac-card"><div class="ac-me"><span class="ac-pic accent">${esc([...n][0]||'')}</span><span>${p.nm?`<input class="lib-input" id="ac-name" maxlength="24" value="${esc(n)}" aria-label="${esc(W('acName'))}">`:`<button class="ac-nm" data-acdo="name" aria-label="${esc(n+', '+W('acRename'))}"><b>${esc(n)}</b></button>`}<span class="sub" id="ac-sync" role="status">${esc(SYNC.other()?AUTH.cur().user.email:SYNC.words())}</span></span>${p.out||SYNC.other()&&!p.out?SYNC.other()?b('keep','siOut'):'':b('out','siOut')}</div>${more}</div>`};
(()=>{
  const here=()=>{const s=nav.cur();return s.name==='account'&&!(s.pops||[]).length?s.params||{}:null};
  document.addEventListener('click',e=>{const x=e.target.closest('[data-acdo]');if(!x||!here())return;e.preventDefault();const k=x.dataset.acdo;
    if(k==='in'){AUTH.msg='';x.disabled=true;return AUTH.go().catch(()=>{AUTH.msg='siFailed';nav.redraw()})}
    if(k==='name'){nav.update({nm:1});const i=document.getElementById('ac-name');if(i){i.focus();i.select()}return}
    if(k==='out'){nav.update({out:1,nm:0});return void SYNC.run().then(()=>{if((here()||{}).out)nav.redraw()})}
    if(k==='stay')return nav.update({out:0});
    if(k==='mix'||k==='not'){SYNC.settle(k==='mix');return nav.redraw()}
    if(k==='take'){if(!SYNC.safe())return nav.redraw();AUTH.out();SYNC.empty();return nav.update({out:0})}
    AUTH.out();nav.update({out:0})});
  const done=()=>{const i=document.getElementById('ac-name');if(!i||!here())return;const v=i.value.trim();if(v&&v!==AUTH.name()){const s=store.get();s.profile={...s.profile,name:v};store.save()}nav.update({nm:0})};
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ac-name')e.target.blur()});
  document.addEventListener('focusout',e=>{if(e.target.id==='ac-name')done()});
})();
