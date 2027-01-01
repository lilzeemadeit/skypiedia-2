/* The example page in the theme editor (Z, 2027-01-01: more hands-on). Home, a deck or a pop-up, drawn with the theme as you change
   it. Tap a part and its settings open right under it; drag a picture to move it, drag its corner to resize it. The list of
   settings below does the same things, for anyone who'd rather. Only looks change here: buttons and boxes keep their places, so
   no theme can break a page on another screen size. p.ex = which page, p.bench = the open settings sit under the example. */
const LIVE={
  PAGES:[['home','exHome'],['deck','exDeck'],['pop','exPop']],
  page(p){return p.ex||(p.open==='look'?'pop':p.open==='hl'?'deck':'home')},
  draw(p,t){const pg=LIVE.page(p),on=k=>p.open===k?' tb-on':'',part=(k,cls,inner,label)=>`<button class="tb ${cls}${on(k)}" data-tb="${k}" aria-label="${esc(W(label))}">${inner}</button>`,bg=THEME.photo(t),grip=k=>`<i class="lk-grip" data-grip="${k}" aria-hidden="true"></i>`;
    const scene=pg==='pop'?LOOK.sample(t,on('look'),`<span id="lk-box">${grip('psize')}</span>`)
      :`<div class="th-samp tall${bg?' bg':''}${on('photo')}" id="th-ex" data-tb="photo"><div class="th-sbg"></div>${pg==='home'?
        `<div class="ex-top">${part('home','ex-title',esc(THEME.title(t)||W('exNoTitle')),'thHome')}<span class="ex-pill">${esc(AUTH.name()||W('signIn'))}</span></div>
        ${part('accent','accent ex-big',`<b>${esc(W('search'))}</b><span>${esc(W('searchSub'))}</span>`,'thAccent')}<div class="ex-two">${part('box','dark',`<b>${esc(W('createNew'))}</b>`,'thBox')}${part('box','dark',`<b>${esc(W('library'))}</b>`,'thBox')}</div>`
        :`<div class="ex-top"><b class="ex-title">${esc(W('smDeck'))}</b>${part('accent','accent ex-add',`<b>${esc(W('addCards'))}</b>`,'thAccent')}</div>${part('box','dark ex-head',`<b>Monkey.D.Luffy</b><span>OP01-003 · ${esc(W('nCards',50))}</span>`,'thBox')}
        ${part('hl','ex-cards',LIVE.CARDS.map((c,i)=>`<span class="ph"${i<4?` style="box-shadow:0 0 0 3px ${t.hl[i]}"`:''}>${picImg(c)}</span>`).join(''),'thHl')}`}${bg?grip('zoom'):''}</div>`;
    return `<div class="th-live${p.bench&&p.open?' stay':''}"><div class="qs-seg ex-seg" role="group" aria-label="${esc(W('exLabel'))}">${LIVE.PAGES.map(([k,w])=>`<button class="${k===pg?'on':''}" data-expage="${k}" aria-pressed="${k===pg}">${esc(W(w))}</button>`).join('')}</div>${scene}<p class="sub ex-hint">${esc(W(pg==='pop'?LOOK.can(t)?'exDrag':'exTapPop':bg?'exDrag':'exTap'))}</p></div>`},
  CARDS:['OP01-016','OP01-025','OP01-006','OP01-013','OP01-017','OP01-029','OP01-030','OP01-026'],
  /* the thin frame around a smaller pop-up picture, with its corner to pull. It sits exactly on the picture */
  _r:{},
  ratio(src){const k=src.length+src.slice(-40);if(LIVE._r[k])return LIVE._r[k];const im=new Image();im.onload=()=>{LIVE._r={[k]:im.naturalWidth/im.naturalHeight};LIVE.frame()};im.src=src;return 0},
  frame(){const b=document.getElementById('lk-box');if(!b)return;const t=THEME.cur(),src=t.look==='photo'&&t.popfit==='small'?THEME.popPhoto(t)||THEME.photo(t):'',r=src&&LIVE.ratio(src);b.hidden=!r;if(!r)return;
    const o=b.parentElement,W0=o.clientWidth,H0=o.clientHeight,w=W0*(t.psize??40)/100,h=w/r,x=LIVE.pos(t);b.style.cssText=`left:${(W0-w)*x[0]/100}px;top:${(H0-h)*x[1]/100}px;width:${w}px;height:${h}px`;
    /* pull from the corner that has room to grow */
    const g=b.firstElementChild;g.style.cssText=`${x[0]>50?'left':'right'}:-11px;${x[1]>50?'top':'bottom'}:-11px`},
  pos(t){return [t.ppx??(t.pop?50:t.px??50),t.ppy??(t.pop?50:t.py??50)]},
};
(()=>{
  const here=()=>{const s=nav.cur();return s.name==='themes'&&!(s.pops||[]).length?s.params||{}:null},lim=(v,a,b)=>Math.max(a,Math.min(b,v));let g=null,moved=false;
  document.addEventListener('pointerdown',e=>{moved=false;if(!here()||!e.target.closest)return;const q=e.target.closest('[data-grip]'),t=THEME.cur();
    if(q){const k=q.dataset.grip,[x]=LIVE.pos(t);g=k==='zoom'?{k,x:e.clientX,y:e.clientY,v:t.zoom||1}:{k,x:e.clientX,v:t.psize??40,w:q.closest('.pop-look').clientWidth,f:x>50?-x/100:1-x/100};q.setPointerCapture(e.pointerId);e.preventDefault();e.stopImmediatePropagation();return}
    /* the background: anywhere on the example moves it, as long as you drag; a tap still opens that part */
    const s=e.target.closest('#th-ex.bg');if(s)g={k:'bg',el:s,id:e.pointerId,x:e.clientX,y:e.clientY,px:t.px??50,py:t.py??50,w:s.clientWidth,h:s.clientHeight}},true);
  document.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=(e.clientY-g.y)||0;if(!moved&&Math.hypot(dx,dy)<5)return;
    if(!moved){moved=true;if(g.el)try{g.el.setPointerCapture(g.id)}catch(x){}}
    if(g.k==='bg')THEME.try({px:Math.round(lim(g.px-dx/g.w*100,0,100)),py:Math.round(lim(g.py-dy/g.h*100,0,100))});
    else if(g.k==='zoom')THEME.try({zoom:+lim(g.v+(dx+dy)/160,1,3).toFixed(2)});
    else THEME.try({psize:Math.round(lim(g.v+dx/g.f/g.w*100,10,100))})});
  for(const k of ['pointerup','pointercancel'])document.addEventListener(k,()=>{if(g){const m=moved;g=null;if(m)setTimeout(()=>{if(here())nav.redraw()})}});
  document.addEventListener('click',e=>{const p=here();if(!p)return;const a=e.target.closest('[data-expage]'),b=e.target.closest('[data-tb]');if(!a&&!b)return;e.preventDefault();
    if(a)return nav.update({ex:a.dataset.expage});
    /* a drag is not a tap */
    if(moved||LOOK.dragged){moved=LOOK.dragged=false;return}
    const k=b.dataset.tb;nav.update({open:k,bench:1,ex:LIVE.page(p),msg:'',del:''});
    const top=document.querySelector('.th-live').getBoundingClientRect().top;if(innerWidth<900&&top>76)scrollBy({top:top-76,behavior:'smooth'})});
})();
