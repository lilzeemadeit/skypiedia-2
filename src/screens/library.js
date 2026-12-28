/* Your Library: the home base for decks and lists. Round 3 (Z, 2026-12-13), after Z's notes on 12/12:
   - one glass panel: tabs with counts (decks N · lists N); under them a search button and ONE "filter ▾"
     (the lists tab also has WANTED, the way into your bounty board, coming with store mode)
   - filter ▾ opens a light panel of one-line rows you swipe sideways: sort (newest · oldest · A–Z · Z–A),
     show (decks: all · working on · completed ✓ / lists: every list · ★ favorites · packages · not tagged), then stamps
     on decks or tags on lists (most used first, "see all ›"). Lists also get colors: tap 1 or more, then "other colors:
     show too / hide" decides about lists that also hold colors you didn't pick (Z, 2026-12-28). Lists have no stamps, just a one-tap ★ favorite (Z, 2026-12-28).
     When anything is on: "filter · N" plus "N of M · clear"
   - decks: one row per leader (color dots, name → leader page, "N decks ⌄" opens the builds), builds as rows with
     their cover, N/50 · when · completed ✓ and stamp. Decks have no tags (Z): stamps only
   - lists: rows with the name (📌 when pinned), N cards + tags as colored outlines, small card pictures, gallery style
     (covers are for decks only, Z 2026-12-28); ⋯ pins,
     archives or deletes (asks first)
   - search finds names, tags and the cards inside, and says why something matched
   - bottom: "+ new" (create new) and "archive · N", which opens the archive as its own page (back comes back)
   Nothing is deleted without asking. Archiving only puts a deck or list away until you restore it. */
