/* Pair bans, explained with links (Z, 2027-01-01): every card named there can be tapped to see it. It opens on top, so × or back
   comes back to where you were. Used by the card window and the deck page's "to fix" list. The pairs are in engine.js. */
const PAIRBAN={
  /* every card this one can't share a deck with (some have more than one) */
  others(cid){return E.PAIRS.filter(p=>p.includes(cid)).map(p=>E.BY[p[0]===cid?p[1]:p[0]]).filter(Boolean)},
  link(c){return `<button class="pair-link" data-pairsee="${esc(c.id)}">${esc(`${c.name} (${c.id})`)}</button>`},
  /* a sentence with the cards in it as links: f gets one stand-in per card */
  say(f,...html){return esc(f(...html.map((_,i)=>`[[${i}]]`))).replace(/\[\[(\d)\]\]/g,(_,i)=>html[i])},
  why(c){return PAIRBAN.say(x=>W('stPairWhy',x),PAIRBAN.others(c.id).map(PAIRBAN.link).join(` ${esc(W('pairOr'))} `))},
  /* the deck's problems, ready to show: pair bans with links, the rest as they are */
  issues(d,list){const has=id=>id===d.leader||!!d.cards[id];
    return [...list.filter(x=>!x.startsWith('Banned pair:')).map(esc),
      ...E.PAIRS.filter(([a,b])=>has(a)&&has(b)).map(p=>PAIRBAN.say((a,b)=>W('pairInDeck',a,b),...p.map(id=>PAIRBAN.link(E.BY[id]))))]},
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-pairsee]');if(!t)return;e.preventDefault();e.stopPropagation();
  const s=nav.cur(),id=t.dataset.pairsee,lv=(s.pops||[]).filter(x=>x.name==='card').length,d=!lv&&s.name==='deck'&&LIB.byId(s.params.id);
  if(d)return DK.open(d,id);
  CARDSEQ.set([id],lv);nav.pop('card',{id,...(lv?{lv}:{})})},true);
