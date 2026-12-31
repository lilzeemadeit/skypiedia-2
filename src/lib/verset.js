/* Which versions of a card a deck or list holds, and how many of each (Z, 2026-12-31: several versions of one card show as ONE
   card with its art split, and switching works on any list or deck).
     A list keeps every exact art by itself:  cards {art: n}
     A deck keeps its count by card:          cards {id: n}, vers {id: main art}, alts {id: {other art: n}}
       so everything that counts a deck (rules, prices, buy lists) never has to know. What's in alts never adds to the count.
     VSET.of(l, id)          [[art, n], …]
     VSET.step(l, id, art, d) one more or one less of that version; the last copy stays (taking a card out happens on the page)
     VSET.all(l, id, art)    every copy becomes that version
     VSET.groups(list)       a list's cards, one line per card: [{c, arts, n, note}]
     VSET.pic(arts)          the picture, split corner to corner when there is a second version */
const VSET={
  leads:(l,id)=>l.type==='deck'&&l.leader===id,
  of(l,id){
    if(l.type!=='deck')return LS.keys(l).filter(k=>E.baseOf(k)===id).map(k=>[k,l.cards[k]]);
    const main=DK.art(l,id);if(VSET.leads(l,id))return [[main,1]];
    let left=l.cards[id]||0;const more=[];
    Object.entries((l.alts||{})[id]||{}).forEach(([a,n])=>{if(E.baseOf(a)!==id||a===main)return;n=Math.min(n,left);if(n>0){more.push([a,n]);left-=n}});
    return left>0?[[main,left],...more]:more},
  put(l,id,v){
    v=v.filter(x=>x[1]>0);if(!v.length)return;
    if(l.type==='deck'){l.vers=l.vers||{};l.vers[id]=v[0][0];if(l.alts)delete l.alts[id];
      if(!VSET.leads(l,id)){l.cards[id]=v.reduce((a,x)=>a+x[1],0);if(v.length>1)(l.alts=l.alts||{})[id]=Object.fromEntries(v.slice(1))}}
    else{const note=VSET.note(l,id);VSET.of(l,id).forEach(([k])=>delete l.cards[k]);v.forEach(([k,n])=>l.cards[k]=n);VSET.setNote(l,id,note)}
    l.ts=Date.now();store.save()},
  can(l,id,art,d){if(VSET.leads(l,id))return false;const v=VSET.of(l,id),n=(v.find(x=>x[0]===art)||[0,0])[1];
    return d>0?l.type!=='deck'||LIB.room(l,id):n>0&&v.reduce((a,x)=>a+x[1],0)>1},
  step(l,id,art,d){if(!VSET.can(l,id,art,d))return false;const v=VSET.of(l,id),x=v.find(y=>y[0]===art);if(x)x[1]+=d;else v.push([art,1]);VSET.put(l,id,v);return true},
  all(l,id,art){VSET.put(l,id,[[art,VSET.of(l,id).reduce((a,x)=>a+x[1],0)]])},
  /* one note per card, whichever version it was written on */
  note(l,id){const m=l.cnotes||{};return [...new Set(Object.keys(m).filter(k=>E.baseOf(k)===id&&m[k]).map(k=>m[k]))].join(' · ')},
  setNote(l,id,t){if(!t&&!l.cnotes)return;l.cnotes=l.cnotes||{};Object.keys(l.cnotes).forEach(k=>{if(E.baseOf(k)===id)delete l.cnotes[k]});const v=VSET.of(l,id);if(t&&v.length)l.cnotes[v[0][0]]=t},
  groups(l){return [...new Set(LS.keys(l).map(E.baseOf))].map(id=>{const v=VSET.of(l,id);return {id,c:E.BY[id],arts:v.map(x=>x[0]),v,n:v.reduce((a,x)=>a+x[1],0),note:VSET.note(l,id)}})},
  words:v=>v.map(([a,n])=>`${n} ${BB.label(a)}`).join(' · '),
  pic:arts=>picImg(arts[0])+(arts[1]?`<span class="by-split">${picImg(arts[1])}</span><i class="by-slash"></i>`:''),
};
