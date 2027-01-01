/* A card's arts in a row, each with its price: the card window and pick a leader's big card show the same strip.
   It's the TCGplayer list (Z, 2026-12-11): each listing's picture and price. Before prices load (or if they can't) it's
   Bandai's arts instead. p.t = the TCGplayer listing picked, p.v = the Bandai version; tapping one sets them.
   Gives back: html (nothing if there's only one art and no price), pick (the listing whose price shows), own (a listing
   the user tapped, so its own picture shows), key (the art to put in a deck or list). */
const artStrip=(c,p)=>{
  const v=c.ver.some(x=>x[0]===p.v)?p.v:c.ver[0][0],L=PRICES.all(c.id),base=PRICES.of(v);
  /* at first, the listing of the art you're looking at; for the regular print, the cheapest if we don't know which is its own */
  const pick=L.find(x=>x[0]===+p.t)||(base&&L.find(x=>x[0]===base.pid))||(v===c.ver[0][0]?L[0]:null),own=p.t&&pick?pick:null;
  const th=(on,attr,label,src,small)=>`<div class="cw-th${on?' on':''}" ${attr}><button class="ph" data-no="${esc(W('noPic'))}" aria-label="${esc(label)}" aria-pressed="${!!on}"><img loading="lazy" referrerpolicy="no-referrer" src="${src}" alt="" onerror="${NOIMG}"></button><small>${small}</small></div>`;
  const thumb=x=>{const q=PRICES.of(x[0]),l=E.artLabel(x[0])||'';return th(!own&&x[0]===v,`data-art="${esc(x[0])}"`,l||W('art'),cardImg(x[0]),q&&q.m!=null?px(q.pid,q.m):esc(l.split(' · ')[0]||'—'))};
  const tthumb=x=>th(pick&&x[0]===pick[0],`data-tcg="${x[0]}"`,(E.artName(x[1])||W('regular'))+' · '+(x[3]||''),tcgImg(x[0]),x[2]!=null?px(x[0],x[2]):'—');
  const row=(n,a)=>`<div class="cw-label">${esc(W('arts',n))}</div><div class="cw-thumbs">${a.join('')}</div>`;
  return {pick,own,key:own?(E.tcgOwnVer(PRICES.P,c.id,own[0])||c.id+'~t'+own[0]):v,
    html:L.length?row(L.length,L.map(tthumb)):c.ver.length>1&&(PRICES.P||PRICES.failed)?row(c.ver.length,c.ver.map(thumb)):''}};
/* the picture as big as it goes: a TCGplayer listing's own picture, or a Bandai version */
const bigImg=(c,p,id)=>p.t?`<img id="${id}" data-t="${+p.t}" referrerpolicy="no-referrer" src="${tcgBig(+p.t)}" alt="${esc(c.name)}" onerror="${tcgBigErr(+p.t)}">`
  :`<img id="${id}" data-v="${esc(p.v||c.ver[0][0])}" referrerpolicy="no-referrer" src="${cardImg(p.v||c.ver[0][0])}" alt="${esc(c.name)}" onerror="${NOIMG}">`;
