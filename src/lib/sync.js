/* Saving to your account and back (needs a sign-in, auth.js). Everything in store except which boxes you left open (ui) is
   one row in the "states" table; theme photos are in "photos". Each save counts up (v), and a save only goes through if
   nobody saved in between; if someone did, both sets of changes are put together (merge.js) and saved again.
   CONFIG.keys.synced keeps how things were when this device and the account last matched: {user, v, data, photos}.
   Happens a moment after each change, when the app opens, when you come back to it, and when the internet comes back. */
const SYNC={
  state:'',at:0,_t:0,_on:false,_more:false,
  copy(x){return JSON.parse(JSON.stringify(x))},
  mine(){const {ui,...d}=store.get();return SYNC.copy(d)},
  base(){let b=null;try{if(localStorage.getItem(CONFIG.keys.state)!==null)b=JSON.parse(localStorage.getItem(CONFIG.keys.synced))}catch(e){}return b},
  /* the decks here aren't this account's yet: ask before mixing them in (account page). 'theirs' = somebody else's account, with
     changes that never reached it; 'here' = made on this device while nobody was signed in */
  other(){if(!AUTH.on())return '';const b=SYNC.base();return b?b.user!==AUTH.uid()?'theirs':'':AUTH.cur().fresh&&SYNC.any()?'here':''},
  any(){const s=store.get();return !!((s.lists||[]).length||((s.themes||{}).mine||[]).length)},
  /* just back from Google. Another account's decks that are all safe in that account simply make room (Z, 2027-01-01: each account
     only sees its own) */
  arrived(){const b=SYNC.base();if(b&&b.user!==AUTH.uid()&&(!SYNC.any()||SYNC.clean(b)))SYNC.empty()},
  keep(b){try{localStorage.setItem(CONFIG.keys.synced,JSON.stringify(b))}catch(e){localStorage.removeItem(CONFIG.keys.synced)}},
  say(s){SYNC.state=s;if(s==='ok')SYNC.at=Date.now();const el=document.getElementById('ac-sync');if(el)el.textContent=SYNC.words()},
  words(){return W(SYNC.state==='ok'?'syOk':SYNC.state==='off'?'syOff':'syNow')},
  async db(path,o={}){if(TESTV.on&&/^(states|photos)\b/.test(path))return TESTV.db(path,o);const k=await AUTH.token();if(!k)throw new Error('signed out');
    const r=await fetch(`${CONFIG.supabaseUrl}/rest/v1/${path}`,{method:o.method||'GET',headers:{apikey:CONFIG.supabaseKey,Authorization:'Bearer '+k,...(o.body?{'Content-Type':'application/json',Prefer:o.prefer||'return=representation'}:{})},body:o.body&&JSON.stringify(o.body)});
    if(r.status===409)return null;if(!r.ok)throw new Error('db '+r.status);return r.status===204||r.status===201&&o.prefer?[]:r.json()},
  soon(){if(!AUTH.on()||SYNC.other())return;clearTimeout(SYNC._t);SYNC._t=setTimeout(SYNC.run,2000);SYNC._wait=true},
  async run(){
    clearTimeout(SYNC._t);SYNC._wait=false;if(!AUTH.on()||SYNC.other())return;if(SYNC._on){SYNC._more=true;return}
    SYNC._on=true;SYNC.say('now');
    try{await SYNC.once();SYNC.say('ok');await SYNC.photos().catch(()=>{})}catch(e){SYNC.say('off');if(!AUTH.on())nav.redraw()}
    SYNC._on=false;if(SYNC._more){SYNC._more=false;SYNC.soon()}},
  async once(){
    const uid=AUTH.uid(),me='user_id=eq.'+uid;
    for(let i=0;i<6;i++){
      const b=SYNC.base(),mine=SYNC.mine(),[top]=await SYNC.db(`states?select=v&${me}`);
      const row=!top?null:b&&b.v===top.v?{v:b.v,data:b.data}:(await SYNC.db(`states?select=v,data&${me}`))[0];
      const all=row?MERGE.three(b?b.data:{},mine,row.data,b?'mine':'theirs'):mine;let v=row?row.v:0;
      if(!row||!MERGE.same(all,row.data)){
        const saved=await (row?SYNC.db(`states?${me}&v=eq.${v}&select=v`,{method:'PATCH',body:{data:all,v:v+1}}):SYNC.db('states?select=v',{method:'POST',body:{user_id:uid,data:all,v:1}}));
        if(!saved||!saved.length)continue;v++}
      if(AUTH.uid()!==uid)return;
      /* you may have changed something while that was on its way: that stays, and goes up next */
      const now=SYNC.mine(),next=MERGE.three(mine,now,all,'mine'),photos={...(b&&b.photos)},had=((now.themes||{}).mine||[]);
      /* a theme's photo that was picked on another device: fetch it, never send this device's old one (-1) */
      const hadPics=had.flatMap(THEME.pics);((next.themes||{}).mine||[]).flatMap(THEME.pics).forEach(t=>{const o=hadPics.find(x=>x.id===t.id);if(!o||o.photo!==t.photo)photos[t.id]=-1});
      SYNC.keep({user:uid,v,data:all,photos});AUTH.settled();
      /* an account with nothing in it yet still counts as matched (base() needs the box to be there) */
      if(localStorage.getItem(CONFIG.keys.state)===null)store.write();
      if(!MERGE.same(now,next))SYNC.put(next);if(!MERGE.same(next,all))SYNC._more=true;
      return}
    throw new Error('busy')},
  /* what came from the account shows right away, but never while you're typing */
  put(d){const s=store.get(),ui=s.ui;MERGE.into(s,ui?{...SYNC.copy(d),ui}:SYNC.copy(d));store.write();THEME.apply();SYNC.show()},
  /* redraw, once you're done typing */
  show(){const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
    if(!typing())return nav.redraw();document.addEventListener('focusout',()=>setTimeout(()=>{if(!typing())nav.redraw()},50),{once:true})},
  /* theme photos: up when you pick one here, down when it was picked on another device */
  async photos(){
    const b=SYNC.base();if(!b)return;const uid=b.user,me='user_id=eq.'+uid,done={...b.photos},ts=THEME.mine().flatMap(THEME.pics);let got=0;
    for(const t of ts){if(done[t.id]===t.photo)continue;const here=THEME.here(t.id),[c]=await SYNC.db(`photos?select=stamp&${me}&theme=eq.${t.id}`);
      if(c&&c.stamp===t.photo){const [r]=await SYNC.db(`photos?select=data&${me}&theme=eq.${t.id}`);if(r&&PHOTO.keep(t.id,r.data)){done[t.id]=t.photo;got=1}}
      else if(here&&done[t.id]!==-1){await SYNC.db('photos?on_conflict=user_id,theme',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:{user_id:uid,theme:t.id,stamp:t.photo,data:here}});done[t.id]=t.photo}}
    for(const id of Object.keys(done))if(!ts.some(t=>t.id===id)){await SYNC.db(`photos?${me}&theme=eq.${id}`,{method:'DELETE',body:{},prefer:'return=minimal'});delete done[id]}
    const n=SYNC.base();if(n&&n.user===uid)SYNC.keep({...n,photos:done});if(got)THEME.apply()},
  /* decks from another account are here. mix: add them to this one. else: put them aside (kept, never deleted) and open this account's */
  settle(mix){if(!mix){const k=SYNC.other()==='here'?CONFIG.keys.local:CONFIG.keys.before,old=localStorage.getItem(k);if(old)localStorage.setItem(k+'.'+Date.now(),old);
      localStorage.setItem(k,localStorage.getItem(CONFIG.keys.state)||'{}');MERGE.into(store.get(),{});store.write()}
    AUTH.settled();localStorage.removeItem(CONFIG.keys.synced);THEME.apply();SYNC.run()},
  /* everything here is also in the account */
  safe(){const b=SYNC.base();return !!b&&b.user===AUTH.uid()&&SYNC.clean(b)},
  clean(b){return MERGE.same(b.data,SYNC.mine())&&THEME.mine().flatMap(THEME.pics).every(t=>(b.photos||{})[t.id]===t.photo)},
  /* save now and make sure of it. false = something didn't get there, so nothing may be taken off this device */
  leaving:0,
  async sure(){SYNC.leaving=1;try{return await SYNC._sure()}finally{SYNC.leaving=0}},
  async _sure(){for(let i=0;i<8;i++){if(!SYNC._on)await SYNC.run();if(SYNC.safe())return true;if(SYNC.state==='off'||SYNC.other())return false;await new Promise(r=>setTimeout(r,250))}return false},
  /* log out (Z, 2027-01-01): this device is cleared, only ever after safe(). Decks you made here while logged out come back */
  leave(){if(!SYNC.safe())return false;AUTH.out();SYNC.empty();
    const l=localStorage.getItem(CONFIG.keys.local);if(l){localStorage.setItem(CONFIG.keys.state,l);localStorage.removeItem(CONFIG.keys.local);store._s=null;THEME.apply()}return true},
  empty(){clearTimeout(SYNC._t);SYNC.state='';THEME.undo();THEME.mine().forEach(t=>THEME._drop(t.id));MERGE.into(store.get(),{});localStorage.removeItem(CONFIG.keys.state);localStorage.removeItem(CONFIG.keys.synced);if(TESTV.on)store.write();THEME.apply()},
  start(){SYNC.run();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'||SYNC._wait)SYNC.run()});addEventListener('online',()=>SYNC.run())},
};
