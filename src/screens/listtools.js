/* Working on several lists at once, from "edit" in your library (Z, 2026-12-09, missed until 2026-12-29):
   - merge: the naming pop-up (naming.js), then one new list with every card. The old lists stay unless you ask to archive them.
   - add to a deck: pick a deck; cards in its colors are copied in, at most 4 of each, with a highlight if you want one.
     Works for one list too (⋯ on its page). The pop-up stays open and can undo the last one.
   - tag: add or take off a tag on all of them together. */
const LTOOLS={
  lists:ids=>(ids||[]).map(id=>LIB.byId(id)).filter(l=>l&&l.type==='list'),
  merge(ids,name,put){const ls=LTOOLS.lists(ids),l=LIB.mkList(name),notes=[];
    ls.forEach(x=>{Object.entries(x.cards).forEach(([k,n])=>{l.cards[k]=(l.cards[k]||0)+n});
      Object.entries(x.cnotes||{}).forEach(([k,t])=>{l.cnotes=l.cnotes||{};l.cnotes[k]=l.cnotes[k]&&l.cnotes[k]!==t?l.cnotes[k]+' · '+t:t});
      l.tags=[...new Set([...l.tags,...(x.tags||[])])];if((x.notes||'').trim())notes.push(x.notes.trim());if(put)x.archived=true});
    if(notes.length)l.notes=notes.join('\n\n');store.save();return l},
  /* the different cards in these lists that could go in a deck (no leaders) */
  cids:ls=>[...new Set(ls.flatMap(l=>Object.keys(l.cards).map(E.baseOf)))].filter(c=>E.BY[c]&&E.BY[c].cat!=='Leader'),
  toDeck(d,ls,col){LTOOLS._was=JSON.stringify({id:d.id,cards:d.cards,vers:d.vers,alts:d.alts,hl:d.hl,pk:d.pk});const n=LIB.size(d);
    ls.forEach(l=>PK.add(d,{id:l.id,name:l.name,cards:Object.fromEntries(Object.entries(l.cards).filter(([k])=>E.BY[E.baseOf(k)]&&LIB.fits(d.leader,E.baseOf(k))))},col));return LIB.size(d)-n},
  undo(){const w=LTOOLS._was&&JSON.parse(LTOOLS._was),d=w&&LIB.byId(w.id);LTOOLS._was=null;if(!d)return;
    ['cards','vers','alts','hl','pk'].forEach(k=>{if(w[k]===undefined)delete d[k];else d[k]=w[k]});store.save()},
};
const ltHead=(t,s)=>`<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(t)}</div><div class="sub">${esc(s)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>`;
SCREENS.todeck=p=>{
  const ls=LTOOLS.lists(p.ids),cs=LTOOLS.cids(ls),fit=d=>cs.filter(c=>LIB.fits(d.leader,c)).length,col=p.col==null?-1:+p.col;
  const ds=LIB.decks().map(d=>[d,fit(d)]).sort((a,b)=>b[1]-a[1]||(b[0].ts||0)-(a[0].ts||0));
  return ltHead(W('ltPickDeck'),W('ltDeckSub',ls.length,ls.reduce((a,l)=>a+LIB.size(l),0)))+`<div class="pop-body">${ds.length?`
    <div class="lt-hl"><span class="sub">${esc(W('highlight'))}</span><div class="cw-hl-dots">${HL.COLORS.map((x,i)=>`<button class="cw-hl-dot${i===col?' on':''}" style="background:${x}" data-ltcol="${i}" aria-label="${esc(W('hlColor',i+1))}" aria-pressed="${i===col}"></button>`).join('')}<button class="cw-hl-dot cw-hl-none${col<0?' on':''}" data-ltcol="-1" aria-label="${esc(W('noHl'))}" aria-pressed="${col<0}"></button></div></div>
    <div class="lib-col">${ds.map(([d,n])=>`<div class="lib-row dark lib-card">${COVER.html(d,'lb-dcov')}<div class="lib-mid"><b>${esc(d.name)}</b><span class="sub">${LIB.size(d)}/50 · ${esc(W('ltFit',n,cs.length))}</span></div>${p.did===d.id?`<span class="lt-did"><b>${esc(W('ltAdded',p.n))}</b>${LTOOLS._was?`<button class="dk-link" data-ltundo>${esc(W('undo'))}</button>`:''}</span>`:`<button class="btn accent lt-add" data-ltdeck="${esc(d.id)}" ${n?'':'disabled'}>${esc(W('add'))}</button>`}</div>`).join('')}</div>
    <p class="sub">${esc(W('ltDeckNote'))}</p>`:`<p class="sub lib-empty">${esc(W('ltNoDecks'))}</p>`}</div>`;
};
SCREENS.todeck.popup=true;
SCREENS.bulktag=p=>{
  const ls=LTOOLS.lists(p.ids),n={};ls.forEach(l=>(l.tags||[]).forEach(t=>n[t]=(n[t]||0)+1));
  const ids=Object.keys(n).filter(id=>LIB.tag(id));
  return ltHead(W('ltTagTitle',ls.length),ls.map(l=>l.name).join(' · '))+`<div class="pop-body"><div class="lt-tags">${ids.length?ids.map(id=>{const t=LIB.tag(id);return `<span class="lib-tag" style="--tc:${esc(t.color)}"><i></i>${esc(t.name)}${n[id]<ls.length?` <small>${esc(W('ltTagSome',n[id],ls.length))}</small>`:''}<button class="ls-untag" data-lttagoff="${esc(id)}" aria-label="${esc(W('removeTag',t.name))}">×</button></span>`}).join(''):`<span class="sub">${esc(W('ltTagNone'))}</span>`}</div>
    <input class="lib-input" id="lt-tagq" value="${esc(p.tq||'')}" placeholder="${esc(W('tagFind'))}" autocomplete="off"><div id="lt-sugg">${TAGPICK.sugg({tags:ids.filter(id=>n[id]===ls.length)},p.tq||'')}</div></div>`;
};
SCREENS.bulktag.popup=true;
(()=>{
  const top=n=>{const t=(nav.cur().pops||[]).slice(-1)[0];return t&&t.name===n?t.params:null};
  const all=ls=>ls.length?(ls[0].tags||[]).filter(t=>ls.every(l=>(l.tags||[]).includes(t))):[];
  document.addEventListener('input',e=>{const p=e.target.id==='lt-tagq'&&top('bulktag');if(!p)return;nav.quiet({tq:e.target.value});document.getElementById('lt-sugg').innerHTML=TAGPICK.sugg({tags:all(LTOOLS.lists(p.ids))},e.target.value)});
  document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.id!=='lt-tagq')return;e.preventDefault();const b=document.querySelector('#lt-sugg [data-tagid],#lt-sugg [data-tagnew]');if(b)b.click()});
  document.addEventListener('click',e=>{
    const d=top('todeck'),g=top('bulktag');if(!d&&!g)return;const b=e.target.closest('[data-ltcol],[data-ltdeck],[data-ltundo],[data-lttagoff],[data-tagid],[data-tagcolor],[data-tagnew]');if(!b)return;const a=b.dataset;e.preventDefault();
    if(d){if(a.ltcol!=null)return nav.update({col:+a.ltcol});if('ltundo' in a){LTOOLS.undo();return nav.update({did:null})}
      if(a.ltdeck){const k=LIB.byId(a.ltdeck);if(k)nav.update({did:k.id,n:LTOOLS.toDeck(k,LTOOLS.lists(d.ids),d.col==null||+d.col<0?null:+d.col)})}return}
    const ls=LTOOLS.lists(g.ids),put=id=>{ls.forEach(l=>{l.tags=l.tags||[];if(!l.tags.includes(id))l.tags.push(id)});store.save();nav.update({tq:''})};
    if(a.lttagoff){ls.forEach(l=>{l.tags=(l.tags||[]).filter(t=>t!==a.lttagoff)});store.save();return nav.redraw()}
    if(a.tagcolor){TAGPICK.color=+a.tagcolor;return nav.redraw()}
    if(a.tagid)return put(a.tagid);
    if('tagnew' in a)put(LIB.mkTag((document.getElementById('lt-tagq').value||'').trim(),LIB.TAGCOLORS[TAGPICK.color]).id)});
})();
