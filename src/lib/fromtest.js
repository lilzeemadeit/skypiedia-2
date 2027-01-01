/* On the real site only: what you made in the test version on this device and don't have here, offered once on home and always on
   your account page (2027-01-01, when the test version became the real site). Nothing here is ever changed or replaced: a deck or theme
   you changed in the test version comes in as a second one, "name (test)". The test version keeps its own. It only reads it.
     FROMT.items()    [{id, kind: 'list' | 'theme' | 'board' | 'owned', name, sub}] still to bring over
     FROMT.bring(ids) brings those in, gives back the names that didn't fit
   CONFIG.keys.fromtest = {seen: {id: 1}, off: 1}: what was brought over, and whether you said not now. */
const FROMT={
  key:k=>CONFIG.keys[k].replace('skypiedia2.','skypiedia2.test.'),
  read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}},
  me(){return FROMT.read(CONFIG.keys.fromtest)},
  note(x){try{localStorage.setItem(CONFIG.keys.fromtest,JSON.stringify({...FROMT.me(),...x}))}catch(e){}},
  /* the test version's theme as it is today, without the switches that moved to your account page */
  plain(t){const {gallery,calendar,ts,...x}=t||{};return x},
  items(){
    if(TESTV.on)return [];const T=FROMT.read(FROMT.key('state')),s=store.get(),seen=FROMT.me().seen||{},out=[],add=(id,kind,name,sub)=>{if(!seen[id])out.push({id,kind,name,sub})};
    for(const l of Array.isArray(T.lists)?T.lists:[]){const r=LIB.byId(l.id),deck=l.type==='deck';if(deck&&!E.BY[l.leader])continue;
      if(r&&(MERGE.same({...l,ts:0},{...r,ts:0})||(l.ts||0)<=(r.ts||0)))continue;
      add(l.id,'list',l.name,[W(deck?'fvDeck':'fvList'),W('nCards',LIB.size(l)),r?W('fvAgain'):''].filter(Boolean).join(' · '))}
    for(const t of (T.themes||{}).mine||[]){const r=THEME.mine().find(x=>x.id===t.id);if(!r||!MERGE.same(FROMT.plain(t),FROMT.plain(r)))add(t.id,'theme',t.name,[W('fvTheme'),r?W('fvAgain'):''].filter(Boolean).join(' · '))}
    const b=FROMT.board(T,s);if(b.lists.length||b.want.length)add('board','board',W('fvBoard'),W('fvBoardSub'));
    const o=Object.keys(T.owned||{}).filter(k=>!(s.owned||{})[k]);if(o.length)add('owned','owned',W('fvOwned'),W('nCards',o.length));
    return out},
  board(T,s){const a=T.bounty||{},b=s.bounty||{};return {lists:Object.keys(a.from||{}).filter(id=>!(b.from||{})[id]),want:Object.keys((a.me||{}).cards||{}).filter(k=>a.me.cards[k]&&!((b.me||{}).cards||{})[k])}},
  bring(ids){
    const T=FROMT.read(FROMT.key('state')),s=store.get(),left=[],seen={...FROMT.me().seen},on=id=>ids.includes(id),again=n=>`${n} (test)`.slice(0,60);
    s.lists=s.lists||[];
    for(const l of (T.lists||[]).filter(l=>on(l.id))){const r=LIB.byId(l.id);s.lists.push(r?{...l,id:LIB.newId(l.type==='deck'?'d':'l'),name:again(l.name)}:l);
      for(const g of T.tags||[])if((l.tags||[]).includes(g.id)&&!(s.tags||[]).some(x=>x.id===g.id))(s.tags=s.tags||[]).push(g);seen[l.id]=1}
    for(const t of ((T.themes||{}).mine||[]).filter(t=>on(t.id))){const m=THEME._s().mine,r=m.find(x=>x.id===t.id),id=r?LIB.newId('m'):t.id,pics=THEME.pics(t).map(x=>[id+x.id.slice(t.id.length),localStorage.getItem(FROMT.key('photo')+x.id)]);
      if(m.length>=THEME.MAX||!pics.every(([k,d])=>!d||PHOTO.keep(k,d))){if(m.length<THEME.MAX)THEME._drop(id);left.push(t.name);continue}
      m.push({...t,id,name:r?again(t.name):t.name});seen[t.id]=1}
    if(on('board')){const d=FROMT.board(T,s),a=T.bounty,b=BB._b();
      for(const id of d.lists)if(a.from[id].name&&(id[0]==='b'||LIB.byId(id)))b.from[id]=a.from[id];
      if(d.want.length){const me=b.me=b.me||{cards:{}};for(const k of d.want){me.cards[k]=a.me.cards[k];for(const f of ['vs','notes','of'])if((a.me[f]||{})[k])(me[f]=me[f]||{})[k]=a.me[f][k]}}
      seen.board=1}
    if(on('owned')){s.owned={...T.owned,...s.owned};seen.owned=1}
    if(!s.homeShow&&T.homeShow)s.homeShow=T.homeShow;
    store.save();FROMT.note({seen,off:1});THEME.apply();return left},
};
HOME_PARTS.push({id:'fromtest',order:0,on:()=>!FROMT.me().off&&FROMT.items().length>0,draw:()=>`<button class="card dark fv-card" data-pop="fromtest"><b>${esc(W('fvTitle'))}</b><span class="sub">${esc(W('fvHome',FROMT.items().length))} ›</span></button>`});
