/* Newer-version check. Phones can keep an old copy of the page for a while after we put out a new one.
   On start (and when you come back to the tab) we ask the site which version is newest, never from the cache;
   if it's newer than this page, we reload once to get it. Reloading keeps your place (open pop-ups, picked art).
   We only try once per version, so a slow-to-update server can never cause a reload loop. */
const FRESH={
  check(){
    fetch(CONFIG.versionUrl+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
      if(!j||!j.v||j.v===window.VER)return;
      if(sessionStorage.getItem(CONFIG.keys.fresh)===j.v)return;
      sessionStorage.setItem(CONFIG.keys.fresh,j.v);location.reload();
    }).catch(()=>{});
  },
  start(){this.check();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')this.check()})},
};
