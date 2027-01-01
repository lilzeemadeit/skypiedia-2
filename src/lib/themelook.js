/* The "pop-up look" and "boxes on the page" lines in the theme editor (Z, 2026-12-29): pop-ups are glass, solid or any picture;
   glass has a see-through slider; the color is a ready one, any exact color, or one picked from a picture.
   Only the settings that fit the look you picked show. The example (lib/themelive.js) changes as you slide. */
const TINTS=['#4a3460','#1e1c24','#103e54','#1c4636','#68223a','#e8a9dc','#f3e6cd','#ffffff'];
const LOOK={
  w(c){return esc(W(COLOR.word(c)))},
  says(t){const c=t.tint?`<i class="th-dot" style="background:${t.tint}"></i>${LOOK.w(t.tint)}`:'';
    return t.look==='photo'?esc(W(t.pop?'lkYourPic':'lkPicBg')):esc(W(t.look==='solid'?'lkSolid':'lkGlass'))+(c?' · '+c:'')},
  boxSays(t){return t.box?`<i class="th-dot" style="background:${t.box.c}"></i>${LOOK.w(t.box.c)}`:esc(W('thMatch'))},
  /* there is a picture to place */
  can(t){return t.look==='photo'&&!!(THEME.popPhoto(t)||THEME.photo(t))},
  /* fill the pop-up, or smaller in a spot you pick: drag it on the sample, or tap one of the nine spots */
  place(t,seg){const x=t.ppx??50,y=t.ppy??50;return `<b class="th-h3">${esc(W('lkPlace'))}</b>${seg('popfit',t.popfit||'fill',[['fill','lkFill'],['small','lkSmall']])}
      ${t.popfit==='small'?LOOK.slider('psize','lkSize',t.psize??40,'lkSmaller','lkBigger',10):''}
      <div class="lk-place"><div class="lk-spots" role="group" aria-label="${esc(W('lkPlace'))}">${[0,50,100].flatMap(b=>[0,50,100].map(a=>`<button data-lkspot="${a},${b}" class="${a===x&&b===y?'on':''}" aria-pressed="${a===x&&b===y}" aria-label="${esc(W('lkSpot_'+a+'_'+b))}"><i></i></button>`)).join('')}</div><span class="sub">${esc(W(t.popfit==='small'?'lkDragSmall':'lkDragFill'))}</span></div>`},
  sample(t,cls='',frame=''){const row=(n,s)=>`<div class="dark th-srow"><i></i><span><b>${n}</b><span class="sub">${s}</span></span><span class="accent">${esc(W('smAdd'))}</span></div>`;
    return `<div class="th-samp tall${LOOK.can(t)?' drag':''}" id="th-samp"><div class="th-sbg"></div><i class="th-sdeck" data-w="${esc(W('smDeck'))}"></i><div class="th-sdim"></div><div class="pop-look sheet tb${cls}" data-tb="look" role="button" tabindex="0" aria-label="${esc(W('thLook'))}"><b>${esc(W('addCards'))}</b>${row('Nami','OP01-016 · '+esc(W('costN',1)))}${row('Roronoa Zoro','OP01-025 · '+esc(W('costN',3)))}${frame}</div></div>`},
  slider(k,label,v,a,b,min=0){return `<label class="th-sl"><span>${esc(W(label))}</span><input type="range" data-thsl="${k}" min="${min}" max="100" value="${v}"><span class="sub"><span>${esc(W(a))}</span><span>${esc(W(b))}</span></span></label>`},
  cols(attr,cur){const own=cur&&!TINTS.includes(cur)?[cur]:[];
    return `<div class="th-cols"><button class="th-col th-match${cur?'':' on'}" data-${attr}="" aria-label="${esc(W('thMatch'))}" title="${esc(W('thMatch'))}">A</button>${[...TINTS,...own].map(c=>`<button class="th-col${c===cur?' on':''}" style="background:${c}" data-${attr}="${c}" aria-label="${LOOK.w(c)}"></button>`).join('')}</div>`},
  draw(t,tools,seg){
    const T=THEME.colors(t),pp=THEME.popPhoto(t),ph=THEME.photo(t),bg=ph?`url(${ph}) 50% 50%/cover`:T.vars['--bg'];
    const color=`<b class="th-h3">${esc(W(t.look==='solid'?'lkColor':'lkTint'))}</b>${LOOK.cols('thtint',t.tint)}${tools('tint')}`;
    const pic=()=>`<b class="th-h3">${esc(W('lkPic'))}</b><div class="th-pics"><button class="${t.pop?'':'on'}" data-thpopbg aria-pressed="${!t.pop}"><i style="background:${bg}"></i>${esc(W('lkPicBg'))}</button>
      ${pp?`<button class="on" aria-pressed="true"><i style="background:url(${pp}) 50% 50%/cover"></i>${esc(W('lkPicOwn'))}</button>`:''}<label><i class="dark">+</i>${esc(W('lkPicNew'))}<input type="file" id="th-popfile" accept="image/*"></label></div>
      ${LOOK.can(t)?LOOK.place(t,seg):''}
      ${LOOK.slider('pfade','lkFade',t.pfade??60,'lkLess','lkMore')}${pp||ph?LOOK.slider('psoft','lkSoft',t.psoft||0,'lkLess','lkMore'):''}`;
    return `${seg('look',t.look,[['glass','lkGlass'],['solid','lkSolid'],['photo','lkPicture']])}
      ${t.look==='glass'?LOOK.slider('clear','lkClear',t.clear??Math.round(T.pop.sa*100),'lkThin','lkFull',10):''}${t.look==='photo'?pic():''}${color}
      <p class="th-tip"><button data-pop="card" data-id="OP01-001">${esc(W('lkSee'))} ›</button></p>`},
  box(t,tools){return `${LOOK.cols('thbox',(t.box||{}).c)}${tools('box')}${t.box?LOOK.slider('box','lkClear',t.box.k??50,'lkThin','lkFull')+`<span class="sub">${esc(W('lkBoxNote'))}</span>`:''}`},
  slide(k,v){const t=THEME.cur();THEME.try(k==='box'?{box:{...t.box,k:v}}:{[k]:v})},
  /* pop-ups share the background again */
  noPic(set){set({pop:0,popTone:null,ppx:null,ppy:null})},
};
/* dragging the picture on the sample. It follows your finger: how far it can travel is the difference between its size and the pop-up's */
(()=>{let g=null;const c=v=>Math.round(Math.max(0,Math.min(100,v)));
  document.addEventListener('pointerdown',e=>{LOOK.dragged=false;const s=e.target.closest&&e.target.closest('#th-samp.drag');if(!s)return;const t=THEME.cur(),b=s.querySelector('.pop-look').getBoundingClientRect(),im=new Image(),pp=THEME.popPhoto(t);
    im.onload=()=>{if(!g)return;const r=im.naturalWidth/im.naturalHeight,w=t.popfit==='small'?b.width*(t.psize??40)/100:Math.max(b.width,b.height*r);g.fx=b.width-w;g.fy=b.height-w/r};
    g={x:e.clientX,y:e.clientY,px:t.ppx??(pp?50:t.px??50),py:t.ppy??(pp?50:t.py??50),fx:0,fy:0};im.src=pp||THEME.photo(t);s.setPointerCapture(e.pointerId);e.preventDefault()});
  document.addEventListener('pointermove',e=>{if(!g||!LOOK.dragged&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;LOOK.dragged=true;const go=(p,d,f)=>Math.abs(f)<2?p:c(p+d/f*100);THEME.try({ppx:go(g.px,e.clientX-g.x,g.fx),ppy:go(g.py,e.clientY-g.y,g.fy)})});
  for(const k of ['pointerup','pointercancel'])document.addEventListener(k,()=>{if(!g)return;g=null;if(LOOK.dragged)setTimeout(()=>nav.redraw())});
  document.addEventListener('click',e=>{const x=e.target.closest('[data-lkspot]');if(!x)return;e.preventDefault();const [a,b]=x.dataset.lkspot.split(',').map(Number);THEME.try({ppx:a,ppy:b});nav.update({msg:''})});
})();
