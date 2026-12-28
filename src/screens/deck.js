/* A deck's page. Signed-off mockups "deck" and "deck stats" (Z, 2026-12-09), carrying every Skypiedia 1 deck feature.
   - top: back, the deck's name, ☆ (pick a symbol for the deck, e.g. ★ = fave; it means whatever you want, Z 2026-12-11);
     "completed ✓" is its own thing (⋯ › mark as completed, like v1), shown next to legal, ⋯ (rename · make a copy · cover picture ·
     copy deck list · delete, which asks first)
   - legal ✓, or "⚠ N to fix ▾" that opens the list of what to fix; "N / 50 · leader Name ID" (tap the leader to see it)
   - tabs cards · stats · hand, with the deck's tags (same tags as lists) on the right
   - cards: ▦ pictures / ☰ rows (rows have −/+), "show only ▾" (cost, card type); tap a card for the card window,
     which has −/+ for this deck. add cards · import · share along the bottom.
   - stats: cost curve (tap a bar to show only those), card types, counters + abilities, average power, a sample hand; the tiny ◇ is the way into Lvl5.5 (lvl55.js)
   - hand: 5 cards, draw again, one mulligan
   The deck keeps the exact art you picked for each card.
   Part 2 (mockups "package cards glow", "packages pop-up", "clear highlights", "card window from a deck"):
   - "+ packages" opens lists made for this leader or its colors; adding one copies its cards in and asks
     "highlight these N cards?" with the next unused color picked (packages.js)
   - highlighted cards glow (pictures) or get a stripe (rows); color chips show only those; the "highlights" switch
     hides them for this visit only; "clear ›" takes colors off (never cards). Each card's color and strength are set
     in the card window. */
