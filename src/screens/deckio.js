/* Import and share pop-ups for a deck (Skypiedia 1's import / export sheets).
   Import: paste a list from a deck builder or simulator (4xOP01-016 · 4 OP01-016 · 4 Nami (OP01-016) · 4 Nami · JSON),
   then every card is shown to check (importcheck.js), then "add", or "replace this deck" which asks first.
   Share: the list as sim text, names + numbers, or names only, with copy (and the phone's share sheet), or a real
   picture of the deck to send or save (deckpic.js). What you've typed and which tab you're on survive a refresh. */
SCREENS.deckimport=p=>{
  const d=LIB.byId(p.id);if(!d||d.type!=='deck')return '';
  const r=p.done;
  const head=`<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('importTitle'))}</div><div class="sub">${esc(d.name)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>`;
  if(r)return head+`<div class="pop-body">${IMPORT.done(r)}
    <div class="lib-foot"><button class="btn accent" data-close>${esc(W('done'))}</button></div></div>`;
  if(p.chk)return head+`<div class="pop-body">${CHK.html(p,d)}</div>`;
  return head+`<div class="pop-body">${CHK.kept(d)}<p class="sub">${esc(W('importHint'))}</p>
    <textarea id="dk-imp" class="dk-text" placeholder="1xOP11-040&#10;4xOP11-041&#10;…">${esc(p.txt||'')}</textarea>
    ${p.err?`<p class="sub dk-err">${esc(W(p.err))}</p>`:''}
    <button class="btn accent" data-dkimp="next">${esc(W('icNext'))}</button></div>`;
};
SCREENS.deckimport.popup=true;
SCREENS.deckshare=p=>{
  const d=LIB.byId(p.id);if(!d||d.type!=='deck')return '';
  const f=['sim','names','plain','image'].includes(p.f)?p.f:'sim';
  const tabs=`<div class="dk-chips">${[['sim','fmtSim'],['names','fmtNames'],['plain','fmtPlain'],['image','fmtImage']].map(([k,w])=>`<button class="chip${f===k?' on':''}" data-dkfmt="${k}">${esc(W(w))}</button>`).join('')}</div>`;
  const body=f==='image'?DECKPIC.html(d)
    :`<textarea id="dk-exp" class="dk-text" readonly>${esc(DK.text(d,f))}</textarea>
      <div class="lib-foot"><button class="btn accent" data-dkcopy>${esc(W(p.copied?'copiedShort':'copy'))}</button>${navigator.share&&matchMedia('(pointer:coarse)').matches?`<button class="btn dark" data-dkshare>${esc(W('shareSheet'))}</button>`:''}</div>`;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('shareTitle'))}</div><div class="sub">${esc(d.name)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">${tabs}${body}</div>`;
};
SCREENS.deckshare.popup=true;SCREENS.deckshare.ready=DECKPIC.ready;

(()=>{
  const top=n=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t&&t.name===n?t.params:null};
  document.addEventListener('input',e=>{if(e.target.id==='dk-imp'&&top('deckimport'))nav.quiet({txt:e.target.value,err:null})});
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-dkimp],[data-dkfmt],[data-dkcopy],[data-dkshare]');if(!b)return;
    const a=b.dataset;
    if(a.dkfmt||'dkcopy' in a||'dkshare' in a){const p=top('deckshare');if(!p)return;e.preventDefault();const d=LIB.byId(p.id);if(!d)return;
      if(a.dkfmt)return nav.update({f:a.dkfmt,copied:0});
      const txt=DK.text(d,p.f||'sim');
      if('dkshare' in a)return navigator.share({title:d.name,text:txt}).catch(()=>{});
      return (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).catch(()=>{}).finally(()=>nav.update({copied:1}))}
    const p=top('deckimport'),d=p&&LIB.byId(p.id);if(!d)return;e.preventDefault();
    CHK.read((document.getElementById('dk-imp')||{}).value||'',d);
  });
})();
