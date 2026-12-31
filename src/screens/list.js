/* A list's page. Signed-off mockups "a list" + "a list: notes box, small tags in its corner" + "new tag with its color".
   - top: back, the list's name, ☆ favorite, one tap (Z, 2026-12-28: lists get a favorite instead of stamps), ⋯ (rename · tags · pin · cover picture · add to bounty board ·
     export / share · make a copy · archive · delete, which asks first)
   - the same size buttons as search (gallery.js)
   - the top box is for notes (saved as you type); tags sit small in its bottom-right corner, each in its color.
     + opens a type-ahead: your tags, any leader or color, or "+ new tag" with a color you pick.
   - every card with −/+ and an optional little note under it (tap its name; Z, 2026-12-11)
     (lists take any number; at 0 the card leaves the list, the list stays)
   - add cards opens the add cards pop-up (quick search)
   Several versions of one card show as one card with its art split; the version button sets how many of each (Z, 2026-12-31).
   Tapping a card opens the same card window as everywhere, on that exact art; ‹ › follow this list's order. */
const LS={
  keys(l){return Object.keys(l.cards).filter(k=>E.BY[E.baseOf(k)]).sort((a,b)=>E.BY[E.baseOf(a)].name.localeCompare(E.BY[E.baseOf(b)].name)||a.localeCompare(b))},
  text(l){return LS.keys(l).map(k=>{const c=E.BY[E.baseOf(k)],a=E.artLabel(k);return `${l.cards[k]}x ${c.id} ${c.name}${a&&a!=='Regular'?' ('+a+')':''}${(l.cnotes||{})[k]?' — '+l.cnotes[k]:''}`}).join('\n')},
};
SCREENS.list=p=>{
  const l=LIB.byId(p.id);
  if(!l||l.type!=='list')return `<div class="page">${topBar(W('listGone'))}</div>`;
  const keys=LS.keys(l),grid=GAL.view('list')!=='glist',menu=p.menu,toBuy=BB.has(l.id)?BB.left([l.id]):0;
  const chip=t=>`<span class="lib-tag" style="--tc:${esc(t.color)}"><i></i>${esc(t.name)}<button class="ls-untag" data-untag="${esc(t.id)}" aria-label="${esc(W('removeTag',t.name))}">×</button></span>`;
  const mi=(k,w,extra='')=>`<button class="ls-mi" data-lsmenu="${k}"${extra}>${esc(W(w))}</button>`;
  const menuBox=!menu?'':menu==='del'?`<div class="ls-menu sheet"><b>${esc(W('delAsk',l.name))}</b><p class="sub">${esc(W('delWhy'))}</p><div class="lib-foot"><button class="btn accent" data-lsmenu="close">${esc(W('keepIt'))}</button><button class="btn dark ls-danger" data-lsmenu="del-yes">${esc(W('yesDelete'))}</button></div></div>`
    :`<div class="ls-menu sheet">${mi('rename','mRename')}${mi('tags','mTags')}${mi('pin',l.pinned?'mUnpin':'mPin')}${LIB.size(l)?mi('todeck','ltToDeck')+mi('own','owMenu')+mi('pic','pcList'):''}${mi('export','mExport')}${menu==='copied'?`<p class="sub ls-msg">${esc(W('mCopied'))}</p>`:''}${mi('dup','mDup')}${mi('arch',l.archived?'restore':'mArchive')}${mi('del','mDelete',' style="color:var(--danger)"')}</div>`;
  const groups=VSET.groups(l),note=k=>VSET.note(l,E.baseOf(k));
  const row=g=>{const k=g.arts[0],c=g.c,a=E.artLabel(k),two=g.v.length>1;
    return `<div class="lib-row dark lib-card ls-row${HLP.look(l,g.id)?' dk-stripe':''}"${HLP.look(l,g.id)}><button class="ph ls-pic" data-lcard="${esc(k)}" aria-label="${esc(c.name)}">${VSET.pic(g.arts)}</button><div class="lib-mid"><button class="ls-name" data-lnote="${esc(k)}" aria-label="${esc(W('editNote',c.name))}"><b>${esc(c.name)}</b></button><span class="sub">${esc([c.id,two?VSET.words(g.v):a&&a!=='Regular'?a.toLowerCase():''].filter(Boolean).join(' · '))}</span>${p.noting===k?`<span class="ls-noteedit"><input class="lib-input" id="ls-cnote" value="${esc(note(k))}" placeholder="${esc(W('notePh'))}" maxlength="80" autocomplete="off"><button class="btn accent" data-lnotesave="${esc(k)}">${esc(W('save'))}</button></span>`:note(k)?`<button class="ls-cn" data-lnote="${esc(k)}">✎ ${esc(note(k))}</button>`:''}<button class="by-ver" data-pop="version" data-params="${esc(JSON.stringify({for:'own',id:l.id,k}))}">${esc(W('vrChange'))}</button></div>${HLP.btn(l,g.id)}
      ${two?`<b class="ls-sum">×${g.n}</b>`:`<span class="lib-step"><button class="dark" data-lstep="${esc(k)}" data-d="-1" aria-label="${esc(W('oneLess'))}">−</button><b>${l.cards[k]}</b><button class="accent" data-lstep="${esc(k)}" data-d="1" aria-label="${esc(W('oneMore'))}">+</button></span>`}</div>${HLP.tray(l,g.id,p)}`};
  const tile=g=>{const k=g.arts[0];return cardTile({arts:g.arts,c:g.c,n:g.n,attr:`data-lcard="${esc(k)}"`,ver:{for:'own',id:l.id,k},glow:HLP.look(l,g.id),more:HLP.btn(l,g.id),step:{less:`data-lstep="${esc(k)}" data-d="-1"`,plus:`data-lstep="${esc(k)}" data-d="1"`}})+HLP.tray(l,g.id,p)};
  return `<div class="page ls-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(l.name)}</h1>${l.archived?`<span class="dk-done-pill">${esc(W('archived'))}</span>`:''}<button class="round dark dk-star${LIB.isFav(l)?' on':''}" data-lsstar aria-pressed="${LIB.isFav(l)}" aria-label="${esc(W('favorite'))}">${LIB.isFav(l)?'★':'☆'}</button><button class="round dark ls-more" data-lsmenu="${menu?'close':'open'}" aria-label="${esc(W('menu'))}" aria-expanded="${!!menu}">⋯</button></div>
    ${menuBox}

    <div class="ls-notes dark"><textarea id="ls-notes" rows="3" placeholder="${esc(W('listNotesPh'))}">${esc(l.notes||'')}</textarea>
      <div class="ls-tags">${(l.tags||[]).map(id=>LIB.tag(id)).filter(Boolean).map(chip).join('')}<button class="ls-plus" data-lstag="${p.tagging?'0':'1'}" aria-label="${esc(W('addTag'))}" aria-expanded="${!!p.tagging}">+</button></div>
      ${p.tagging?`<div class="ls-pop sheet"><input class="lib-input" id="ls-tagq" value="${esc(p.tq||'')}" placeholder="${esc(W('tagFind'))}" autocomplete="off"><div id="ls-sugg">${TAGPICK.sugg(l,p.tq||'')}</div></div>`:''}</div>
    ${keys.length?GAL.line(esc(W('sName')),'list'):''}
    ${keys.length?(grid?`<div class="${GAL.cls('list')}">${groups.map(tile).join('')}</div>`:`<div class="lib-col">${groups.map(row).join('')}</div>`):`<p class="sub lib-empty">${esc(W('listEmpty'))}</p>`}
    <button class="btn accent ls-add" data-pop="addcards" data-id="${esc(l.id)}">${ICON.plus}${esc(W('addCards'))}</button>
    ${keys.length?`<button class="btn dark" data-lsmenu="shop">${esc(W('byShow'))}</button>`:''}${toBuy?`<button class="dk-own dk-tobuy" data-lsmenu="buyview">${esc(W('byToGet',toBuy))} ›</button>`:''}
    <p class="sub">${esc(W('listHint'))}</p></div>`;
};

