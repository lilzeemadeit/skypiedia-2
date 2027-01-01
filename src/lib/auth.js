/* Signing in with Google (Z's pick, 2026-12-28), through the site's own database service (Supabase). Optional: without it
   everything stays on this device. Google sends you back here with a one-time code, which only the device that asked can
   swap for a sign-in (PKCE). The sign-in is kept under CONFIG.keys.auth and renewed by itself.
   What gets saved to the account is in sync.js. */
const AUTH={
  _get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
  /* {access, refresh, until, user:{id, email, name}} */
  cur(){return AUTH._get(CONFIG.keys.auth)},
  on(){return !!AUTH.cur()},
  uid(){const a=AUTH.cur();return a&&a.user.id},
  name(){const a=AUTH.cur(),s=store.get();return a?(s.profile&&s.profile.name)||a.user.name:''},
  msg:'',busy:false,
  here(){return location.origin+location.pathname.replace(/index\.html$/,'')},
  async go(){
    const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const v=b64(crypto.getRandomValues(new Uint8Array(48))),c=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
    localStorage.setItem(CONFIG.keys.authv,v);
    location.assign(`${CONFIG.supabaseUrl}/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=${encodeURIComponent(AUTH.here())}&code_challenge=${c}&code_challenge_method=s256`)},
  /* back from Google: opens your account page (with nothing behind it, so the back arrow goes home, not to Google) and finishes signing in */
  back(){
    const q=new URLSearchParams(location.search),h=new URLSearchParams(location.hash.slice(1)),code=q.get('code'),bad=q.get('error')||h.get('error');if(!code&&!bad)return null;
    history.replaceState({name:'account',params:{},pops:[],depth:0},'',location.pathname);
    let v=null;try{v=localStorage.getItem(CONFIG.keys.authv);localStorage.removeItem(CONFIG.keys.authv)}catch(e){}
    if(bad||!v){AUTH.msg=AUTH.on()?'':bad==='access_denied'?'siStopped':'siFailed';return null}
    AUTH.busy=true;
    return AUTH.ask('token?grant_type=pkce',{auth_code:code,code_verifier:v}).then(j=>{AUTH.keep(j,1);SYNC.arrived()},()=>{AUTH.msg='siFailed'}).then(()=>{AUTH.busy=false;nav.redraw()})},
  async ask(path,body,token){const r=await fetch(`${CONFIG.supabaseUrl}/auth/v1/${path}`,{method:'POST',headers:{apikey:CONFIG.supabaseKey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
    if(!r.ok){const e=new Error('auth '+r.status);e.status=r.status;throw e}return r.status===204?null:r.json()},
  /* fresh: you've just signed in, so decks already on this device may still need a yes before they join your account (sync.js) */
  keep(j,fresh=(AUTH.cur()||{}).fresh){const u=j.user,m=u.user_metadata||{},full=m.full_name||m.name||(u.email||'').split('@')[0];
    localStorage.setItem(CONFIG.keys.auth,JSON.stringify({access:j.access_token,refresh:j.refresh_token,until:Date.now()+j.expires_in*1000,user:{id:u.id,email:u.email,name:full.trim().split(/\s+/)[0]},...(fresh?{fresh:1}:{})}))},
  settled(){const a=AUTH.cur();if(a&&a.fresh){delete a.fresh;localStorage.setItem(CONFIG.keys.auth,JSON.stringify(a))}},
  /* a working key for the database, renewed when it's about to run out (one tab at a time) */
  async token(){const fresh=a=>a&&a.until-Date.now()>60000;let a=AUTH.cur();if(!a)return null;if(fresh(a))return a.access;
    const renew=async()=>{a=AUTH.cur();if(!a)return null;if(fresh(a))return a.access;
      try{AUTH.keep(await AUTH.ask('token?grant_type=refresh_token',{refresh_token:a.refresh}))}
      catch(e){if(e.status>=400&&e.status<500&&e.status!==429){localStorage.removeItem(CONFIG.keys.auth);AUTH.msg='siAgain'}throw e}
      return AUTH.cur().access};
    return navigator.locks?navigator.locks.request(CONFIG.keys.auth,renew):renew()},
  out(){const a=AUTH.cur();localStorage.removeItem(CONFIG.keys.auth);AUTH.msg='';if(a)AUTH.ask('logout?scope=local',{},a.access).catch(()=>{})},
};
