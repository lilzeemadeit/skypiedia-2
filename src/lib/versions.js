/* Change version: one pop-up everywhere a card's version can be picked (Z, 2026-12-28): every TCGplayer listing with its picture
   and price. Opened with {for, …}; VERS.on[for] says which art is in now and what to do with the pick:
     buy   {id, k}    a card on a buy list or your most wanted; more than one version can be okay
     own   {id, k}    a card in a deck or list; − and + under each version set how many (verset.js), and a tapped picture can take over all of them
     check {i}        a card on the "check your cards" screen under it (importcheck.js) */
const VERS={
  on:{
    buy:{many:1,card:p=>p.k,now:p=>BB.arts(BB.get(p.id),p.k),use:(p,a)=>BB.vers(p.id,p.k,a)},
    own:{card:p=>p.k,l:p=>LIB.byId(p.id),now:p=>{const l=LIB.byId(p.id);return l?VSET.of(l,E.baseOf(p.k)).map(x=>x[0]):[p.k]},
      use:(p,[a])=>{const l=LIB.byId(p.id);if(l)VSET.all(l,E.baseOf(p.k),a)}},
  },
  /* [{art, img, name, pid, m}] cheapest first; Bandai's own arts when there are no listings */
  all(cid){const c=E.BY[cid],L=PRICES.all(cid);return L.length?L.map(x=>({art:E.tcgOwnVer(PRICES.P,cid,x[0])||cid+'~t'+x[0],img:tcgImg(x[0]),name:(E.artName(x[1])||W('regular')).toLowerCase(),set:x[3],pid:x[0],m:x[2]}))
    :c.ver.map(v=>({art:v[0],img:cardImg(v[0]),name:(E.artLabel(v[0])||W('regular')).toLowerCase(),set:''}))},
  /* what's picked: your taps here, or what it is now (an art without its own listing is shown first) */
  picked(p){return p.pick||VERS.on[p.for].now(p)},
};
