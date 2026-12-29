/* Your bounty board (Z, 2026-12-28), from the pictures bounty-two-zones and buy-list-round2 / 3:
   - most wanted on top: the big ones, three across, each with its price; "+ add" searches, "edit" opens them as a list
   - buy lists under it, one card each: little pictures, how many to get and about how much. Tap one to open it (buylist.js),
     "+ new" makes one from a deck, a list or from nothing, "select" ticks several to look at together
   - store mode along the bottom. Back from it with cards you got: asks before taking them off (that can be undone). */
SCREENS.bounty=p=>{
  PRICES.load();
  const top=BB.rows(['bounty']),ids=BB.ids(),got=BB.gotN(),any=top.length||ids.length,sel=(p.sel||[]).filter(i=>ids.includes(i)),picking=!!p.sel;
  const menu=!p.menu?'':p.menu==='clear'?`<div class="ls-menu sheet"><b>${esc(W('bbClearAsk'))}</b><div class="lib-foot"><button class="btn accent" data-bbset='{"menu":null}'>${esc(W('keepIt'))}</button><button class="btn dark ls-danger" data-bbdo="clear">${esc(W('bbClearYes'))}</button></div></div>`
    :`<div class="ls-menu sheet"><button class="ls-mi" data-bbdo="share">${esc(W('byShareAll'))}</button><button class="ls-mi ls-danger" data-bbset='{"menu":"clear"}'>${esc(W('bbClear'))}</button></div>`;
  const note=p.did&&BB._was?`<div class="bb-note dark" role="status"><span>${esc(p.did==='got'?W('bbGotDone'):p.did==='clear'?W('bbCleared'):W('bbOffDone',p.did))}</span><button data-bbdo="undo">${esc(W('undo'))}</button></div>`:'';
  const ask=got&&p.later!==got?`<div class="bb-note dark" id="bb-ask"><span>${esc(W('bbGotAsk',got))}</span><button data-bbdo="finish">${esc(W('bbGotYes',got))}</button><button class="bb-quiet" data-bbset='{"later":${got}}'>${esc(W('bbGotNo'))}</button></div>`:'';
  const list=i=>{const x=BB.get(i),rs=BB.rows([i]).sort(BB.SORT),n=rs.reduce((a,r)=>a+r.left,0),on=sel.includes(i),show=rs.filter(r=>r.left).slice(0,6);
    return `<button class="card dark by-card${on?' on':''}" data-bblist="${esc(i)}"${picking?` role="checkbox" aria-checked="${on}"`:''}><span class="by-name">${picking?`<span class="pk-box">${on?'✓':''}</span>`:''}${x.leader&&E.BY[x.leader]?dots(E.BY[x.leader].col):''}<b>${esc(BB.name(i))}</b>${picking?'':'<i>›</i>'}</span>
      ${show.length?`<span class="by-strip">${show.map(r=>`<span><span class="ph">${BB.pic(r)}</span><small>${r.left}</small></span>`).join('')}</span>`:''}<span class="sub">${esc(n?[W('byToGet',n),BB.about(rs)].filter(Boolean).join(' · '):Object.keys(x.cards).length?W('bbAllGot'):W('byNone'))}</span></button>`};
  const link=(w,a)=>`<button class="by-link" ${a}>${esc(W(w))}</button>`;
  return `<div class="page bb-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(W('bbTitle'))}</h1>${any?`<button class="round dark ls-more" data-bbset='${p.menu?'{"menu":null}':'{"menu":"open"}'}' aria-label="${esc(W('menu'))}" aria-expanded="${!!p.menu}">⋯</button>`:''}</div>
    ${menu}${note}${ask}
    <div class="by-h"><h2 class="lb-wanted">${esc(W('bbMost'))}</h2>${top.length?link('edit','data-pop="buylist" data-params=\'{"ids":["bounty"]}\''):''}${link('byAdd','data-pop="addcards" data-id="bounty"')}</div>
    ${top.length?`<div class="by-top">${top.map(r=>`<div class="by-t"><button class="ls-tile" data-bbcard="${esc(r.art)}" aria-label="${esc(r.c.name)}"><span class="ph">${BB.pic(r)}</span></button><b>${esc(r.c.name)}${r.need>1?` ×${r.need}`:''}</b>${(x=>x?px(x.pid,x.m):'')(BB.price(r))}</div>`).join('')}</div>`:`<p class="sub lib-empty">${esc(W('byTopEmpty'))}</p>`}
    <div class="by-h"><h2>${esc(W('byLists'))}</h2>${ids.length>1||picking?link(picking?'cancel':'bySelect',`data-bbset='${picking?'{"sel":null}':'{"sel":[]}'}'`):''}${picking?'':link('byNew','data-pop="buynew"')}</div>
    ${ids.length?`<div class="lib-col">${ids.map(list).join('')}</div>`:`<p class="sub lib-empty">${esc(W('byListsEmpty'))}</p>`}
    ${any?`<div class="dk-foot by-foot">${picking?`<button class="btn dark" data-bbdo="view" ${sel.length?'':'disabled'}>${esc(W('byView',sel.length))}</button>`:''}<button class="btn accent" data-bbdo="store" ${picking&&!sel.length?'disabled':''}>${esc(W('storeMode'))} ›</button></div>`:''}</div>`;
};
document.addEventListener('click',e=>{const s=nav.cur();if(s.name!=='bounty'||(s.pops||[]).length)return;const p=s.params,x=e.target.closest('[data-bbset],[data-bbdo],[data-bbcard],[data-bblist]');if(!x)return;e.preventDefault();const d=x.dataset;
  if(d.bbset)return nav.update(JSON.parse(d.bbset));
  if(d.bbcard){CARDSEQ.set([...new Set(BB.rows(['bounty']).map(r=>r.c.id))]);return nav.pop('card',artParams(d.bbcard))}
  if(d.bblist){if(!p.sel)return nav.pop('buylist',{ids:[d.bblist]});return nav.update({sel:p.sel.includes(d.bblist)?p.sel.filter(i=>i!==d.bblist):[...p.sel,d.bblist]})}
  if(d.bbdo==='view')return nav.pop('buylist',{ids:p.sel});
  if(d.bbdo==='store')return nav.go('store',p.sel?{ids:p.sel}:{});
  if(d.bbdo==='undo'){BB.undo();return nav.update({did:null})}
  if(d.bbdo==='finish'){BB.finish();return nav.update({did:'got'})}
  if(d.bbdo==='clear'){BB.clear();return nav.update({did:'clear',menu:null,sel:null})}
  if(d.bbdo==='share'){nav.update({menu:null});return nav.pop('buyshare',{ids:[...(BB.rows(['bounty']).length?['bounty']:[]),...BB.ids()]})}});
