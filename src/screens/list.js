/* A list's page. Signed-off mockups "a list" + "a list: notes box, small tags in its corner" + "new tag with its color".
   - top: back, the list's name, ⋯ (rename · tags · pin · send to shop mode · export / share · make a copy · delete, which asks first)
   - pictures / rows switch
   - the top box is for notes (saved as you type); tags sit small in its bottom-right corner, each in its color.
     + opens a type-ahead: your tags, any leader or color, or "+ new tag" with a color you pick.
   - every card with −/+ and an optional little note under it (tap its name; Z, 2026-12-11)
     (lists take any number; at 0 the card leaves the list, the list stays)
   - add cards opens the add cards pop-up (quick search)
   Tapping a card opens the same card window as everywhere, on that exact art; ‹ › follow this list's order. */
const LS={
  keys(l){return Object.keys(l.cards).filter(k=>E.BY[E.baseOf(k)]).sort((a,b)=>E.BY[E.baseOf(a)].name.localeCompare(E.BY[E.baseOf(b)].name)||a.localeCompare(b))},
  artParams(k){const cid=E.baseOf(k),pid=E.tcgPid(k);return pid?{id:cid,t:pid}:{id:cid,v:k}},
  sugg(l,q){
    const nq=E.norm(q),has=id=>(l.tags||[]).includes(id),out=[];
    LIB.tags().forEach(t=>{if(!has(t.id)&&(!nq||E.norm(t.name).includes(nq)))out.push([t.id,t.name,W('tagYours'),t.color])});
    if(nq){Object.keys(E.CNAME).forEach(k=>{if(!has('C:'+k)&&E.norm(E.CNAME[k]).startsWith(nq))out.push(['C:'+k,E.CNAME[k].toLowerCase(),W('tagColor'),E.HEX[k]])});
      E.CARDS.filter(c=>c.cat==='Leader'&&!has('L:'+c.id)&&(c.n.includes(nq)||c.id.toLowerCase().includes(q.toLowerCase()))).slice(0,8).forEach(c=>out.push(['L:'+c.id,c.name,W('tagLeader',c.id),E.HEX[c.col[0]]]))}
    const exact=LIB.tags().some(t=>E.norm(t.name)===nq);
    return out.slice(0,12).map(([id,n,sub,col])=>`<button class="ls-sug" data-tagid="${esc(id)}"><i style="background:${col}"></i><b>${esc(n)}</b><span class="sub">${esc(sub)}</span></button>`).join('')
      +(q.trim()&&!exact?`<div class="ls-newtag"><b>${esc(W('newTag',q.trim()))}</b><div class="sub">${esc(W('pickColor'))}</div>
        <div class="ls-cols">${LIB.TAGCOLORS.map((c,i)=>`<button class="ls-col${i===LS.color?' on':''}" style="background:${c}" data-tagcolor="${i}" aria-label="${esc(W('pickColor'))} ${i+1}"></button>`).join('')}</div>
        <button class="btn accent" data-tagnew>${esc(W('addTagBtn'))}</button></div>`:'')
      +`<div class="sub ls-note">${esc(W('tagCardCol'))}</div>`;
  },
  color:0,
  text(l){return LS.keys(l).map(k=>{const c=E.BY[E.baseOf(k)],a=E.artLabel(k);return `${l.cards[k]}x ${c.id} ${c.name}${a&&a!=='Regular'?' ('+a+')':''}${(l.cnotes||{})[k]?' — '+l.cnotes[k]:''}`}).join('\n')},
};
SCREENS.list=p=>{
  const l=LIB.byId(p.id);
  if(!l||l.type!=='list')return `<div class="page">${topBar(W('listGone'))}</div>`;
  const keys=LS.keys(l),grid=p.view==='grid',menu=p.menu;
  const chip=t=>`<span class="lib-tag" style="--tc:${esc(t.color)}"><i></i>${esc(t.name)}<button class="ls-untag" data-untag="${esc(t.id)}" aria-label="${esc(W('removeTag',t.name))}">×</button></span>`;
  const mi=(k,w,extra='')=>`<button class="ls-mi" data-lsmenu="${k}"${extra}>${esc(W(w))}</button>`;
  const menuBox=!menu?'':menu==='rename'?`<div class="ls-menu sheet"><input class="lib-input" id="ls-name" value="${esc(l.name)}" autocomplete="off"><div class="lib-foot"><button class="btn dark" data-lsmenu="close">${esc(W('back'))}</button><button class="btn accent" data-lsmenu="rename-save">${esc(W('save'))}</button></div></div>`
    :menu==='del'?`<div class="ls-menu sheet"><b>${esc(W('delAsk',l.name))}</b><p class="sub">${esc(W('delWhy'))}</p><div class="lib-foot"><button class="btn accent" data-lsmenu="close">${esc(W('keepIt'))}</button><button class="btn dark ls-danger" data-lsmenu="del-yes">${esc(W('yesDelete'))}</button></div></div>`
    :`<div class="ls-menu sheet">${mi('rename','mRename')}${mi('tags','mTags')}${mi('pin',l.pinned?'mUnpin':'mPin')}${mi('shop','mShop')}${menu==='shop'?`<p class="sub ls-msg">${esc(W('mShopSoon'))}</p>`:''}${mi('export','mExport')}${menu==='copied'?`<p class="sub ls-msg">${esc(W('mCopied'))}</p>`:''}${mi('dup','mDup')}${mi('del','mDelete',' style="color:#ffb4b4"')}</div>`;
  const note=k=>(l.cnotes||{})[k]||'';
  const row=k=>{const c=E.BY[E.baseOf(k)],a=E.artLabel(k);
    return `<div class="lib-row dark lib-card ls-row"><button class="ph ls-pic" data-lcard="${esc(k)}" aria-label="${esc(c.name)}"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}"></button><div class="lib-mid"><button class="ls-name" data-lnote="${esc(k)}" aria-label="${esc(W('editNote',c.name))}"><b>${esc(c.name)}</b></button><span class="sub">${esc([c.id,a&&a!=='Regular'?a.toLowerCase():''].filter(Boolean).join(' · '))}</span>${p.noting===k?`<span class="ls-noteedit"><input class="lib-input" id="ls-cnote" value="${esc(note(k))}" placeholder="${esc(W('notePh'))}" maxlength="80" autocomplete="off"><button class="btn accent" data-lnotesave="${esc(k)}">${esc(W('save'))}</button></span>`:note(k)?`<button class="ls-cn" data-lnote="${esc(k)}">✎ ${esc(note(k))}</button>`:''}</div>
      <span class="lib-step"><button class="dark" data-lstep="${esc(k)}" data-d="-1" aria-label="${esc(W('oneLess'))}">−</button><b>${l.cards[k]}</b><button class="accent" data-lstep="${esc(k)}" data-d="1" aria-label="${esc(W('oneMore'))}">+</button></span></div>`};
  const tile=k=>{const c=E.BY[E.baseOf(k)];return `<button class="ph ls-tile" data-lcard="${esc(k)}" aria-label="${esc(c.name)}"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}"><span class="qs-n">${l.cards[k]}</span></button>`};
  return `<div class="page ls-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(l.name)}</h1><button class="round dark ls-more" data-lsmenu="${menu?'close':'open'}" aria-label="${esc(W('menu'))}" aria-expanded="${!!menu}">⋯</button></div>
    ${menuBox}
    <div class="ls-views"><button class="chip${grid?' on':''}" data-lsview="grid" aria-label="${esc(W('gridView'))}">▦</button><button class="chip${grid?'':' on'}" data-lsview="rows" aria-label="${esc(W('rowView'))}">☰</button></div>
    <div class="ls-notes dark"><textarea id="ls-notes" rows="3" placeholder="${esc(W('listNotesPh'))}">${esc(l.notes||'')}</textarea>
      <div class="ls-tags">${(l.tags||[]).map(id=>LIB.tag(id)).filter(Boolean).map(chip).join('')}<button class="ls-plus" data-lstag="${p.tagging?'0':'1'}" aria-label="${esc(W('addTag'))}" aria-expanded="${!!p.tagging}">+</button></div>
      ${p.tagging?`<div class="ls-pop sheet"><input class="lib-input" id="ls-tagq" value="${esc(p.tq||'')}" placeholder="${esc(W('tagFind'))}" autocomplete="off"><div id="ls-sugg">${LS.sugg(l,p.tq||'')}</div></div>`:''}</div>
    ${keys.length?(grid?`<div class="ls-grid">${keys.map(tile).join('')}</div>`:`<div class="lib-col">${keys.map(row).join('')}</div>`):`<p class="sub lib-empty">${esc(W('listEmpty'))}</p>`}
    <button class="btn accent ls-add" data-pop="addcards" data-id="${esc(l.id)}">${ICON.plus}${esc(W('addCards'))}</button>
    <p class="sub">${esc(W('listHint'))}</p></div>`;
};

