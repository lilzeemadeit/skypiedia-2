/* Share buy lists: one real picture, or words to paste, with your notes unless you switch them off (Z, 2026-12-28). */
SCREENS.buyshare=p=>{
  const ids=(p.ids||[]).filter(i=>BB.get(i)),txt=p.f==='text',notes=!p.nonotes,t=BB.title(ids)+' · '+W('byToGet',BB.left(ids))+'\n'+BB.text(ids,notes);
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('byShare'))}</div><div class="sub">${esc(BB.title(ids))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body"><div class="dk-chips">${[['pic','fmtImage'],['text','byText']].map(([k,w])=>`<button class="chip${txt===(k==='text')?' on':''}" data-bhfmt="${k}">${esc(W(w))}</button>`).join('')}</div>
    ${BB.rows(ids).some(r=>r.notes.length)?`<div class="nm-put"><span>${esc(W('byShowNotes'))}</span><button class="dk-switch${notes?' on':''}" data-bhnotes role="switch" aria-checked="${notes}" aria-label="${esc(W('byShowNotes'))}"><i></i></button></div>`:''}
    ${txt?`<textarea id="by-exp" class="dk-text" readonly>${esc(t)}</textarea><div class="lib-foot"><button class="btn accent" data-bhcopy>${esc(W(p.copied?'copiedShort':'copy'))}</button>${navigator.share&&matchMedia('(pointer:coarse)').matches?`<button class="btn dark" data-bhshare>${esc(W('shareSheet'))}</button>`:''}</div>`
      :DECKPIC.html(BB.forPic(['buy',notes?1:0,...ids].join('|')))}</div>`};
SCREENS.buyshare.popup=true;SCREENS.buyshare.ready=DECKPIC.ready;
/* what the picture maker needs (deckpic.js), from "buy|notes|id|id" */
BB.forPic=key=>{const [,notes,...ids]=key.split('|');return {id:key,name:BB.title(ids),spec:{id:key,title:BB.title(ids),sub:W('byToGet',BB.left(ids)),lead:null,items:BB.rows(ids).filter(r=>r.left).sort(BB.SORT).map(r=>({arts:r.arts,art:r.arts[0],art2:r.arts[1],c:r.c,n:r.left,note:+notes?r.notes.join('; '):''}))}}};
document.addEventListener('click',e=>{const p=BUY.top('buyshare');if(!p)return;const x=e.target.closest('[data-bhfmt],[data-bhnotes],[data-bhcopy],[data-bhshare]');if(!x)return;e.preventDefault();const d=x.dataset;
  if(d.bhfmt)return nav.update({f:d.bhfmt,copied:0});if('bhnotes' in d)return nav.update({nonotes:p.nonotes?0:1,copied:0});
  const text=document.getElementById('by-exp').value;if('bhshare' in d)return navigator.share({text}).catch(()=>{});
  (navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).catch(()=>{}).finally(()=>nav.update({copied:1}))});
