/* Add to deck / add to list: pops up over the card window (or the big picture), like Skypiedia 1's add sheet.
   Signed-off mockup boards "card window › add to deck / add to list" (Z, 2026-12-11).
   - decks tab: decks grouped under their leader (leader = the shaded head, its decks plain underneath);
     leaders whose colors fit the card come first, the rest fold under "other colors". −/+ per deck,
     4 copies and 50 cards at most. "+ new deck" opens the leaders on top, then asks for a name.
   - lists tab: −/+ per list, any number. "show all lists ⌄" at the top filters by your tags, in their colors.
   - decks and lists both keep the exact art you were looking at.
   Everything you pick here stays on this pop-up's history entry, so refresh keeps it; back/×/done close only it. */
const artText=(cid,art)=>{const pid=E.tcgPid(art);if(pid){const x=PRICES.all(cid).find(r=>r[0]===pid);return x?[(E.artName(x[1])||W('regular')).toLowerCase(),x[3]].filter(Boolean).join(' · '):''}
  return (E.artLabel(art)||W('regular')).toLowerCase()};
const dots=cols=>`<span class="lib-dots">${cols.split('').map(x=>`<i style="background:${E.HEX[x]}"></i>`).join('')}</span>`;
const stepper=(l,cid,can)=>{const n=LIB.count(l,cid);
  return `<span class="lib-step"><button class="dark" data-step="${esc(l.id)}" data-d="-1" ${n?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b>${n}</b><button class="accent" data-step="${esc(l.id)}" data-d="1" ${can?'':'disabled'} aria-label="${esc(W('oneMore'))}">+</button></span>`};
const tagChip=t=>`<span class="lib-tag" style="--tc:${esc(t.color||'#c9c3cf')}"><i></i>${esc(t.name)}</span>`;

