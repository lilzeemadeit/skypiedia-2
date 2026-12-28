/* A leader's page: the home base for everything you have for one leader. Signed-off mockups "leader page · lists"
   and "leader page · cards" (Z, 2026-12-09); opened by tapping a leader in your library.
   - top: back, the leader's name with its color dots, colors · id · life · power; ⋯ (build a deck · see the card);
     the picture (tap for the card window) and its ability text beside it
   - tabs decks · lists · cards (opens on decks)
   - decks: this leader's decks as pictures, + new build
   - lists: your lists tagged to this leader or one of its colors, in your order (drag ⠿ or tap ↑ ↓; no ratings).
     Each list is a slim row with its cards in a strip; tap the name to see the cards bigger, a card for the card window.
     remove × takes the list off this leader only (it keeps its color tag for other leaders). Nothing gets deleted.
   - cards: cards you tagged to this leader (or its colors) from any card window. No search here on purpose: drag ⠿
     or sort (my order · cost · color · newest), tap a card to pick it: move to list / deck, or remove its tag.
     Tap the picked card again for the usual card window. */
const LP={
  lists(lid){const L=E.BY[lid],cols=L.col.split(''),ord=((store.get().lorder||{})[lid])||[];
    const ls=LIB.lists().filter(l=>!(l.notFor||[]).includes(lid)&&(l.tags||[]).some(id=>id==='L:'+lid||(id.startsWith('C:')&&cols.includes(id.slice(2)))));
    const rank=l=>{const i=ord.indexOf(l.id);return i<0?1e9:i};
    return ls.sort((a,b)=>rank(a)-rank(b)||(b.ts||0)-(a.ts||0))},
  why(l,lid){const L=E.BY[lid];if((l.tags||[]).includes('L:'+lid))return L.name;const k=L.col.split('').find(k=>(l.tags||[]).includes('C:'+k));return k?E.CNAME[k].toLowerCase():''},
  cards(lid,sort){const ids=CTAGS.forLeader(lid),ord=((store.get().corder||{})[lid])||[];
    const by={cost:(a,b)=>(E.BY[a].cost??99)-(E.BY[b].cost??99)||E.BY[a].name.localeCompare(E.BY[b].name),
      color:(a,b)=>'RGBPKY'.indexOf(E.BY[a].col[0])-'RGBPKY'.indexOf(E.BY[b].col[0])||E.BY[a].name.localeCompare(E.BY[b].name),
      newest:(a,b)=>E.relRank?E.relRank(E.BY[a])-E.relRank(E.BY[b]):0}[sort];
    if(by)return ids.sort(by);
    const rank=c=>{const i=ord.indexOf(c);return i<0?1e9:i};return ids.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b))},
  setOrder(key,lid,ids){const s=store.get();s[key]=s[key]||{};s[key][lid]=ids;store.save()},
};
SCREENS.leader=p=>{
  const L=E.BY[p.id];if(!L||L.cat!=='Leader')return `<div class="page">${topBar(W('notFound'))}</div>`;
  const tab=['lists','cards'].includes(p.tab)?p.tab:'decks';
  const decks=LIB.decks().filter(d=>d.leader===L.id).sort((a,b)=>(b.ts||0)-(a.ts||0)),ls=LP.lists(L.id),cs=LP.cards(L.id,p.csort);
  const pic=(k,cls,extra='')=>`<span class="ph ${cls}"${extra}><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}"></span>`;
  const tabBtn=(k,w,n)=>`<button class="dk-tab${tab===k?' on':''}" data-lptab="${k}">${esc(W(w))} · ${n}</button>`;
  let body='';
  if(tab==='decks'){
    body=`<div class="lb-tiles">${decks.map(d=>`<button class="lb-tile" data-go="deck" data-params='${esc(JSON.stringify({id:d.id}))}'>${LB.pic(LB.cover(d),'lb-cov')}${d.mark?`<span class="lb-mark">${esc(d.mark)}</span>`:''}${d.done?`<span class="lb-done">✓</span>`:''}<b>${esc(d.name)}</b><span class="sub">${LIB.size(d)}/50${d.ts?' · '+esc(LB.ago(d.ts)):''}</span></button>`).join('')}
      <button class="lb-tile lb-more" data-lpnew><span class="lb-cov lb-plus">+</span><b>${esc(W('newBuild'))}</b></button></div>`;
  }else if(tab==='lists'){
    const row=(l,i)=>{const ks=Object.keys(l.cards).filter(k=>E.BY[E.baseOf(k)]),big=p.big===l.id;
      return `<div class="lp-list" data-lid="${esc(l.id)}"><div class="lp-lh"><span class="lp-grip" data-drag aria-label="${esc(W('dragToMove'))}">⠿</span><button class="lp-lname" data-lpbig="${esc(l.id)}" aria-expanded="${big}"><b>${esc(l.name)}</b> <span class="sub">· ${LIB.size(l)} · ${esc(LP.why(l,L.id))}</span></button>
        <button class="lp-arrow" data-lpmove="${i}" data-d="-1" ${i?'':'disabled'} aria-label="${esc(W('moveUp'))}">↑</button><button class="lp-arrow" data-lpmove="${i}" data-d="1" ${i<ls.length-1?'':'disabled'} aria-label="${esc(W('moveDown'))}">↓</button><button class="lp-rm" data-lprm="${esc(l.id)}">${esc(W('removeX'))} ×</button></div>
        <div class="lp-strip${big?' big':''}">${ks.map(k=>`<button class="lp-c" data-lpcard="${esc(k)}" data-lpfrom="${esc(l.id)}" aria-label="${esc(E.BY[E.baseOf(k)].name)}">${pic(k,'lp-cp')}${big&&l.cards[k]>1?`<b class="dk-n">×${l.cards[k]}</b>`:''}</button>`).join('')||`<span class="sub">${esc(W('emptyList'))}</span>`}</div></div>`};
    body=ls.length?`<div class="lp-lists">${ls.map(row).join('')}</div><p class="sub">${esc(W('lpListsHint',L.name))}</p>`
      :`<p class="sub lib-empty">${esc(W('lpNoLists',L.name,E.colorNames(L).toLowerCase()))}</p>`;
  }else{
    const sel=p.csel&&cs.includes(p.csel)?p.csel:null,mine=!p.csort;
    body=`<div class="dk-chips">${[['','sMine'],['cost','cost'],['color','color'],['newest','sNewest']].map(([k,w])=>`<button class="chip${(p.csort||'')===k?' on':''}" data-lpsort="${k}">${esc(W(w))}</button>`).join('')}</div>
      ${cs.length?`<div class="lp-cards">${cs.map(cid=>`<div class="lp-ct${sel===cid?' on':''}" data-cid="${esc(cid)}">${mine?`<span class="lp-grip lp-cgrip" data-drag aria-label="${esc(W('dragToMove'))}">⠿</span>`:''}<button class="lp-cbtn" data-lpsel="${esc(cid)}" aria-label="${esc(E.BY[cid].name)}">${pic(E.BY[cid].ver[0][0],'lp-cimg')}</button></div>`).join('')}</div>
        ${sel?`<div class="ls-menu sheet lp-pick"><b>${esc(E.BY[sel].name)} <span class="sub">${esc(sel)}</span></b><div class="lib-foot"><button class="btn accent" data-pop="addto" data-params='${esc(JSON.stringify({id:sel,art:E.BY[sel].ver[0][0],tab:'deck'}))}'>${esc(W('moveToListDeck'))}</button><button class="btn dark" data-lpuntag="${esc(sel)}">${esc(W('removeTagBtn'))}</button></div><p class="sub">${esc(W('lpTapAgain'))}</p></div>`:''}
        <p class="sub">${esc(W('lpCardsHint'))}</p>`
      :`<p class="sub lib-empty">${esc(W('lpNoCards',L.name))}</p>`}`;
  }
  return `<div class="page lp-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button>
      <div class="lp-title"><h1>${esc(L.name)}</h1><div class="sub">${L.col.split('').map(k=>`<i class="dk-dot" style="background:${E.HEX[k]}"></i>`).join('')}${esc(E.colorNames(L).toLowerCase().replace(/ · /g,' / '))} · ${esc(L.id)} · ${esc(W('lifeN',L.cost))}${L.power?' · '+L.power:''}</div></div>
      <button class="round dark ls-more" data-lpmenu="${p.menu?0:1}" aria-label="${esc(W('menu'))}" aria-expanded="${!!p.menu}">⋯</button></div>
    ${p.menu?`<div class="ls-menu sheet"><button class="ls-mi" data-lpnew>${esc(W('buildWith',L.name))}</button><button class="ls-mi" data-lpcard="${esc(L.id)}">${esc(W('seeLeaderCard'))}</button></div>`:''}
    <div class="lp-info"><button class="ph lp-pic" data-lpcard="${esc(L.id)}" aria-label="${esc(L.name)}"><img referrerpolicy="no-referrer" src="${cardImg(L.ver[0][0])}" alt="" onerror="${NOIMG}"></button><div class="cw-text lp-text">${CTEXT.html(L.text,1)}</div></div>
    <div class="dk-tabrow"><div class="dk-tabs">${tabBtn('decks','tabDecks',decks.length)}${tabBtn('lists','tabLists',ls.length)}${tabBtn('cards','tabCards',cs.length)}</div></div>
    ${body}</div>`;
};

