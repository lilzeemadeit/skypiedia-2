/* One color picker for everything on a theme (accent, highlights, pop-up tint, boxes): ready colors, any exact color, its code,
   or the dropper, which picks a color straight out of a picture (Z, 2026-12-29). Nothing changes until "use this color".
   p = {for:'accent' | 'tint' | 'box' | 'hl0'…, h, s, v}: hue 0–360, strength and brightness 0–1. */
const CPICK={
  now(k){const t=THEME.cur();return k==='accent'?t.accent:k==='tint'?t.tint||COLOR.fromHsl(...(([h,s])=>[h,Math.max(s,.25),.3])(COLOR.hsl(THEME.tones(t)[3]||'#4a3460'))):k==='box'?(t.box||{}).c||'#3a2f49':t.hl[+k.slice(2)]},
  put(k,c){const t=THEME.cur();return THEME.edit(k==='box'?{box:{c,k:(t.box||{}).k??50}}:k.startsWith('hl')?{hl:t.hl.map((x,i)=>i===+k.slice(2)?c:x)}:{[k]:c})},
  title(k){return W('cpFor_'+(k.startsWith('hl')?'hl':k))},
  hsv(c){const [r,g,b]=COLOR.rgb(c).map(v=>v/255),M=Math.max(r,g,b),d=M-Math.min(r,g,b);return {h:Math.round(COLOR.hsl(c)[0]),s:M?d/M:0,v:M}},
  hex({h,s,v}){const f=n=>{const k=(n+h/60)%6;return 255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))};return COLOR.hex([f(5),f(3),f(1)])},
  p(p){return p.v==null?{...p,...CPICK.hsv(p.c||CPICK.now(p.for))}:p},
  col(p){const q=CPICK.p(p);return p.c||CPICK.hex(q)},
  /* how it'll look with words on it */
  face(k,c){const ink=COLOR.ink([c]),on=k==='tint'||k==='box'?THEME.okInk(c,ink):k==='accent'?THEME.okAccent(c):c;return {on,ink:COLOR.ink([on]),moved:on!==c}},
  /* moving a finger only repaints these, so the drag never breaks; the choice is remembered for refresh */
  paint(p){const c=CPICK.col(p),q=CPICK.p(p),f=CPICK.face(p.for,c),$=id=>document.getElementById(id);
    $('cp-sv').style.background=CPICK.bg(q.h);$('cp-dot').style.cssText=CPICK.dot(q,c);$('cp-now').style.cssText=`background:${f.on};color:${f.ink}`;$('cp-moved').hidden=!f.moved;
    if(document.activeElement!==$('cp-hex'))$('cp-hex').value=c;if(document.activeElement!==$('cp-hue'))$('cp-hue').value=q.h;
    document.querySelectorAll('[data-cpc]').forEach(b=>b.classList.toggle('on',b.dataset.cpc===c))},
  bg:h=>`linear-gradient(0deg,#000,rgb(0 0 0/0)),linear-gradient(90deg,#fff,${COLOR.fromHsl(h%360,1,.5)})`,
  dot:(q,c)=>`left:${q.s*100}%;top:${(1-q.v)*100}%;background:${c}`,
};
SCREENS.colorpick=p=>{
  const c=CPICK.col(p),q=CPICK.p(p),f=CPICK.face(p.for,c),ready=p.for==='tint'||p.for==='box'?TINTS:p.for==='accent'?ACCENTS:HLSET;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(CPICK.title(p.for))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body cp-body"><div class="th-cols">${ready.map(x=>`<button class="th-col${x===c?' on':''}" style="background:${x}" data-cpc="${x}" aria-label="${LOOK.w(x)}"></button>`).join('')}</div>
    <b class="th-h3">${esc(W('cpExact'))}</b>
    <div id="cp-sv" tabindex="0" role="slider" aria-label="${esc(W('cpShade'))}" aria-valuenow="${Math.round(q.s*100)}" style="background:${CPICK.bg(q.h)}"><i id="cp-dot" style="${CPICK.dot(q,c)}"></i></div>
    <input type="range" id="cp-hue" min="0" max="360" value="${q.h}" aria-label="${esc(W('cpHue'))}">
    <div class="cp-line"><label class="dark cp-code"><span class="sub">${esc(W('cpCode'))}</span><input id="cp-hex" value="${c}" maxlength="7" autocapitalize="off" autocomplete="off" spellcheck="false"></label><span id="cp-now" style="background:${f.on};color:${f.ink}">${esc(W('cpSample'))}</span></div>
    <span class="sub" id="cp-moved"${f.moved?'':' hidden'}>${esc(W('cpClose'))}</span>
    <button class="btn dark" data-cpdrop>${ICON.dropper}${esc(W('cpFromLong'))}</button>
    ${p.msg?`<p class="th-tip" role="status" id="cp-msg">${esc(W(p.msg,THEME.MAX))}</p>`:''}
    <button class="btn accent cp-use" data-cpuse>${esc(W('cpUse'))}</button></div>`;
};
SCREENS.colorpick.popup=true;

/* The dropper. p = {for, src:'bg' | 'pop' | 'own', x, y (0–1), c}. A picture you bring just for this is never saved. */
const DROP={
  own:null,_im:{},
  src(p){const t=THEME.cur(),s=p.src||(THEME.popPhoto(t)&&t.look==='photo'?'pop':'bg');return s==='own'&&!DROP.own||s==='pop'&&!THEME.popPhoto(t)?'bg':s},
  url(s){const t=THEME.cur();return s==='own'?DROP.own:s==='pop'?THEME.popPhoto(t):THEME.photo(t)},
  /* a theme without a photo: its colors, painted the way they look behind the app */
  sky(x,w,h,t){const g=x.createLinearGradient(w*.2,0,w*.05,h);[0,.55,1].forEach((k,i)=>g.addColorStop(k,t.bg[i]));x.fillStyle=g;x.fillRect(0,0,w,h);
    for(const [cx,cy,r,c,a] of [[.7,.3,.6,t.glow,.55],[.2,.9,.7,t.shade,.35]]){const q=x.createRadialGradient(cx*w,cy*h,0,cx*w,cy*h,r*h);q.addColorStop(0,`rgba(${COLOR.rgb(c).join()},${a})`);q.addColorStop(1,`rgba(${COLOR.rgb(c).join()},0)`);x.fillStyle=q;x.fillRect(0,0,w,h)}},
  top(){const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t&&t.name==='dropper'?t.params:null},
  async draw(){const p=DROP.top(),cv=document.getElementById('dr-cv');if(!p||!cv)return;const W0=cv.width=Math.round(cv.clientWidth),H0=cv.height=Math.round(cv.clientHeight),x=cv.getContext('2d',{willReadFrequently:true}),u=DROP.url(DROP.src(p));
    if(!u)DROP.sky(x,W0,H0,THEME.cur());else{const im=new Image();im.src=u;try{await im.decode()}catch(e){}if(!cv.isConnected)return;const k=Math.max(W0/im.naturalWidth,H0/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;x.drawImage(im,(W0-w)/2,(H0-h)/2,w,h)}
    DROP.at(p.x??.5,p.y??.45)},
  at(fx,fy){const cv=document.getElementById('dr-cv');if(!cv)return;const c1=v=>Math.max(0,Math.min(1,v));fx=c1(fx);fy=c1(fy);
    const x=Math.min(cv.width-1,Math.floor(fx*cv.width)),y=Math.min(cv.height-1,Math.floor(fy*cv.height)),d=cv.getContext('2d',{willReadFrequently:true}).getImageData(x,y,1,1).data,c=COLOR.hex([d[0],d[1],d[2]]),l=document.getElementById('dr-loupe');
    l.style.cssText=`left:${fx*100}%;top:${fy*100}%;background:${c}`;document.getElementById('dr-sw').style.background=c;document.getElementById('dr-hex').textContent=c;DROP.c=c;nav.quiet({x:fx,y:fy})},
};
SCREENS.dropper=p=>{
  const t=THEME.cur(),s=DROP.src(p),bg=THEME.photo(t)?`url(${THEME.photo(t)}) 50% 50%/cover`:THEME.colors(t).vars['--bg'],pp=THEME.popPhoto(t);
  const b=(k,w,st)=>`<button class="${s===k?'on':''}" data-drsrc="${k}" aria-pressed="${s===k}"><i style="background:${st}"></i>${esc(W(w))}</button>`;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('drTitle'))}</div><span class="sub">${esc(W('drHow'))}</span></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body cp-body"><div class="dr-pic" tabindex="0" role="application" aria-label="${esc(W('drHow'))}"><canvas id="dr-cv"></canvas><i id="dr-loupe"></i></div>
    <div class="th-pics">${b('bg','lkPicBg',bg)}${pp?b('pop','drPop',`url(${pp}) 50% 50%/cover`):''}${DROP.own?b('own','lkPicOwn',`url(${DROP.own}) 50% 50%/cover`):''}<label><i class="dark">+</i>${esc(W('drOther'))}<input type="file" id="dr-file" accept="image/*"></label></div>
    <div class="cp-line"><i id="dr-sw"></i><b>${esc(W('drYours'))}</b><span class="sub" id="dr-hex"></span></div>
    ${p.msg?`<p class="th-tip" role="status" id="cp-msg">${esc(W(p.msg,THEME.MAX))}</p>`:''}
    <button class="btn accent cp-use" data-druse>${esc(W('cpUse'))}</button></div>`;
};
SCREENS.dropper.popup=true;SCREENS.dropper.ready=()=>DROP.draw();
(()=>{
  const top=n=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t&&t.name===n?t.params:null};
  const full=()=>THEME.mine().length>=THEME.MAX?'thFull':'thNoRoom';
  const move=o=>{const p=top('colorpick');if(!p)return;const {c,v,s,h,msg,...r}=p,q=CPICK.p(p),n={...r,h:q.h,s:q.s,v:q.v,c:null,msg:'',...o};if(o.c)Object.assign(n,CPICK.hsv(o.c),CPICK.hsv(o.c).s?{}:{h:q.h});nav.quiet(n);CPICK.paint(n)};
  const done=(k,c,msg)=>CPICK.put(k,c)?nav.close():nav.update({msg:full()});
  document.addEventListener('click',e=>{
    const x=e.target.closest('[data-cpc],[data-cpuse],[data-cpdrop],[data-drsrc],[data-druse]');if(!x)return;e.preventDefault();const d=x.dataset;
    if(d.cpc)return move({c:d.cpc});
    if('cpdrop' in d)return nav.pop('dropper',{for:top('colorpick').for});
    if('cpuse' in d){const p=top('colorpick');return done(p.for,CPICK.col(p))}
    if(d.drsrc)return nav.update({src:d.drsrc,msg:''});
    if('druse' in d){const p=top('dropper'),s=nav.cur(),under=(s.pops||[]).slice(-2)[0];
      /* opened from the color picker: the color goes back there, so you can still nudge it */
      if((s.pops||[]).length>1&&under.name==='colorpick'){nav.carry({colorpick:{for:p.for,c:DROP.c}},'dropper');return nav.close()}
      return done(p.for,DROP.c)}});
  document.addEventListener('input',e=>{const x=e.target;if(x.id==='cp-hue')move({h:+x.value});
    if(x.id==='cp-hex'){const m=x.value.trim().match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i);if(m)move({c:'#'+(m[1].length===3?[...m[1]].map(a=>a+a).join(''):m[1]).toLowerCase()})}});
  document.addEventListener('change',async e=>{if(e.target.id==='cp-hex')e.target.value=CPICK.col(top('colorpick'));
    if(e.target.id!=='dr-file'||!e.target.files[0])return;try{DROP.own=(await PHOTO.read(e.target.files[0])).data;nav.update({src:'own',msg:''})}catch(err){nav.update({msg:'thBadPhoto'})}});
  let g=null;const go=e=>{const r=g.getBoundingClientRect(),c=v=>Math.max(0,Math.min(1,v)),x=c((e.clientX-r.left)/r.width),y=c((e.clientY-r.top)/r.height);if(g.id==='cp-sv')move({s:x,v:1-y});else DROP.at(x,y)};
  document.addEventListener('pointerdown',e=>{const w=e.target.closest&&e.target.closest('#cp-sv,.dr-pic');if(!w)return;g=w;w.setPointerCapture(e.pointerId);go(e)});
  document.addEventListener('pointermove',e=>{if(g)go(e)});
  for(const k of ['pointerup','pointercancel'])document.addEventListener(k,()=>{g=null});
  document.addEventListener('keydown',e=>{const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],w=document.activeElement;if(!a||!w||!(w.id==='cp-sv'||w.classList.contains('dr-pic')))return;e.preventDefault();
    if(w.id==='cp-sv'){const q=CPICK.p(top('colorpick')),c=v=>Math.max(0,Math.min(1,v));move({s:c(q.s+a[0]*.02),v:c(q.v-a[1]*.02)})}else{const p=top('dropper');DROP.at((p.x??.5)+a[0]*.01,(p.y??.45)+a[1]*.01)}});
})();
