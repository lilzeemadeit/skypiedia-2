/* "+ packages" and "clear highlights" pop-ups on a deck's page (signed-off mockups "packages pop-up" and
   "clear highlights", Z 2026-12-09).
   Packages: your lists tagged for this deck's leader or one of its colors. "add" COPIES the list's cards into the deck
   at the list's counts (never more than 4 of a card, never fewer than the deck already has; the list stays as it is),
   after asking "highlight these N cards?" with the next unused color already picked ("no highlight" / "add N cards").
   peek › shows every card in the list. The pop-up stays open so you can add more.
   Clear highlights: pick groups (cards added from a list) or single cards, then "clear N cards", or "clear all".
   It only takes the color off; every card stays in the deck. Nothing here deletes anything. */
const PK={
  /* lists made for this deck: tagged with its leader or one of the leader's colors; [list, why] */
  lists(d){const ld=E.BY[d.leader],cols=ld.col.split('');
    return LIB.lists().map(l=>{const t=(l.tags||[]);const why=t.includes('L:'+ld.id)?ld.name:(cols.find(k=>t.includes('C:'+k))?E.CNAME[cols.find(k=>t.includes('C:'+k))].toLowerCase():null);return why?[l,why]:null}).filter(Boolean)},
  /* the list's cards as deck cards: {cid: [count, art]} (leaders and unknown cards left out) */
  cards(l){const out={};Object.entries(l.cards).forEach(([k,n])=>{const cid=E.baseOf(k),c=E.BY[cid];if(!c||c.cat==='Leader')return;if(!out[cid])out[cid]=[0,k];out[cid][0]+=n});return out},
  add(d,l,col){const cs=this.cards(l);d.vers=d.vers||{};
    Object.entries(cs).forEach(([cid,[n,k]])=>{const max=E.maxCopies(E.BY[cid]),v=!d.cards[cid]&&VSET.of(l,cid);if(v&&v.length>1){let left=max;VSET.put(d,cid,v.map(([a,x])=>{x=Math.min(x,left);left-=x;return [a,x]}))}else d.cards[cid]=Math.max(d.cards[cid]||0,Math.min(n,max));if(!d.vers[cid])d.vers[cid]=k;if(col!=null)HL.set(d,cid,col,l.name)});
    d.pk=[...new Set([...(d.pk||[]),l.id])];d.ts=Date.now();store.save()},
};
SCREENS.packages=p=>{
  const d=LIB.byId(p.id);if(!d||d.type!=='deck'||!E.BY[d.leader])return '';
  const ls=PK.lists(d),ask=p.ask&&LIB.byId(p.ask),col=p.col!=null?+p.col:HL.next(d);
  const thumbs=(l,all)=>{const ks=Object.keys(l.cards).filter(k=>E.BY[E.baseOf(k)]);if(!ks.length)return '';return `<div class="pk-strip">${(all?ks:ks.slice(0,6)).map(k=>`<span class="pk-c"><span class="ph pk-th">${`<img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="${esc(E.BY[E.baseOf(k)].name)}" onerror="${NOIMG}">`}</span>${all?`<b class="dk-n">×${l.cards[k]}</b>`:''}</span>`).join('')}<button class="dk-link pk-peek" data-pkpeek="${esc(l.id)}" aria-expanded="${p.peek===l.id}">${esc(W(p.peek===l.id?'peekLess':'peek'))} ${p.peek===l.id?'‹':'›'}</button></div>`};
  const askBox=()=>`<div class="ls-menu sheet pk-ask"><b>${esc(W('hlAsk',LIB.size(ask)))}</b>
      <div class="cw-hl-dots">${HL.COLORS.map((x,i)=>`<button class="cw-hl-dot${i===col?' on':''}" style="background:${x}" data-pkcol="${i}" aria-label="${esc(W('hlColor',i+1))}" aria-pressed="${i===col}"></button>`).join('')}</div>
      <p class="sub">${esc(W('hlNextHint'))}</p>
      <div class="lib-foot"><button class="btn dark" data-pkgo="none">${esc(W('noHl'))}</button><button class="btn accent" data-pkgo="hl">${esc(W('addNCards',LIB.size(ask)))}</button></div></div>`;
  const row=([l,why])=>{const added=(d.pk||[]).includes(l.id);return `<div class="pk-row dark"><div class="pk-h"><div class="lib-mid"><b>${esc(l.name)}</b><span class="sub">${esc(W('pkFor',LIB.size(l),why))}</span></div>
      ${added?`<span class="chip pk-added">${esc(W('added'))} ✓</span>`:`<button class="chip on" data-pkadd="${esc(l.id)}" ${LIB.size(l)?'':'disabled'}>${esc(W('add'))}</button>`}</div>${thumbs(l,p.peek===l.id)}${ask&&ask.id===l.id?askBox():''}</div>`};
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('packages'))}</div><div class="sub">${esc(d.name)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">${ls.length?ls.map(row).join(''):`<p class="sub">${esc(W('pkNone',E.BY[d.leader].name,E.colorNames(E.BY[d.leader]).toLowerCase()))}</p>`}
    <p class="sub">${esc(W('pkHint'))}</p>
  </div>`;
};
SCREENS.packages.popup=true;
SCREENS.hlclear=p=>{
  const d=LIB.byId(p.id);if(!d||d.type!=='deck')return '';
  const hs=HL.list(d),sg=p.g||[],sc=p.c||[];
  const groups={};hs.forEach(x=>{if(x.h.g){(groups[x.h.g]=groups[x.h.g]||{n:0,c:x.h.c,ids:[]}).n+=x.n;groups[x.h.g].ids.push(x.cid)}});
  const picked=new Set([...sc,...Object.entries(groups).filter(([g])=>sg.includes(g)).flatMap(([,v])=>v.ids)].filter(cid=>HL.of(d,cid)));
  const box=(on,attr,val,dot,title,sub)=>`<button class="pk-pick dark${on?' on':''}" ${attr}="${esc(val)}" aria-pressed="${on}"><span class="pk-box">${on?'✓':''}</span><i class="dk-dot" style="background:${dot}"></i><span class="lib-mid"><b>${esc(title)}</b><span class="sub">${esc(sub)}</span></span></button>`;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('clearHlTitle'))}</div><div class="sub">${esc(d.name)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">${p.done?`<div class="dk-legal dk-done">${esc(W('hlCleared',p.done))}</div>`:''}
    ${hs.length?`${Object.keys(groups).length?`<div class="lib-label">${esc(W('groups'))}</div>${Object.entries(groups).map(([g,v])=>box(sg.includes(g),'data-hcg',g,HL.COLORS[v.c],g,W('fromListN',v.n))).join('')}`:''}
      <div class="lib-label">${esc(W('oneByOne'))}</div>${hs.map(x=>box(sc.includes(x.cid),'data-hcc',x.cid,HL.COLORS[x.h.c],E.BY[x.cid].name,x.cid)).join('')}
      <div class="lib-foot"><button class="btn dark" data-hcall>${esc(W('clearAll'))}</button><button class="btn accent" data-hcgo ${picked.size?'':'disabled'}>${esc(W('clearN',picked.size))}</button></div>`
    :`<p class="sub">${esc(W('noHlYet'))}</p>`}
    <p class="sub">${esc(W('clearWhy'))}</p></div>`;
};
SCREENS.hlclear.popup=true;

