/* What are you missing? "show buy list" on a deck or list opens this (Z, 2026-12-28: tap only what's missing): every card starts
   at 0, "i need it all" fills them in, and versions and notes can be set right here. "send" puts it on your bounty board and
   leaves you where you were; "send and view" opens it on the board, so closing it lands on the board.
   Nothing you tap is lost if you close it before sending. "buynew" is the board's "+ new": from nothing, a deck or a list. */
SCREENS.buysend=p=>{
  PRICES.load();
  const l=LIB.byId(p.id),id='draft:'+p.id,d=BB.get(id),close=`<button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button>`;
  if(!l||!d)return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('listGone'))}</div></div>${close}</div>`;
  const rows=BB.rows([id],1).sort((a,b)=>(b.c.cat==='Leader')-(a.c.cat==='Leader')||BB.SORT(a,b)),n=rows.reduce((a,r)=>a+r.need,0),all=n&&Object.keys(d.of).every(k=>d.cards[k]>=d.of[k]);
  /* two rows can only share versions if you picked the same one twice; show each on its own */
  const each=rows.flatMap(r=>r.parts.map(x=>({...r,parts:[x]})));
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('bySendTitle'))}</div><div class="sub">${esc(l.name)} · ${esc(W('bySendHint'))}</div></div>${close}</div>
  <div class="pop-body"><button class="by-link by-all" data-bsall="${all?0:1}">${esc(W(all?'byNoneOfIt':'byAllOfIt'))}</button><div class="lib-col">${each.map(r=>BUY.row(id,r,p)).join('')}</div></div>
  <div class="bb-foot by-send"><div><b>${esc(plural(n,'card','cards'))}</b><span class="sub">${esc(BB.about(rows))}</span></div><div class="lib-foot"><button class="btn dark" data-bssend="0" ${n||BB.has(p.id)?'':'disabled'}>${esc(W('bySend'))}</button><button class="btn accent" data-bssend="1" ${n||BB.has(p.id)?'':'disabled'}>${esc(W('bySendView'))}</button></div></div>`;
};
SCREENS.buysend.popup=true;
/* from a deck's or list's page */
BB.open=id=>{BB.draft(id);nav.pop('buysend',{id})};
/* open a buy list on the board. Already on it: it takes this pop-up's place. From elsewhere: the board first, so × lands there */
BB.view=id=>{const c=nav.cur(),pop={name:'buylist',params:{ids:[id]}};if(c.name==='bounty')return nav.replace({...c,pops:[pop]});
  nav.replace({name:'bounty',params:{},pops:[],depth:c.depth});nav.pop('buylist',pop.params)};
document.addEventListener('click',e=>{const p=BUY.top('buysend');if(!p)return;const id='draft:'+p.id;if(BUY.tap(e,id,p))return;const x=e.target.closest('[data-bsall],[data-bssend]');if(!x)return;e.preventDefault();
  if(x.dataset.bsall){BB.need(id,x.dataset.bsall==='1');return nav.redraw()}
  BB.send(p.id);if(x.dataset.bssend==='1')return BB.view(p.id);nav.close()});
SCREENS.buynew=p=>{
  const sort=p.sort||'new',fav=l=>l.type==='deck'?!!l.mark:LIB.isFav(l),cmp=(a,b)=>(sort==='fav'?fav(b)-fav(a):sort==='az'?(a.leader?E.BY[a.leader].name:a.name).localeCompare(b.leader?E.BY[b.leader].name:b.name):0)||(b.ts||0)-(a.ts||0);
  const row=l=>`<button class="pk-pick dark" data-bnfrom="${esc(l.id)}"><span class="lib-mid"><b>${l.type==='deck'?dots(E.BY[l.leader].col)+' ':''}${esc(l.name)}${l.type==='deck'?(l.mark?' '+esc(l.mark):''):LIB.isFav(l)?' ★':''}</b><span class="sub">${esc([W('nCards',LIB.size(l)),BB.has(l.id)?W('bbOn'):''].filter(Boolean).join(' · '))}</span></span><span class="qs-go">›</span></button>`;
  const ds=LIB.decks().filter(l=>LIB.size(l)).sort(cmp),ls=LIB.lists().filter(l=>LIB.size(l)).sort(cmp);
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('byNewTitle'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body"><button class="btn accent" data-bnempty>${ICON.plus}${esc(W('byNewEmpty'))}</button>
    ${ds.length+ls.length?`<div class="dk-chips">${[['new','bbRecent'],['fav','bbFave'],['az','bbLeaderAZ']].map(([k,w])=>`<button class="chip${sort===k?' on':''}" data-bnsort="${k}" aria-pressed="${sort===k}">${esc(W(w))}</button>`).join('')}</div>`:''}
    ${ds.length?`<div class="th-label">${esc(W('byFromDeck'))}</div><div class="lib-col">${ds.map(row).join('')}</div>`:''}${ls.length?`<div class="th-label">${esc(W('byFromList'))}</div><div class="lib-col">${ls.map(row).join('')}</div>`:''}</div>`;
};
SCREENS.buynew.popup=true;
document.addEventListener('click',e=>{if(!BUY.top('buynew'))return;const x=e.target.closest('[data-bnfrom],[data-bnempty],[data-bnsort]');if(!x)return;e.preventDefault();const c=nav.cur(),d=x.dataset,swap=(name,params)=>{nav.replace({...c,pops:[...c.pops.slice(0,-1),{name,params}]});const o=SCREENS[name].opened;if(o)o()};
  if(d.bnsort)return nav.update({sort:d.bnsort});
  if(d.bnfrom){BB.draft(d.bnfrom);return swap('buysend',{id:d.bnfrom})}
  swap('naming',{buy:'new'})});
