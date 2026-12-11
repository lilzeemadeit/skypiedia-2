/* Import and share pop-ups for a deck (Skypiedia 1's import / export sheets).
   Import: paste a list from a deck builder or simulator (4xOP01-016 · 4 OP01-016 · 4 Nami (OP01-016) · 4 Nami · JSON),
   then "add to this deck", or "replace this deck" which asks first. Lines it can't read are listed, never dropped quietly.
   Share: the list as sim text, names + numbers, or names only, with copy (and the phone's share sheet), or a picture
   of the deck to screenshot. What you've typed and which tab you're on survive a refresh. */
SCREENS.deckimport=p=>{
  const d=LIB.byId(p.id);if(!d||d.type!=='deck')return '';
  const r=p.done;
  const head=`<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('importTitle'))}</div><div class="sub">${esc(d.name)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>`;
  if(r)return head+`<div class="pop-body"><div class="dk-legal dk-done">${esc(W('importAdded',r.n))}${r.lead?' '+esc(W('leaderSet',r.lead)):''}</div>
    ${r.bad&&r.bad.length?`<div class="dk-issues"><b>${esc(W('notRead',r.bad.length))}</b>${r.bad.slice(0,8).map(x=>`<div>${esc(x)}</div>`).join('')}${r.bad.length>8?'<div>…</div>':''}</div>`:''}
    ${r.capped?`<div class="dk-issues">${esc(W('overFour',r.capped))}</div>`:''}
    <div class="lib-foot"><button class="btn accent" data-close>${esc(W('done'))}</button></div></div>`;
  return head+`<div class="pop-body"><p class="sub">${esc(W('importHint'))}</p>
    <textarea id="dk-imp" class="dk-text" placeholder="1xOP11-040&#10;4xOP11-041&#10;…">${esc(p.txt||'')}</textarea>
    ${p.err?`<p class="sub dk-err">${esc(W(p.err))}</p>`:''}
    ${p.ask?`<div class="ls-menu sheet"><b>${esc(W('replaceAsk',LIB.size(d)))}</b><p class="sub">${esc(W('replaceWhy'))}</p><div class="lib-foot"><button class="btn accent" data-dkimp="keep">${esc(W('keepThem'))}</button><button class="btn dark ls-danger" data-dkimp="replace-yes">${esc(W('yesReplace'))}</button></div></div>`
      :`<div class="lib-foot"><button class="btn accent" data-dkimp="add">${esc(W('importAdd'))}</button><button class="btn dark" data-dkimp="replace">${esc(W('importReplace'))}</button></div>`}</div>`;
};
SCREENS.deckimport.popup=true;
SCREENS.deckshare=p=>{
  const d=LIB.byId(p.id);if(!d||d.type!=='deck')return '';
  const f=['sim','names','plain','image'].includes(p.f)?p.f:'sim';
  const tabs=`<div class="dk-chips">${[['sim','fmtSim'],['names','fmtNames'],['plain','fmtPlain'],['image','fmtImage']].map(([k,w])=>`<button class="chip${f===k?' on':''}" data-dkfmt="${k}">${esc(W(w))}</button>`).join('')}</div>`;
  const ld=E.BY[d.leader];
  const body=f==='image'?`<div class="dk-img"><div class="dk-img-h"><span class="ph"><img referrerpolicy="no-referrer" src="${cardImg(DK.art(d,d.leader))}" alt="" onerror="${NOIMG}"></span><div><b>${esc(d.name)}</b><div class="sub">${esc(ld.name)} · ${LIB.size(d)} / 50</div></div></div>
      <div class="dk-img-g">${E.deckCards(d).map(({c,n})=>`<span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(DK.art(d,c.id))}" alt="${esc(c.name)}" onerror="${NOIMG}"><b>×${n}</b></span>`).join('')}</div></div>
      <p class="sub">${esc(W('imageHint'))}</p>`
    :`<textarea id="dk-exp" class="dk-text" readonly>${esc(DK.text(d,f))}</textarea>
      <div class="lib-foot"><button class="btn accent" data-dkcopy>${esc(W(p.copied?'copiedShort':'copy'))}</button>${navigator.share&&matchMedia('(pointer:coarse)').matches?`<button class="btn dark" data-dkshare>${esc(W('shareSheet'))}</button>`:''}</div>`;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('shareTitle'))}</div><div class="sub">${esc(d.name)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">${tabs}${body}</div>`;
};
SCREENS.deckshare.popup=true;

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
    const p=top('deckimport');if(!p)return;e.preventDefault();
    const d=LIB.byId(p.id);if(!d)return;
    const t=((document.getElementById('dk-imp')||{}).value)||p.txt||'';
    if(a.dkimp==='keep')return nav.update({ask:0});
    if(!t.trim())return nav.update({txt:t,err:'pasteFirst'});
    const r=E.parseDeckText(t),ids=Object.keys(r.cards);
    if(!ids.length&&!r.leader)return nav.update({txt:t,err:'cantRead'});
    if(a.dkimp==='replace')return nav.update({txt:t,ask:1});
    if(a.dkimp==='replace-yes'){d.cards={};const keep=d.vers||{};d.vers={};if(keep[d.leader])d.vers[d.leader]=keep[d.leader]}
    let n=0,capped=0;
    for(const cid of ids){const to=(d.cards[cid]||0)+r.cards[cid];if(to>E.maxCopies(E.BY[cid]))capped++;d.cards[cid]=to;n+=r.cards[cid]}
    let lead=null;if(r.leader&&r.leader!==d.leader){d.leader=r.leader;lead=E.BY[r.leader].name}
    d.ts=Date.now();store.save();
    return nav.update({txt:'',ask:0,err:null,done:{n,lead,bad:r.bad,capped}});
  });
})();