(()=>{
  const top=n=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];return t&&t.name===n?t.params:null};
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-pkadd],[data-pkpeek],[data-pkcol],[data-pkgo],[data-hcg],[data-hcc],[data-hcall],[data-hcgo]');if(!b)return;
    const a=b.dataset;
    const pp=top('packages');
    if(pp&&(a.pkadd||a.pkpeek||a.pkcol!=null&&a.pkcol!==undefined||a.pkgo)){e.preventDefault();const d=LIB.byId(pp.id);if(!d)return;
      if(a.pkpeek)return nav.update({peek:pp.peek===a.pkpeek?null:a.pkpeek});
      if(a.pkadd)return nav.update({ask:a.pkadd,col:null});
      if(a.pkcol!=null)return nav.update({col:+a.pkcol});
      const l=LIB.byId(pp.ask);if(!l)return nav.update({ask:null});
      PK.add(d,l,a.pkgo==='hl'?(pp.col!=null?+pp.col:HL.next(d)):null);
      return nav.update({ask:null,col:null})}
    const hp=top('hlclear');if(!hp)return;e.preventDefault();const d=LIB.byId(hp.id);if(!d)return;
    const tog=(arr,v)=>arr.includes(v)?arr.filter(x=>x!==v):[...arr,v];
    if(a.hcg)return nav.update({g:tog(hp.g||[],a.hcg),done:null});
    if(a.hcc)return nav.update({c:tog(hp.c||[],a.hcc),done:null});
    let ids;
    if('hcall' in a)ids=HL.list(d).map(x=>x.cid);
    else{const sg=hp.g||[];ids=[...new Set([...(hp.c||[]),...HL.list(d).filter(x=>sg.includes(x.h.g)).map(x=>x.cid)])]}
    ids.forEach(cid=>HL.set(d,cid,null));d.ts=Date.now();store.save();
    return nav.update({g:[],c:[],done:ids.length});
  });
})();
