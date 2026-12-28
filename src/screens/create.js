/* Create new: a pop-up over wherever you opened it (home, your library). Signed-off mockup "create new" (Z, 2026-12-09).
   - deck: name it (or leave it blank: named for you, like "Zoro v2 12/9"), then pick a leader › (pick a leader screen)
   - list: name it anything, then it opens so you can add cards and tags
   - bounty board: opens it
   Back from what you make comes back here, so you never lose your place. */
SCREENS.create=p=>{
  const box=(k,title,sub,inner='')=>`<div class="cn-opt ${p.open===k||(!p.open&&k==='deck')?'accent on':'dark'}">${p.open===k||(!p.open&&k==='deck')?`<b class="cn-t">${esc(W(title))}</b>${inner}`:`<button class="cn-head" data-cnopen="${k}"><b class="cn-t">${esc(W(title))}</b><span class="sub">${esc(W(sub))}</span></button>`}</div>`;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('createNew'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body cn-body">
    ${box('deck','cnDeck','cnDeckSub',`<input class="lib-input cn-in" id="cn-deck" value="${esc(p.dname||'')}" placeholder="${esc(W('cnDeckPh'))}" autocomplete="off"><span class="cn-hint">${esc(W('cnDeckHint'))}</span><button class="btn dark cn-go" data-cnpick>${esc(W('pickLeader'))} ›</button>`)}
    ${box('list','cnList','cnListSub',`<input class="lib-input cn-in" id="cn-list" value="${esc(p.lname||'')}" placeholder="${esc(W('cnListPh'))}" autocomplete="off"><button class="btn dark cn-go" data-cnlist>${esc(W('cnMakeList'))} ›</button>`)}
    ${box('buy','cnBuy','cnBuySub',`<span class="cn-hint">${esc(W('cnBuyHint'))}</span><button class="btn dark cn-go" data-go="bounty">${esc(W('cnBuyGo'))} ›</button>`)}
  </div>`;
};
SCREENS.create.popup=true;
(()=>{
  const top=()=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t&&t.name==='create'?t.params:null};
  document.addEventListener('input',e=>{if(!top())return;if(e.target.id==='cn-deck')nav.quiet({dname:e.target.value});if(e.target.id==='cn-list')nav.quiet({lname:e.target.value})});
  document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!top())return;if(e.target.id==='cn-deck'){e.preventDefault();document.querySelector('[data-cnpick]').click()}if(e.target.id==='cn-list'){e.preventDefault();document.querySelector('[data-cnlist]').click()}});
  document.addEventListener('click',e=>{const p=top();if(!p)return;const b=e.target.closest('[data-cnopen],[data-cnpick],[data-cnlist]');if(!b)return;e.preventDefault();
    if(b.dataset.cnopen)return nav.update({open:b.dataset.cnopen});
    if('cnpick' in b.dataset){const n=((document.getElementById('cn-deck')||{}).value||'').trim();return nav.go('pickleader',n?{name:n}:{})}
    if('cnlist' in b.dataset){const n=((document.getElementById('cn-list')||{}).value||'').trim()||W('newListName');const l=LIB.mkList(n);nav.quiet({lname:''});return nav.go('list',{id:l.id})}});
})();