const DK={
  /* the art this deck uses for a card: the one you picked (a Bandai version or a TCGplayer listing), else the regular print */
  art(d,id){const c=E.BY[id],v=d.vers&&d.vers[id];return v&&E.baseOf(v)===id&&(E.tcgPid(v)||c.ver.some(x=>x[0]===v))?v:c.ver[0][0]},
  cover(d){return COVER.keys(d)[0]||this.art(d,d.leader)},
  TYPES:['Character','Event','Stage'],
  shown(d,p){const fc=p.fc||[],ft=p.ft||null,fh=p.hloff?null:p.fh;return E.deckCards(d).filter(({c})=>(!fc.length||fc.includes(Math.min(10,c.cost??-1)))&&(!ft||c.cat===ft)&&(fh==null||(fh==='none'?!HL.of(d,c.id):(HL.of(d,c.id)||{}).c===+fh)))},
  order(d){return [d.leader,...E.deckCards(d).map(x=>x.c.id)]},
  /* deck list as text, the Skypiedia 1 ways: sim (4xOP01-016), names + numbers, names only */
  text(d,f){const rows=[{c:E.BY[d.leader],n:1},...E.deckCards(d)];
    if(f==='names')return rows.map(({c,n})=>`${n} ${c.name} (${c.id})`).join('\n');
    if(f==='plain')return rows.map(({c,n})=>`${n} ${c.name}`).join('\n');
    return rows.map(({c,n})=>`${n}x${c.id}`).join('\n')},
  hand(d){return E.shuffleHand(d)},
  open(d,id){CARDSEQ.set(this.order(d));nav.pop('card',{...artParams(this.art(d,id)),deck:d.id})},
};
SCREENS.deck=p=>{
  const d=LIB.byId(p.id);
  if(!d||d.type!=='deck'||!E.BY[d.leader])return `<div class="page">${topBar(W('deckGone'))}</div>`;
  const ld=E.BY[d.leader],n=LIB.size(d),iss=E.deckCheck(d),real=n!==50?iss.slice(1):iss,abOpen=!!(store.get().ui||{}).abOpen,tab=['stats','hand'].includes(p.tab)?p.tab:'cards',grid=p.view!=='rows',menu=p.menu;
  const pic=(k,cls,extra='')=>`<img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}"${extra}>`;
  const mi=(k,w,extra='')=>`<button class="ls-mi" data-dkmenu="${k}"${extra}>${esc(W(w))}</button>`;
  const menuBox=!menu?'':menu==='rename'?`<div class="ls-menu sheet"><input class="lib-input" id="dk-name" value="${esc(d.name)}" autocomplete="off"><div class="lib-foot"><button class="btn dark" data-dkmenu="close">${esc(W('back'))}</button><button class="btn accent" data-dkmenu="rename-save">${esc(W('save'))}</button></div></div>`
    :menu==='del'?`<div class="ls-menu sheet"><b>${esc(W('delAsk',d.name))}</b><p class="sub">${esc(W('delDeckWhy'))}</p><div class="lib-foot"><button class="btn accent" data-dkmenu="close">${esc(W('keepIt'))}</button><button class="btn dark ls-danger" data-dkmenu="del-yes">${esc(W('yesDelete'))}</button></div></div>`
    :`<div class="ls-menu sheet">${mi('rename','mRename')}${mi('done',d.done?'mCooking':'mCompleted')}${mi('dup','mDup')}${mi('cover','mCover')}${mi('text','mCopyDeck')}${menu==='copied'?`<p class="sub ls-msg">${esc(W('mCopied'))}</p>`:''}${mi('buy','mBuyMissing')}${mi('arch',d.archived?'restore':'mArchive')}${mi('del','mDelete',' style="color:var(--danger)"')}</div>`;
  const chip=t=>`<span class="lib-tag" style="--tc:${esc(t.color)}"><i></i>${esc(t.name)}<button class="ls-untag" data-dkuntag="${esc(t.id)}" aria-label="${esc(W('removeTag',t.name))}">×</button></span>`;
  const tabBtn=(k,w)=>`<button class="dk-tab${tab===k?' on':''}" data-dktab="${k}">${esc(W(w))}</button>`;
  const stepper=(id,k)=>`<span class="lib-step"><button class="dark" data-dkstep="${esc(id)}" data-d="-1" aria-label="${esc(W('oneLess'))}">−</button><b>${k}</b><button class="accent" data-dkstep="${esc(id)}" data-d="1" ${LIB.room(d,id)?'':'disabled'} aria-label="${esc(W('oneMore'))}">+</button></span>`;
  let body='';
  if(tab==='cards'){
    const rows=DK.shown(d,p),fc=p.fc||[],ft=p.ft||null,hon=!p.hloff,filt=fc.length||ft||(hon&&p.fh!=null);
    const glow=id=>hon?HL.style(HL.of(d,id)):'',hls=HL.list(d);
    const used=[...new Set(hls.map(x=>x.h.c))].sort((a,b)=>a-b),plain=E.deckCards(d).filter(x=>!HL.of(d,x.c.id)).reduce((a,x)=>a+x.n,0);
    const tile=({c,n})=>`<button class="ph ls-tile${glow(c.id)?' dk-glow':''}"${glow(c.id)} data-dkcard="${esc(c.id)}" aria-label="${esc(c.name)}">${pic(DK.art(d,c.id))}${statusTag(c)}<span class="dk-n">×${n}</span></button>`;
    const row=({c,n})=>`<div class="lib-row dark lib-card ls-row${glow(c.id)?' dk-stripe':''}"${glow(c.id)}><span class="dk-bar" style="background:${E.HEX[c.col[0]]}"></span><button class="ph ls-pic" data-dkcard="${esc(c.id)}" aria-label="${esc(c.name)}">${pic(DK.art(d,c.id))}</button><div class="lib-mid"><b>${esc(c.name)}</b><span class="sub">${esc([c.id,c.cat.toLowerCase(),c.cost!=null?W('costN',c.cost):''].filter(Boolean).join(' · '))}</span></div>${stepper(c.id,n)}</div>`;
    const lead=`<button class="ph ls-tile" data-dkcard="${esc(ld.id)}" aria-label="${esc(ld.name)}">${pic(DK.art(d,ld.id))}<span class="dk-n dk-lead">${esc(W('leader'))}</span></button>`;
    const leadRow=`<div class="lib-row dark lib-card ls-row"><span class="dk-bar" style="background:${E.HEX[ld.col[0]]}"></span><button class="ph ls-pic" data-dkcard="${esc(ld.id)}" aria-label="${esc(ld.name)}">${pic(DK.art(d,ld.id))}</button><div class="lib-mid"><b>${esc(ld.name)}</b><span class="sub">${esc(ld.id)} · ${esc(W('leader'))}</span></div></div>`;
    body=`<div class="dk-bar-row"><button class="chip${grid?' on':''}" data-dkview="grid" aria-label="${esc(W('gridView'))}">▦</button><button class="chip${grid?'':' on'}" data-dkview="rows" aria-label="${esc(W('rowView'))}">☰</button><button class="chip${p.show||filt?' on':''}" data-dkshow="${p.show?0:1}" aria-expanded="${!!p.show}">${esc(W('showOnly'))} ${p.show?'▴':'▾'}</button><button class="chip" data-pop="packages" data-id="${esc(d.id)}">${esc(W('plusPackages'))}</button></div>
      ${hls.length?`<div class="dk-hlbar dark"><b>${esc(W('highlights'))}</b><button class="dk-link dk-clear" data-pop="hlclear" data-id="${esc(d.id)}">${esc(W('clearHl'))} ›</button><button class="dk-switch${hon?' on':''}" data-dkhl role="switch" aria-checked="${hon}" aria-label="${esc(W('highlights'))}"><i></i></button></div>
        ${hon?`<div class="dk-chips">${used.map(k=>`<button class="chip${p.fh!=null&&+p.fh===k?' on':''}" data-dkfh="${k}" aria-label="${esc(W('onlyColor'))}"><i class="dk-dot" style="background:${HL.COLORS[k]}"></i>${hls.filter(x=>x.h.c===k).reduce((a,x)=>a+x.n,0)}</button>`).join('')}<button class="chip${p.fh==='none'?' on':''}" data-dkfh="none">${esc(W('noHlN',plain))}</button></div>`:''}`:''}
      ${p.show?`<div class="ls-pop sheet dk-filter"><div class="lib-label">${esc(W('cost'))}</div><div class="qs-cost">${[...Array(11).keys()].map(i=>`<button class="${fc.includes(i)?'on':''}" data-dkfc="${i}">${i===10?'10+':i}</button>`).join('')}</div>
        <div class="lib-label">${esc(W('cardType'))}</div><div class="dk-chips">${DK.TYPES.map(t=>`<button class="chip${ft===t?' on':''}" data-dkft="${t}">${esc(W('type'+t))}</button>`).join('')}</div></div>`:''}
      ${filt?`<div class="dk-shown sub">${esc(W('showingN',rows.reduce((a,x)=>a+x.n,0),n))} <button class="dk-link" data-dkfclear>${esc(W('showAll'))}</button></div>`:''}
      ${n||!filt?(grid?`<div class="ls-grid dk-grid">${filt?'':lead}${rows.map(tile).join('')}</div>`:`<div class="lib-col">${filt?'':leadRow}${rows.map(row).join('')}</div>`):''}
      ${n?'':`<p class="sub lib-empty">${esc(W('deckEmpty'))}</p>`}
      <div class="dk-foot"><button class="btn accent" data-pop="addcards" data-id="${esc(d.id)}">${ICON.plus}${esc(W('addCards'))}</button><button class="btn dark" data-pop="deckimport" data-id="${esc(d.id)}">${esc(W('import'))}</button><button class="btn dark" data-pop="deckshare" data-id="${esc(d.id)}">${esc(W('share'))}</button></div>`;
  }else if(tab==='stats'){
    const s=E.deckNumbers(d),mx=Math.max(1,...s.curve);
    const pill=(w,v)=>`<span class="chip dk-stat">${esc(W(w))} ${v}</span>`;
    body=`<div class="lib-label">${esc(W('costCurve'))} <span class="dk-quiet">· ${esc(W('tapBar'))}</span></div>
      <div class="dk-curve dark">${s.curve.map((v,i)=>`<button class="dk-col" data-dkcurve="${i}" aria-label="${esc(W('costN',i===10?'10+':i))}: ${v}"><small>${v}</small><i style="height:${Math.round(v/mx*96)}px"></i><span>${i===10?'10+':i}</span></button>`).join('')}</div>
      <div class="lib-label">${esc(W('cardTypes'))}</div><div class="dk-chips">${pill('characters',s.characters)}${pill('events',s.events)}${pill('stages',s.stages)}</div>
      <div class="lib-label">${esc(W('countersAbilities'))}</div><div class="dk-chips">${pill('counter1000',s.counter1000)}${pill('counter2000',s.counter2000)}${pill('trigger',s.trigger)}${pill('blocker',s.blocker)}${pill('rush',s.rush)}</div>
      ${s.avgPower?`<p class="sub">${esc(W('avgPower',s.avgPower.toLocaleString()))}</p>`:''}
      <div class="lib-label">${esc(W('sampleHand'))}</div>
      ${n<5?`<p class="sub">${esc(W('handNeeds5'))}</p>`:`<div class="dk-mini">${(p.hand||[]).filter(id=>E.BY[id]).map(id=>`<button class="ph dk-hc" data-dkcard="${esc(id)}" aria-label="${esc(E.BY[id].name)}">${pic(DK.art(d,id))}</button>`).join('')}<button class="btn dark" data-dkhand="new">${esc(W('drawAgain'))}</button></div>`}
      <button class="dk-door" data-go="lvl55" data-params='${esc(JSON.stringify({id:d.id}))}' aria-label="Lvl5.5">◇</button>`;
  }else{
    const h=(p.hand||[]).filter(id=>E.BY[id]);
    body=n<5?`<p class="sub lib-empty">${esc(W('handNeeds5'))}</p>`:!h.length?`<button class="btn accent" data-dkhand="new">${esc(W('drawHand'))}</button>`
      :`<div class="dk-hand">${h.map(id=>`<button class="ph dk-hc" data-dkcard="${esc(id)}" aria-label="${esc(E.BY[id].name)}">${pic(DK.art(d,id))}</button>`).join('')}</div>
      <p class="sub dk-names">${h.map(id=>esc(E.BY[id].name)).join(' · ')}</p>
      <div class="lib-foot"><button class="btn dark" data-dkhand="new">${esc(W('drawAgain'))}</button><button class="btn dark" data-dkhand="mull" ${p.mull?'disabled':''}>${esc(W(p.mull?'mulliganUsed':'mulligan'))}</button></div>
      <p class="sub">${esc(W('mulliganHint'))}</p>`;
  }
  return `<div class="page dk-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(d.name)}</h1>
      <button class="round dark dk-star${d.mark?' on':''}" data-dkstar aria-expanded="${!!p.marking}" aria-label="${esc(W('pickMark'))}">${esc(d.mark||'☆')}</button>
      <button class="round dark ls-more" data-dkmenu="${menu?'close':'open'}" aria-label="${esc(W('menu'))}" aria-expanded="${!!menu}">⋯</button></div>
    ${menuBox}
    ${p.marking==2?`<div class="ls-menu sheet dk-marks"><b>${esc(W('stampEdit'))}</b><p class="sub">${esc(W('stampEditHint',STAMPS.MAX-1))}</p><div class="dk-chips st-edit">${STAMPS.all().map(m=>`<span class="round dark dk-mark">${esc(m)}${m==='★'?'':`<button data-dkstamp="${esc(m)}" aria-label="${esc(W('stampOff',m))}">×</button>`}</span>`).join('')}</div>${STAMPS.all().length<STAMPS.MAX?`<div class="lib-new"><input class="lib-input" id="dk-stamp" placeholder="${esc(W('stampPh'))}" autocomplete="off" aria-label="${esc(W('stampPh'))}"><button class="btn accent" data-dkstampadd>${esc(W('stampAdd'))}</button></div>`:''}${p.sm?`<p class="sub" role="status">${esc(W(p.sm))}</p>`:''}<div class="lib-foot"><button class="btn dark" data-dkstamps="1">${esc(W('done'))}</button></div></div>`:p.marking?`<div class="ls-menu sheet dk-marks"><b>${esc(W('pickMark'))}</b><p class="sub">${esc(W('markHint'))}</p><div class="dk-chips">${STAMPS.row(d.mark).map(m=>`<button class="round dark dk-mark${d.mark===m?' on':''}" data-dkmark="${esc(m)}" aria-pressed="${d.mark===m}">${esc(m)}</button>`).join('')}<button class="chip${d.mark?'':' on'}" data-dkmark="">${esc(W('noMark'))}</button></div><button class="dk-link st-link" data-dkstamps="2">${esc(W('stampEdit'))}</button></div>`:''}
    <div class="dk-ldr"><button class="dk-lpic" data-dkcard="${esc(ld.id)}" aria-label="${esc(ld.name)}">${pic(DK.art(d,ld.id))}</button><span class="dk-dots">${[...ld.col].map(c=>`<i style="background:${E.HEX[c]}"></i>`).join('')}</span><button class="dk-link" data-dkcard="${esc(ld.id)}">${esc(ld.name)}</button><span class="dk-lstat">· ${esc(W('lifePower',ld.cost,ld.power))}</span></div>
    ${ld.text?`<button class="dk-ab${abOpen?'':' fold'}" data-dkab aria-expanded="${abOpen}"><span class="t">${CTEXT.html(ld.text)}</span> <b class="more">${esc(W(abOpen?'abLess':'abMore'))}</b></button>`:''}
    <div class="dk-status"><span class="dk-count${n!==50?' off':''}"${n!==50?` title="${esc(iss[0]||'')}"`:''}>${n} / 50${n!==50?' !':''}</span>${real.length?`<button class="dk-warn" data-dkchk aria-expanded="${!!p.chk}">⚠ ${esc(W('toFix',real.length))} ${p.chk?'▴':'▾'}</button>`:n===50?`<span class="dk-legal">${esc(W('legalDeck'))} ✓</span>`:''}${d.done?`<span class="dk-done-pill">${esc(W('completed'))} ✓</span>`:''}${d.archived?`<span class="dk-done-pill">${esc(W('archived'))}</span>`:''}
</div>
    ${real.length&&p.chk?`<div class="dk-issues">${real.map(x=>`<div>${esc(x)}</div>`).join('')}</div>`:''}
    <div class="dk-tabrow"><div class="dk-tabs">${tabBtn('cards','tabCards')}${tabBtn('stats','tabStats')}${tabBtn('hand','tabHand')}</div>
</div>
    ${body}</div>`;
};

