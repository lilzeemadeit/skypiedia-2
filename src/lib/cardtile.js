/* A card's picture with its count UNDER it, used on every page that shows cards you already have (deck, list, leader page,
   packages, odds). Nothing but the soft status tag may sit on the picture (Z, 2026-12-29), so cost, power and a leader's
   life always show.
     cardTile({k: art (or arts: [several versions], shown split), c: card, n: count or words, attr: 'data-…', cls, glow: style="", ver: {for, id, k}, more: another button})
   ver puts a small "version" button beside the count, which opens the change version pop-up (Z, 2026-12-31). */
const cardTile=({k,arts,c,n,attr='',cls='',glow='',tag=true,ver,more=''})=>{
  const pic=`<span class="ph${glow?' dk-glow':''}"${glow}>${VSET.pic(arts||[k])}${tag?statusTag(c):''}</span>`,
    num=n==null||n===''?'':`<span class="dk-n">${esc(typeof n==='number'?'×'+n:n)}</span>`;
  return ver?`<div class="ls-tile ${cls}"><button class="ls-open" ${attr} aria-label="${esc(c.name)}">${pic}</button><div class="ls-foot">${num}<button class="ls-ver" data-pop="version" data-params="${esc(JSON.stringify(ver))}" aria-label="${esc(W('vrChangeOf',c.name))}">${ICON.swap}<span>${esc(W('vrShort'))}</span></button>${more}</div></div>`
    :`<button class="ls-tile ${cls}" ${attr} aria-label="${esc(c.name)}">${pic}${num}</button>`};