(()=>{
  const cur=()=>{const s=nav.cur();return s.name==='list'&&!(s.pops||[]).length?s.params:null};
  const L=()=>{const p=cur();return p&&LIB.byId(p.id)};
  let typing=null;
  document.addEventListener('input',e=>{
    const l=L();if(!l)return;
    if(e.target.id==='ls-notes'){l.notes=e.target.value;clearTimeout(typing);typing=setTimeout(()=>{l.ts=Date.now();store.save()},300)}
    if(e.target.id==='ls-tagq'){nav.quiet({tq:e.target.value});document.getElementById('ls-sugg').innerHTML=TAGPICK.sugg(l,e.target.value)}
  });
  document.addEventListener('focusout',e=>{if(e.target.id==='ls-notes'){clearTimeout(typing);store.save()}});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ls-tagq'){e.preventDefault();const b=document.querySelector('#ls-sugg [data-tagid],[data-tagnew]');if(b)b.click();return}
    if(e.key==='Enter'&&e.target.id==='ls-cnote'){e.preventDefault();document.querySelector('[data-lnotesave]').click();return}});
  document.addEventListener('click',e=>{
    const p=cur(),l=L();if(!p||!l)return;
    const b=e.target.closest('[data-lsmenu],[data-lstag],[data-untag],[data-tagid],[data-tagcolor],[data-tagnew],[data-lstep],[data-lcard],[data-lnote],[data-lnotesave],[data-lsstar]');if(!b)return;e.preventDefault();
    const d=b.dataset;
    if('lsstar' in d){LIB.setFav(l,!LIB.isFav(l));store.save();return nav.update({menu:null})}
    if(d.lstag)return nav.update({tagging:d.lstag==='1'?1:0,tq:''});
    if(d.untag){l.tags=(l.tags||[]).filter(x=>x!==d.untag);store.save();return nav.redraw()}
    if(d.tagid){l.tags=[...(l.tags||[]),d.tagid];if(d.tagid.startsWith('L:')&&l.notFor)l.notFor=l.notFor.filter(x=>x!==d.tagid.slice(2));store.save();return nav.update({tq:'',tagging:0})}
    if(d.tagcolor){TAGPICK.color=+d.tagcolor;document.querySelectorAll('.ls-col').forEach((x,i)=>x.classList.toggle('on',i===TAGPICK.color));return}
    if('tagnew' in d){const q=(document.getElementById('ls-tagq')||{}).value||'';if(!q.trim())return;const t=LIB.mkTag(q,LIB.TAGCOLORS[TAGPICK.color]);l.tags=[...(l.tags||[]),t.id];TAGPICK.color=(TAGPICK.color+1)%LIB.TAGCOLORS.length;store.save();return nav.update({tq:'',tagging:0})}
    if(d.lstep){const k=d.lstep;if(+d.d>0)l.cards[k]=(l.cards[k]||0)+1;else if(l.cards[k]&&--l.cards[k]<=0){delete l.cards[k];if(l.cnotes)delete l.cnotes[k];if(l.hl&&!LIB.count(l,E.baseOf(k)))delete l.hl[E.baseOf(k)]}l.ts=Date.now();store.save();return nav.redraw()}
    if(d.lnote)return nav.update({noting:p.noting===d.lnote?null:d.lnote});
    if(d.lnotesave){const v=((document.getElementById('ls-cnote')||{}).value||'').trim();VSET.setNote(l,E.baseOf(d.lnotesave),v);store.save();return nav.update({noting:null})}
    if(d.lcard){CARDSEQ.set([...new Set(LS.keys(l).map(E.baseOf))]);return nav.pop('card',artParams(d.lcard))}
    const m=d.lsmenu;
    if(m==='open')return nav.update({menu:'list'});
    if(m==='close')return nav.update({menu:null});
    const pop={todeck:['todeck',{ids:[l.id]}],own:['owned',{id:l.id}],pic:['sendpic',{id:l.id}]}[m];if(pop){nav.update({menu:null});return nav.pop(...pop)}
    if(m==='rename'){nav.update({menu:null});return nav.pop('naming',{of:l.id})}
    if(m==='tags')return nav.update({menu:null,tagging:1,tq:''});
    if(m==='pin'){l.pinned=!l.pinned;store.save();return nav.update({menu:null})}
    if(m==='cover'){nav.update({menu:null});return nav.pop('cover',{id:l.id})}
    if(m==='buyview'){nav.go('bounty');return nav.pop('buylist',{ids:[l.id]})}
    if(m==='shop'){nav.update({menu:null});return BB.open(l.id)}
    if(m==='export'){const txt=l.name+'\n'+LS.text(l);
      if(navigator.share&&matchMedia('(pointer:coarse)').matches)return navigator.share({title:l.name,text:txt}).catch(()=>{});  /* phones: the share sheet */
      return (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).catch(()=>{}).finally(()=>nav.update({menu:'copied'}))}
    if(m==='dup'){const c=LIB.copyList(l);nav.update({menu:null});return nav.go('list',{id:c.id})}
    if(m==='arch'){l.archived=!l.archived;l.ts=Date.now();store.save();return nav.update({menu:null})}
    if(m==='del')return nav.update({menu:'del'});
    if(m==='del-yes'){LIB.remove(l);return nav.back()}
  });
})();
