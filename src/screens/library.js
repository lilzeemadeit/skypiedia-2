/* Your Library: the home base for decks and lists. Signed-off mockups "your library" (decks tab) and
   "your library · lists" (Z, 2026-12-09), with Skypiedia 1's archive.
   - top: back, "your library", edit (pick several to archive / restore / delete; delete asks first), + (create new)
   - one bar on top (Z, 2026-12-12): the picked part turns color; marks and tags sit in their own row below it
   - decks: all · working on · completed · archived, then marks (★…) and #tags (tap again to clear); decks grouped under their
     leader (tap the leader for its page; "N decks ▾" opens its decks as pictures: cover, name, N/50 · when);
     "N decks" line with most recent / leader A–Z ▾
   - lists: all lists · packages · buy lists (soon) · archived, find a list… + ▦/☰, #tags row, "N lists" line with sort (newest / oldest / name / most cards)
     with ↑↓ and group by tag; pinned lists first; each list has ⋯ (pin · archive · delete, which asks)
   Nothing is deleted without asking. Archiving only hides a deck or list here until you restore it. */
const LB={
  ago(ts){if(!ts)return '';const m=(Date.now()-ts)/6e4;return m<60?W('agoNow'):m<1440?W('agoH',Math.floor(m/60)):m<10080?W('agoD',Math.floor(m/1440)):W('agoW',Math.floor(m/10080))},
  cover(l){if(l.type==='deck')return DK.cover(l);const k=Object.keys(l.cards).find(k=>E.BY[E.baseOf(k)]);return k||null},
  decks(p){const arch=p.df==='archived';
    return LIB.decks(true).filter(d=>!!d.archived===arch&&(p.df!=='working'||!d.done)&&(p.df!=='done'||d.done)&&LB.mt(p,d))},
  /* one stamp + one tag; with both picked, "and" (default) needs both, "or" takes either (Z, 2026-12-12) */
  mt(p,d){const m=!p.dm||d.mark===p.dm,t=!p.dt||(d.tags||[]).includes(p.dt);return p.dm&&p.dt&&p.dop==='or'?m||t:m&&t},
  /* "N of M" whenever a filter or search is on, so an odd filter shows at a glance (Z, 2026-12-12) */
  count(kind,n,all,on){return on?W(kind==='decks'?'nOfDecks':'nOfLists',n,all):W(kind==='decks'?'nDecks':'nLists',n)},
  allLists(p){return LIB.lists(true).filter(l=>!!l.archived===(p.lf==='archived')).length},
  listsOn(p){return p.lf==='pkg'||!!p.lt||!!(p.q||'').trim()},
  groups(ds,sort){const m={};[...ds].sort((a,b)=>(b.ts||0)-(a.ts||0)).forEach(d=>(m[d.leader]=m[d.leader]||[]).push(d));
    return Object.entries(m).sort((a,b)=>sort==='name'?E.BY[a[0]].name.localeCompare(E.BY[b[0]].name):(b[1][0].ts||0)-(a[1][0].ts||0))},
  isPkg(l){return (l.tags||[]).some(id=>/^(L|C):/.test(id))},
  lists(p){const arch=p.lf==='archived',q=E.norm(p.q||'');
    const ls=LIB.lists(true).filter(l=>!!l.archived===arch&&(p.lf!=='pkg'||LB.isPkg(l))&&(!p.lt||(l.tags||[]).includes(p.lt))&&(!q||E.norm(l.name).includes(q)||(l.tags||[]).some(id=>{const t=LIB.tag(id);return t&&E.norm(t.name).includes(q)})));
    const dir=p.ldir===-1?-1:1,by={newest:(a,b)=>(b.ts||0)-(a.ts||0),name:(a,b)=>a.name.localeCompare(b.name),size:(a,b)=>LIB.size(b)-LIB.size(a)}[p.lsort||'newest'];
    return ls.sort((a,b)=>by(a,b)*dir)},
  pic(k,cls){return `<span class="ph ${cls}">${k?`<img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}">`:''}</span>`},
  /* the lists part, redrawn on its own while you type in "find a list…" so the keyboard stays up */
  listsBody(p){
    if(p.lf==='buy')return `<p class="sub lib-empty">${esc(W('buySoon'))}</p>`;
    const ls=LB.lists(p),grid=p.lv==='grid',ed=p.edit,sel=p.sel||[];
    const tags=l=>(l.tags||[]).map(id=>LIB.tag(id)).filter(Boolean);
    const row=l=>{const on=sel.includes(l.id);return `<div class="lb-lrow dark${on?' on':''}"><button class="lb-lopen" ${ed?`data-lbsel="${esc(l.id)}"`:`data-go="list" data-params='${esc(JSON.stringify({id:l.id}))}'`}>${ed?`<span class="pk-box">${on?'✓':''}</span>`:''}${LB.pic(LB.cover(l),'lb-lpic')}<span class="lib-mid"><b>${esc(l.name)}</b><span class="sub">${esc(W('nCards',LIB.size(l)))}${tags(l).map(t=>` · <span class="lb-tagtxt" style="color:${esc(t.color)}">#${esc(t.name)}</span>`).join('')}</span></span></button>
      ${ed?'':`<button class="lb-dots" data-lbrow="${esc(l.id)}" aria-label="${esc(W('menu'))}" aria-expanded="${p.row===l.id}">⋯</button>`}</div>
      ${p.row===l.id?`<div class="ls-menu sheet">${p.rowdel===l.id?`<b>${esc(W('delAsk',l.name))}</b><p class="sub">${esc(W('delWhy'))}</p><div class="lib-foot"><button class="btn accent" data-lbrm="keep">${esc(W('keepIt'))}</button><button class="btn dark ls-danger" data-lbrm="del-yes">${esc(W('yesDelete'))}</button></div>`
        :`${l.archived?'':`<button class="ls-mi" data-lbrm="pin">${esc(W(l.pinned?'mUnpin':'mPin'))}</button>`}<button class="ls-mi" data-lbrm="arch">${esc(W(l.archived?'restore':'mArchive'))}</button><button class="ls-mi" data-lbrm="del" style="color:#ffb4b4">${esc(W('mDelete'))}</button>`}</div>`:''}`};
    const tile=l=>{const on=sel.includes(l.id);return `<button class="lb-tile${on?' on':''}" ${ed?`data-lbsel="${esc(l.id)}"`:`data-go="list" data-params='${esc(JSON.stringify({id:l.id}))}'`}>${LB.pic(LB.cover(l),'lb-cov')}${ed?`<span class="pk-box lb-tick">${on?'✓':''}</span>`:''}<b>${esc(l.name)}</b><span class="sub">${esc(W('nCards',LIB.size(l)))}</span></button>`};
    const block=arr=>grid?`<div class="lb-tiles">${arr.map(tile).join('')}</div>`:`<div class="lib-col">${arr.map(row).join('')}</div>`;
    if(!ls.length)return `<p class="sub lib-empty">${esc(W(p.lf==='archived'?'nothingArchived':p.lf==='pkg'&&!p.q&&!p.lt?'noPkgYet':p.q||p.lt?'noListsMatch':'noListsYet'))}</p>`;
    if(p.group){const used=LIB.tagsIn(ls),none=ls.filter(l=>!tags(l).length);
      return used.map(t=>{const arr=ls.filter(l=>(l.tags||[]).includes(t.id));return `<div class="lib-label" style="color:${esc(t.color)}">#${esc(t.name)} · ${arr.length}</div>${block(arr)}`}).join('')+(none.length?`<div class="lib-label">${esc(W('noTag'))} · ${none.length}</div>${block(none)}`:'')}
    const pin=ls.filter(l=>l.pinned&&!l.archived),rest=ls.filter(l=>!(l.pinned&&!l.archived));
    return (pin.length?`<div class="lib-label">${esc(W('pinned'))}</div>${block(pin)}<div class="lib-label">${esc(W('allLists'))}</div>`:'')+block(rest)},
};
SCREENS.library=p=>{
  const tab=p.tab==='lists'?'lists':'decks',ed=p.edit,sel=p.sel||[];
  const chip=(on,attr,val,label,extra='')=>`<button class="chip${on?' on':''}" ${attr}="${esc(val)}"${extra}>${label}</button>`;
  const seg=(attr,opts,cur)=>`<div class="lb-seg" role="group">${opts.map(([v,w,x])=>`<button class="${cur===v?'on':''}" ${attr}="${esc(v)}" aria-pressed="${cur===v}">${esc(W(w))}${x||''}</button>`).join('')}</div>`;
  const tchip=(on,attr,t)=>`<button class="lib-tag lb-tchip${on?' on':''}" ${attr}="${esc(t.id)}" aria-pressed="${on}" style="--tc:${esc(t.color)}">#${esc(t.name)}</button>`;
  const tagRow=(inner,n)=>`<div class="lb-tagwrap"><div class="lb-tagrow${p.tagsAll?' all':''}">${inner}</div>${n>3?`<button class="lb-seeall" data-lbtagsall aria-expanded="${!!p.tagsAll}">${esc(W(p.tagsAll?'seeLess':'seeAllTags'))}</button>`:''}</div>`;
  const sortMenu=`<div class="ls-menu sheet"><b class="lib-label">${esc(W('sortBy'))}</b><button class="ls-mi${p.dsort!=='name'?' on':''}" data-lbdsort="recent">${p.dsort!=='name'?'✓ ':''}${esc(W('sRecent'))}</button><button class="ls-mi${p.dsort==='name'?' on':''}" data-lbdsort="name">${p.dsort==='name'?'✓ ':''}${esc(W('sLeaderAZ'))}</button></div>`;
  let body='';
  if(tab==='decks'){
    const all=LIB.decks(true),ds=LB.decks(p),marks=[...new Set(all.map(d=>d.mark).filter(Boolean))],dtags=LIB.tagsIn(all);
    const open=p.open||null,gs=LB.groups(ds,p.dsort);
    const tile=d=>{const on=sel.includes(d.id),n=LIB.size(d);return `<button class="lb-tile${on?' on':''}" ${ed?`data-lbsel="${esc(d.id)}"`:`data-go="deck" data-params='${esc(JSON.stringify({id:d.id}))}'`}>${LB.pic(LB.cover(d),'lb-cov')}${d.mark?`<span class="lb-mark">${esc(d.mark)}</span>`:''}${d.done?`<span class="lb-done">✓</span>`:''}${ed?`<span class="pk-box lb-tick">${on?'✓':''}</span>`:''}<b>${esc(d.name)}</b><span class="sub">${n}/50${d.ts?' · '+esc(LB.ago(d.ts)):''}</span></button>`};
    body=`${seg('data-lbdf',[['','all'],['working','workingOn'],['done','completed',' ✓'],['archived','archived']],p.df||'')}
      ${marks.length||dtags.length?tagRow(`${marks.length?`<span class="lib-label">${esc(W('barMarks'))}</span>${marks.map(m=>`<button class="lb-sym${p.dm===m?' on':''}" data-lbdm="${esc(m)}" aria-pressed="${p.dm===m}">${esc(m)}</button>`).join('')}`:''}${p.dm&&p.dt?`<button class="lb-andor" data-lbdop aria-label="${esc(W('andOrHint'))}">${esc(W(p.dop==='or'?'wOr':'wAnd'))}</button>`:''}${dtags.length?`<span class="lib-label">${esc(W('barTags'))}</span>${dtags.map(t=>tchip(p.dt===t.id,'data-lbdt',t)).join('')}`:''}`,marks.length+dtags.length):''}
      <div class="lb-sortline"><b id="lb-dn">${esc(LB.count('decks',ds.length,all.filter(d=>!!d.archived===(p.df==='archived')).length,p.df==='working'||p.df==='done'||!!p.dm||!!p.dt))}</b><button data-lbview aria-expanded="${!!p.vm}">${esc(W(p.dsort==='name'?'sLeaderAZ':'sRecent'))} ${p.vm?'▴':'▾'}</button></div>
      ${p.vm?sortMenu:''}
      ${gs.length?gs.map(([lid,arr],i)=>{const c=E.BY[lid],isOpen=open?open.includes(lid):i===0;
        return `<div class="lb-group"><div class="lb-head dark"><button class="lb-lead" data-go="leader" data-params='${esc(JSON.stringify({id:lid}))}'>${LB.pic(c.ver[0][0],'lb-ava')}<b>${esc(c.name)} · ${esc(c.id)}</b></button><button class="lb-count" data-lbopen="${esc(lid)}" aria-expanded="${isOpen}">${esc(W('nDecks',arr.length))} ${isOpen?'▾':'▸'}</button></div>
          ${isOpen?`<div class="lb-tiles">${arr.slice(0,ed?99:5).map(tile).join('')}${!ed&&arr.length>5?`<button class="lb-tile lb-more" data-go="leader" data-params='${esc(JSON.stringify({id:lid}))}'><span class="lb-cov lb-plus">+</span><b>${esc(W('seeAll',arr.length))}</b></button>`:''}</div>`:''}</div>`}).join('')
        :`<p class="sub lib-empty">${esc(W(p.df==='archived'?'nothingArchived':all.length?'noDecksMatch':'noDecksYet'))}</p>`}`;
  }else{
    const ls=LIB.lists(true).filter(l=>!!l.archived===(p.lf==='archived')),ltags=LIB.tagsIn(ls);
    body=`${seg('data-lblf',[['','allListsChip'],['pkg','packages'],['buy','buyLists'],['archived','archived']],p.lf||'')}
      ${p.lf==='buy'?'':`<div class="lb-findrow"><div class="lb-find dark">${ICON.search}<input id="lb-q" value="${esc(p.q||'')}" placeholder="${esc(W('findList'))}" autocomplete="off"></div>
        <button class="round dark" data-lblv="${p.lv==='grid'?'rows':'grid'}" aria-label="${esc(W(p.lv==='grid'?'rowView':'gridView'))}">${p.lv==='grid'?'☰':'▦'}</button></div>
      ${ltags.length?tagRow(`<span class="lib-label">${esc(W('barTags'))}</span>${ltags.map(t=>tchip(p.lt===t.id,'data-lblt',t)).join('')}`,ltags.length):''}
      <div class="lb-sortline"><b id="lb-n">${esc(LB.count('lists',LB.lists(p).length,LB.allLists(p),LB.listsOn(p)))}</b><span><label class="lb-sort"><select id="lb-sort" aria-label="${esc(W('sortBy'))}">${[['newest','sNewest'],['name','sName'],['size','sSize']].map(([k,w])=>`<option value="${k}"${(p.lsort||'newest')===k?' selected':''}>${esc(W(w))}</option>`).join('')}</select> ▾</label>
        <button data-lbdir aria-label="${esc(W('flipOrder'))}">${p.ldir===-1?'↑':'↓'}</button><button class="${p.group?'on':''}" data-lbgroup="1" aria-pressed="${!!p.group}">${esc(W('groupByTag'))}</button></span></div>`}
      <div id="lb-lbody">${LB.listsBody(p)}</div>`;
  }
  const n=sel.length,arch=tab==='decks'?p.df==='archived':p.lf==='archived';
  const bar=!ed?'':p.delask?`<div class="ls-menu sheet lb-bar"><b>${esc(W('delSome',n))}</b><p class="sub">${esc(W('delSomeWhy'))}</p><div class="lib-foot"><button class="btn accent" data-lbact="keep">${esc(W('keepThem'))}</button><button class="btn dark ls-danger" data-lbact="del-yes">${esc(W('yesDelete'))}</button></div></div>`
    :`<div class="lb-bar sheet"><span class="sub">${esc(W('nPicked',n))}</span><div class="lib-foot"><button class="btn dark" data-lbact="arch" ${n?'':'disabled'}>${esc(W(arch?'restore':'mArchive'))}</button><button class="btn dark ls-danger" data-lbact="del" ${n?'':'disabled'}>${esc(W('mDelete'))}</button><button class="btn accent" data-lbedit="0">${esc(W('done'))}</button></div></div>`;
  return `<div class="page lb-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>${esc(W('library'))}</h1>
      <button class="chip${ed?' on':''}" data-lbedit="${ed?0:1}">${esc(W('edit'))}</button><button class="round accent" data-pop="create" aria-label="${esc(W('createNew'))}">${ICON.plus}</button></div>
    <div class="dk-tabrow"><div class="dk-tabs"><button class="dk-tab${tab==='decks'?' on':''}" data-lbtab="decks">${esc(W('tabDecks'))}</button><button class="dk-tab${tab==='lists'?' on':''}" data-lbtab="lists">${esc(W('tabLists'))}</button></div>
</div>
    ${body}${bar}</div>`;
};

(()=>{
  const cur=()=>{const s=nav.cur();return s.name==='library'&&!(s.pops||[]).length?s.params:null};
  document.addEventListener('input',e=>{if(e.target.id!=='lb-q')return;const p=cur();if(!p)return;nav.quiet({q:e.target.value,row:null});document.getElementById('lb-lbody').innerHTML=LB.listsBody({...p,q:e.target.value,row:null});const n=document.getElementById('lb-n');const q2={...p,q:e.target.value};if(n)n.textContent=LB.count('lists',LB.lists(q2).length,LB.allLists(q2),LB.listsOn(q2))});
  document.addEventListener('change',e=>{if(e.target.id!=='lb-sort')return;if(cur())nav.update({lsort:e.target.value})});
  document.addEventListener('click',e=>{
    const p=cur();if(!p)return;
    const b=e.target.closest('[data-lbtab],[data-lbedit],[data-lbsel],[data-lbact],[data-lbdf],[data-lbdm],[data-lbdop],[data-lbtags],[data-lbdt],[data-lbtagsall],[data-lbopen],[data-lbview],[data-lbdsort],[data-lblf],[data-lblt],[data-lbdir],[data-lbgroup],[data-lblv],[data-lbrow],[data-lbrm]');if(!b)return;e.preventDefault();
    const a=b.dataset,tog=(arr,v)=>arr.includes(v)?arr.filter(x=>x!==v):[...arr,v];
    if(a.lbtab)return nav.update({tab:a.lbtab,sel:[],delask:0,row:null});
    if(a.lbedit)return nav.update({edit:a.lbedit==='1'?1:0,sel:[],delask:0,row:null});
    if(a.lbsel)return nav.update({sel:tog(p.sel||[],a.lbsel),delask:0});
    if(a.lbact){const items=(p.sel||[]).map(id=>LIB.byId(id)).filter(Boolean);
      if(a.lbact==='arch'){const arch=(p.tab==='lists'?p.lf:p.df)==='archived';items.forEach(l=>{l.archived=!arch;l.ts=Date.now()});store.save();return nav.update({sel:[]})}
      if(a.lbact==='del')return nav.update({delask:1});
      if(a.lbact==='keep')return nav.update({delask:0});
      if(a.lbact==='del-yes'){items.forEach(l=>LIB.remove(l));return nav.update({sel:[],delask:0})}}
    if('lbdf' in a)return nav.update({df:a.lbdf||null,sel:[]});
    if('lbdop' in a)return nav.update({dop:p.dop==='or'?null:'or'});
    if('lbdm' in a)return nav.update({dm:p.dm===a.lbdm?null:a.lbdm});
    if('lbtagsall' in a)return nav.update({tagsAll:p.tagsAll?0:1});
    if('lbtags' in a)return nav.update({tagsOpen:p.tagsOpen?0:1});
    if('lbdt' in a)return nav.update({dt:p.dt===a.lbdt?null:a.lbdt||null});
    if(a.lbopen){const gs=LB.groups(LB.decks(p),p.dsort).map(x=>x[0]),open=p.open||(gs[0]?[gs[0]]:[]);return nav.update({open:tog(open,a.lbopen)})}
    if('lbview' in a)return nav.update({vm:p.vm?0:1});
    if(a.lbdsort)return nav.update({dsort:a.lbdsort==='name'?'name':null,vm:0});
    if('lblf' in a)return nav.update({lf:a.lblf||null,sel:[],row:null});
    if('lblt' in a)return nav.update({lt:p.lt===a.lblt?null:a.lblt||null,row:null});
    if('lbdir' in a)return nav.update({ldir:p.ldir===-1?1:-1});
    if('lbgroup' in a)return nav.update({group:p.group?0:1});
    if(a.lblv)return nav.update({lv:a.lblv});
    if(a.lbrow)return nav.update({row:p.row===a.lbrow?null:a.lbrow,rowdel:null});
    if(a.lbrm){const l=LIB.byId(p.row);if(!l)return nav.update({row:null});
      if(a.lbrm==='pin'){l.pinned=!l.pinned;store.save();return nav.update({row:null})}
      if(a.lbrm==='arch'){l.archived=!l.archived;l.ts=Date.now();store.save();return nav.update({row:null})}
      if(a.lbrm==='del')return nav.update({rowdel:l.id});
      if(a.lbrm==='keep')return nav.update({rowdel:null});
      if(a.lbrm==='del-yes'){LIB.remove(l);return nav.update({row:null,rowdel:null})}}
  });
})();
