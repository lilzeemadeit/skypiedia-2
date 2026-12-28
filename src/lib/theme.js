/* Themes. A theme keeps only a few choices; every other color in the app is worked out from them here, the same way
   on every screen, so words can always be read:
     bg [3 colors] + glow, or your photo (px, py, zoom, tone) · accent · panel (dark / light) · look (glass / solid / photo:
     how pop-ups look) · title (what home says) · word (casual / formal) · hl (7 highlight colors)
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
  all(){return [...THEME.READY,...THEME.mine()]},
  byId(id){return THEME.all().find(t=>t.id===id)},
  cur(){return THEME.byId((store.get().themes||{}).cur)||THEME.READY[0]},
  /* ready-made names follow the wording: "sky island" / "Sky island"; yours stay as you typed them */
  name(t){return t.ready&&THEME.cur().word==='formal'?t.name[0].toUpperCase()+t.name.slice(1):t.name},
  _s(){const s=store.get();s.themes=s.themes||{};s.themes.mine=s.themes.mine||[];return s.themes},
  use(id){THEME._s().cur=id;store.save();THEME.apply()},
  photo(t){if(!t.photo)return '';try{return localStorage.getItem(CONFIG.keys.photo+t.id)||''}catch(e){return ''}},
  /* your own copy of a theme (picked right away); null when you already have 5, or the photo doesn't fit */
  copy(t,name){const m=THEME._s().mine;if(m.length>=THEME.MAX)return null;
    const c={...JSON.parse(JSON.stringify(t)),id:'t'+Date.now().toString(36)+m.length,name:name||t.name,from:t.ready?t.id:t.from};delete c.ready;
    if(t.photo&&!PHOTO.keep(c.id,THEME.photo(t)))return null;
    m.push(c);THEME._s().cur=c.id;store.save();THEME.apply();return c},
  /* change the theme you're using; a ready-made one becomes your own copy first. null = no room for a copy */
  edit(patch){let t=THEME.cur();if(t.ready){t=THEME.copy(t,W('thMyCopy',t.name));if(!t)return null}
    Object.assign(t,patch);store.save();THEME.apply();return t},
  remove(id){const s=THEME._s(),t=s.mine.find(x=>x.id===id);if(!t)return;
    s.mine=s.mine.filter(x=>x.id!==id);if(s.cur===id)s.cur=t.from||THEME.READY[0].id;
    try{localStorage.removeItem(CONFIG.keys.photo+id)}catch(e){}
    store.save();THEME.apply()},
  /* what home says at the top */
  title(t=THEME.cur()){const k=(t.title||{}).k;if(k==='none')return '';if(k==='own')return t.title.v||'';
    if(k==='hi'){const h=new Date().getHours();return W(h<5||h>=18?'hiEvening':h<12?'hiMorning':'hiAfternoon')}return W('appTitle')},
  /* the background's darkest, middle and lightest colors */
  tones(t){if(t.photo&&t.tone)return t.tone;const [a,b,c]=t.bg,o=COLOR.over;
    return [a,b,c,o(t.glow,a,.55),o(t.glow,b,.55),o(t.shade,b,.35),o(t.shade,c,.35)].sort((x,y)=>COLOR.lum(x)-COLOR.lum(y))},
  /* every color the app uses, from the few choices */
  colors(t){
    const C=COLOR,tones=THEME.tones(t),mid=tones[tones.length>>1],[h,s]=C.hsl(mid),light=t.panel==='light';
    const tint=(d,l)=>C.fromHsl(h,Math.min(s,.35)*(light?.9:.8),light?l:d);
    /* writing straight on the background: black or white, with a wash behind it only if the photo needs one */
    const wash=ink=>{const w=ink===C.PAPER?C.fromHsl(h,Math.min(s,.3),.07):C.PAPER;for(let k=0;k<=.9;k+=.02)if(C.worst(ink,tones.map(x=>C.over(w,x,k)))>=C.MIN+.1)return {ink,w,k};return {ink,w,k:.9}};
    const pg=[wash(C.PAPER),wash(C.INK)].sort((a,b)=>a.k-b.k||C.worst(b.ink,tones)-C.worst(a.ink,tones))[0],page=tones.map(x=>C.over(pg.w,x,pg.k));
    /* panels: dark or light glass, only as solid as it has to be */
    const gink=light?C.INK:C.PAPER,g=tint(.13,.985),sh=tint(.28,.95),menu=tint(.2,.97);
    const solid=(c,from,ons,lift)=>{for(let k=from;k<1;k+=.03){const on=ons.map(x=>C.over(c,x,k));if(C.worst(gink,on.concat(on.map(x=>C.over(gink,x,lift))))>=(light?C.MIN:C.MIN+.7))return +k.toFixed(2)}return 1};
    const back=tones.concat(page),ga=solid(g,.55,back,.13),glass=back.map(x=>C.over(g,x,ga));
    const under=back.concat(tones.map(x=>C.over('#14121a',x,.35)),glass);
    const sa=t.look==='solid'?1:solid(sh,t.look==='photo'?.62:light?.88:.78,under,.13),sheet=under.map(x=>C.over(sh,x,sa));
    const inSheet=sheet.map(x=>C.over(g,x,ga)),gl=[...glass,...sheet,...inSheet,menu],glx=gl.concat(gl.map(x=>C.over(gink,x,.13)));
    /* accent: black or white writing on it, whichever reads; moved a touch only when neither would */
    let ac=t.accent,aa=.78,aon,aink;
    for(;;){aon=back.concat(gl).map(x=>C.over(ac,x,aa));aink=C.ink(aon);if(C.worst(aink,aon)>=C.MIN)break;
      if(aa<1)aa=Math.min(1,+(aa+.06).toFixed(2));else{ac=THEME.okAccent(ac);aon=[ac];aink=C.ink(aon);break}}
    return {tones,page,glass,sheet,menu,gl,aon,wash:pg.k,vars:{
      '--bg':t.photo?'none':`radial-gradient(60% 40% at 70% 30%,rgb(${C.trio(t.glow)}/.55) 0%,rgb(${C.trio(t.glow)}/0) 60%),radial-gradient(80% 50% at 20% 90%,rgb(${C.trio(t.shade)}/.35) 0%,rgb(${C.trio(t.shade)}/0) 60%),linear-gradient(170deg,${t.bg[0]} 0%,${t.bg[1]} 55%,${t.bg[2]} 100%)`,
      '--bgc':C.over(pg.w,mid,pg.k),'--wash':`rgb(${C.trio(pg.w)}/${+pg.k.toFixed(2)})`,'--wash0':`rgb(${C.trio(pg.w)}/0)`,
      '--shadow':pg.ink===C.PAPER?'0 1px 10px rgba(0,0,0,.25)':'none','--ph':`linear-gradient(160deg,${C.fromHsl(h,Math.min(s,.3),.88)},${C.fromHsl(h,Math.min(s,.14),.56)})`,
      '--p-t':pg.ink,'--p-i':C.trio(pg.ink),'--p-o':C.trio(pg.ink===C.PAPER?g:C.PAPER),'--p-s':C.soft(pg.ink,page),'--p-a':C.fit(t.accent,page,pg.ink===C.PAPER),
      '--g-t':gink,'--g-i':C.trio(gink),'--g-o':C.trio(g),'--g-s':C.soft(gink,glx),'--g-a':C.fit(t.accent,gl.concat(glass.map(x=>C.over(gink,x,.06))),!light),
      '--a-t':aink,'--a-i':C.trio(aink),'--a-o':C.trio(aink===C.PAPER?C.INK:C.PAPER),'--a-s':C.soft(aink,aon),
      '--accent':`rgb(${C.trio(ac)}/${aa})`,'--dark':`rgb(${C.trio(g)}/${ga})`,'--sheet':`rgb(${C.trio(sh)}/${sa})`,'--menu':menu,'--pill':tint(.11,1),
      '--danger':C.fit('#ff9c9c',glx,!light),'--caution':C.fit('#ffc98a',glx,!light),'--wanted':C.fit('#f3dcb0',glx,!light)}};
  },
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
  apply(){const t=THEME.cur(),v=THEME.colors(t).vars,s=document.documentElement.style,ph=THEME.photo(t);
    for(const k in v)s.setProperty(k,v[k]);
    s.setProperty('--photo',ph?`url(${ph})`:v['--bg']);s.setProperty('--pos',`${t.px??50}% ${t.py??50}%`);s.setProperty('--zoom',t.zoom||1);
    document.documentElement.dataset.look=t.look;
    const m=document.querySelector('meta[name=theme-color]');if(m)m.content=v['--bgc']},
};
