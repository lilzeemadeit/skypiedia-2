/* Themes for everyone, and the one new people see first. Kept online so everybody can pick them (Z, 2026-12-31): anyone may
   read them, signed in or not; only the admin's account can change them, and the database itself enforces that
   (supabase/migrations/…themes_for_everyone.sql). Who the admin is gets set in the database, never here.
   Tables: public_themes {id, name, spec, photo, pop}, site_settings 'themes' {def: a theme's id, off: ready-made ones taken down}.
   This device keeps the last copy it saw (CONFIG.keys.pub = {def, off, add, got, admin}), so they also work with no internet.
   A theme's big pictures come down only when you use it; its small one (thumb) travels with it for the tiles.
   net = this theme is online. Ones put up before 2026-12-31 sit in store.pub and go online when the admin signs in. */
const PUB={
  _c:null,_mem:{},_asked:{},_dirty:new Map(),_busy:false,_t:0,_at:0,state:'',
  c(){if(!PUB._c){let c={};try{c=JSON.parse(localStorage.getItem(CONFIG.keys.pub))||{}}catch(e){}PUB._c={def:'',off:[],add:[],got:{},admin:'',...c}}return PUB._c},
  _keep(){try{localStorage.setItem(CONFIG.keys.pub,JSON.stringify(PUB.c()))}catch(e){}},
  _old(){return store.get().pub||{}},
  admin(){return !!PUB.c().admin&&PUB.c().admin===AUTH.uid()},
  added(){return [...PUB.c().add,...(PUB._old().add||[])]},
  list(){return [...THEME.READY.filter(t=>!PUB.c().off.includes(t.id)),...PUB.added()]},
  def(){const l=PUB.list();return (l.find(t=>t.id===PUB.c().def)||l[0]||THEME.READY[0]).id},

  /* ---- reading ---- */
  async _read(path){const r=await fetch(`${CONFIG.supabaseUrl}/rest/v1/${path}`,{headers:{apikey:CONFIG.supabaseKey}});if(!r.ok)throw new Error('themes '+r.status);return r.json()},
  /* only what a theme may hold, in the shape the app expects; anything else is left out */
  clean({id,name,spec:s}){const col=c=>/^#[0-9a-f]{6}$/i.test(c),cols=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(col),B=THEME.READY[0];
    if(!/^p[a-z0-9]{1,24}$/.test(id)||!s||!cols(s.bg,3)||!col(s.accent))return null;const t={...s,id,name:String(name),pub:true,net:true};delete t.ready;delete t.from;
    for(const k of ['glow','shade'])if(!col(t[k]))t[k]=B[k];if(!cols(t.hl,7))t.hl=HLSET;if(t.tint&&!col(t.tint))t.tint='';if(t.box&&!col(t.box.c))t.box=null;else if(t.box)t.box={c:t.box.c,k:+t.box.k||0};
    for(const k of ['tone','popTone'])if(!cols(t[k],5))t[k]=null;for(const k of ['px','py','zoom','dim','clear','pfade','psoft','photo','pop','ppx','ppy','psize'])if(t[k]!=null&&t[k]!==false)t[k]=+t[k]||0;
    if(t.popfit!=='small')t.popfit='fill';if(t.ppx==null||t.ppy==null)t.ppx=t.ppy=null;
    if(!['glass','solid','photo'].includes(t.look))t.look='glass';if(t.panel!=='light')t.panel='dark';if(t.word!=='formal')t.word='casual';if(!t.title||typeof t.title!=='object')t.title={k:'app'};if(!PUB.isPic(t.thumb))delete t.thumb;return t},
  isPic(x){return typeof x==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x)},
  async load(){
    if(PUB._dirty.size||PUB._busy)return;PUB._at=Date.now();
    const [rows,sets]=await Promise.all([PUB._read('public_themes?select=id,name,spec&order=created_at'),PUB._read('site_settings?select=value&key=eq.themes')]);
    if(PUB._dirty.size||PUB._busy)return;
    const c=PUB.c(),v=(sets[0]||{}).value||{},was=JSON.stringify([c.def,c.off,c.add]),add=rows.map(PUB.clean).filter(Boolean);
    const now=JSON.stringify([v.def||'',v.off||[],add]);PUB._set=!!sets.length;if(now===was)return;
    PUB._leave(c.add.filter(t=>!add.some(x=>x.id===t.id)));
    Object.assign(c,{def:v.def||'',off:v.off||[],add});PUB._keep();THEME.apply();SYNC.show()},
  /* the theme you use was taken down: it becomes one of yours when there's room */
  _leave(gone){const t=gone.find(x=>x.id===THEME._s().cur);if(t&&!THEME.copy(t,t.name)){THEME._s().cur=null;store.save()}gone.forEach(x=>PUB._forget(x.id))},
  _forget(id){for(const k of ['','pop']){delete PUB._mem[id+k];delete PUB.c().got[id+k]}THEME._drop(id)},
  /* a big picture (k: '' background, 'pop' pop-ups), or '' while it isn't here yet */
  pic(t,k){const v=k?t.pop:t.photo,id=t.id+k,m=PUB._mem[id];if(m&&m.v===v)return m.data;return PUB.c().got[id]===v?THEME.here(id):''},
  waiting(t){return !!t.net&&THEME.pics(t).some(x=>!PUB.pic(t,x.id.slice(t.id.length)))},
  /* get the pictures of the theme in use; only that one's stay on this device */
  async want(t){const key=t.id+'|'+t.photo+'|'+t.pop;if(!PUB.waiting(t)||PUB._asked[key])return;PUB._asked[key]=1;
    try{const [r]=await PUB._read(`public_themes?select=photo,pop&id=eq.${t.id}`);if(!r)return;
      for(const [k,v,d] of [['',t.photo,r.photo],['pop',t.pop,r.pop]])if(v&&PUB.isPic(d))PUB._mem[t.id+k]={v,data:d};
      if(THEME.cur().id!==t.id)return;PUB._store(t);THEME.apply()}catch(e){delete PUB._asked[key]}},
  _store(t){const c=PUB.c();for(const id of Object.keys(c.got))if(id!==t.id&&id!==t.id+'pop'){localStorage.removeItem(CONFIG.keys.photo+id);delete c.got[id]}
    for(const k of ['','pop']){const m=PUB._mem[t.id+k];if(m&&PHOTO.keep(t.id+k,m.data))c.got[t.id+k]=m.v}PUB._keep()},

  /* ---- the admin ---- */
  async who(){if(!AUTH.on())return;const uid=AUTH.uid(),r=await SYNC.db('admins?select=user_id'),yes=r.some(x=>x.user_id===uid)?uid:'';
    if(PUB.c().admin!==yes){PUB.c().admin=yes;PUB._keep();SYNC.show()}if(yes)await PUB._move()},
  /* themes put up on this device before they were kept online */
  async _move(){const o=PUB._old();if(!o.add&&!o.off&&!o.def)return;let def=o.def;
    for(const t of [...(o.add||[])]){const n=await PUB.up(t);if(!n)return;if(def===t.id)def=n.id;if(THEME._s().cur===t.id)THEME._s().cur=n.id;o.add=o.add.filter(x=>x.id!==t.id);THEME._drop(t.id);store.save()}
    if(!PUB._set&&(def||(o.off||[]).length)&&!await PUB._sets({def:def||'',off:o.off||[]}))return;
    delete store.get().pub;store.save();THEME.apply();SYNC.show()},
  /* every change goes online first and shows here once it's saved. false = it didn't get there, and nothing changed */
  async _send(path,o){try{const r=await SYNC.db(path,o);return !!r&&r.length>0}catch(e){return false}},
  async _sets(v){const c=PUB.c(),value={def:c.def,off:c.off,...v};
    if(!await PUB._send('site_settings?on_conflict=key&select=key',{method:'POST',prefer:'resolution=merge-duplicates,return=representation',body:{key:'themes',value}}))return false;
    PUB._set=true;Object.assign(c,value);PUB._keep();THEME.apply();return true},
  setDef(id){return PUB._sets({def:id})},
  back(id){return PUB._sets({off:PUB.c().off.filter(x=>x!==id)})},
  _spec(t){const {id,name,pub,net,ready,from,draft,np,nppop,...s}=t;return s},
  async _thumb(t,photo){if(photo)try{t.thumb=await PHOTO.thumb(photo)}catch(e){delete t.thumb}else delete t.thumb},
  /* a copy goes up, so changing your own theme later doesn't change everybody's. null = it couldn't be saved */
  async up(t){const c={...JSON.parse(JSON.stringify(t)),id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),pub:true,net:true};delete c.ready;delete c.from;
    const photo=THEME.full(t,''),pop=THEME.full(t,'pop');await PUB._thumb(c,photo);
    if(!await PUB._send('public_themes?select=id',{method:'POST',body:{id:c.id,name:c.name,spec:PUB._spec(c),photo:photo||null,pop:pop||null}}))return null;
    if(photo)PUB._mem[c.id]={v:c.photo,data:photo};if(pop)PUB._mem[c.id+'pop']={v:c.pop,data:pop};
    PUB.c().add.push(c);PUB._keep();return c},
  /* nobody new can pick it */
  async down(id){const c=PUB.c(),t=THEME.byId(id);if(!t||PUB.list().length<2)return false;
    if(PUB.def()===id&&!await PUB._sets({def:PUB.list().find(x=>x.id!==id).id}))return false;
    if(t.ready)return PUB._sets({off:[...c.off,id]});
    if(!await PUB._send('public_themes?select=id&id=eq.'+id,{method:'DELETE',body:{}}))return false;
    PUB._dirty.delete(id);PUB._leave([t]);c.add=c.add.filter(x=>x.id!==id);PUB._keep();THEME.apply();return true},
  async rename(id,name){const t=PUB.c().add.find(x=>x.id===id);if(!t||!name||name===t.name)return true;
    if(!await PUB._send('public_themes?select=id&id=eq.'+id,{method:'PATCH',body:{name}}))return false;t.name=name;PUB._keep();return true},
  /* changing one that's up: shows here at once, and goes online a moment after you stop */
  touch(t,patch){const d=PUB._dirty.get(t.id)||{};if('photo' in patch)d.photo=1;if('pop' in patch)d.pop=1;PUB._dirty.set(t.id,d);PUB._keep();PUB.say('puSaving');clearTimeout(PUB._t);PUB._t=setTimeout(PUB.push,900)},
  setPic(t,k,v,data){PUB._mem[t.id+k]={v,data}},
  say(s){PUB.state=s;const el=document.getElementById('pu-state');if(el)el.innerHTML=PUB.words()},
  words(){return PUB.state?esc(W(PUB.state))+(PUB.state==='puFail'?` <button data-puretry>${esc(W('puRetry'))}</button>`:''):''},
  async push(){clearTimeout(PUB._t);if(PUB._busy||!PUB._dirty.size)return;PUB._busy=true;let ok=true;
    for(const [id,d] of [...PUB._dirty]){const t=PUB.c().add.find(x=>x.id===id);PUB._dirty.delete(id);if(!t)continue;const body={name:t.name};
      if(d.photo){const x=THEME.full(t,'');await PUB._thumb(t,x);body.photo=x||null}if(d.pop)body.pop=THEME.full(t,'pop')||null;body.spec=PUB._spec(t);
      if(await PUB._send('public_themes?select=id&id=eq.'+id,{method:'PATCH',body})){if(THEME.cur().id===id)PUB._store(t)}else{ok=false;PUB._dirty.set(id,{...d,...PUB._dirty.get(id)});break}}
    PUB._busy=false;if(ok&&PUB._dirty.size)return PUB.push();PUB.say(ok?'puSaved':'puFail')},

  async start(){const go=()=>PUB.load().then(PUB.who).catch(()=>{});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')PUB.push();else if(Date.now()-PUB._at>300000)go()});
    addEventListener('online',()=>{PUB._asked={};THEME.apply();PUB._dirty.size?PUB.push():go()});
    document.addEventListener('click',e=>{if(e.target.closest('[data-puretry]')){PUB.say('puSaving');PUB.push()}});
    return go()},
};
