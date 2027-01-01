/* Themes. A theme keeps only a few choices; every other color in the app is worked out from them here, the same way
   on every screen, so words can always be read:
     bg [3 colors] + glow, or your photo (px, py, zoom, tone) · accent · panel (dark / light) · look (glass / solid / photo:
     how pop-ups look) · title (what home says) · word (casual / formal) · hl (7 highlight colors)
   Pop-ups have choices of their own (Z, 2026-12-29): tint (any exact color, '' = matches the theme) · clear (glass: 10 see-through
     to 100 solid) · popfit ('fill' or 'small'), psize (small: how wide, % of the pop-up), ppx, ppy (where it sits, 0 to 100) · pop, popTone (a picture just for pop-ups) · pfade, psoft (that picture faded / softened).
   Boxes on the page: box {c color, k 0 to 100 how solid}. Background photo: dim (0 to 80).
   Ready-made themes never change; editing one makes your own copy. You can have up to 5.
   Saved: store.themes = {cur, mine:[…]}; each photo has its own key (CONFIG.keys.photo + theme id). */
const HLSET=['#f2c14e','#3cc8b4','#e8607a','#5b9cf0','#a77cf0','#f0904a','#7ccf6a'];
const THEME={
  MAX:5,
  READY:[
    {id:'sky',name:'sky island',bg:['#c9c0cf','#b3a8ba','#9d93a6'],glow:'#ffffff',shade:'#78648c',accent:'#e296dc',panel:'dark'},
    {id:'nightsea',name:'night sea',bg:['#16405c','#0f2c47','#0a1c30'],glow:'#2f7f96',shade:'#06121f',accent:'#4fd1c5',panel:'dark'},
    {id:'sunny',name:'sunny',bg:['#cfe9fb','#eaf3ee','#fdecc4'],glow:'#ffffff',shade:'#ffd98a',accent:'#ff9d5c',panel:'light'},
    {id:'sunset',name:'sunset',bg:['#a9503f','#86406a','#45295f'],glow:'#c2622f',shade:'#33204f',accent:'#ffbf5e',panel:'dark'},
    {id:'paper',name:'paper',bg:['#f3ecdc','#ece2cd','#e2d5ba'],glow:'#fffaf0',shade:'#d3c19d',accent:'#b3472b',panel:'light'},
    {id:'plain',name:'plain',bg:['#eceef3','#e5e8ee','#dce0e8'],glow:'#ffffff',shade:'#cfd5e0',accent:'#2563c9',panel:'light'},
  ].map(t=>({look:'glass',word:'casual',title:{k:'app'},hl:HLSET,ready:true,...t})),
  mine(){return (store.get().themes||{}).mine||[]},
  /* themes everyone can pick: the ready-made ones and the ones an admin put up, minus the ones taken down (lib/pubthemes.js) */
  pub(){return PUB.list()},
  all(){return [...THEME.pub(),...THEME.mine()]},
  byId(id){return [...THEME.READY,...PUB.added(),...THEME.mine()].find(t=>t.id===id)},
  /* the theme in use. While you're changing it on the themes page that's your unsaved version, so you see it as you go */
  cur(){const t=THEME.saved(),d=THEME.draft();return d&&d.id===t.id&&nav.cur().name==='themes'?d:t},
  saved(){return THEME.byId((store.get().themes||{}).cur)||THEME.byId(PUB.def())||THEME.READY[0]},
  /* ready-made names follow the wording: "sky island" / "Sky island"; yours stay as you typed them */
  name(t){return t.ready&&THEME.cur().word==='formal'?t.name[0].toUpperCase()+t.name.slice(1):t.name},
  _s(){const s=store.get();s.themes=s.themes||{};s.themes.mine=s.themes.mine||[];return s.themes},
  use(id){THEME.undo();THEME._s().cur=id;store.save();THEME.apply()},
  /* change is up to you, or does it make your own copy first? (ready-made ones, and everyone's unless you're the admin) */
  locked(t){return !!t.ready||!!t.pub&&!(t.net&&PUB.admin())},
  /* ---- changes you haven't saved (Z, 2026-12-31: nothing sticks until you tap save). Kept on this device, so a refresh doesn't
     lose them: CONFIG.keys.draft = the changed theme, its new pictures under "draft" and "draftpop" ---- */
  _d:undefined,_dp:{},
  draft(){if(THEME._d===undefined){let d=null;try{d=JSON.parse(localStorage.getItem(CONFIG.keys.draft))}catch(e){}THEME._d=d&&d.id&&THEME.byId(d.id)?d:null;
      if(THEME._d)for(const k of ['','pop']){const x=THEME.here('draft'+k);if(x&&d['np'+k])THEME._dp[k]={v:d['np'+k],data:x}}}return THEME._d},
  dirty(){const d=THEME.draft(),t=THEME.saved();return !!d&&d.id===t.id&&JSON.stringify(THEME._bare(d))!==JSON.stringify(t)},
  _bare(d){const {draft,np,nppop,...t}=d;return JSON.parse(JSON.stringify(t))},
  try(patch){const t=THEME.saved();let d=THEME.draft();if(!d||d.id!==t.id){THEME.undo();d=THEME._d={...JSON.parse(JSON.stringify(t)),draft:true}}
    Object.assign(d,patch);try{localStorage.setItem(CONFIG.keys.draft,JSON.stringify(d))}catch(e){}THEME.apply();SAVEBAR.show();LIVE.frame();return d},
  tryPic(k,v,data){THEME.try({['np'+k]:v});THEME._dp[k]={v,data};PHOTO.keep('draft'+k,data)},
  undo(){THEME._d=null;THEME._dp={};localStorage.removeItem(CONFIG.keys.draft);THEME._drop('draft')},
  /* keep the changes on the theme itself. '' = saved, or the word for why not */
  save(){const d=THEME.draft(),t=THEME.saved();if(!d||d.id!==t.id)return '';if(THEME.locked(t))return THEME.saveNew(W('thMyCopy',t.name));
    const patch=THEME._bare(d),fresh={};for(const k of ['','pop']){const s=k?'pop':'photo',m=THEME._dp[k];if(m&&m.v===d[s]&&d[s]!==t[s])fresh[k]=m}
    THEME._drop('draft');for(const k in fresh)if(!THEME.setPic(t,k,fresh[k].v,fresh[k].data)){for(const q in THEME._dp)PHOTO.keep('draft'+q,THEME._dp[q].data);return 'thNoRoom'}
    if(!t.net)for(const k of ['','pop'])if(!patch[k?'pop':'photo'])try{localStorage.removeItem(CONFIG.keys.photo+t.id+k)}catch(e){}
    THEME.undo();const only={};for(const k in patch)if(JSON.stringify(patch[k])!==JSON.stringify(t[k]))only[k]=patch[k];THEME.edit(only);return ''},
  saveNew(name){const t=THEME.cur();if(PUB.waiting(THEME.saved())&&!THEME.full(t,'')&&!THEME.full(t,'pop'))return 'thWait';if(THEME.mine().length>=THEME.MAX)return 'thFull';
    return THEME.copy(THEME.draft()||t,name&&!THEME.mine().some(x=>x.name===name)?name:THEME.nextName(name||t.name))?'':'thNoRoom'},
  /* your changes as a new copy, in the place of one of your own (you have as many as there's room for). Only gone once the new one is kept */
  swap(id){const s=THEME._s(),i=s.mine.findIndex(x=>x.id===id),t=THEME.saved();if(i<0)return THEME.saveNew();const old=s.mine[i],pics=['','pop'].map(k=>THEME.here(id+k));
    s.mine=s.mine.filter(x=>x.id!==id);THEME._drop(id);const m=THEME.saveNew(THEME.locked(t)?W('thMyCopy',t.name):'');
    if(m){s.mine.splice(i,0,old);pics.forEach((d,j)=>d&&PHOTO.keep(id+(j?'pop':''),d));store.save()}return m},
  nextName(n){const base=n.replace(/ \d+$/,''),used=new Set(THEME.mine().map(x=>x.name));let i=2;while(used.has(base+' '+i))i++;return (base+' '+i).slice(0,40)},
  _new(t,k){const m=t.draft&&THEME._dp[k];return m&&m.v===(k?t.pop:t.photo)?m.data:''},
  /* a theme's own big picture, '' while one of everyone's is still on its way (photo() shows its small one meanwhile) */
  full(t,k){const v=k?t.pop:t.photo;return !v?'':THEME._new(t,k)||(t.net?PUB.pic(t,k):THEME.here(t.id+k))},
  photo(t){if(!t.photo)return '';const n=THEME._new(t,'');if(n)return n;if(t.net)return PUB.pic(t,'')||t.thumb||'';try{return localStorage.getItem(CONFIG.keys.photo+t.id)||''}catch(e){return ''}},
  popPhoto(t){if(!t.pop)return '';const n=THEME._new(t,'pop');if(n)return n;if(t.net)return PUB.pic(t,'pop');try{return localStorage.getItem(CONFIG.keys.photo+t.id+'pop')||''}catch(e){return ''}},
  /* every picture a theme keeps: {id: its key, photo: its stamp} */
  pics(t){return [{id:t.id,photo:t.photo},{id:t.id+'pop',photo:t.pop}].filter(x=>x.photo)},
  here(id){try{return localStorage.getItem(CONFIG.keys.photo+id)||''}catch(e){return ''}},
  _drop(id){for(const k of ['','pop'])try{localStorage.removeItem(CONFIG.keys.photo+id+k)}catch(e){}},
  /* your own copy of a theme (picked right away); null when you already have 5, or the photo doesn't fit */
  copy(t,name){const m=THEME._s().mine;if(m.length>=THEME.MAX)return null;
    const c={...JSON.parse(JSON.stringify(t)),id:'t'+Date.now().toString(36)+m.length,name:name||t.name,from:t.ready||t.pub?t.id:t.from};for(const k of ['ready','pub','net','thumb','draft','np','nppop'])delete c[k];
    if(!THEME.keepPics(t,c))return null;
    THEME.undo();m.push(c);THEME._s().cur=c.id;store.save();THEME.apply();return c},
  keepPics(from,to){if(!from.draft&&PUB.waiting(from))return false;const a=THEME.full(from,''),b=THEME.full(from,'pop');
    if((a&&!PHOTO.keep(to.id,a))||(b&&!PHOTO.keep(to.id+'pop',b))){THEME._drop(to.id);return false}return true},
  /* change the theme you're using right away (the theme page uses try() and save() instead); a ready-made one (or one of everyone's) becomes your own copy first. null = no room for a copy */
  edit(patch){let t=THEME.saved();if(THEME.locked(t)){t=THEME.copy(t,W('thMyCopy',t.name));if(!t)return null}
    Object.assign(t,patch);if(t.net)PUB.touch(t,patch);else store.save();THEME.apply();return t},
  /* a new picture for a theme (k: '' background, 'pop' pop-ups), v = its stamp. false = no room */
  setPic(t,k,v,data){if(t.net){PUB.setPic(t,k,v,data);return true}return PHOTO.keep(t.id+k,data)},
  remove(id){const s=THEME._s(),t=s.mine.find(x=>x.id===id);if(!t)return;
    s.mine=s.mine.filter(x=>x.id!==id);if(s.cur===id)s.cur=t.from||THEME.READY[0].id;
    THEME.undo();THEME._drop(id);
    store.save();THEME.apply()},
  /* what home says at the top */
  title(t=THEME.cur()){const k=(t.title||{}).k;if(k==='none')return '';if(k==='own')return t.title.v||'';
    if(k==='hi'){const h=new Date().getHours();return W(h<5||h>=18?'hiEvening':h<12?'hiMorning':'hiAfternoon')}return W('appTitle')},
  /* the background's darkest, middle and lightest colors */
  tones(t){if(t.photo&&t.tone)return t.dim?t.tone.map(x=>COLOR.over('#000000',x,t.dim/100)):t.tone;const [a,b,c]=t.bg,o=COLOR.over;
    return [a,b,c,o(t.glow,a,.55),o(t.glow,b,.55),o(t.shade,b,.35),o(t.shade,c,.35)].sort((x,y)=>COLOR.lum(x)-COLOR.lum(y))},
  /* every color the app uses, from the few choices */
  colors(t){
    const C=COLOR,tones=THEME.tones(t),mid=tones[tones.length>>1],[h,s]=C.hsl(mid),light=t.box?C.ink([t.box.c])===C.INK:t.panel==='light';
    const tint=(d,l,lt=light,H=h,S=s)=>C.fromHsl(H,Math.min(S,.35)*(lt?.9:.8),lt?l:d);
    /* writing straight on the background: black or white, with a wash behind it only if the photo needs one */
    const wash=ink=>{const w=ink===C.PAPER?C.fromHsl(h,Math.min(s,.3),.07):C.PAPER;for(let k=0;k<=.9;k+=.02)if(C.worst(ink,tones.map(x=>C.over(w,x,k)))>=C.MIN+.1)return {ink,w,k};return {ink,w,k:.9}};
    const pg=[wash(C.PAPER),wash(C.INK)].sort((a,b)=>a.k-b.k||C.worst(b.ink,tones)-C.worst(a.ink,tones))[0],page=tones.map(x=>C.over(pg.w,x,pg.k));
    const back=tones.concat(page);
    /* how solid a color has to be, at least, for its writing to read on it */
    const solid=(c,ink,from,ons,lift)=>{for(let k=from;k<1;k+=.03){const on=ons.map(x=>C.over(c,x,k));if(C.worst(ink,on.concat(on.map(x=>C.over(ink,x,lift))))>=(ink===C.INK?C.MIN:C.MIN+.7))return +k.toFixed(2)}return 1};
    /* accent: black or white writing on it, whichever reads; moved a touch only when neither would */
    const accent=ons=>{let c=t.accent,k=.78,on,ink;for(;;){on=ons.map(x=>C.over(c,x,k));ink=C.ink(on);if(C.worst(ink,on)>=C.MIN)break;
      if(k<1)k=Math.min(1,+(k+.06).toFixed(2));else{c=THEME.okAccent(c);on=[c];ink=C.ink(on);break}}return {c,k,on,ink}};
    /* one full set of colors for a place: p = which set (g on the page, q inside pop-ups) */
    const set=(p,ink,g,ga,menu,gl,glass,ac)=>{const lt=ink===C.INK,glx=gl.concat(gl.map(x=>C.over(ink,x,.13))),P=p==='q'?'--q-':'--';return {
      [`--${p}-t`]:ink,[`--${p}-i`]:C.trio(ink),[`--${p}-o`]:C.trio(g),[`--${p}-s`]:C.soft(ink,glx),[`--${p}-a`]:C.fit(t.accent,gl.concat(glass.map(x=>C.over(ink,x,.06))),!lt),
      [p==='q'?'--qa-t':'--a-t']:ac.ink,[p==='q'?'--qa-i':'--a-i']:C.trio(ac.ink),[p==='q'?'--qa-o':'--a-o']:C.trio(ac.ink===C.PAPER?C.INK:C.PAPER),[p==='q'?'--qa-s':'--a-s']:C.soft(ac.ink,ac.on),
      [P+'accent']:`rgb(${C.trio(ac.c)}/${ac.k})`,[P+'dark']:`rgb(${C.trio(g)}/${ga})`,[P+'menu']:menu,
      [P+'danger']:C.fit('#ff9c9c',glx,!lt),[P+'caution']:C.fit('#ffc98a',glx,!lt),[P+'wanted']:C.fit('#f3dcb0',glx,!lt)}};
    /* panels: dark or light glass, only as solid as it has to be, or your own color */
    const gink=light?C.INK:C.PAPER,g=t.box?THEME.okInk(t.box.c,gink):tint(.13,.985),menu=t.box?g:tint(.2,.97);
    /* drop-downs and menus show the pop-up picture too (Z, 2026-12-31), faintly: the menu's color stays at least this solid over it */
    const mpic=t.look==='photo',mtones=mpic?(t.pop&&t.popTone?t.popTone:tones):[],mk=mpic?solid(menu,gink,.8,mtones,.13):1,mover=mtones.map(x=>C.over(menu,x,mk));
    const gmin=solid(g,gink,t.box?.1:.55,back,.13),ga=t.box?+(gmin+(1-gmin)*(t.box.k??50)/100).toFixed(2):gmin,glass=back.map(x=>C.over(g,x,ga)),gl=[...glass,menu,...mover],ac=accent(back.concat(gl));
    /* pop-ups: their own color (or the theme's), and writing that goes with it */
    const [th,ts]=t.tint?C.hsl(t.tint):[h,s],under=back.concat(glass),pic=t.look==='photo',natural=t.tint?C.ink([t.tint])===C.INK:light;
    /* your own slider: the glass is exactly as clear as you say. What's behind it dims (or brightens) only as much as the words
       need, and the words go dark or light, whichever needs less of that, so clear glass still looks like glass */
    const clear=t.look==='glass'&&t.clear!=null?[natural,!natural].map(lt=>{const ink=lt?C.INK:C.PAPER,c=t.tint?(lt===natural?THEME.okInk(t.tint,ink):t.tint):tint(.28,.95,natural),dc=lt?'#ffffff':'#14121a',k0=lt?0:.2;let dk=k0,on;
      for(;;dk+=.03){on=under.map(x=>C.over(c,C.over(dc,x,dk),t.clear/100));if(C.worst(ink,on.concat(on.map(x=>C.over(ink,x,.13))))>=C.MIN+.2)return {lt,c,dc,dk:+dk.toFixed(2),on,cost:dk-k0};if(dk>=.95)return {lt,c,dc,dk:.95,on,cost:9}}}).reduce((a,b)=>b.cost<a.cost-.1?b:a):null;
    const qlight=clear?clear.lt:natural,qink=qlight?C.INK:C.PAPER;
    const sh=clear?clear.c:t.tint?THEME.okInk(t.tint,qink):tint(.28,.95,qlight),qg=tint(.13,.985,qlight,th,ts),qmenu=tint(.2,.97,qlight,th,ts);
    let sa=1,dc='#14121a',dk=.35,sheet;const dimmed=()=>under.map(x=>C.over(dc,x,dk));
    const popTones=t.pop&&t.popTone?t.popTone:tones;
    if(pic){const need=solid(sh,qink,t.pfade==null?.62:.05,popTones,.13);sa=t.pfade==null?need:+(need+(.96-need)*t.pfade/100).toFixed(2);sheet=popTones.map(x=>C.over(sh,x,sa))}
    else if(t.look==='glass'&&t.clear==null){sa=solid(sh,qink,qlight?.88:.78,under.concat(dimmed()),.13);sheet=under.concat(dimmed()).map(x=>C.over(sh,x,sa))}
    else if(clear){sa=t.clear/100;dc=clear.dc;dk=clear.dk;sheet=clear.on}
    else sheet=[sh];
    /* a small picture leaves the pop-up's plain color showing around it */
    if(pic&&t.popfit==='small')sheet=sheet.concat(sh);
    const qa=solid(qg,qink,.5,sheet,.13),qglass=sheet.map(x=>C.over(qg,x,qa)),qmk=mpic?solid(qmenu,qink,.8,mtones,.13):1,qgl=[...sheet,...qglass,qmenu,...mtones.map(x=>C.over(qmenu,x,qmk))],qac=accent(qgl);
    return {tones,popTones,page,glass,sheet,menu,gl,aon:ac.on,pop:{gl:qgl,aon:qac.on,sa,light:qlight},ga,wash:pg.k,vars:{
      '--bg':t.photo?'none':`radial-gradient(60% 40% at 70% 30%,rgb(${C.trio(t.glow)}/.55) 0%,rgb(${C.trio(t.glow)}/0) 60%),radial-gradient(80% 50% at 20% 90%,rgb(${C.trio(t.shade)}/.35) 0%,rgb(${C.trio(t.shade)}/0) 60%),linear-gradient(170deg,${t.bg[0]} 0%,${t.bg[1]} 55%,${t.bg[2]} 100%)`,
      '--bgc':C.over(pg.w,mid,pg.k),'--wash':`rgb(${C.trio(pg.w)}/${+pg.k.toFixed(2)})`,'--wash0':`rgb(${C.trio(pg.w)}/0)`,'--dim':t.photo?(t.dim||0)/100:0,
      '--shadow':pg.ink===C.PAPER?'0 1px 10px rgba(0,0,0,.25)':'none','--ph':`linear-gradient(160deg,${C.fromHsl(h,Math.min(s,.3),.88)},${C.fromHsl(h,Math.min(s,.14),.56)})`,
      '--p-t':pg.ink,'--p-i':C.trio(pg.ink),'--p-o':C.trio(pg.ink===C.PAPER?g:C.PAPER),'--p-s':C.soft(pg.ink,page),'--p-a':C.fit(t.accent,page,pg.ink===C.PAPER),
      ...set('g',gink,g,ga,menu,gl,glass,ac),...set('q',qink,qg,qa,qmenu,qgl,qglass,qac),
      '--menu-k':`rgb(${C.trio(menu)}/${mk})`,'--q-menu-k':`rgb(${C.trio(qmenu)}/${qmk})`,'--sheet-c':sh,
      '--sheet':`rgb(${C.trio(sh)}/${sa})`,'--dimmer':`rgb(${C.trio(dc)}/${dk})`,'--pill':t.box?g:tint(.11,1)}};
  },
  /* the closest shade of a color that this writing reads on (most colors stay exactly as you picked them) */
  okInk(c,ink){const ok=x=>COLOR.worst(ink,[x,COLOR.over(ink,x,.13)])>=COLOR.MIN+.1;if(ok(c))return c;const [h,s,l]=COLOR.hsl(c);
    for(let d=.01;d<1;d+=.01){const y=COLOR.fromHsl(h,s,ink===COLOR.PAPER?Math.max(0,l-d):Math.min(1,l+d));if(ok(y))return y}return ink===COLOR.PAPER?'#000000':'#ffffff'},
  /* the closest accent that writing can sit on */
  okAccent(c){const ok=x=>Math.max(COLOR.contrast(COLOR.PAPER,x),COLOR.contrast(COLOR.INK,x))>=COLOR.MIN+.05;if(ok(c))return c;
    const [h,s,l]=COLOR.hsl(c);for(let d=.01;d<.5;d+=.01)for(const x of [l+d,l-d]){const y=COLOR.fromHsl(h,s,Math.max(0,Math.min(1,x)));if(ok(y))return y}return c},
  /* accent gets lost on your panels or background? the closest one that stands out */
  accentFix(t){const T=THEME.colors(t),ons=[T.glass[T.glass.length>>1],T.sheet[0]];
    const ok=x=>THEME.okAccent(x)===x&&COLOR.worst(x,ons)>=1.6;if(ok(t.accent))return null;
    const [h,s,l]=COLOR.hsl(t.accent);/* lighter first on dark panels, darker first on light ones */
    for(const k of t.panel==='light'?[-.01,.01]:[.01,-.01])for(let x=l+k;x>=0&&x<=1;x+=k){const y=COLOR.fromHsl(h,s,x);if(ok(y))return y}return null},
  /* two highlight colors that are easy to mix up: {a, b, to: the closest color for b that isn't} */
  hlFix(t){const q=t.hl,lim=18;for(let b=1;b<q.length;b++)for(let a=0;a<b;a++)if(COLOR.apart(q[a],q[b])<lim){
      const [h,s,l]=COLOR.hsl(q[b]),oth=q.filter((x,i)=>i!==b);
      for(let d=6;d<=180;d+=6)for(const k of [h+d,h-d]){const y=COLOR.fromHsl((k+360)%360,Math.max(s,.55),Math.max(.45,Math.min(.72,l)));if(oth.every(o=>COLOR.apart(o,y)>=lim+2))return {a,b,to:y}}
      return {a,b,to:null}}return null},
  /* softened (photo.js): it takes a blink to make, so the one before stays up meanwhile, and while you slide only the newest is made */
  async soften(src,n){THEME._want={src,n};if(THEME._busy)return;THEME._busy=true;
    try{while(THEME._want){const q=THEME._want;THEME._want=null;const d=await PHOTO.soft(q.src,q.n).catch(()=>''),t=THEME.cur(),now=t.look==='photo'&&t.psoft?THEME.popPhoto(t)||THEME.photo(t):'';
      if(d&&now===q.src){document.documentElement.style.setProperty('--pop-photo',`url(${d})`);THEME._sof=q.src.length+q.src.slice(-40)}await new Promise(r=>setTimeout(r))}}finally{THEME._busy=false}},
  apply(){const t=THEME.cur();if(t.net)PUB.want(t);const v=THEME.colors(t).vars,s=document.documentElement.style,ph=THEME.photo(t),pp=THEME.popPhoto(t);
    for(const k in v)s.setProperty(k,v[k]);
    s.setProperty('--photo',ph?`url(${ph})`:v['--bg']);s.setProperty('--pos',`${t.px??50}% ${t.py??50}%`);s.setProperty('--zoom',t.zoom||1);
    const src=t.look==='photo'&&t.psoft?pp||ph:'';if(!src||THEME._sof!==src.length+src.slice(-40)){THEME._sof='';s.setProperty('--pop-photo',pp?`url(${pp})`:'var(--photo)')}s.setProperty('--pop-pos',t.ppx!=null?`${t.ppx}% ${t.ppy}%`:pp?'50% 50%':'var(--pos)');
    s.setProperty('--pop-size',t.popfit==='small'&&(pp||ph)?`${t.psize??40}% auto`:'cover');
    if(src)THEME.soften(src,t.psoft);
    document.documentElement.dataset.look=t.look;
    const m=document.querySelector('meta[name=theme-color]');if(m)m.content=v['--bgc']},
};
