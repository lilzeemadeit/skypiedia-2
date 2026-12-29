/* A card's picture with its count UNDER it, used on every page that shows cards you already have (deck, list, leader page,
   packages, odds). Nothing but the soft status tag may sit on the picture (Z, 2026-12-29), so cost, power and a leader's
   life always show.
     cardTile({k: art, c: card, n: count or words, attr: 'data-…', cls, glow: style=""}) */
const cardTile=({k,c,n,attr='',cls='',glow='',tag=true})=>`<button class="ls-tile ${cls}" ${attr} aria-label="${esc(c.name)}"><span class="ph${glow?' dk-glow':''}"${glow}><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}">${tag?statusTag(c):''}</span>${n==null||n===''?'':`<span class="dk-n">${esc(typeof n==='number'?'×'+n:n)}</span>`}</button>`;
