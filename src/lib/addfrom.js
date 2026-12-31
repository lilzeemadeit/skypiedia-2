/* The "from decks", "from lists" and "paste / import" tabs of the add cards pop-up (addcards.js).
   From decks / lists: pick one, then add single cards with −/+ or all of them; the one you copy from never changes.
   A deck only takes cards its leader can hold, and stops at 4 copies / 50 cards; what didn't fit is counted.
   "undo" puts your deck or list back how it was before "add all". */
const FROM={
  sources(t,kind){return (kind==='decks'?LIB.decks():LIB.lists()).filter(l=>l.id!==t.id&&LIB.size(l)).sort((a,b)=>(b.ts||0)-(a.ts||0))},
  /* [card, art, copies], cheapest first */
  rows(s){return (s.type==='deck'?Object.keys(s.cards).filter(id=>E.BY[id]).flatMap(id=>VSET.of(s,id).map(([a,n])=>[E.BY[id],a,n])):Object.entries(s.cards).map(([k,n])=>[E.BY[E.baseOf(k)],k,n]))
    .filter(x=>x[0]).sort((a,b)=>(a[0].cost??99)-(b[0].cost??99)||a[0].name.localeCompare(b[0].name)||a[1].localeCompare(b[1]))},
  ok(t,c){return t.type!=='deck'||c.cat!=='Leader'&&LIB.fits(t.leader,c.id)},
  /* a deck is topped up to the copies the other one has; a list gets them on top of what's there */
  addAll(t,s){const was=JSON.stringify({cards:t.cards,vers:t.vers,alts:t.alts,hl:t.hl});let n=0,left=0;const all={};
    this.rows(s).forEach(([c,k,q])=>{if(!this.ok(t,c)){left+=q;return}
      all[c.id]=(all[c.id]||0)+q;let want=t.type==='deck'?Math.min(q,Math.max(0,all[c.id]-LIB.count(t,c.id))):q;while(want>0&&LIB.step(t,c.id,k,1)){want--;n++}left+=want});
    this._undo={id:t.id,was,ts:t.ts};return {n,left,src:s.id}},
  canUndo(t){const u=this._undo;return !!u&&u.id===t.id&&u.ts===t.ts},
  undo(t){if(!this.canUndo(t))return;const w=JSON.parse(this._undo.was);['cards','vers','alts','hl'].forEach(k=>{if(w[k])t[k]=w[k];else delete t[k]});this._undo=null;t.ts=Date.now();store.save()},
  html(p,t,kind){
    const s=p.src&&LIB.byId(p.src);
    if(!s||s.type!==(kind==='decks'?'deck':'list')){const all=this.sources(t,kind);if(!all.length)return `<p class="sub lib-empty">${esc(W(kind==='decks'?'fromNoDecks':'fromNoLists'))}</p>`;
      return `<div class="qs-res">${all.map(l=>{const pic=l.type==='deck'?DK.art(l,l.leader):this.rows(l)[0][1];
        return `<button class="qs-row qs-src" data-qssrc="${esc(l.id)}"><span class="ph qs-pic">${picImg(pic)}</span><span class="lib-mid"><b>${esc(l.name)}</b><span class="sub">${esc([l.type==='deck'?E.BY[l.leader].name:'',W('nCards',LIB.size(l))].filter(Boolean).join(' · '))}</span></span><span class="qs-go">›</span></button>`}).join('')}</div>`}
    const rows=this.rows(s),fit=rows.filter(x=>this.ok(t,x[0])),no=rows.length-fit.length,d=p.did&&p.did.src===s.id?p.did:null,total=fit.reduce((a,x)=>a+x[2],0);
    return `<div class="qs-from"><button class="dk-link" data-qssrc="">‹ ${esc(W(kind==='decks'?'allDecksBack':'allListsBack'))}</button><b>${esc(s.name)}</b></div>
      ${d?`<div class="dk-legal dk-done">${esc(W('importAdded',d.n))}${d.left?' '+esc(W('didntFit',d.left)):''}${this.canUndo(t)?` <button class="lb-clear" data-qsundo>${esc(W('undo'))}</button>`:''}</div>`
        :total?`<button class="btn accent" data-qsall="${esc(s.id)}">${esc(W('addAllN',total))}</button>`:''}
      ${no?`<p class="sub">${esc(W('cantHold',no))}</p>`:''}
      <div class="qs-res" id="qs-res">${fit.map(([c,k,n])=>`<div class="qs-row"><button class="ph qs-pic" data-qscard="${esc(c.id)}" data-qsfrom="${esc(k)}" aria-label="${esc(c.name)}">${picImg(k)}</button><div class="lib-mid"><b>${esc(c.name)}</b><span class="sub">${esc(`${c.id} · ×${n} ${W('there')}`)}</span></div>${QS.step(t,c.id,k)}</div>`).join('')}</div>`},
  paste(p,t){
    if(p.done)return `${IMPORT.done(p.done)}<div class="lib-foot"><button class="btn dark" data-qspaste="more">${esc(W('pasteMore'))}</button></div>`;
    if(p.chk)return CHK.html(p,t);
    return `<div class="qs-from"><button class="dk-link" data-qsset='{"tab":null}'>‹ ${esc(W('icSearch'))}</button></div>${CHK.kept(t)}<p class="sub">${esc(W('pasteHint'))}</p><textarea id="qs-paste" class="dk-text" placeholder="4xOP01-016&#10;4 Nami (OP01-016)&#10;…">${esc(p.txt||'')}</textarea>
      ${p.err?`<p class="sub dk-err">${esc(W(p.err))}</p>`:''}<button class="btn accent" data-qspaste="add">${esc(W('icNext'))}</button>`},
};
(()=>{
  const cur=()=>{const t=(nav.cur().pops||[]).slice(-1)[0];return t&&t.name==='addcards'?t.params:null};
  document.addEventListener('input',e=>{if(e.target.id==='qs-paste'&&cur())nav.quiet({txt:e.target.value,err:null})});
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-qssrc],[data-qsall],[data-qsundo],[data-qspaste]'),p=cur();if(!b||!p)return;e.preventDefault();
    const t=LIB.byId(p.id),d=b.dataset;if(!t)return;
    if('qssrc' in d)return nav.update({src:d.qssrc||null,did:null});
    if(d.qsall){const s=LIB.byId(d.qsall);if(s)nav.update({did:FROM.addAll(t,s)});return}
    if('qsundo' in d){FROM.undo(t);return nav.update({did:null})}
    if(d.qspaste==='more')return nav.update({done:null,txt:'',err:null});
    CHK.read((document.getElementById('qs-paste')||{}).value||'',t);
  });
})();
