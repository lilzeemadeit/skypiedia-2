/* Card window: pops up over whatever screen opened it (search, deck, list…), same layout everywhere.
   Signed-off mockup: "Phone · card window" board. Tapping the big picture or its price opens the
   all-versions-and-prices pop-up (TCGplayer links live in there). The art strip is the same TCGplayer
   list as that pop-up (Z, 2026-12-11): each listing's picture and price; tapping one shows it big with its
   own price. Before prices load (or if they can't), the strip shows Bandai's arts instead. */
SCREENS.card=p=>{
  const c=E.BY[p.id];if(!c)return `<div class="pop-body"><p>${esc(W('notFound'))}</p></div>`;
  const v=c.ver.some(x=>x[0]===p.v)?p.v:c.ver[0][0];
  PRICES.load();
  const st=cardStatus(c), L=PRICES.all(c.id), base=PRICES.of(c.ver[0][0]);
  /* the picked TCGplayer listing; at first, the regular print's listing (or the cheapest if we don't know which is regular) */
  const pick=L.find(x=>x[0]===+p.t)||(!p.v||p.v===c.ver[0][0]?(base&&L.find(x=>x[0]===base.pid))||L[0]:null);
  const own=p.t&&pick?pick:null;  /* a listing the user tapped: show TCGplayer's picture of it */
  /* only ever the picked listing's own price, never another art's */
  const price=pick&&pick[2]!=null?money(pick[2]):'—';
  const lead=c.cat==='Leader';
  const stat=(k,val)=>val==null||val===''?'':`<div><b>${esc(W(k))}</b> ${esc(val)}</div>`;
  const thumb=x=>{const q=PRICES.of(x[0]);return `<button class="cw-th${!own&&x[0]===v?' on':''}" data-art="${esc(x[0])}" aria-label="${esc(E.artLabel(x[0])||W('art'))}"><span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(x[0])}" alt="" onerror="${NOIMG}"></span><small>${q&&q.m!=null?money(q.m):esc((E.artLabel(x[0])||'').split(' · ')[0]||'—')}</small></button>`};
  const tthumb=x=>`<button class="cw-th${pick&&x[0]===pick[0]?' on':''}" data-tcg="${x[0]}" aria-label="${esc((E.artName(x[1])||W('regular'))+' · '+(x[3]||''))}"><span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${tcgImg(x[0])}" alt="" onerror="${NOIMG}"></span><small>${x[2]!=null?money(x[2]):'—'}</small></button>`;
  const strip=L.length?`<div class="cw-label">${esc(W('arts',L.length))}</div><div class="cw-thumbs">${L.map(tthumb).join('')}</div>`
    :c.ver.length>1&&(PRICES.P||PRICES.failed)?`<div class="cw-label">${esc(W('arts',c.ver.length))}</div><div class="cw-thumbs">${c.ver.map(thumb).join('')}</div>`:'';
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(c.name)}</div>
      <div class="sub">${esc([c.id,(c.ver[0][1]||'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase(),c.cat.toLowerCase()].filter(Boolean).join(' · '))}</div></div>
    <button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">
    <div class="cw-top">
      <button class="cw-art" data-pop="prices" data-id="${esc(c.id)}" aria-label="${esc(W('allPrices'))}">${own?`<img id="cw-img" data-t="${own[0]}" referrerpolicy="no-referrer" src="${tcgBig(own[0])}" alt="" onerror="${tcgBigErr(own[0])}">`:`<img id="cw-img" data-v="${esc(v)}" referrerpolicy="no-referrer" src="${cardImg(v)}" alt="" onerror="${NOIMG}">`}${st?`<span class="stag st-${st.key}">${esc(st.tag)}</span>`:''}</button>
      <div class="cw-stats">
        ${lead?stat('life',c.cost):stat('cost',c.cost)}${stat('power',c.power)}${lead?'':stat('counter',c.counter==null?'—':c.counter)}
        ${stat('color',E.colorNames(c).toLowerCase().replace(/ · /g,' / '))}${stat('type',c.types.join(' / '))}${stat('attribute',(c.attrs||[]).join(' / ').toLowerCase())}
        <button class="cw-price" data-pop="prices" data-id="${esc(c.id)}" id="cw-price"><span class="big">${price}</span><span class="sub">${esc(W(pick&&pick[2]!=null?'allPrices':'noArtPrice'))} ›</span></button>
      </div>
    </div>
    ${strip}
    ${st?`<div class="cw-warn st-${st.key}">${esc(st.tag)} · ${esc(st.why)}</div>`:''}
    ${c.text?`<div class="cw-text">${esc(c.text)}</div>`:''}${c.trig?`<div class="cw-text">${esc(c.trig)}</div>`:''}
    <div class="cw-acts">${lead?`<button class="btn accent" data-go="create">${ICON.plus}${esc(W('buildDeck'))}</button>`:`<button class="btn accent" data-go="library">${ICON.plus}${esc(W('addDeck'))}</button><button class="btn dark" data-go="library">${ICON.plus}${esc(W('addList'))}</button>`}</div>
  </div>`;
};
SCREENS.card.popup=true;
/* switching art: same history entry, so refresh keeps the art but back doesn't step through every art */
document.addEventListener('click',e=>{const t=e.target.closest('[data-art],[data-tcg]');if(!t)return;e.preventDefault();nav.update(t.dataset.tcg?{t:+t.dataset.tcg,v:null}:{v:t.dataset.art,t:null})});

/* All versions & prices: every TCGplayer listing, cheapest first, each with its TCGplayer link. */
SCREENS.prices=p=>{
  const c=E.BY[p.id];if(!c)return '';
  PRICES.load();
  const rows=PRICES.all(c.id);
  const body=!PRICES.P?(PRICES.failed?`<p class="sub">${esc(W('pricesFailed'))}</p><a class="btn dark" target="_blank" rel="noopener" href="${tcgSearchUrl(c)}">${esc(W('searchTcg'))} ↗</a>`:`<p class="sub">${esc(W('loading'))}</p>`)
    :rows.length?`<div class="sub">${esc(W('pricesAsOf',PRICES.P.asOf||''))}</div><div class="pr-list">${rows.map(x=>`<a class="pr-row dark" href="${tcgUrl(x[0])}" target="_blank" rel="noopener">
      <span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${tcgImg(x[0])}" alt="" onerror="${NOIMG}"></span>
      <span class="pr-mid"><b>${esc(E.artName(x[1])||W('regular'))}</b><span class="sub">${esc(x[3]||'')}</span></span>
      <span class="pr-end"><b>${x[2]!=null?money(x[2]):esc(W('noPrice'))}</b><span class="sub">TCGplayer ↗</span></span></a>`).join('')}</div>`
    :`<p class="sub">${esc(W('notOnTcg'))}</p><a class="btn dark" target="_blank" rel="noopener" href="${tcgSearchUrl(c)}">${esc(W('searchTcg'))} ↗</a>`;
  return `<div class="pop-head"><button class="round dark" data-close aria-label="${esc(W('back'))}">${ICON.back}</button><div class="pop-title"><div class="cw-name">${esc(W('allPricesTitle'))}</div><div class="sub">${esc(c.name)} · ${esc(c.id)}</div></div><button class="round dark" data-closeall aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">${body}</div>`;
};
SCREENS.prices.popup=true;
