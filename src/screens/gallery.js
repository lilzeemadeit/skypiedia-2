/* Extra on home, off until you switch it on in themes (Z, 2026-12-29): a row of cards that aren't out yet.
   Swipe along it; tap one to see it big, ‹ › for the next one. Cards come from comingup_data.js. */
const GALLERY={
  set:n=>COMING.SETS[n.split('-')[0]],
  /* a set's cards leave the row the day it comes out */
  list(){const t=DAY.now();return COMING.CARDS.filter(c=>GALLERY.set(c.n)[1]>t)},
  /* the name sits behind the picture, so a missing picture still says which card it is */
  pic:c=>`<span class="ph up-ph"><span class="up-alt"><b>${esc(c.name).replace(/\.(?=\S)/g,".<wbr>")}</b>${esc(c.n)}</span><img loading="lazy" referrerpolicy="no-referrer" src="${esc(c.img)}" alt="" onerror="${NOIMG}"></span>`,
  draw(){const l=GALLERY.list();
    return `<section class="dark up-box" aria-label="${esc(W('upTitle'))}"><div class="up-h"><b>${esc(W('upTitle'))}</b>${l.length?`<span class="sub">${esc(GALLERY.out(l[0]))}</span>`:''}</div>
    ${l.length?`<div class="up-row">${l.map(c=>`<button class="up-c" data-pop="upcard" data-id="${esc(c.n)}" aria-label="${esc(c.name)}">${GALLERY.pic(c)}</button>`).join('')}</div>`:`<p class="sub up-no">${esc(W('upNone'))}</p>`}</section>`},
  out(c){const s=GALLERY.set(c.n);return W('upOut',s[0],DAY.say(s[1]))},
  go(step){const top=(nav.cur().pops||[]).slice(-1)[0];if(!top||top.name!=='upcard')return;const l=GALLERY.list(),c=l[l.findIndex(x=>x.n===top.params.id)+step];if(c)nav.update({id:c.n})},
  /* redrawing home (closing the big card) keeps the row where you left it */
  x:0,
};
HOME_PARTS.push({id:'gallery',order:1,on:()=>HOMESHOW.on('gallery'),draw:GALLERY.draw});
SCREENS.upcard=p=>{
  const l=GALLERY.list(),i=l.findIndex(c=>c.n===p.id),c=l[i];
  const x=`<button class="round dark zoom-x" data-close aria-label="${esc(W('close'))}">${ICON.x}</button>`;if(!c)return `${x}<p class="up-gone">${esc(W('upNone'))}</p>`;
  const side=(k,d)=>l[i+d]?`<button class="zoom-nav ${k}" data-upgo="${d}" aria-label="${esc(W(d<0?'prevCard':'nextCard'))}">${d<0?ICON.back:ICON.back.replace('<svg','<svg style="transform:scaleX(-1)"')}</button>`:'';
  return `${x}${side('prev',-1)}${side('next',1)}<button class="up-big" data-close aria-label="${esc(W('close'))}">${GALLERY.pic(c)}</button>
  <div class="up-cap"><b>${esc(c.name)}</b><span>${esc(c.n)} · ${esc(GALLERY.out(c))}</span></div>`;
};
SCREENS.upcard.popup=true;
document.addEventListener('click',e=>{const t=e.target.closest('[data-upgo]');if(t){e.preventDefault();GALLERY.go(+t.dataset.upgo)}});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')GALLERY.go(-1);else if(e.key==='ArrowRight')GALLERY.go(1)});
document.addEventListener('scroll',e=>{if(e.target.classList&&e.target.classList.contains('up-row'))GALLERY.x=e.target.scrollLeft},true);
new MutationObserver(()=>{const r=document.querySelector('.up-row');if(r&&GALLERY.x&&!r.dataset.at){r.dataset.at=1;r.scrollLeft=GALLERY.x}}).observe(document.getElementById('app'),{childList:true});
