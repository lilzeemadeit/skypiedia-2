/* Tapping the page beside a pop-up closes it (Z, 2026-12-31), the same as its ×: only the one on top, and you stay where you were.
   A drag or scroll that only ends out there doesn't count. If you typed something that would be lost, it asks first. */
(()=>{
  const LOSES='#by-note,#pu-name,#dk-imp,#qs-paste';
  /* something you wrote that isn't kept anywhere yet, or a pasted list you're still checking */
  const typed=l=>{const t=(nav.cur().pops||[]).slice(-1)[0],p=t?t.params:{},of=p.of&&LIB.byId(p.of);
    return [...l.querySelectorAll(LOSES)].some(x=>x.value.trim()&&(x.tagName==='TEXTAREA'||x.value!==x.defaultValue))||t&&t.name==='naming'&&!!(p.v||'').trim()&&p.v.trim()!==(of?of.name:'')||!!(p.chk&&!p.done)};
  let down=null;
  const beside=e=>e.target.classList&&e.target.classList.contains('pop-layer');
  document.addEventListener('pointerdown',e=>{down=beside(e)?{x:e.clientX,y:e.clientY}:null});
  document.addEventListener('click',e=>{
    const k=e.target.closest('[data-keep]');if(k){e.preventDefault();if(k.dataset.keep==='close')return nav.close();return k.closest('.pop-keep').remove()}
    if(!beside(e)||!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)return;down=null;const l=e.target;
    if(l.querySelector('.pop-keep'))return;
    if(!typed(l))return nav.close();
    l.insertAdjacentHTML('beforeend',`<div class="pop-keep" role="alertdialog" aria-label="${esc(W('pkAsk'))}"><b>${esc(W('pkAsk'))}</b><div class="ac-btns"><button class="btn dark" data-keep="close">${esc(W('pkClose'))}</button><button class="btn accent" data-keep="stay">${esc(W('pkStay'))}</button></div></div>`);
    l.querySelector('[data-keep="stay"]').focus({preventScroll:true})});
})();
