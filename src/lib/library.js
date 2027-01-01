/* Your decks, lists and list tags, saved with store (same shapes as Skypiedia 1, so the engine's deck checks work):
   deck = {id, type:'deck', name, leader, cards:{cardId:n}, vers:{cardId:art}, ts}  (a deck keeps the art you picked)
          + tags:[tagId], mark (a symbol you pick, e.g. ★; means whatever you want), done (completed ✓), cover (art), hl:{cardId:{c,s,g}} highlights, pk:[listId] packages added
   list = {id, type:'list', name, tags:[tagId], cards:{art:n}, ts}                  (a list keeps each exact art)
   tag  = {id, name, color}  (made on a list page, each with its own color)
   Nothing deletes a deck or a list without asking: taking a card down to 0 only takes that card out, and LIB.remove
   is only called after the person says yes. */
const LIB={
  all(){const s=store.get();return s.lists||(s.lists=[])},
  /* archived decks and lists (v1's archive) are left out unless asked for; they only show under "archived" in the library */
  decks(arch){return this.all().filter(l=>l.type==='deck'&&E.BY[l.leader]&&(arch||!l.archived))},
  /* a list's one-tap favorite ★ (Z, 2026-12-28); a stamp saved on a list before then counts as a favorite */
  isFav(l){return !!(l.fav||l.mark)},
  setFav(l,on){if(on)l.fav=true;else{delete l.fav;delete l.mark}},
  lists(arch){return this.all().filter(l=>l.type==='list'&&(arch||!l.archived))},
  /* 'bounty' = your most wanted, 'buy:…' = a buy list (bounty.js), so add cards and the add pop-up work on them */
  byId(id){id=String(id);return id==='bounty'?BB.me():id.startsWith('buy:')?BB.asList(id.slice(4)):this.all().find(l=>l.id===id)},
  tags(){return store.get().tags||[]},
  /* a tag id is one you made ('t…', with the color you picked), a leader ('L:OP09-001', in its first color) or a color ('C:Y') */
  tag(id){id=String(id);if(id.startsWith('L:')){const c=E.BY[id.slice(2)];return c?{id,name:c.name,color:E.HEX[c.col[0]],leader:c.id}:null}
    if(id.startsWith('C:')){const k=id.slice(2);return E.CNAME[k]?{id,name:E.CNAME[k].toLowerCase(),color:E.HEX[k]}:null}
    return this.tags().find(t=>t.id===id)||null},
  /* tags used on these lists, in the order they were made */
  tagsIn(lists){const seen=[];lists.forEach(l=>(l.tags||[]).forEach(id=>{if(!seen.includes(id))seen.push(id)}));return seen.map(id=>this.tag(id)).filter(Boolean)},
  mkTag(name,color){const s=store.get();s.tags=s.tags||[];const t={id:this.newId('t'),name:name.trim(),color};s.tags.push(t);store.save();return t},
  TAGCOLORS:['#e296dc','#4fb07a','#4f8fe0','#e8955a','#e0565a','#9b7fe0','#5fc8c8','#c9c3cf'],
  newId(k){return k+Date.now().toString(36)+Math.random().toString(36).slice(2,6)},
  /* how many of this card (every art) are in a deck or list */
  count(l,cid){return l.type==='deck'?(l.cards[cid]||0):Object.entries(l.cards).reduce((a,[k,n])=>a+(E.baseOf(k)===cid?n:0),0)},
  size(l){return Object.values(l.cards).reduce((a,n)=>a+n,0)},
  /* can this deck take one more of this card? 4 copies (unless the card says any number) and 50 cards */
  room(d,cid){return this.count(d,cid)<E.maxCopies(E.BY[cid])&&this.size(d)<50},
  /* its colors, and the leader's own deck rule if it has one ("no cards that cost 5 or more") */
  fits(leader,cid){const r=E.deckRule(leader);return LIB.colorFits(leader,cid)&&(!r||r.takes(E.BY[cid]))},
  colorFits(leader,cid){const lc=E.BY[leader].col;return E.BY[cid].col.split('').some(x=>lc.includes(x))},
  /* add (+1) or take away (-1) one copy; adding keeps the art you were looking at, next to any other version already there */
  step(l,cid,art,d){
    if(art)art=VERS.same(art,VSET.of(l,cid).map(x=>x[0]));
    if(l.type==='deck'){
      if(d>0){if(!this.room(l,cid))return false;if(l.cards[cid])return VSET.step(l,cid,art||DK.art(l,cid),1);l.cards[cid]=(l.cards[cid]||0)+1;l.vers=l.vers||{};l.vers[cid]=art}
      else{if(!l.cards[cid])return false;const v=VSET.of(l,cid);if(v.length>1)return VSET.step(l,cid,v.some(x=>x[0]===art)?art:v[v.length-1][0],-1);if(--l.cards[cid]<=0){if(l.alts)delete l.alts[cid];delete l.cards[cid];if(l.vers)delete l.vers[cid];if(l.hl)delete l.hl[cid]}}
    }else{
      if(d>0)l.cards[art]=(l.cards[art]||0)+1;
      else{const k=l.cards[art]?art:Object.keys(l.cards).find(k=>E.baseOf(k)===cid);if(!k)return false;if(--l.cards[k]<=0){delete l.cards[k];if(l.hl&&!LIB.count(l,cid))delete l.hl[cid]}}
    }
    l.ts=Date.now();store.save();return true;
  },
  /* a new deck; the name suggested for it is the Skypiedia 1 way: "Zoro v2 12/9" */
  deckName(leader){const c=E.BY[leader],n=this.decks(true).filter(d=>d.leader===leader).length+1,t=new Date();return `${c.name} v${n} ${t.getMonth()+1}/${t.getDate()}`},
  mkDeck(leader,name,id){
    const d={id:id||this.newId('d'),type:'deck',name:name||this.deckName(leader),leader,cards:{},vers:{},ts:Date.now()};
    this.all().push(d);store.save();return d},
  /* still the name mkDeck gave it, like "Zoro v2 12/9": its page offers "name it" */
  autoNamed(d){const L=E.BY[d.leader];return !!L&&d.name.startsWith(L.name+' v')&&/^\d+ \d+\/\d+$/.test(d.name.slice(L.name.length+2))},
  copyList(l){const c=JSON.parse(JSON.stringify(l));c.id=this.newId(l.type==='deck'?'d':'l');c.done=false;c.archived=false;c.name=l.name+' copy';c.pinned=false;c.ts=Date.now();this.all().push(c);store.save();return c},
  /* the only way a deck or list goes away: its page asks first, then calls this */
  remove(l){const a=this.all(),i=a.indexOf(l);if(i>=0){a.splice(i,1);store.save()}},
  mkList(name){const l={id:this.newId('l'),type:'list',name:name.trim(),tags:[],cards:{},ts:Date.now()};this.all().push(l);store.save();return l},
};
