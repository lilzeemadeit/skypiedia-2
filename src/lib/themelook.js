/* The "pop-up look" and "boxes on the page" lines in the theme editor (Z, 2026-12-29): pop-ups are glass, solid or any picture;
   glass has a see-through slider; the color is a ready one, any exact color, or one picked from a picture.
   Only the settings that fit the look you picked show. The little pop-up above them changes as you slide. */
const TINTS=['#4a3460','#1e1c24','#103e54','#1c4636','#68223a','#e8a9dc','#f3e6cd','#ffffff'];
const LOOK={
  w(c){return esc(W(COLOR.word(c)))},
  says(t){const c=t.tint?`<i class="th-dot" style="background:${t.tint}"></i>${LOOK.w(t.tint)}`:'';
    return t.look==='photo'?esc(W(t.pop?'lkYourPic':'lkPicBg')):esc(W(t.look==='solid'?'lkSolid':'lkGlass'))+(c?' · '+c:'')},
  boxSays(t){return t.box?`<i class="th-dot" style="background:${t.box.c}"></i>${LOOK.w(t.box.c)}`:esc(W('thMatch'))},
  sample(t){const row=(n,s)=>`<div class="dark th-srow"><i></i><span><b>${n}</b><span class="sub">${s}</span></span><span class="accent">${esc(W('smAdd'))}</span></div>`;
    return `<div class="th-samp" aria-hidden="true"><div class="th-sbg"></div><i class="th-sdeck" data-w="${esc(W('smDeck'))}"></i><div class="th-sdim"></div><div class="pop-look sheet"><b>${esc(W('addCards'))}</b>${row('Nami','OP01-016 · '+esc(W('costN',1)))}${row('Roronoa Zoro','OP01-025 · '+esc(W('costN',3)))}</div></div>`},
  slider(k,label,v,a,b,min=0){return `<label class="th-sl"><span>${esc(W(label))}</span><input type="range" data-thsl="${k}" min="${min}" max="100" value="${v}"><span class="sub"><span>${esc(W(a))}</span><span>${esc(W(b))}</span></span></label>`},
  cols(attr,cur){const own=cur&&!TINTS.includes(cur)?[cur]:[];
    return `<div class="th-cols"><button class="th-col th-match${cur?'':' on'}" data-${attr}="" aria-label="${esc(W('thMatch'))}" title="${esc(W('thMatch'))}">A</button>${[...TINTS,...own].map(c=>`<button class="th-col${c===cur?' on':''}" style="background:${c}" data-${attr}="${c}" aria-label="${LOOK.w(c)}"></button>`).join('')}</div>`},
  draw(t,tools,seg){
    const T=THEME.colors(t),pp=THEME.popPhoto(t),ph=THEME.photo(t),bg=ph?`url(${ph}) 50% 50%/cover`:T.vars['--bg'];
    const color=`<b class="th-h3">${esc(W(t.look==='solid'?'lkColor':'lkTint'))}</b>${LOOK.cols('thtint',t.tint)}${tools('tint')}`;
    const pic=()=>`<b class="th-h3">${esc(W('lkPic'))}</b><div class="th-pics"><button class="${t.pop?'':'on'}" data-thpopbg aria-pressed="${!t.pop}"><i style="background:${bg}"></i>${esc(W('lkPicBg'))}</button>
      ${pp?`<button class="on" aria-pressed="true"><i style="background:url(${pp}) 50% 50%/cover"></i>${esc(W('lkPicOwn'))}</button>`:''}<label><i class="dark">+</i>${esc(W('lkPicNew'))}<input type="file" id="th-popfile" accept="image/*"></label></div>
      ${LOOK.slider('pfade','lkFade',t.pfade??60,'lkLess','lkMore')}${pp||ph?LOOK.slider('psoft','lkSoft',t.psoft||0,'lkLess','lkMore'):''}`;
    return `${seg('look',t.look,[['glass','lkGlass'],['solid','lkSolid'],['photo','lkPicture']])}${LOOK.sample(t)}
      ${t.look==='glass'?LOOK.slider('clear','lkClear',t.clear??Math.round(T.pop.sa*100),'lkThin','lkFull',10):''}${t.look==='photo'?pic():''}${color}
      <p class="th-tip"><button data-pop="card" data-id="OP01-001">${esc(W('lkSee'))} ›</button></p>`},
  box(t,tools){return `${LOOK.cols('thbox',(t.box||{}).c)}${tools('box')}${t.box?LOOK.slider('box','lkClear',t.box.k??50,'lkThin','lkFull')+`<span class="sub">${esc(W('lkBoxNote'))}</span>`:''}`},
  slide(k,v){const t=THEME.cur();THEME.edit(k==='box'?{box:{...t.box,k:v}}:{[k]:v})},
  /* pop-ups share the background again; their own picture is only let go once the choice is saved */
  noPic(set){set({pop:0,popTone:null});const t=THEME.cur();if(!t.ready&&!t.pop)try{localStorage.removeItem(CONFIG.keys.photo+t.id+'pop')}catch(e){}},
};