const LB={
  ago(ts){if(!ts)return '';const m=(Date.now()-ts)/6e4;return m<60?W('agoNow'):m<1440?W('agoH',Math.floor(m/60)):m<10080?W('agoD',Math.floor(m/1440)):W('agoW',Math.floor(m/10080))},
  cover(l){return COVER.keys(l)[0]},
  pic(k,cls){return `<span class="ph ${cls}">${k?`<img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}">`:''}</span>`},
  isFav:l=>LIB.isFav(l),
  /* the card colors inside a list, and the colors filter (Z, 2026-12-28): pick 1 or more colors; lists with any of them
     show, and "other colors: hide" leaves out lists that also hold a color you didn't pick */
  cols(l){const s=new Set();Object.keys(l.cards).forEach(k=>{const c=E.BY[E.baseOf(k)];if(c)[...(c.col||'')].forEach(x=>s.add(x))});return s},
  colOk(p,l){const S=p.lc||[];if(!S.length)return true;const c=LB.cols(l);return S.some(x=>c.has(x))&&(!p.lco||[...c].every(x=>S.includes(x)))},
  isPkg(l){return (l.tags||[]).some(id=>/^(L|C):/.test(id))},
  /* search: the name, a tag, or a card inside; gives back why it matched ('' = the name itself) */
  why(x,q){if(!q)return '';if(E.norm(x.name).includes(q))return '';
    if(x.type==='deck'&&E.norm(E.BY[x.leader].name).includes(q))return W('whyLeader',E.BY[x.leader].name);
    const t=(x.tags||[]).map(id=>LIB.tag(id)).find(t=>t&&E.norm(t.name).includes(q));if(t)return W('whyTag',t.name);
    const c=Object.keys(x.cards).map(k=>E.BY[E.baseOf(k)]).find(c=>c&&E.norm(c.name).includes(q));return c?W('whyHas',c.name):null},
  sorter(s){return {old:(a,b)=>(a.ts||0)-(b.ts||0),az:(a,b)=>a.name.localeCompare(b.name),za:(a,b)=>b.name.localeCompare(a.name)}[s]||((a,b)=>(b.ts||0)-(a.ts||0))},
  /* decks filter by one stamp, lists by one tag (Z, 2026-12-28: lists have no stamps, so no and / or) */
  mt(p,x,lists){return lists?!p.lt||(x.tags||[]).includes(p.lt):!p.st||x.mark===p.st},
  pool(tab,arch){return tab==='lists'?LIB.lists(true).filter(l=>!!l.archived===!!arch):LIB.decks(true).filter(d=>!!d.archived===!!arch)},
  items(p){const tab=p.tab==='lists'?'lists':'decks',q=E.norm(p.q||'');
    return LB.pool(tab,p.arch).filter(x=>(tab==='decks'?(p.show!=='working'||!x.done)&&(p.show!=='done'||x.done)
      :LB.colOk(p,x)&&(p.show!=='fav'||LB.isFav(x))&&(p.show!=='pkg'||LB.isPkg(x))&&(p.show!=='untag'||!(x.tags||[]).length))&&LB.mt(p,x,tab==='lists')&&LB.why(x,q)!==null).sort(LB.sorter(p.sort))},
  filters(p){return (p.show?1:0)+(p.st&&p.tab!=='lists'?1:0)+(p.lt&&p.tab==='lists'?1:0)+((p.lc||[]).length&&p.tab==='lists'?1:0)+(p.sort&&p.sort!=='new'?1:0)},
  on(p){return LB.filters(p)>0||!!(p.q||'').trim()},
  groups(ds,sort){const m={};ds.forEach(d=>(m[d.leader]=m[d.leader]||[]).push(d));const g=Object.entries(m),nm=x=>E.BY[x[0]].name;
    return sort==='az'?g.sort((a,b)=>nm(a).localeCompare(nm(b))):sort==='za'?g.sort((a,b)=>nm(b).localeCompare(nm(a))):g},
  tagsByUse(ls){const n={};ls.forEach(l=>(l.tags||[]).forEach(id=>n[id]=(n[id]||0)+1));return Object.keys(n).sort((a,b)=>n[b]-n[a]).map(id=>LIB.tag(id)).filter(Boolean)},
  oTag(t){return `<span class="lb-otag" style="--tc:${esc(t.color)}">#${esc(t.name)}</span>`},
  thumbs(l){const ks=Object.keys(l.cards).filter(k=>E.BY[E.baseOf(k)]);return ks.length?`<span class="lb-thumbs">${ks.slice(0,6).map(k=>LB.pic(k,'lb-th')).join('')}${ks.length>6?`<em>+${ks.length-6}</em>`:''}</span>`:''},
  /* the rows part, redrawn on its own while you type so the keyboard stays up */
  body(p){
    const tab=p.tab==='lists'?'lists':'decks',ed=p.edit,sel=p.sel||[],xs=LB.items(p),q=E.norm(p.q||'');
    if(tab==='lists'&&p.wanted)return `<p class="sub lib-empty">${esc(W('buySoon'))}</p>`;
    if(!xs.length)return `<p class="sub lib-empty">${esc(W(p.arch?'nothingArchived':LB.pool(tab,0).length?'nothingMatches':tab==='decks'?'noDecksYet':'noListsYet'))}</p>`;
    const tick=x=>ed?`<span class="pk-box">${sel.includes(x.id)?'✓':''}</span>`:'';
    const open=x=>ed?`data-lbsel="${esc(x.id)}"`:`data-go="${x.type}" data-params='${esc(JSON.stringify({id:x.id}))}'`;
    const why=x=>{const w=LB.why(x,q);return w?`<span class="lb-why">${esc(w)}</span>`:''};
    const deck=x=>`<button class="lb-deck${sel.includes(x.id)?' on':''}" ${open(x)}>${tick(x)}${COVER.html(x,'lb-dcov')}<span class="lb-mid"><b>${esc(x.name)}</b><span class="sub">${LIB.size(x)}/50${x.ts?' · '+esc(LB.ago(x.ts)):''}${x.done?' · '+esc(W('completed'))+' ✓':''}</span>${why(x)}</span>${x.mark?`<span class="lb-stamp">${esc(x.mark)}</span>`:''}</button>`;
    if(tab==='decks'){
      if(q||p.arch)return `<div class="lb-rows">${xs.map(deck).join('')}</div>`;
      const gs=LB.groups(xs,p.sort),openL=p.open||(gs[0]?[gs[0][0]]:[]);
      return gs.map(([lid,arr])=>{const L=E.BY[lid],isOpen=openL.includes(lid);
        return `<div class="lb-lead"><span class="lb-dots">${[...L.col].map(c=>`<i style="background:${E.HEX[c]}"></i>`).join('')}</span><button class="lb-lname" data-go="leader" data-params='${esc(JSON.stringify({id:lid}))}'>${esc(L.name)}</button><button class="lb-count" data-lbopen="${esc(lid)}" aria-expanded="${isOpen}">${esc(W('nDecks',arr.length))} <span class="lb-chev">${isOpen?'⌄':'›'}</span></button></div>
          ${isOpen?`<div class="lb-builds">${arr.map(deck).join('')}</div>`:''}`}).join('');
    }
    const list=l=>`<div class="lb-lrow${sel.includes(l.id)?' on':''}"><button class="lb-lopen" ${open(l)}>${tick(l)}<span class="lb-mid"><b>${esc(l.name)}${l.pinned&&!l.archived?' <span class="lb-pin">📌</span>':''}${LB.isFav(l)?' <span class="lb-stamp">★</span>':''}</b>
        <span class="lb-meta">${esc(W('nCards',LIB.size(l)))}${(l.tags||[]).map(id=>LIB.tag(id)).filter(Boolean).map(LB.oTag).join('')}</span>${why(l)}${LB.thumbs(l)}</span></button>
      ${ed?'':`<button class="lb-dots3" data-lbrow="${esc(l.id)}" aria-label="${esc(W('menu'))}" aria-expanded="${p.row===l.id}">⋯</button>`}</div>
      ${p.row===l.id?`<div class="ls-menu sheet">${p.rowdel===l.id?`<b>${esc(W('delAsk',l.name))}</b><p class="sub">${esc(W('delWhy'))}</p><div class="lib-foot"><button class="btn accent" data-lbrm="keep">${esc(W('keepIt'))}</button><button class="btn dark ls-danger" data-lbrm="del-yes">${esc(W('yesDelete'))}</button></div>`
        :`${l.archived?'':`<button class="ls-mi" data-lbrm="pin">${esc(W(l.pinned?'mUnpin':'mPin'))}</button>`}<button class="ls-mi" data-lbrm="arch">${esc(W(l.archived?'restore':'mArchive'))}</button><button class="ls-mi" data-lbrm="del" style="color:#ffb4b4">${esc(W('mDelete'))}</button>`}</div>`:''}`;
    const pin=xs.filter(l=>l.pinned&&!l.archived);
    return `<div class="lb-rows">${[...pin,...xs.filter(l=>!pin.includes(l))].map(list).join('')}</div>`},
  countLine(p){const tab=p.tab==='lists'?'lists':'decks';return LB.on(p)?`<span class="lb-cnt" id="lb-n">${esc(W(tab==='decks'?'nOfDecks':'nOfLists',LB.items(p).length,LB.pool(tab,p.arch).length))} · <button class="lb-clear" data-lbclear>${esc(W('clear'))}</button></span>`:''},
  panel(p){const tab=p.tab==='lists'?'lists':'decks',pool=LB.pool(tab,p.arch);
    const pill=(attr,v,label,on,extra='')=>`<button class="lb-pill${on?' on':''}" ${attr}="${esc(v)}" aria-pressed="${on}"${extra}>${label}</button>`;
    const row=(h,inner,more='')=>`<div class="lb-frow"><span class="lb-fh">${esc(W(h))}</span><div class="lb-fscroll${p.tagsAll&&more?' all':''}">${inner}${more}</div></div>`;
    const stamps=tab==='decks'?[...new Set(pool.map(x=>x.mark).filter(Boolean))]:[],tags=tab==='lists'?LB.tagsByUse(pool):[];
    const shown=p.tagsAll?tags:tags.slice(0,10);
    return `<div class="lb-fpanel">
      ${row('fSort',[['new','sNewest'],['old','sOldest'],['az','sAZ'],['za','sZA']].map(([v,w])=>pill('data-lbsort',v,esc(W(w)),(p.sort||'new')===v)).join(''))}
      ${row('fShow',(tab==='decks'?[['','all'],['working','workingOn'],['done','completedTick']]:[['','everyList'],['fav','favorites'],['pkg','packages'],['untag','notTagged']]).map(([v,w])=>pill('data-lbshow',v,esc(W(w)),(p.show||'')===v)).join(''))}
      ${tab==='lists'?row('fColors','RGBPKY'.split('').map(k=>{const on=(p.lc||[]).includes(k);return `<button class="lb-cdot${on?' on':''}" data-lblc="${k}" aria-pressed="${on}" aria-label="${esc(E.CNAME[k].toLowerCase())}" style="--cc:${E.HEX[k]}"></button>`}).join('')):''}
      ${tab==='lists'&&(p.lc||[]).length?row('fOther',[['','otherShow'],['1','otherHide']].map(([v,w])=>pill('data-lblco',v,esc(W(w)),!!p.lco===!!v)).join('')):''}
      ${stamps.length?row('fStamps',stamps.map(m=>pill('data-lbst',m,esc(m),p.st===m)).join('')):''}
      ${tags.length?row('fTags',shown.map(t=>pill('data-lblt',t.id,'#'+esc(t.name),p.lt===t.id,` style="--tc:${esc(t.color)}"`).replace('lb-pill','lb-pill lb-ptag')).join(''),tags.length>10||p.tagsAll?`<button class="lb-more" data-lbtagsall aria-expanded="${!!p.tagsAll}">${esc(W(p.tagsAll?'seeLess':'seeAllTags'))}</button>`:''):''}
      <div class="lb-ffoot"><span id="lb-fn">${esc(W(tab==='decks'?'nOfDecks':'nOfLists',LB.items(p).length,pool.length))}</span><span><button class="btn dark" data-lbclear>${esc(W('clear'))}</button><button class="btn accent" data-lbfilter>${esc(W('done'))}</button></span></div></div>`},
};
SCREENS.library=p=>{
  const tab=p.tab==='lists'?'lists':'decks',ed=p.edit,sel=p.sel||[],nf=LB.filters(p);
  const nD=LIB.decks().length,nL=LIB.lists().length,nArch=LB.pool(tab,1).length;
  const tools=p.qOpen||p.q?`<div class="lb-search">${ICON.search}<input id="lb-q" value="${esc(p.q||'')}" placeholder="${esc(W(tab==='decks'?'findDeck':'findList'))}" autocomplete="off"><button class="lb-x" data-lbq="0" aria-label="${esc(W('close'))}">×</button></div>`
    :`<button class="lb-tool lb-ico" data-lbq="1" aria-label="${esc(W('search'))}">${ICON.search}</button>`;
  const n=sel.length;
  const bar=!ed?'':p.delask?`<div class="ls-menu sheet lb-bar"><b>${esc(W('delSome',n))}</b><p class="sub">${esc(W('delSomeWhy'))}</p><div class="lib-foot"><button class="btn accent" data-lbact="keep">${esc(W('keepThem'))}</button><button class="btn dark ls-danger" data-lbact="del-yes">${esc(W('yesDelete'))}</button></div></div>`
    :`<div class="lb-bar sheet"><span class="sub">${esc(W('nPicked',n))}</span><div class="lib-foot"><button class="btn dark" data-lbact="arch" ${n?'':'disabled'}>${esc(W(p.arch?'restore':'mArchive'))}</button><button class="btn dark ls-danger" data-lbact="del" ${n?'':'disabled'}>${esc(W('mDelete'))}</button><button class="btn accent" data-lbedit="0">${esc(W('done'))}</button></div></div>`;
  return `<div class="page lb-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(W(p.arch?'archiveTitle':'library'))}</h1>
      <button class="chip${ed?' on':''}" data-lbedit="${ed?0:1}">${esc(W('edit'))}</button></div>
    <div class="lb-panel">
      <div class="lb-tabs"><button class="lb-tab${tab==='decks'?' on':''}" data-lbtab="decks">${esc(W('tabDecks'))}<small>${p.arch?LB.pool('decks',1).length:nD}</small></button><button class="lb-tab${tab==='lists'?' on':''}" data-lbtab="lists">${esc(W('tabLists'))}<small>${p.arch?LB.pool('lists',1).length:nL}</small></button></div>
      <div class="lb-tools">${tools}${p.qOpen||p.q?'':`<button class="lb-tool${p.fOpen?' open':''}${nf?' lit':''}" data-lbfilter aria-expanded="${!!p.fOpen}">${esc(W('filter'))}${nf?' · '+nf:''} ${p.fOpen?'▴':'▾'}</button>`}${tab==='lists'&&!p.arch&&!p.qOpen&&!p.q?`<button class="lb-wanted${p.wanted?' on':''}" data-lbwanted aria-pressed="${!!p.wanted}">${esc(W('wanted'))}</button>`:''}</div>
      ${p.fOpen&&!p.wanted?LB.panel(p):''}
      ${!p.fOpen&&LB.on(p)?`<div class="lb-qline">${LB.countLine(p)}</div>`:''}
      <div id="lb-body">${LB.body(p)}</div>
    </div>
    ${p.arch||ed?'':`<div class="lb-bottom"><button class="lb-new" data-pop="create">＋ ${esc(W('newWord'))}</button><button class="lb-arch" data-go="library" data-params='${esc(JSON.stringify({tab,arch:1}))}'>🗄 ${esc(W('archiveN',nArch))}</button></div>`}
    ${bar}</div>`;
};