(()=>{
  const cur=()=>{const s=nav.cur();return s.name==='deck'&&!(s.pops||[]).length?s.params:null};
  const D=()=>{const p=cur();const d=p&&LIB.byId(p.id);return d&&d.type==='deck'?d:null};
  document.addEventListener('input',e=>{const d=D();if(!d)return;
    if(e.target.id==='dk-tagq'){nav.quiet({tq:e.target.value});document.getElementById('dk-sugg').innerHTML=TAGPICK.sugg(d,e.target.value)}});
  document.addEventListener('keydown',e=>{if(!D())return;
    if(e.key==='Enter'&&e.target.id==='dk-tagq'){e.preventDefault();const b=document.querySelector('#dk-sugg [data-tagid],#dk-sugg [data-tagnew]');if(b)b.click();return}
    if(e.key==='Enter'&&e.target.id==='dk-name'){e.preventDefault();document.querySelector('[data-dkmenu="rename-save"]').click()}});
  document.addEventListener('click',e=>{
    const p=cur(),d=D();if(!p||!d)return;
    const b=e.target.closest('[data-dkmenu],[data-dkview],[data-dktab],[data-dktag],[data-dkuntag],[data-tagid],[data-tagcolor],[data-tagnew],[data-dkstep],[data-dkcard],[data-dkstar],[data-dkab],[data-dkmark],[data-dkstamps],[data-dkstamp],[data-dkstampadd],[data-dkchk],[data-dkshow],[data-dkfc],[data-dkft],[data-dkfclear],[data-dkcurve],[data-dkhand],[data-dkhl],[data-dkfh]');if(!b)return;e.preventDefault();
    const a=b.dataset,save=()=>{d.ts=Date.now();store.save()};
    if(a.dkview)return nav.update({view:a.dkview});
    if(a.dktab)return nav.update({tab:a.dktab,hand:a.dktab!=='cards'&&!(p.hand||[]).length&&LIB.size(d)>=5?DK.hand(d):p.hand,mull:p.mull,menu:null});
    if(a.dktag)return nav.update({tagging:a.dktag==='1'?1:0,tq:''});
    if(a.dkuntag){d.tags=(d.tags||[]).filter(x=>x!==a.dkuntag);save();return nav.redraw()}
    if(a.tagid){d.tags=[...(d.tags||[]),a.tagid];save();return nav.update({tq:'',tagging:0})}
    if(a.tagcolor){TAGPICK.color=+a.tagcolor;document.querySelectorAll('.ls-col').forEach((x,i)=>x.classList.toggle('on',i===TAGPICK.color));return}
    if('tagnew' in a){const q=(document.getElementById('dk-tagq')||{}).value||'';if(!q.trim())return;const t=LIB.mkTag(q,LIB.TAGCOLORS[TAGPICK.color]);d.tags=[...(d.tags||[]),t.id];TAGPICK.color=(TAGPICK.color+1)%LIB.TAGCOLORS.length;save();return nav.update({tq:'',tagging:0})}
    if(a.dkstep){LIB.step(d,a.dkstep,DK.art(d,a.dkstep),+a.d);return nav.redraw()}
    if(a.dkcard)return DK.open(d,a.dkcard);
    if('dkab' in a){const s=store.get();s.ui={...(s.ui||{}),abOpen:!(s.ui||{}).abOpen};store.save();return nav.redraw()}
    if('dkstar' in a)return nav.update({marking:p.marking?0:1,menu:null});
    if(a.dkstamps)return nav.update({marking:+a.dkstamps,sm:null});
    if(a.dkstamp){STAMPS.off(a.dkstamp);return nav.update({sm:null})}
    if('dkstampadd' in a)return nav.update({sm:STAMPS.add((document.getElementById('dk-stamp')||{}).value)||null});
    if(a.dkmark!=null){if(a.dkmark)d.mark=a.dkmark;else delete d.mark;save();return nav.update({marking:0})}
    if('dkchk' in a)return nav.update({chk:p.chk?0:1});
    if(a.dkshow)return nav.update({show:a.dkshow==='1'?1:0});
    if(a.dkfc){const i=+a.dkfc,fc=p.fc||[];return nav.update({fc:fc.includes(i)?fc.filter(x=>x!==i):[...fc,i]})}
    if(a.dkft)return nav.update({ft:p.ft===a.dkft?null:a.dkft});
    if('dkfclear' in a)return nav.update({fc:[],ft:null,fh:null});
    if('dkhl' in a)return nav.update({hloff:p.hloff?0:1,fh:null});
    if(a.dkfh!=null&&a.dkfh!=='')return nav.update({fh:String(p.fh)===a.dkfh?null:a.dkfh});
    if(a.dkcurve)return nav.update({tab:'cards',fc:[+a.dkcurve],ft:null,show:1});
    if(a.dkhand){if(LIB.size(d)<5)return;return nav.update({hand:DK.hand(d),mull:a.dkhand==='mull'?1:0})}
    const m=a.dkmenu;
    if(m==='open')return nav.update({menu:'deck'});
    if(m==='close')return nav.update({menu:null});
    if(m==='rename')return nav.update({menu:'rename'});
    if(m==='rename-save'){const v=(document.getElementById('dk-name')||{}).value||'';if(v.trim()){d.name=v.trim();save()}return nav.update({menu:null})}
    if(m==='arch'){d.archived=!d.archived;save();return nav.update({menu:null})}
    if(m==='done'){d.done=!d.done;save();return nav.update({menu:null})}
    if(m==='dup'){const c=LIB.copyList(d);nav.update({menu:null});return nav.go('deck',{id:c.id})}
    if(m==='cover'){nav.update({menu:null});return nav.pop('cover',{id:d.id})}
    if(m==='text'){const txt=DK.text(d,'sim');return (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).catch(()=>{}).finally(()=>nav.update({menu:'copied'}))}
    if(m==='buy'){nav.update({menu:null});return BB.open(d.id)}
    if(m==='del')return nav.update({menu:'del'});
    if(m==='del-yes'){LIB.remove(d);return nav.back()}
  });
})();
