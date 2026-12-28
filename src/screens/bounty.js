/* Your bounty board (Z, 2026-12-12: WANTED on the lists tab opens it; never "buy list"). From the signed-off "buy list" mockup:
   - quick add · import (the add cards pop-up) · from decks / lists (bountyadd.js)
   - how many cards are left to get and where from (tap it to see each deck and list, and take one off) · store mode ›
   - sorted by set, cost, color or name; each card says who wants it ("luffy 3 + luffy 4") and how many
   - tap a card's name to change how many each deck or list still needs; tap its picture for the card window
   - back from store mode with cards you got: asks before taking them off. Taking things off can be undone; clearing asks first. */
SCREENS.bounty=p=>{
  const all=BB.rows(),rows=all.filter(r=>r.left).sort(BB.SORT[p.sort]||BB.SORT.set),n=BB.left(),got=BB.gotN(),b=BB.peek(),src=Object.keys(b.from),sort=p.sort||'set';
  const nd=src.filter(i=>b.from[i].leader).length,nl=src.length-nd,from=src.length?W('bbSrc',nd,nl):W('bbSrcMe');
  const menu=!p.menu?'':p.menu==='clear'?`<div class="ls-menu sheet"><b>${esc(W('bbClearAsk'))}</b><div class="lib-foot"><button class="btn accent" data-bbset='{"menu":null}'>${esc(W('keepIt'))}</button><button class="btn dark ls-danger" data-bbdo="clear">${esc(W('bbClearYes'))}</button></div></div>`
    :`<div class="ls-menu sheet"><button class="ls-mi" data-bbdo="share">${esc(W('mExport'))}</button>${p.menu==='copied'?`<p class="sub ls-msg">${esc(W('mCopied'))}</p>`:''}<button class="ls-mi ls-danger" data-bbset='{"menu":"clear"}'>${esc(W('bbClear'))}</button></div>`;
  const note=p.did&&BB._was?`<div class="bb-note dark" role="status"><span>${esc(p.did==='got'?W('bbGotDone'):p.did==='clear'?W('bbCleared'):W('bbOffDone',p.did))}</span><button data-bbdo="undo">${esc(W('undo'))}</button></div>`:'';
  const ask=got&&p.later!==got?`<div class="bb-note dark" id="bb-ask"><span>${esc(W('bbGotAsk',got))}</span><button data-bbdo="finish">${esc(W('bbGotYes',got))}</button><button class="bb-quiet" data-bbset='{"later":${got}}'>${esc(W('bbGotNo'))}</button></div>`:'';
  let set='';
  const row=r=>{const s=BB.set_(r.c),h=sort==='set'&&s!==set?`<div class="th-label">${esc(set=s)}</div>`:'',open=p.open===r.art,a=E.artLabel(r.art),why=BB.why(r.art);
    return `${h}<div class="lib-row dark lib-card bb-row"><button class="ph ls-pic" data-bbcard="${esc(r.art)}" aria-label="${esc(r.c.name)}">${picImg(r.art)}</button><button class="ls-name bb-mid" data-bbopen="${esc(r.art)}" aria-expanded="${open}"><b>${esc(r.c.name)}</b><span class="sub">${esc([r.c.id,a&&a!=='Regular'?a.toLowerCase():''].filter(Boolean).join(' · '))}</span>${src.length?`<span class="sub">${esc(why)}</span>`:''}</button><b class="bb-n">×${r.left}</b>
      ${open?`<div class="bb-parts">${BB.parts(r.art).map(([id,m,of])=>`<div><span>${esc(id==='bounty'?W(src.length?'bbExtra':'bbSrcMe'):b.from[id].name)}</span><span class="lib-step"><button class="dark" data-bbstep="${esc(id)}" data-n="${m-1}" ${m?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b>${m}</b><button class="accent" data-bbstep="${esc(id)}" data-n="${m+1}" ${id!=='bounty'&&m>=of?'disabled':''} aria-label="${esc(W('oneMore'))}">+</button></span></div>`).join('')}</div>`:''}</div>`};
  return `<div class="page bb-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(W('bbTitle'))}</h1>${all.length?`<button class="round dark ls-more" data-bbset='${p.menu?'{"menu":null}':'{"menu":"open"}'}' aria-label="${esc(W('menu'))}" aria-expanded="${!!p.menu}">⋯</button>`:''}</div>
    ${menu}${note}${ask}
    <div class="bb-add"><button class="btn dark" data-pop="addcards" data-id="bounty">${ICON.plus}${esc(W('bbQuick'))}</button><button class="btn dark" data-pop="addcards" data-params='{"id":"bounty","tab":"paste"}'>${esc(W('bbImport'))}</button><button class="btn dark" data-pop="bountyadd">${esc(W('bbFrom'))}</button></div>
    ${!all.length?`<p class="sub lib-empty">${esc(W('bbEmpty'))}</p>`:`<div class="card accent bb-sum"><button class="bb-tot" data-bbset='${p.src?'{"src":0}':'{"src":1}'}' aria-expanded="${!!p.src}" ${src.length?'':'disabled'}><b>${esc(n?W('bbToGet',n):W('bbAllGot'))}</b><span class="sub">${esc(from)}${src.length?` <i class="lib-chev${p.src?' on':''}">›</i>`:''}</span></button>${n||got?`<button class="btn dark" data-go="store">${esc(W('storeMode'))} ›</button>`:''}</div>
    ${p.src&&src.length?`<div class="card dark bb-srcs">${src.map(i=>`<div>${E.BY[b.from[i].leader]?dots(E.BY[b.from[i].leader].col):''}<span>${esc(b.from[i].name)}</span><span class="sub">${Object.values(b.from[i].cards).reduce((x,y)=>x+y,0)}</span><button data-bboff="${esc(i)}">${esc(W('bbTakeOff'))}</button></div>`).join('')}</div>`:''}
    ${rows.length?`<div class="dk-chips">${[['set','bbSet'],['cost','sCost'],['color','sColor'],['name','sName']].map(([k,w])=>`<button class="chip${sort===k?' on':''}" data-bbset='{"sort":"${k}"}' aria-pressed="${sort===k}">${esc(W(w))}</button>`).join('')}</div>
    <div class="lib-col">${rows.map(row).join('')}</div>`:''}`}</div>`;
};
(()=>{
  const cur=()=>{const s=nav.cur();return s.name==='bounty'&&!(s.pops||[]).length?s.params:null};
  document.addEventListener('click',e=>{const p=cur();if(!p)return;const x=e.target.closest('[data-bbset],[data-bbdo],[data-bbcard],[data-bbopen],[data-bbstep],[data-bboff]');if(!x)return;e.preventDefault();const d=x.dataset;
    if(d.bbset)return nav.update(JSON.parse(d.bbset));
    if(d.bbcard){CARDSEQ.set([...new Set(BB.rows().filter(r=>r.left).sort(BB.SORT[p.sort]||BB.SORT.set).map(r=>r.c.id))]);return nav.pop('card',artParams(d.bbcard))}
    if(d.bbopen)return nav.update({open:p.open===d.bbopen?null:d.bbopen});
    if(d.bbstep){BB.set(d.bbstep,p.open,+d.n);return nav.redraw()}
    if(d.bboff){const n=BB.peek().from[d.bboff].name;BB.off(d.bboff);return nav.update({did:n})}
    if(d.bbdo==='undo'){BB.undo();return nav.update({did:null})}
    if(d.bbdo==='finish'){BB.finish();return nav.update({did:'got'})}
    if(d.bbdo==='clear'){BB.clear();return nav.update({did:'clear',menu:null,src:0,open:null})}
    if(d.bbdo==='share'){const text=W('bbTitle')+'\n'+BB.text();
      if(navigator.share&&matchMedia('(pointer:coarse)').matches)return navigator.share({text}).catch(()=>{});
      return (navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).catch(()=>{}).finally(()=>nav.update({menu:'copied'}))}});
})();
