/* The top card on your account page: who you are (name and email), "synced just now", switch account, log out.
   Signed out, it's the Google button. Logging out (Z, 2027-01-01) saves to your account first, then clears this device, so the next
   person doesn't see your decks; if anything didn't get there, nothing is cleared and it says so. Decks made here while logged out,
   or left by another account, are never mixed in without asking. */
const GLOGO='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
const ACME=p=>{
  const say=AUTH.msg?`<p class="ac-ask" role="status" id="ac-msg">${esc(W(AUTH.msg))}</p>`:'',b=(k,w,c='dark')=>`<button class="btn ${c}" data-acdo="${k}">${esc(W(w))}</button>`,test=TESTV.on?TESTV.card(p):'';
  if(!AUTH.on())return `<div class="card dark ac-card" id="ac-in"><div class="ac-me">${ICON.user}<span><b>${esc(W('acHere'))}</b><span class="sub">${esc(W('acHereSub'))}</span></span></div>${say}
    <button class="ac-g" data-acdo="in" ${AUTH.busy?'disabled':''}>${GLOGO}<span>${esc(W(AUTH.busy?'siBusy':'siGo'))}</span></button></div>${test}`;
  const n=AUTH.name(),o=SYNC.other(),ask=(w,btns,sub)=>`<p class="ac-ask">${esc(W(w))}${sub?` <span class="sub">${esc(W(sub))}</span>`:''}</p><div class="ac-btns">${btns}</div>`;
  const foot=o&&!p.out?ask(o==='here'?'meAsk':'moAsk',b('mix','moMix','accent')+b('not',o==='here'?'meNot':'moNot'),o==='here'?'meWhy':'moWhy')
    :p.out==='now'?!SYNC.leaving?'':`<p class="ac-ask" role="status">${esc(W('soSaving'))}</p>`
    :p.out==='ask'?ask(TESTV.on?'soAskTest':'soAsk',b('leave','siOut','accent')+b('stay','soStay'))
    :p.out?ask('soNotYet',b(p.out==='sw'?'switch':'out','soAgain','accent')+b('stay','soStay')):'';
  return `<div class="card dark ac-card" id="ac-in"><div class="ac-me"><span class="ac-pic accent">${esc([...n][0]||'')}</span><span><span class="sub">${esc(W('acIn'))}</span>${p.nm?`<input class="lib-input" id="ac-name" maxlength="24" value="${esc(n)}" aria-label="${esc(W('acName'))}">`:`<button class="ac-nm" data-acdo="name" aria-label="${esc(n+', '+W('acRename'))}"><b>${esc(n)}</b></button>`}<span class="sub ac-mail">${esc([AUTH.cur().user.email,PUB.admin()?W('acAdmin'):''].filter(Boolean).join(' · '))}</span>${o?'':`<span class="sub" id="ac-sync" role="status">${esc(SYNC.words())}</span>`}</span></div>${say}${foot||`<div class="ac-btns">${b('switch','acSwitch')}${b('out','siOut')}</div>`}</div>${test}`};
(()=>{
  const here=()=>{const s=nav.cur();return s.name==='account'&&!(s.pops||[]).length?s.params||{}:null};
  document.addEventListener('click',e=>{const x=e.target.closest('[data-acdo]');if(!x||!here())return;e.preventDefault();const k=x.dataset.acdo;
    if(k==='in'){AUTH.msg='';x.disabled=true;return AUTH.go().catch(()=>{AUTH.msg='siFailed';nav.redraw()})}
    if(k==='name'){nav.update({nm:1});const i=document.getElementById('ac-name');if(i){i.focus();i.select()}return}
    /* log out and switch account both save first. Only once every deck is in your account does this device let go of them */
    if(k==='out'||k==='switch'){AUTH.msg='';nav.update({out:'now',nm:0});return void SYNC.sure().then(ok=>{if((here()||{}).out!=='now')return;
      if(!ok)return nav.update({out:k==='out'?'no':'sw'});if(k==='out')return nav.update({out:'ask'});AUTH.go().catch(()=>{AUTH.msg='siFailed';nav.update({out:0})})})}
    if(k==='stay')return nav.update({out:0});
    if(k==='mix'||k==='not'){SYNC.settle(k==='mix');return nav.redraw()}
    if(k==='leave')return nav.update({out:SYNC.leave()?0:'no'})});
  const done=()=>{const i=document.getElementById('ac-name');if(!i||!here())return;const v=i.value.trim();if(v&&v!==AUTH.name()){const s=store.get();s.profile={...s.profile,name:v};store.save()}nav.update({nm:0})};
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ac-name')e.target.blur()});
  document.addEventListener('focusout',e=>{if(e.target.id==='ac-name')done()});
})();
