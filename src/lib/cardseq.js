/* The card before / after in the card window (Z, 2026-12-11: tap either side of the card window).
   Whatever opens the card window (search results, a deck, a list) can call CARDSEQ.set(ids) with its cards in
   the order shown, like v1 did; until then it's every card in set order. Kept for the visit (sessionStorage),
   so refresh keeps the same order. A card that isn't in that order (opened from a link, say) uses set order. */
const CARDSEQ={
  /* a card window opened from another card window's text (lv 1, 2…) keeps its own order, so the first one's stays as it was */
  key(lv){return CONFIG.keys.cardseq+(lv?'.'+lv:'')},
  set(ids,lv){try{sessionStorage.setItem(this.key(lv),JSON.stringify(ids))}catch(e){}},
  ids(lv){try{const a=JSON.parse(sessionStorage.getItem(this.key(lv)));if(Array.isArray(a)&&a.length)return a}catch(e){}return E.CARDS.map(c=>c.id)},
  near(id,lv){let a=this.ids(lv);if(!a.includes(id))a=E.CARDS.map(c=>c.id);const i=a.indexOf(id);return i<0?{prev:null,next:null}:{prev:a[i-1]||null,next:a[i+1]||null}},
};