SCREENS.addto=p=>{
  const c=E.BY[p.id];if(!c)return '';
  const art=p.art||c.ver[0][0], tab=p.tab==='list'?'list':'deck';
  const colsWord=E.colorNames(c).toLowerCase().replace(/ · /g,' / ');
  const decks=LIB.decks(), lists=LIB.lists();
  const head=`<div class="pop-head"><span class="ph lib-pic"><img referrerpolicy="no-referrer" src="${cardImg(art)}" alt="" onerror="${NOIMG}"></span>
    <div class="pop-title"><div class="cw-name">${esc(W('addTitle',c.name))}</div><div class="sub">${esc([c.id,artText(c.id,art),colsWord,c.cost!=null&&c.cat!=='Leader'?W('cost').toLowerCase()+' '+c.cost:''].filter(Boolean).join(' · '))}</div></div>
    <button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="lib-tabs"><button class="chip${tab==='deck'?' on':''}" data-addtab="deck">${esc(W('decksTab',decks.length))}</button><button class="chip${tab==='list'?' on':''}" data-addtab="list">${esc(W('listsTab',lists.length))}</button></div>`;
  let body='',foot='';
  const made=p.made&&LIB.byId(p.made);
  if(p.mk==='deck'){
    /* + new deck, on top of add to deck: pick its leader (ones that can hold this card; the playable ones first), then the naming pop-up */
    const ls=E.CARDS.filter(x=>x.cat==='Leader'&&LIB.fits(x.id,c.id)).sort((a,b)=>PL.notLegal(a)-PL.notLegal(b)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id)),out=x=>PL.notLegal(x)?cardStatus(x).tag:'';
    body=`<input class="lib-input" id="lib-find" placeholder="${esc(W('findLeader'))}" autocomplete="off">
      <div class="lib-col" id="lib-leaders">${ls.map(x=>`<button class="lib-head dark nd-row${out(x)?' off':''}" data-mkdeck="${esc(x.id)}" data-n="${esc(E.norm(x.name)+' '+x.id.toLowerCase())}"><span class="ph lib-pic">${picImg(x.ver[0][0])}</span>${dots(x.col)}<b>${esc(x.name)}</b><span class="sub">${esc([x.id,out(x)].filter(Boolean).join(' · '))}</span></button>`).join('')}</div>`;
    return `<div class="pop-head"><button class="round dark" data-close aria-label="${esc(W('back'))}">${ICON.back}</button><div class="pop-title"><div class="cw-name">${esc(W('ndTitle'))}</div><div class="sub">${esc(W('ndHow',c.name))}</div></div></div><div class="pop-body lib-body">${body}</div>`;
  }else if(tab==='deck'){
    const groups={};decks.forEach(d=>(groups[d.leader]=groups[d.leader]||[]).push(d));
    const recent=L=>Math.max(...groups[L].map(d=>d.ts||0));
    const keys=Object.keys(groups).sort((a,b)=>recent(b)-recent(a));
    const fit=keys.filter(L=>LIB.fits(L,c.id)), other=keys.filter(L=>!LIB.fits(L,c.id)), ruled=other.some(L=>LIB.colorFits(L,c.id));
    const open=p.open||fit.find(L=>groups[L].some(d=>LIB.count(d,c.id)))||fit[0];
    const row=(d,ok)=>{const n=LIB.size(d),k=LIB.count(d,c.id);
      return `<div class="lib-row"><div class="lib-mid"><b>${esc(d.name)}</b><span class="sub">${n} / 50${n>=50?' · '+esc(W('deckFull')):''}${k?' · '+esc(W('hasAlready',k)):''}${k>=E.maxCopies(c)?' · '+esc(W('maxCopies',k)):''}</span></div>${stepper(d,c.id,ok&&LIB.room(d,c.id))}</div>`};
    const grp=(L,ok)=>{const x=E.BY[L],on=L===open||p.open===L;
      return `<div class="lib-grp"><button class="lib-head dark" data-addset='${esc(JSON.stringify({open:on?'-':L}))}' aria-expanded="${on}">${dots(x.col)}<b>${esc(x.name)}</b><span class="sub">${esc(x.id)} · ${esc(W('nDecks',groups[L].length))}</span><span class="lib-chev${on?' on':''}">›</span></button>
        ${on?groups[L].sort((a,b)=>(b.ts||0)-(a.ts||0)).map(d=>row(d,ok)).join(''):''}</div>`};
    body=!keys.length?`<p class="sub lib-empty">${esc(W('noDecks'))}</p>`
      :(fit.length?`<div class="lib-label">${esc(W('fits',colsWord))}</div>`+fit.map(L=>grp(L,true)).join(''):'')
      +(other.length?`<button class="lib-head dark lib-other" data-addset='${esc(JSON.stringify({other:p.other?0:1}))}'><b>${esc(W(ruled?'otherRule':'otherColors',other.reduce((a,L)=>a+groups[L].length,0)))}</b><span class="sub">${esc(ruled?W('otherRuleWhy'):W('cantHold',colsWord))} ›</span></button>`
        +(p.other?other.map(L=>grp(L,false)).join(''):''):'');
    foot=`<button class="btn dark" data-pop="addto" data-params="${esc(JSON.stringify({id:c.id,art,mk:'deck'}))}">${esc(W('newDeck'))}</button><button class="btn accent" data-close>${esc(W('done'))}</button>`;
  }else{
    const tags=LIB.tagsIn(lists);
    const pick=tags.find(t=>t.id===p.tag);
    const shown=pick?lists.filter(l=>(l.tags||[]).includes(pick.id)):lists;
    const drop=tags.length?`<div class="lib-drop"><button class="lib-dropbtn dark" data-addset='${esc(JSON.stringify({drop:p.drop?0:1}))}' aria-expanded="${!!p.drop}"><span class="sub">${esc(W('show'))}</span>${pick?tagChip(pick):`<b>${esc(W('allLists'))}</b>`}<span class="lib-chev${p.drop?' up':''}">⌄</span></button>
      ${p.drop?`<div class="lib-menu sheet"><button data-addset='{"tag":null,"drop":0}' class="${pick?'':'on'}"><b>${esc(W('allLists'))}</b><span class="sub">${lists.length}${pick?'':' ✓'}</span></button>${tags.map(t=>`<button data-addset='${esc(JSON.stringify({tag:t.id,drop:0}))}' class="${pick===t?'on':''}">${tagChip(t)}<span class="sub">${lists.filter(l=>(l.tags||[]).includes(t.id)).length}${pick===t?' ✓':''}</span></button>`).join('')}<div class="sub lib-note">${esc(W('tagsNote'))}</div></div>`:''}</div>`:'';
    body=drop+(pick?'':`<div class="lib-row dark lib-card bb-want"><div class="lib-mid"><b class="lb-wanted">${esc(W('wanted'))}</b><span class="sub">${esc(W('bbMost'))}</span></div>${stepper(BB.me(),c.id,true)}</div>${BB.ids().map(i=>`<div class="lib-row dark lib-card"><div class="lib-mid"><b>${esc(BB.name(i))}</b><span class="sub">${esc(W('byOne'))}</span></div>${stepper(LIB.byId('buy:'+i),c.id,true)}</div>`).join('')}`)+(lists.length?shown.map(l=>`<div class="lib-row dark lib-card"><div class="lib-mid"><b>${esc(l.name)}</b><span class="sub">${esc(W('nCards',LIB.size(l)))}</span>${(l.tags||[]).length?`<span class="lib-tags">${l.tags.map(id=>LIB.tag(id)).filter(Boolean).map(tagChip).join('')}</span>`:''}</div>${stepper(l,c.id,true)}</div>`).join('')
      +`<p class="sub">${esc(W('listArtNote'))}</p>`:`<p class="sub lib-empty">${esc(W('noLists'))}</p>`);
    foot=`<button class="btn dark" data-pop="naming" data-params="${esc(JSON.stringify({card:c.id,art}))}">${esc(W('newList'))}</button><button class="btn accent" data-close>${esc(W('done'))}</button>`;
  }
  const note=!made?'':`<div class="nd-made" role="status"><div class="lib-mid"><b>${esc(W('ndMade',made.name))} ✓</b>${LIB.count(made,c.id)?`<span class="sub">${esc(W('ndIn',c.name))}</span>`:''}</div><button class="btn dark" data-go="${made.leader?'deck':'list'}" data-params="${esc(JSON.stringify({id:made.id}))}">${esc(W('ndOpen'))} ›</button></div>`;
  return `${head}${note}<div class="pop-body lib-body">${body}</div><div class="lib-foot">${foot}</div>`;
};
SCREENS.addto.popup=true;