(()=>{
  const cur=()=>{const s=nav.cur();return s.name==='leader'&&!(s.pops||[]).length?s.params:null};
  DRAG.on('.lp-lists','.lp-list',(from,to)=>{const p=cur();if(!p)return;LP.setOrder('lorder',p.id,DRAG.move(LP.lists(p.id).map(l=>l.id),from,to));nav.redraw()});
  DRAG.on('.lp-cards','.lp-ct',(from,to)=>{const p=cur();if(!p||p.csort)return;LP.setOrder('corder',p.id,DRAG.move(LP.cards(p.id),from,to));nav.redraw()});
  document.addEventListener('click',e=>{
    const p=cur();if(!p)return;
    const b=e.target.closest('[data-lptab],[data-lpmenu],[data-lpnew],[data-lpcard],[data-lpbig],[data-lpmove],[data-lprm],[data-lpsort],[data-lpsel],[data-lpuntag]');if(!b)return;e.preventDefault();
    const a=b.dataset;
    if(a.lptab)return nav.update({tab:a.lptab,csel:null,menu:0});
    if(a.lpmenu)return nav.update({menu:a.lpmenu==='1'?1:0});
    if('lpnew' in a){const d=LIB.mkDeck(p.id);nav.update({menu:0});return nav.go('deck',{id:d.id})}
    if(a.lpcard){const from=a.lpfrom&&LIB.byId(a.lpfrom);CARDSEQ.set(from?[...new Set(Object.keys(from.cards).map(E.baseOf))]:[a.lpcard]);return nav.pop('card',artParams(a.lpcard))}
    if(a.lpbig)return nav.update({big:p.big===a.lpbig?null:a.lpbig});
    if(a.lpmove){const ids=LP.lists(p.id).map(l=>l.id),i=+a.lpmove,j=i+(+a.d);if(j<0||j>=ids.length)return;LP.setOrder('lorder',p.id,DRAG.move(ids,i,j));return nav.redraw()}
    if(a.lprm){const l=LIB.byId(a.lprm);if(!l)return;l.tags=(l.tags||[]).filter(x=>x!=='L:'+p.id);if(LP.lists(p.id).includes(l))l.notFor=[...new Set([...(l.notFor||[]),p.id])];l.ts=Date.now();store.save();return nav.redraw()}
    if('lpsort' in a)return nav.update({csort:a.lpsort||null});
    if(a.lpsel){if(p.csel===a.lpsel){CARDSEQ.set(LP.cards(p.id,p.csort));return nav.pop('card',{id:a.lpsel})}return nav.update({csel:a.lpsel})}
    if(a.lpuntag){CTAGS.offLeader(a.lpuntag,p.id);return nav.update({csel:null})}
  });
})();