(()=>{
  const cur=()=>{const s=nav.cur();return s.name==='list'&&!(s.pops||[]).length?s.params:null};
  const L=()=>{const p=cur();return p&&LIB.byId(p.id)};
  let typing=null;
  document.addEventListener('input',e=>{
    const l=L();if(!l)return;
    if(e.target.id==='ls-notes'){l.notes=e.target.value;clearTimeout(typing);typing=setTimeout(()=>{l.ts=Date.now();store.save()},300)}
    if(e.target.id==='ls-tagq'){nav.quiet({tq:e.target.value});document.getElementById('ls-sugg').innerHTML=LS.sugg(l,e.target.value)}
  });
  document.addEventListener('focusout',e=>{if(e.target.id==='ls-notes'){clearTimeout(typing);store.save()}});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ls-tagq'){e.preventDefault();const b=document.querySelector('#ls-sugg [data-tagid],[data-tagnew]');if(b)b.click();return}
    if(e.key==='Enter'&&e.target.id==='ls-cnote'){e.preventDefault();document.querySelector('[data-lnotesave]').click();return}
    if(e.key==='Enter'&&e.target.id==='ls-name'){e.preventDefault();document.querySelector('[data-lsmenu="rename-save"]').click()}});
  document.addEventListener('click',e=>{
    const p=cur(),l=L();if(!p||!l)return;
    const b=e.target.closest('[data-lsmenu],[data-lsview],[data-lstag],[data-untag],[data-tagid],[data-tagcolor],[data-tagnew],[data-lstep],[data-lcard],[data-lnote],[data-lnotesave]');if(!b)return;e.preventDefault();
    const d=b.dataset;
    if(d.lsview)return nav.update({view:d.lsview});
    if(d.lstag)return nav.update({tagging:d.lstag==='1'?1:0,tq:''});
    if(d.untag){l.tags=(l.tags||[]).filter(x=>x!==d.untag);store.save();return nav.redraw()}
    if(d.tagid){l.tags=[...(l.tags||[]),d.tagid];store.save();return nav.update({tq:'',tagging:0})}
    if(d.tagcolor){LS.color=+d.tagcolor;document.querySelectorAll('.ls-col').forEach((x,i)=>x.classList.toggle('on',i===LS.color));return}
    if('tagnew' in d){const q=(document.getElementById('ls-tagq')||{}).value||'';if(!q.trim())return;const t=LIB.mkTag(q,LIB.TAGCOLORS[LS.color]);l.tags=[...(l.tags||[]),t.id];LS.color=(LS.color+1)%LIB.TAGCOLORS.length;store.save();return nav.update({tq:'',tagging:0})}
    if(d.lstep){const k=d.lstep;if(+d.d>0)l.cards[k]=(l.cards[k]||0)+1;else if(l.cards[k]&&--l.cards[k]<=0){delete l.cards[k];if(l.cnotes)delete l.cnotes[k]}l.ts=Date.now();store.save();return nav.redraw()}
    if(d.lnote)return nav.update({noting:p.noting===d.lnote?null:d.lnote});
    if(d.lnotesave){const v=((document.getElementById('ls-cnote')||{}).value||'').trim();l.cnotes=l.cnotes||{};if(v)l.cnotes[d.lnotesave]=v;else delete l.cnotes[d.lnotesave];store.save();return nav.update({noting:null})}
    if(d.lcard){CARDSEQ.set([...new Set(LS.keys(l).map(E.baseOf))]);return nav.pop('card',LS.artParams(d.lcard))}
    const m=d.lsmenu;
    if(m==='open')return nav.update({menu:'list'});
    if(m==='close')return nav.update({menu:null});
    if(m==='rename')return nav.update({menu:'rename'});
    if(m==='rename-save'){const v=(document.getElementById('ls-name')||{}).value||'';if(v.trim()){l.name=v.trim();store.save()}return nav.update({menu:null})}
    if(m==='tags')return nav.update({menu:null,tagging:1,tq:''});
    if(m==='pin'){l.pinned=!l.pinned;store.save();return nav.update({menu:null})}
    if(m==='shop')return nav.update({menu:'shop'});
    if(m==='export'){const txt=l.name+'\n'+LS.text(l);
      if(navigator.share&&matchMedia('(pointer:coarse)').matches)return navigator.share({title:l.name,text:txt}).catch(()=>{});  /* phones: the share sheet */
      return (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).catch(()=>{}).finally(()=>nav.update({menu:'copied'}))}
    if(m==='dup'){const c=LIB.copyList(l);nav.update({menu:null});return nav.go('list',{id:c.id})}
    if(m==='del')return nav.update({menu:'del'});
    if(m==='del-yes'){LIB.remove(l);return nav.back()}
  });
})();
