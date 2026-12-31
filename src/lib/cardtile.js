/* A card's picture with its count UNDER it, used on every page that shows cards you already have (deck, list, leader page,
   packages, odds). Nothing but the soft status tag may sit on the picture (Z, 2026-12-29), so cost, power and a leader's
   life always show.
     cardTile({k: art (or arts: [several versions], shown split), c: card, n: count or words, attr: 'data-…', cls, glow: style="", ver: {for, id, k}, more: another button, step})
   step puts − and + around the count (Z, 2026-12-31): {less: 'data-…', plus: 'data-…', full: no more fit}. With several versions in,
     they open the version pop-up instead, where each version has its own.
   ver puts a small "version" button under it, which opens the change version pop-up (Z, 2026-12-31). */
const cardTile=({k,arts,c,n,attr='',cls='',glow='',tag=true,ver,more='',step})=>{
  const pic=`<span class="ph${glow?' dk-glow':''}"${glow}>${VSET.pic(arts||[k])}${tag?statusTag(c):''}</span>`,
    num=n==null||n===''?'':`<span class="dk-n">${esc(typeof n==='number'?'×'+n:n)}</span>`;
  if(!ver)return `<button class="ls-tile ${cls}" ${attr} aria-label="${esc(c.name)}">${pic}${num}</button>`;
  const pop=`data-pop="version" data-params="${esc(JSON.stringify(ver))}"`,two=(arts||[]).length>1,
    b=(sign,w,how,off)=>`<button class="${sign==='+'?'accent':'dark'}" ${two?pop:how} ${off&&!two?'disabled':''} aria-label="${esc(W(w))} · ${esc(c.name)}">${sign}</button>`;
  return `<div class="ls-tile ${cls}"><button class="ls-open" ${attr} aria-label="${esc(c.name)}">${pic}</button>
    <div class="ls-step">${step?b('−','oneLess',step.less):''}${num}${step?b('+','oneMore',step.plus,step.full):''}</div>
    <div class="ls-foot"><button class="ls-ver" ${pop} aria-label="${esc(W('vrChangeOf',c.name))}">${ICON.swap}<span>${esc(W('vrShort'))}</span></button>${more}</div></div>`};