(()=>{
  const cur=()=>{const s=nav.cur();return s.name==='library'&&!(s.pops||[]).length?s.params:null};
  document.addEventListener('input',e=>{if(e.target.id!=='lb-q')return;const p=cur();if(!p)return;const np={...p,q:e.target.value,row:null};nav.quiet({q:e.target.value,row:null});
    document.getElementById('lb-body').innerHTML=LB.body(np);let ql=document.querySelector('.lb-qline');if(!ql){ql=document.createElement('div');ql.className='lb-qline';document.getElementById('lb-body').before(ql)}ql.innerHTML=LB.countLine(np)});
  document.addEventListener('click',e=>{
    const p=cur();if(!p)return;
    const b=e.target.closest('[data-lbtab],[data-lbedit],[data-lbsel],[data-lbact],[data-lbopen],[data-lbq],[data-lbfilter],[data-lbclear],[data-lbsort],[data-lbshow],[data-lbst],[data-lblt],[data-lblc],[data-lblco],[data-lbtagsall],[data-lbwanted],[data-lbrow],[data-lbrm]');if(!b)return;e.preventDefault();
    const a=b.dataset,tog=(arr,v)=>arr.includes(v)?arr.filter(x=>x!==v):[...arr,v];
    if(a.lbtab)return nav.update({tab:a.lbtab,sel:[],delask:0,row:null,show:null,st:null,lt:null,lc:null,lco:0,fOpen:0,wanted:0});
    if(a.lbedit)return nav.update({edit:a.lbedit==='1'?1:0,sel:[],delask:0,row:null});
    if(a.lbsel)return nav.update({sel:tog(p.sel||[],a.lbsel),delask:0});
    if(a.lbact){const items=(p.sel||[]).map(id=>LIB.byId(id)).filter(Boolean);
      if(a.lbact==='arch'){items.forEach(l=>{l.archived=!p.arch;l.ts=Date.now()});store.save();return nav.update({sel:[]})}
      if(a.lbact==='del')return nav.update({delask:1});
      if(a.lbact==='keep')return nav.update({delask:0});
      if(a.lbact==='del-yes'){items.forEach(l=>LIB.remove(l));return nav.update({sel:[],delask:0})}}
    if(a.lbopen){const gs=LB.groups(LB.items(p),p.sort).map(x=>x[0]),open=p.open||(gs[0]?[gs[0]]:[]);return nav.update({open:tog(open,a.lbopen)})}
    if(a.lbq){if(a.lbq==='1'){nav.update({qOpen:1,fOpen:0});const i=document.getElementById('lb-q');if(i)i.focus();return}return nav.update({qOpen:0,q:''})}
    if('lbfilter' in a)return nav.update({fOpen:p.fOpen?0:1,wanted:0});
    if('lbclear' in a)return nav.update({show:null,st:null,lt:null,lc:null,lco:0,sort:null,q:'',qOpen:0});
    if(a.lbsort)return nav.update({sort:a.lbsort==='new'?null:a.lbsort});
    if('lbshow' in a)return nav.update({show:a.lbshow||null,sel:[]});
    if(a.lbst)return nav.update({st:p.st===a.lbst?null:a.lbst});
    if(a.lblt)return nav.update({lt:p.lt===a.lblt?null:a.lblt,row:null});
    if(a.lblc){const lc=tog(p.lc||[],a.lblc);return nav.update({lc,lco:lc.length?p.lco:0})}
    if('lblco' in a)return nav.update({lco:a.lblco?1:0});
    if('lbtagsall' in a)return nav.update({tagsAll:p.tagsAll?0:1});
    if('lbwanted' in a)return nav.update({wanted:p.wanted?0:1,fOpen:0});
    if(a.lbrow)return nav.update({row:p.row===a.lbrow?null:a.lbrow,rowdel:null});
    if(a.lbrm){const l=LIB.byId(p.row);if(!l)return nav.update({row:null});
      if(a.lbrm==='pin'){l.pinned=!l.pinned;store.save();return nav.update({row:null})}
      if(a.lbrm==='arch'){l.archived=!l.archived;l.ts=Date.now();store.save();return nav.update({row:null})}
      if(a.lbrm==='del')return nav.update({rowdel:l.id});
      if(a.lbrm==='keep')return nav.update({rowdel:null});
      if(a.lbrm==='del-yes'){LIB.remove(l);return nav.update({row:null,rowdel:null})}}
  });
})();
