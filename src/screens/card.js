/* Card window: pops up over whatever screen opened it (search, deck, list…), same layout everywhere.
   Signed-off mockup: "Phone · card window" board. Tapping the big picture or its price opens the
   all-versions-and-prices pop-up (TCGplayer links live in there). Thumbnails only switch the art. */
SCREENS.card=p=>{
  const c=E.BY[p.id];if(!c)return `<div class="pop-body"><p>${esc(W('notFound'))}</p></div>`;
  const v=c.ver.some(x=>x[0]===p.v)?p.v:c.ver[0][0];
  PRICES.load();
  const st=cardStatus(c), pr=PRICES.of(v);
  /* only ever the picked art's own price; if that art isn't matched to a TCGplayer listing yet, say so instead of borrowing another art's price */
  const price=pr&&pr.m!=null?money(pr.m):'—';
  const lead=c.cat==='Leader';
  const stat=(k,val)=>val==null||val===''?'':`<div><b>${esc(W(k))}</b> ${esc(val)}</div>`;
  const thumb=x=>{const q=PRICES.of(x[0]);return `<button class="cw-th${x[0]===v?' on':''}" data-art="${esc(x[0])}" aria-label="${esc(E.artLabel(x[0])||W('art'))}"><span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(x[0])}" alt="" onerror="${NOIMG}"></span><small>${q&&q.m!=null?money(q.m):esc((E.artLabel(x[0])||'').split(' · ')[0]||'—')}</small></button>`};
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(c.name)}</div>
      <div class="sub">${esc([c.id,(c.ver[0][1]||'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase(),c.cat.toLowerCase()].filter(Boolean).join(' · '))}</div></div>
    <button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">
    <div class="cw-top">
      <button class="cw-art" data-pop="prices" data-id="${esc(c.id)}" aria-label="${esc(W('allPrices'))}"><img id="cw-img" data-v="${esc(v)}" referrerpolicy="no-referrer" src="${cardImg(v)}" alt="" onerror="${NOIMG}">${st?`<span class="stag st-${st.key}">${esc(st.tag)}</span>`:''}</button>
      <div class="cw-stats">
        ${lead?stat('life',c.cost):stat('cost',c.cost)}${stat('power',c.power)}${lead?'':stat('counter',c.counter==null?'—':c.counter)}
        ${stat('color',E.colorNames(c).toLowerCase().replace(/ · /g,' / '))}${stat('type',c.types.join(' / '))}${stat('attribute',(c.attrs||[]).join(' / ').toLowerCase())}
        <button class="cw-price" data-pop="prices" data-id="${esc(c.id)}" id="cw-price"><span class="big">${price}</span><span class="sub">${esc(W(pr&&pr.m!=null?'allPrices':'noArtPrice'))} ›</span></button>
      </div>
    </div>
    ${c.ver.length>1?`<div class="cw-label">${esc(W('arts',c.ver.length))}</div><div class="cw-thumbs">${c.ver.map(thumb).join('')}</div>`:''}
    ${st?`<div class="cw-warn st-${st.key}">${esc(st.tag)} · ${esc(st.why)}</div>`:''}
    ${c.text?`<div class="cw-text">${esc(c.text)}</div>`:''}${c.trig?`<div class="cw-text">${esc(c.trig)}</div>`:''}
    <div class="cw-acts">${lead?`<button class="btn accent" data-go="create">${ICON.plus}${esc(W('buildDeck'))}</button>`:`<button class="btn accent" data-go="library">${ICON.plus}${esc(W('addDeck'))}</button><button class="btn dark" data-go="library">${ICON.plus}${esc(W('addList'))}</button>`}</div>
  </div>`;
};
SCREENS.card.popup=true;
/* switching art: same history entry, so refresh keeps the art but back doesn't step through every art */
document.addEventListener('click',e=>{const t=e.target.closest('[data-art]');if(!t)return;e.preventDefault();nav.update({v:t.dataset.art})});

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