(()=>{
  const top=()=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t&&t.name==='addto'?t.params:null};
  document.addEventListener('click',e=>{
    const p=top();if(!p)return;
    const t=e.target.closest('[data-addtab],[data-addset],[data-step],[data-mkdeck]');if(!t)return;
    e.preventDefault();
    if(t.dataset.addtab)return nav.update({tab:t.dataset.addtab,made:null,drop:0});
    if(t.dataset.addset){const q=JSON.parse(t.dataset.addset);if(q.open==='-')q.open='none';return nav.update(q)}
    const c=E.BY[p.id],art=p.art||c.ver[0][0];
    if(t.dataset.step){const l=LIB.byId(t.dataset.step);if(l&&LIB.step(l,c.id,art,+t.dataset.d))nav.redraw();return}
    if(t.dataset.mkdeck)return nav.pop('naming',{leader:t.dataset.mkdeck,card:c.id,art})
  });
  /* typing a leader name just hides the ones that don't match (no redraw, so the keyboard stays up) */
  document.addEventListener('input',e=>{if(e.target.id!=='lib-find')return;const q=E.norm(e.target.value);
    document.querySelectorAll('#lib-leaders [data-n]').forEach(b=>{b.hidden=!!q&&!b.dataset.n.includes(q)})});
})();
