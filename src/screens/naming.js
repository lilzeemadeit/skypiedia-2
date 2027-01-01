/* The one naming pop-up, used everywhere a list or deck gets a name (Z, 2026-12-29: naming a list must be a real pop-up,
   not a small box at the top of a sheet). It sits over what you were doing, big box, cursor ready.
     data-pop="naming"                       a new list, which then opens (create new)
     … params {card, art}                    a new list with that card in it, then back where you were (add to list)
     … params {leader, lart, card, art}      a new deck with that leader (and art), a name already suggested (Z, 2027-01-01). With a card, it goes
                                             in and you're back on add to deck, which says so; without one the deck opens
     … params {of: id}                       rename a list or deck
     … params {buy: 'new' or its id}         name a new buy list (it opens on the board), or rename one
     … params {merge: [ids]}                 merge lists into a new one (listtools.js), which then opens
   What you typed survives a refresh. × or back makes nothing. */
SCREENS.naming=p=>{
  const o=p.of?LIB.byId(p.of):p.buy&&p.buy!=='new'?LIB.byId('buy:'+p.buy):null,L=p.leader&&E.BY[p.leader],v=p.v!=null?p.v:L?(LIB.byId(p.made||'')||{}).name||LIB.deckName(L.id):o&&!(o.leader&&LIB.autoNamed(o))?o.name:'';
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W(p.merge?'nmMerge':L?'nmDeck':!o?p.buy?'nmBuy':'nmNewList':o.leader?'nmDeck':'nmList'))}</div>${L?`<div class="sub">${esc([L.name+' · '+L.id,p.card&&E.BY[p.card]?W('nmWith',E.BY[p.card].name):''].filter(Boolean).join(' · '))}</div>`:o?`<div class="sub">${esc(o.name)}</div>`:p.merge?`<div class="sub">${esc(W('ltMergeSub',LTOOLS.lists(p.merge).length,LTOOLS.lists(p.merge).reduce((a,l)=>a+LIB.size(l),0)))}</div>`:p.card&&E.BY[p.card]?`<div class="sub">${esc(E.BY[p.card].name)} · ${esc(p.card)}</div>`:''}</div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <input class="lib-input nm-in" id="nm-name" value="${esc(v)}" placeholder="${esc(W('nmPh'))}" aria-label="${esc(W('nmPh'))}" autocomplete="off" enterkeyhint="done">
  <p class="sub nm-same" ${NAMING.same(v,p.made||p.of,L)?'':'hidden'}>${esc(W('nmSame'))}</p>
  ${p.merge?`<div class="nm-put"><span>${esc(W('ltPutAway'))}</span><button class="dk-switch${p.put?' on':''}" data-nmput role="switch" aria-checked="${!!p.put}" aria-label="${esc(W('ltPutAway'))}"><i></i></button></div>`:o||p.buy||L?'':`<div class="nm-ideas">${W('nmIdeas').split('|').map(x=>`<button class="chip" data-nmidea="${esc(x)}">${esc(x)}</button>`).join('')}</div>`}
  <button class="btn accent nm-go" data-nmgo ${v.trim()?'':'disabled'}>${esc(W(p.merge?'nmMergeGo':o?'nmSave':p.card?'nmMakeAdd':L?'nmMakeDeck':'nmMake'))}</button>`;
};
SCREENS.naming.popup=true;
const NAMING={
  top(){const t=(nav.cur().pops||[]).slice(-1)[0];return t&&t.name==='naming'?t.params:null},
  same(v,of,deck){v=v.trim().toLowerCase();if(!v)return false;const o=of&&LIB.byId(of),l=deck||o&&o.leader?LIB.decks():LIB.lists();return l.some(x=>x.id!==of&&x.name.trim().toLowerCase()===v)},
  typed(v){nav.quiet({v});document.querySelector('[data-nmgo]').disabled=!v.trim();document.querySelector('.nm-same').hidden=!NAMING.same(v,NAMING.top().made||NAMING.top().of,NAMING.top().leader)},
  save(){const p=NAMING.top(),v=(document.getElementById('nm-name').value||'').trim();if(!p||!v)return;
    if(p.of){const o=LIB.byId(p.of);if(o){o.name=v;if(o.leader)o.ts=Date.now();store.save()}return nav.close()}
    if(p.leader)return NAMING.deck(p,v);
    if(p.buy){if(p.buy==='new')return BB.view(BB.mk(v));BB.get(p.buy).name=v;store.save();return nav.close()}
    const l=p.merge?LTOOLS.merge(p.merge,v,p.put):LIB.mkList(v);
    if(p.card){LIB.step(l,p.card,p.art||E.BY[p.card].ver[0][0],1);
      /* a tag picked above the lists could hide the new one, so all lists show again */
      const u=nav.cur().pops.slice(-2)[0];if(u&&u.name==='addto')nav.carry({addto:{...u.params,tag:null,made:l.id}},'naming');return nav.close()}
    /* the new list takes this pop-up's place, so back from it goes to create new */
    nav.replace({name:'list',params:{id:l.id},pops:[],depth:nav.cur().depth})},
  deck(p,v){
    /* came back and pressed "build this deck" again: that same deck, if it's still empty, instead of a second one */
    const was=p.made&&LIB.byId(p.made),d=was&&was.leader===p.leader&&!LIB.size(was)?was:LIB.mkDeck(p.leader,v),c=nav.cur(),pops=c.pops||[];
    d.name=v;d.vers=d.vers||{};if(p.lart&&p.lart!==E.BY[p.leader].ver[0][0])d.vers[p.leader]=p.lart;else if(p.lart)delete d.vers[p.leader];d.ts=Date.now();store.save();
    if(!p.card){const u=pops[pops.length-2];if(u&&u.name==='leadercard')nav.carry({leadercard:{...u.params,made:d.id}},'naming');
      return nav.replace({name:'deck',params:{id:d.id},pops:[],depth:c.depth})}
    LIB.step(d,p.card,p.art||E.BY[p.card].ver[0][0],1);
    /* back past the leaders to add to deck, showing the new deck */
    const i=pops.map(x=>x.name==='addto'&&x.params.mk!=='deck').lastIndexOf(true),back=pops.length-1-i;if(i<0)return nav.close();
    const q={...pops[i].params,tab:'deck',open:p.leader,made:d.id};
    if(c.depth>=back){nav.carry({addto:q},'naming');history.go(-back)}else nav.replace({...c,pops:[...pops.slice(0,i),{...pops[i],params:q}]})},
};
SCREENS.naming.opened=()=>{const i=document.getElementById('nm-name');if(i){i.focus();i.select()}};
document.addEventListener('input',e=>{if(e.target.id==='nm-name')NAMING.typed(e.target.value)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='nm-name'){e.preventDefault();NAMING.save()}});
document.addEventListener('click',e=>{const t=e.target.closest('[data-nmidea],[data-nmgo],[data-nmput]');if(!t||!NAMING.top())return;e.preventDefault();
  if('nmgo' in t.dataset)return NAMING.save();if('nmput' in t.dataset)return nav.update({put:NAMING.top().put?0:1});const i=document.getElementById('nm-name');i.value=t.dataset.nmidea;NAMING.typed(i.value);i.focus()});
