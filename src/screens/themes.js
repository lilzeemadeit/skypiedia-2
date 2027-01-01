/* Themes, on a page of their own since 2027-01-01 (Z); opened from your account. Signed-off mockup: "your account" board.
   Themes for everyone are one sideways row, yours sit under it, then the editor (Z, 2026-12-28/29).
   The pop-up look and boxes lines are in lib/themelook.js, the color picker and dropper in screens/colorpick.js.
   Tap a theme to use it. Each line under "edit" opens right there, so you see every change on the page as you make it.
   Nothing sticks until you save: the bar at the bottom (lib/savebar.js), or the question when you leave (screens/themesave.js). */
const ACCENTS=['#e296dc','#e8607a','#f0904a','#f2c14e','#5fbf7a','#3cc8b4','#5b9cf0','#a77cf0'];
SCREENS.themes=p=>{
  const t=THEME.cur(),open=p.open,msg=p.msg?`<p class="th-tip" id="th-msg" role="status">${esc(W(p.msg,THEME.MAX))}</p>`:'';
  const seg=(k,v,opts)=>`<div class="qs-seg th-seg">${opts.map(([id,w])=>`<button class="${v===id?'on':''}" data-thset="${k}" data-v="${id}" aria-pressed="${v===id}">${esc(W(w))}</button>`).join('')}</div>`;
  /* settings opened from the example sit right under it, otherwise under their own line */
  let bench='';const row=(k,label,val,inner)=>{if(open===k&&p.bench){bench=`<div class="th-in th-bench"><div class="sv-top"><b>${esc(W(label))}</b><button class="th-undo" data-thopen="${k}">${esc(W('done'))}</button></div>${p.msg?msg:''}${inner()}</div>`;return line(k,label,val,()=>'',0)}return line(k,label,val,inner,1)};
  const line=(k,label,val,inner,own)=>`<div class="th-row"><button class="th-h" data-thopen="${k}" aria-expanded="${open===k}"><span>${esc(W(label))}</span><span class="sub"><span class="th-val">${val}</span> <i class="lib-chev${open===k?' on':''}">›</i></span></button>${open===k&&own?`<div class="th-in">${p.msg?msg:''}${inner()}</div>`:''}</div>`;
  const dot=c=>`<i class="th-dot" style="background:${c}"></i>`;
  const tile=x=>{const v=THEME.colors(x).vars,ph=THEME.photo(x);return `<button class="th-tile${x.id===t.id?' on':''}" data-thuse="${x.id}"${x.id===PUB.def()?` data-badge="${esc(W('thDefault'))}"`:''} aria-pressed="${x.id===t.id}"><span class="th-pic" style="background:${ph?`url(${ph}) ${x.px??50}% ${x.py??50}%/cover`:v['--bg']}"><i style="background:${v['--accent']}"></i><i style="background:${v['--dark']}"></i></span><span>${esc(THEME.name(x))}</span></button>`};
  const home={app:'thApp',hi:'thHi',none:'thNone',own:'thOwnT'},tools=k=>`<div class="cp-two"><button class="btn dark" data-pop="colorpick" data-params='{"for":"${k}"}'>${esc(W('thAny'))}</button><button class="btn dark" data-pop="dropper" data-params='{"for":"${k}"}'>${ICON.dropper}${esc(W('cpFrom'))}</button></div>`;
  const photo=()=>`${THEME.photo(t)?`<div class="th-crop"><div class="th-win" id="th-win"><i></i></div><div><span class="sub">${esc(W('thDrag'))}</span><label class="sub">${esc(W('thZoom'))}<input type="range" id="th-zoom" min="100" max="300" value="${Math.round((t.zoom||1)*100)}"></label>
      <label class="th-any">${esc(W('thOther'))}<input type="file" id="th-file" accept="image/*"></label><button class="th-any th-off" data-thnophoto style="background:none;padding:0;align-self:flex-start">${esc(W('thNoPhoto'))}</button></div></div>
      <label class="th-sl"><span>${esc(W('thDim'))}</span><input type="range" id="th-dim" min="0" max="80" value="${t.dim||0}"></label>`
    :`<label class="btn accent th-any" style="align-self:flex-start;height:44px;text-decoration:none">${esc(W('thPick'))}<input type="file" id="th-file" accept="image/*"></label>`}
    <span class="sub">${esc(W('thOrBg'))}</span><div class="th-cols">${THEME.READY.map(x=>`<button class="th-col${!t.photo&&x.bg.join()===t.bg.join()?' on':''}" style="background:linear-gradient(170deg,${x.bg.join()})" data-thbg="${x.id}" aria-label="${esc(THEME.name(x))}"></button>`).join('')}</div>`;
  const accent=()=>{const fix=THEME.accentFix(t);return `<div class="th-cols">${ACCENTS.map(c=>`<button class="th-col${c===t.accent?' on':''}" style="background:${c}" data-thacc="${c}" aria-label="${esc(W(COLOR.word(c)))}"></button>`).join('')}${ACCENTS.includes(t.accent)?'':`<button class="th-col on" style="background:${t.accent}" data-thacc="${t.accent}" aria-label="${esc(W(COLOR.word(t.accent)))}"></button>`}</div>${tools('accent')}
    ${fix?`<p class="th-tip" id="th-fix">${esc(W('thAccLost'))} ${dot(fix)}<button data-thacc="${fix}">${esc(W('thUse'))}</button></p>`:''}`};
  const hl=()=>{const f=THEME.hlFix(t);return `<span class="sub">${esc(W('thHlTap'))}</span><div class="th-cols">${t.hl.map((c,i)=>`<button class="th-col" style="background:${c}" data-pop="colorpick" data-params='{"for":"hl${i}"}' data-thhl="${i}" aria-label="${esc(W('hlColor',i+1))}"></button>`).join('')}</div>
    ${f?`<p class="th-tip" id="th-fix">${esc(W('thHlSame'))} ${dot(t.hl[f.a])}${dot(t.hl[f.b])} ${f.to?`${dot(f.to)}<button data-thhlfix="${f.b}" data-v="${f.to}">${esc(W('thUse'))}</button>`:''}</p>`:''}
    ${t.hl.join()===HLSET.join()?'':`<p class="th-tip"><button data-thhlback>${esc(W('thHlBack'))}</button></p>`}`};
  const list=`${THEME.locked(t)?'':row('name','thName',esc(t.name),()=>`<input class="lib-input" id="th-name" maxlength="30" value="${esc(t.name)}" aria-label="${esc(W('thName'))}">`)}
    ${row('photo','thPhoto',esc(W(t.photo?'thChange':'thAdd')),photo)}
    ${row('home','thHome',esc((t.title.k==='own'&&t.title.v)||W(home[t.title.k])),()=>seg('title',t.title.k,Object.entries(home))+(t.title.k==='own'?`<input class="lib-input" id="th-title" maxlength="30" value="${esc(t.title.v||'')}" placeholder="${esc(W('thOwnPh'))}" aria-label="${esc(W('thHome'))}">`:''))}
    ${row('accent','thAccent',`${dot(t.accent)}${esc(W(COLOR.word(t.accent)))}`,accent)}
    ${row('hl','thHl',t.hl.map(dot).join('')+'<i class="th-dot no"></i>',hl)}
    ${row('look','thLook',LOOK.says(t),()=>LOOK.draw(t,tools,seg))}
    ${row('box','thBox',LOOK.boxSays(t),()=>LOOK.box(t,tools))}
    ${row('word','thWord',esc(W(t.word==='formal'?'wdFormal':'wdCasual')),()=>seg('word',t.word,[['casual','wdCasual'],['formal','wdFormal']]))}
    ${plugged(THEME_ROWS).map(x=>row(x.k,x.label,x.val(t),()=>x.draw(t,p))).join('')}`;
  return `<div class="page">${topBar(W('thTitle'))}
  <div class="th-label">${esc(W('thAll'))}</div>
  <div class="th-strip" id="th-pub">${THEME.pub().map(tile).join('')}</div>
  <div class="th-label">${esc(W('thYours',THEME.mine().length,THEME.MAX))}</div>
  <div class="th-strip" id="th-mine">${THEME.mine().map(tile).join('')}<button class="th-tile" data-thnew><span class="th-pic dark">+</span><span>${esc(W('thMake'))}</span></button></div>
  <div class="card dark th-edit"><h2>${esc(W('thEdit',THEME.name(t)))}</h2>
    ${p.msg&&!open?msg:''}
    <div class="th-build">${LIVE.draw(p,t)}<div class="th-rows">${bench}${list}</div></div>
    ${t.pub?'':p.del&&!t.ready?`<div class="th-foot"><span>${esc(W('thDelAsk',t.name))}</span><button class="ls-danger" data-thdelyes>${esc(W('thDelYes'))}</button><button data-thdel="">${esc(W('thDelNo'))}</button></div>`
      :t.ready?'':`<div class="th-foot"><button data-thnew="copy">${esc(W('thCopy'))}</button><button class="ls-danger" data-thdel="1">${esc(W('thDel'))}</button></div>`}
    <p class="sub th-note">${esc(W(THEME.locked(t)?'thReady':t.pub?'thPubNote':'thOwn'))} ${t.net&&!THEME.locked(t)?`<span id="pu-state" role="status">${PUB.words()}</span>`:''}</p></div>
  <div id="th-save" class="th-save"></div></div>`;
};
SCREENS.themes.ready=()=>{SAVEBAR.show();LIVE.frame()};
(()=>{
  const here=()=>{const s=nav.cur();return s.name==='themes'&&!(s.pops||[]).length?s.params||{}:null};
  const full=()=>PUB.waiting(THEME.cur())?'thWait':THEME.mine().length>=THEME.MAX?'thFull':'thNoRoom';
  /* try a choice: it shows right away, and stays once you save */
  const set=patch=>{THEME.try(patch);nav.update({msg:'',del:''})};
  const ask=next=>nav.pop('themesave',{next});
  document.addEventListener('click',e=>{const p=here();if(!p)return;
    const b=e.target.closest('[data-thuse],[data-thnew],[data-thopen],[data-thset],[data-thacc],[data-thtint],[data-thbox],[data-thpopbg],[data-thbg],[data-thnophoto],[data-thhlfix],[data-thhlback],[data-thdel],[data-thdelyes]');if(!b)return;
    const d=b.dataset,t=THEME.cur();e.preventDefault();
    if(d.thuse){if(d.thuse===THEME.saved().id)return;if(THEME.dirty())return ask({use:d.thuse});SAVEBAR.st={};THEME.use(d.thuse);return nav.update({msg:'',del:'',open:p.open==='name'?'':p.open})}
    if('thnew' in d){if(d.thnew!=='copy'&&THEME.dirty())return ask({new:1});SAVEBAR.st={};const c=THEME.copy(t,d.thnew==='copy'?t.name+' 2':W('thMine',THEME.mine().length+1));return nav.update(c?{open:'name',msg:'',del:''}:{open:'',msg:full(),del:''})}
    if(d.thopen)return nav.update({open:p.open===d.thopen?'':d.thopen,bench:0,ex:'',msg:'',del:''});
    if(d.thset)return set(d.thset==='title'?{title:{...t.title,k:d.v}}:{[d.thset]:d.v});
    if('thtint' in d)return set({tint:d.thtint});
    if('thbox' in d)return set({box:d.thbox?{c:d.thbox,k:(t.box||{}).k??50}:null});
    if('thpopbg' in d)return LOOK.noPic(set);
    if(d.thacc)return set({accent:d.thacc});
    if(d.thbg){const x=THEME.byId(d.thbg);return drop({bg:x.bg,glow:x.glow,shade:x.shade})}
    if('thnophoto' in d)return drop({});
    if(d.thhlfix)return set({hl:t.hl.map((c,i)=>i===+d.thhlfix?d.v:c)});
    if('thhlback' in d)return set({hl:HLSET});
    if('thdel' in d)return nav.update({del:d.thdel,msg:''});
    THEME.remove(t.id);nav.update({del:'',open:'',msg:''})});
  const drop=patch=>{set({...patch,photo:false,tone:null,px:50,py:50,zoom:1,dim:0})};
  /* colors and sliders: the page follows your finger; the details are redrawn once you let go */
  document.addEventListener('input',e=>{if(!here())return;const x=e.target,t=THEME.cur();
    /* names update in place: redrawing here would swallow the tap that takes you out of the box */
    const show=(sel,v)=>{const el=document.querySelector(sel);if(el)el.textContent=v};
    if(x.id==='th-name'){const n=x.value.trim();if(!n)return;THEME.try({name:n});show('.th-edit h2',W('thEdit',n));show('.th-tile.on>span:last-child',n);show('[data-thopen="name"] .th-val',n)}
    else if(x.id==='th-title'){THEME.try({title:{k:'own',v:x.value}});show('.th-h[data-thopen="home"] .th-val',x.value||W('thOwnT'));show('.ex-title',x.value||W('exNoTitle'))}
    else if(x.id==='th-zoom')THEME.try({zoom:x.value/100});
    else if(x.id==='th-dim')THEME.try({dim:+x.value});
    else if(x.dataset.thsl)LOOK.slide(x.dataset.thsl,+x.value)});
  document.addEventListener('change',async e=>{if(!here())return;const x=e.target;
    if(x.type==='range')return nav.update({msg:''});
    if(!['th-file','th-popfile'].includes(x.id)||!x.files[0])return;const pop=x.id==='th-popfile';
    let r;try{r=await PHOTO.read(x.files[0])}catch(err){return nav.update({msg:'thBadPhoto'})}
    const v=Date.now();THEME.tryPic(pop?'pop':'',v,r.data);
    if(pop)return set({look:'photo',pop:v,popTone:r.tone,ppx:null,ppy:null});
    set({photo:v,tone:r.tone,px:50,py:50,zoom:1})});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&here()&&(e.target.id==='th-name'||e.target.id==='th-title'))e.target.blur()});
  /* drag the photo to choose what shows */
  let g=null;
  document.addEventListener('pointerdown',e=>{const w=e.target.closest&&e.target.closest('#th-win');if(!w)return;const t=THEME.cur();g={x:e.clientX,y:e.clientY,px:t.px??50,py:t.py??50,w:w.clientWidth,h:w.clientHeight};w.setPointerCapture(e.pointerId)});
  document.addEventListener('pointermove',e=>{if(!g)return;const c=v=>Math.round(Math.max(0,Math.min(100,v)));THEME.try({px:c(g.px-(e.clientX-g.x)/g.w*100),py:c(g.py-(e.clientY-g.y)/g.h*100)})});
  for(const k of ['pointerup','pointercancel'])document.addEventListener(k,()=>{g=null});
})();
