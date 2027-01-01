/* The test version's own saved data. It only ever READS the real site's decks, lists and theme photos, to make a copy the
   first time you open it (and when you ask for a fresh copy). It never writes to them. The sign-in is
   the real site's, but "your account" here is a practice one kept on this device (db below), so nothing you try can reach your
   real decks or the ones in your real account. On the real site none of this runs. */
const TESTV={
  on:!!window.TESTVER,
  begin(){if(TESTV.on&&localStorage.getItem(CONFIG.keys.state)===null)TESTV.copy()},
  copy(){const real=localStorage.getItem(REALKEYS.state);let s={};try{s=JSON.parse(real)||{}}catch(e){}
    for(const k of Object.keys(localStorage))if(k.startsWith(CONFIG.keys.photo))localStorage.removeItem(k);
    localStorage.setItem(CONFIG.keys.state,JSON.stringify(s));store._s=null;THEME.undo();
    for(const t of (s.themes||{}).mine||[])for(const x of THEME.pics(t)){const ph=localStorage.getItem(REALKEYS.photo+x.id);if(ph)PHOTO.keep(x.id,ph)}},
  /* what the test version is, under the card that says who you are (acme.js) */
  card(p){const b=(k,w,c)=>`<button class="btn ${c}" data-testv="${k}">${esc(W(w))}</button>`;
    return `<div class="card dark ac-card" id="tv-card"><div class="ac-me"><span><b>${esc(W('tvTitle'))}</b><span class="sub">${esc(W('tvSub'))}</span></span></div>
    ${p.tv?`<p class="ac-ask">${esc(W('tvAsk'))}</p><div class="ac-btns">${b('yes','tvYes','accent')}${b('no','tvNo','dark')}</div>`:`<div class="ac-btns">${b('ask','tvFresh','dark')}</div>`}</div>`},
  /* a practice account, so logging in and out can be tried for real without your real decks being anywhere near it. It answers
     the way the site's database does (sync.js can't tell the difference) but lives on this device, one box per account */
  _db:null,
  box(){return TESTV._db||(TESTV._db=new Promise((ok,no)=>{const r=indexedDB.open('skypiedia2.test.account',1);r.onupgradeneeded=()=>r.result.createObjectStore('box');r.onsuccess=()=>ok(r.result);r.onerror=()=>{TESTV._db=null;no(r.error)}}))},
  async put(k,f){const d=await TESTV.box();return new Promise((ok,no)=>{const t=d.transaction('box','readwrite'),s=t.objectStore('box'),g=s.get(k);let out;g.onsuccess=()=>{const r=f(g.result);out=r.out;if('set' in r)r.set===null?s.delete(k):s.put(r.set,k)};t.oncomplete=()=>ok(out);t.onerror=t.onabort=()=>no(t.error)})},
  async db(path,o={}){if(!navigator.onLine)throw new Error('offline');const u=new URL(path,'https://x.invalid'),eq=k=>(u.searchParams.get(k)||'').replace('eq.',''),m=o.method||'GET',me=AUTH.uid(),b=o.body;if(!me)throw new Error('signed out');
    if(u.pathname==='/states')return TESTV.put(me,row=>m==='GET'?{out:row?[row]:[]}:m==='POST'?row?{out:null}:{out:[{v:b.v}],set:{data:b.data,v:b.v}}:row&&row.v===+eq('v')?{out:[{v:b.v}],set:{data:b.data,v:b.v}}:{out:[]});
    return TESTV.put(me+'|'+(b&&b.theme||eq('theme')),row=>m==='GET'?{out:row?[row]:[]}:{out:[],set:m==='DELETE'?null:{stamp:b.stamp,data:b.data}})},
};
if(TESTV.on)document.addEventListener('click',e=>{const x=e.target.closest('[data-testv]');if(!x)return;e.preventDefault();const k=x.dataset.testv;
  if(k==='yes'){TESTV.copy();THEME.apply();SYNC.soon()}nav.update({tv:k==='ask'?1:0})});
