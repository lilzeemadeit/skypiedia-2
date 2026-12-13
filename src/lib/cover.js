/* Cover pictures for decks and lists (Z, 2026-12-12): 1 card, or 4 cut into a quad. Spots not picked yet stay
   see-through ("ghost"). Stored on the deck or list: covers:[art keys], coverN: 1 or 4 (the old single "cover" still reads).
   With nothing picked, a deck shows its leader and a list its first card. */
const COVER={
  n(x){return x.coverN===4?4:1},
  ok(k){return !!(k&&E.BY[E.baseOf(k)])},
  picked(x){return (x.covers||(x.cover?[x.cover]:[])).filter(k=>COVER.ok(k))},
  fallback(x){return x.type==='deck'?DK.art(x,x.leader):(Object.keys(x.cards).find(k=>COVER.ok(k))||null)},
  /* every card a cover can come from, in the deck's or list's order */
  choices(x){return x.type==='deck'?DK.order(x).map(id=>DK.art(x,id)):Object.keys(x.cards).filter(k=>COVER.ok(k))},
  keys(x){const c=COVER.picked(x);if(COVER.n(x)===1)return [c[0]||COVER.fallback(x)];const q=c.slice(0,4);while(q.length<4)q.push(null);return q},
  img(k){return `<img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}">`},
  html(x,cls){const ks=COVER.keys(x);
    if(ks.length===1)return `<span class="ph ${cls}">${ks[0]?COVER.img(ks[0]):''}</span>`;
    return `<span class="cv-quad ${cls}">${ks.map(k=>k?`<span class="ph">${COVER.img(k)}</span>`:'<span class="cv-ghost"></span>').join('')}</span>`},
  /* tap a card: in or out; with 1 it swaps, with 4 it fills the next empty spot */
  toggle(x,k){let c=COVER.picked(x);const n=COVER.n(x);
    if(c.includes(k))c=c.filter(y=>y!==k);else if(n===1)c=[k];else if(c.length<4)c=[...c,k];else return false;
    x.covers=c;delete x.cover;return true},
  setN(x,n){x.coverN=n===4?4:1;const c=COVER.picked(x);x.covers=c.slice(0,x.coverN);delete x.cover},
};
