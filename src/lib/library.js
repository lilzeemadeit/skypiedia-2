/* Your decks, lists and list tags, saved with store (same shapes as Skypiedia 1, so the engine's deck checks work):
   deck = {id, type:'deck', name, leader, cards:{cardId:n}, vers:{cardId:art}, ts}  (a deck keeps the art you picked)
   list = {id, type:'list', name, tags:[tagId], cards:{art:n}, ts}                  (a list keeps each exact art)
   tag  = {id, name, color}  (made on a list page, each with its own color)
   Nothing here ever deletes a deck or a list: taking a card down to 0 only takes that card out. */
const LIB={
  all(){const s=store.get();return s.lists||(s.lists=[])},
  decks(){return this.all().filter(l=>l.type==='deck'&&E.BY[l.leader])},
  lists(){return this.all().filter(l=>l.type==='list')},
  byId(id){return this.all().find(l=>l.id===id)},
  tags(){return store.get().tags||[]},
  tag(id){return this.tags().find(t=>t.id===id)},
  newId(k){return k+Date.now().toString(36)+Math.random().toString(36).slice(2,6)},
  /* how many of this card (every art) are in a deck or list */
  count(l,cid){return l.type==='deck'?(l.cards[cid]||0):Object.entries(l.cards).reduce((a,[k,n])=>a+(E.baseOf(k)===cid?n:0),0)},
  size(l){return Object.values(l.cards).reduce((a,n)=>a+n,0)},
  /* can this deck take one more of this card? 4 copies (unless the card says any number) and 50 cards */
  room(d,cid){return this.count(d,cid)<E.maxCopies(E.BY[cid])&&this.size(d)<50},
  fits(leader,cid){const lc=E.BY[leader].col;return E.BY[cid].col.split('').some(x=>lc.includes(x))},
  /* add (+1) or take away (-1) one copy; adding keeps the art you were looking at */
  step(l,cid,art,d){
    if(l.type==='deck'){
      if(d>0){if(!this.room(l,cid))return false;l.cards[cid]=(l.cards[cid]||0)+1;l.vers=l.vers||{};l.vers[cid]=art}
      else{if(!l.cards[cid])return false;if(--l.cards[cid]<=0){delete l.cards[cid];if(l.vers)delete l.vers[cid]}}
    }else{
      if(d>0)l.cards[art]=(l.cards[art]||0)+1;
      else{const k=l.cards[art]?art:Object.keys(l.cards).find(k=>E.baseOf(k)===cid);if(!k)return false;if(--l.cards[k]<=0)delete l.cards[k]}
    }
    l.ts=Date.now();store.save();return true;
  },
  /* a new deck, named for you the Skypiedia 1 way: "Zoro v2 12/9" */
  mkDeck(leader){const c=E.BY[leader],n=this.decks().filter(d=>d.leader===leader).length+1,t=new Date();
    const d={id:this.newId('d'),type:'deck',name:`${c.name} v${n} ${t.getMonth()+1}/${t.getDate()}`,leader,cards:{},vers:{},ts:Date.now()};
    this.all().push(d);store.save();return d},
  mkList(name){const l={id:this.newId('l'),type:'list',name:name.trim(),tags:[],cards:{},ts:Date.now()};this.all().push(l);store.save();return l},
};
