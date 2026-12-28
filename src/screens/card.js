/* Card window: pops up over whatever screen opened it (search, deck, list…), same layout everywhere.
   Signed-off mockup: "Phone · card window" board. Tapping the big picture or its price opens the
   all-versions-and-prices pop-up (TCGplayer links live in there). The art strip is the same TCGplayer
   list as that pop-up (Z, 2026-12-11): each listing's picture and price; tapping one shows it big with its
   own price. Before prices load (or if they can't), the strip shows Bandai's arts instead.
   Z, 2026-12-11: ‹ › on either side go to the card before / after (CARDSEQ; arrow keys too), and tapping the
   picture shows it big (the price and "all prices ›" open the prices pop-up). */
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
  const lead=c.cat==='Leader', nb=CARDSEQ.near(c.id,p.lv);
  const side=(k,id)=>id?`<button class="cw-nav ${k}" data-card="${esc(id)}" aria-label="${esc(W(k==='prev'?'prevCard':'nextCard'))}">${k==='prev'?ICON.back:ICON.back.replace('<svg','<svg style="transform:scaleX(-1)"')}</button>`:'';
  const stat=(k,val)=>val==null||val===''?'':`<div><b>${esc(W(k))}</b> ${esc(val)}</div>`;
  /* its types and attribute, each one tappable: opens every card with it on top of this one */
  const statLinks=(k,vs)=>vs.length?`<div><b>${esc(W(k))}</b> ${vs.map(([w,ts])=>CTEXT.link(esc(w),ts)).join(' / ')}</div>`:'';
  const thumb=x=>{const q=PRICES.of(x[0]);return `<button class="cw-th${!own&&x[0]===v?' on':''}" data-art="${esc(x[0])}" aria-label="${esc(E.artLabel(x[0])||W('art'))}"><span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(x[0])}" alt="" onerror="${NOIMG}"></span><small>${q&&q.m!=null?money(q.m):esc((E.artLabel(x[0])||'').split(' · ')[0]||'—')}</small></button>`};
  const tthumb=x=>`<button class="cw-th${pick&&x[0]===pick[0]?' on':''}" data-tcg="${x[0]}" aria-label="${esc((E.artName(x[1])||W('regular'))+' · '+(x[3]||''))}"><span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${tcgImg(x[0])}" alt="" onerror="${NOIMG}"></span><small>${x[2]!=null?money(x[2]):'—'}</small></button>`;
  const strip=L.length?`<div class="cw-label">${esc(W('arts',L.length))}</div><div class="cw-thumbs">${L.map(tthumb).join('')}</div>`
    :c.ver.length>1&&(PRICES.P||PRICES.failed)?`<div class="cw-label">${esc(W('arts',c.ver.length))}</div><div class="cw-thumbs">${c.ver.map(thumb).join('')}</div>`:'';
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(c.name)}</div>
      <div class="sub">${esc([c.id,(c.ver[0][1]||'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase(),c.cat.toLowerCase()].filter(Boolean).join(' · '))}</div>${c.cat==='Leader'?`<div class="cw-ctags"><button class="ls-plus cw-ctag" data-go="leader" data-params='${esc(JSON.stringify({id:c.id}))}'>${esc(W('leaderPage'))}</button></div>`:ctagRow(p,c)}</div>
    <button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body">
    <div class="cw-top">
      ${side('prev',nb.prev)}${side('next',nb.next)}<button class="cw-art${cwHl(p,c)?' dk-glow':''}"${cwHl(p,c)} data-pop="zoom" data-params="${esc(JSON.stringify({id:c.id,...(own?{t:own[0]}:{v}),...(p.lv?{lv:p.lv}:{})}))}" aria-label="${esc(W('seeBig'))}">${own?`<img id="cw-img" data-t="${own[0]}" referrerpolicy="no-referrer" src="${tcgBig(own[0])}" alt="" onerror="${tcgBigErr(own[0])}">`:`<img id="cw-img" data-v="${esc(v)}" referrerpolicy="no-referrer" src="${cardImg(v)}" alt="" onerror="${NOIMG}">`}${st?`<span class="stag st-${st.key}">${esc(st.tag)}</span>`:''}</button>
      <div class="cw-stats">
        ${lead?stat('life',c.cost):stat('cost',c.cost)}${stat('power',c.power)}${lead?'':stat('counter',c.counter==null?'—':c.counter)}
        ${stat('color',E.colorNames(c).toLowerCase().replace(/ · /g,' / '))}${statLinks('type',c.types.map(v=>[v,[{k:'type',v}]]))}${statLinks('attribute',(c.attrs||[]).map(v=>[v.toLowerCase(),[{k:'attr',v}]]))}
        <button class="cw-price" data-pop="prices" data-id="${esc(c.id)}" id="cw-price"><span class="big">${price}</span><span class="sub">${esc(W(pick&&pick[2]!=null?'allPrices':'noArtPrice'))} ›</span></button>
      </div>
    </div>
    ${strip}
    ${st?`<div class="cw-warn st-${st.key}">${esc(st.tag)} · ${esc(st.why)}</div>`:''}
    ${c.text?`<div class="cw-text">${CTEXT.html(c.text,1)}</div>`:''}${c.trig?`<div class="cw-text">${CTEXT.html(c.trig,1)}</div>`:''}
    ${inDeck(p,c,own?(E.tcgOwnVer(PRICES.P,c.id,own[0])||c.id+'~t'+own[0]):v)}
    ${addBtns(c,own?(E.tcgOwnVer(PRICES.P,c.id,own[0])||c.id+'~t'+own[0]):v,'cw-acts')}
  </div>`;
};
SCREENS.card.popup=true;
/* switching art: same history entry, so refresh keeps the art but back doesn't step through every art */
/* add to deck / add to list (the add pop-up opens on top, keeping the art you're looking at); leaders get "build a deck" */
const addBtns=(c,art,cls)=>`<div class="${cls}">${c.cat==='Leader'?`<button class="btn accent" data-buildwith="${esc(c.id)}">${ICON.plus}${esc(W('buildDeck'))}</button>`
  :['deck','list'].map((k,i)=>`<button class="btn ${i?'dark':'accent'}" data-pop="addto" data-params="${esc(JSON.stringify({id:c.id,art,tab:k}))}">${ICON.plus}${esc(W(i?'addList':'addDeck'))}</button>`).join('')}</div>`;
/* tag this card to a leader or color (small, under the name; Z 2026-12-09): shows on that leader's page, cards tab */
const ctagRow=(p,c)=>`<div class="cw-ctags">${CTAGS.of(c.id).map(id=>{const t=LIB.tag(id);return `<span class="lib-tag" style="--tc:${esc(t.color)}"><i></i>${id.startsWith('L:')?`<button class="cw-tgo" data-go="leader" data-params='${esc(JSON.stringify({id:id.slice(2),tab:'cards'}))}'>${esc(t.name)}</button>`:esc(t.name)}<button class="ls-untag" data-ctagrm="${esc(id)}" aria-label="${esc(W('removeTag',t.name))}">×</button></span>`}).join('')}<button class="ls-plus cw-ctag" data-ctagopen="${p.ctag?0:1}" aria-expanded="${!!p.ctag}">+ ${esc(W('tagLeaderBtn'))}</button></div>
  ${p.ctag?`<div class="ls-pop sheet"><input class="lib-input" id="cw-ctagq" value="${esc(p.ctq||'')}" placeholder="${esc(W('ctagFind'))}" autocomplete="off"><div id="cw-ctsugg">${CTAGS.sugg(c.id,p.ctq||'')}</div></div>`:''}`;
document.addEventListener('click',e=>{const t=e.target.closest('[data-ctagopen],[data-ctagadd],[data-ctagrm]');if(!t)return;
  const top=(nav.cur().pops||[]).slice(-1)[0];if(!top||top.name!=='card')return;e.preventDefault();const cid=top.params.id,a=t.dataset;
  if(a.ctagopen)return nav.update({ctag:a.ctagopen==='1'?1:0,ctq:''});
  if(a.ctagadd){CTAGS.add(cid,a.ctagadd);return nav.update({ctag:0,ctq:''})}
  if(a.ctagrm){CTAGS.remove(cid,a.ctagrm);return nav.redraw()}});
document.addEventListener('input',e=>{if(e.target.id!=='cw-ctagq')return;const top=(nav.cur().pops||[]).slice(-1)[0];if(!top||top.name!=='card')return;
  nav.quiet({ctq:e.target.value});document.getElementById('cw-ctsugg').innerHTML=CTAGS.sugg(top.params.id,e.target.value)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='cw-ctagq'){e.preventDefault();const b=document.querySelector('#cw-ctsugg [data-ctagadd]');if(b)b.click()}});
/* opened from a deck: "in this deck" with −/+ (adding keeps the art you're looking at), and its highlight:
   color dots from the theme (+ none) and a strength slider, off → strong. Changes this deck only. */
const cwDeck=p=>{const d=p.deck&&LIB.byId(p.deck);return d&&d.type==='deck'?d:null};
const cwHl=(p,c)=>{const d=cwDeck(p);return d?HL.style(HL.of(d,c.id)):''};
const hlBox=(d,c)=>{const h=HL.of(d,c.id);
  return `<div class="cw-hl dark"><div class="cw-hl-h"><b>${esc(W('highlight'))}</b>${h&&h.g?`<span class="sub">${esc(W('fromList',h.g))}</span>`:''}</div>
    <div class="cw-hl-dots">${HL.COLORS.map((x,i)=>`<button class="cw-hl-dot${h&&h.c===i?' on':''}" style="background:${x}" data-cwhl="${i}" aria-label="${esc(W('hlColor',i+1))}" aria-pressed="${!!(h&&h.c===i)}"></button>`).join('')}<button class="cw-hl-dot cw-hl-none${h?'':' on'}" data-cwhl="-1" aria-label="${esc(W('noHl'))}" aria-pressed="${!h}"></button></div>
    ${h?`<label class="cw-hl-s"><span class="sub">${esc(W('off'))}</span><input type="range" id="cw-hls" min="0" max="100" step="5" value="${h.s??70}" aria-label="${esc(W('hlStrength'))}" style="--hl:${HL.COLORS[h.c]}"><span class="sub">${esc(W('strong'))}</span></label>`:''}
    <p class="sub">${esc(W('hlThisDeck'))}</p></div>`};
const inDeck=(p,c,art)=>{const d=cwDeck(p);if(!d)return '';if(c.cat==='Leader')return d.leader===c.id?hlBox(d,c):'';const n=d.cards[c.id]||0;
  return `<div class="cw-indeck dark"><b>${esc(W('inThisDeck'))}</b><span class="lib-step"><button class="dark" data-cwdeck="-1" data-cwart="${esc(art)}" ${n?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b id="cw-deckn">${n}</b><button class="accent" data-cwdeck="1" data-cwart="${esc(art)}" ${LIB.room(d,c.id)?'':'disabled'} aria-label="${esc(W('oneMore'))}">+</button></span></div>${n?hlBox(d,c):''}`};
document.addEventListener('click',e=>{const t=e.target.closest('[data-cwdeck]');if(!t)return;e.preventDefault();e.stopPropagation();
  const top=(nav.cur().pops||[]).slice(-1)[0],d=top&&top.name==='card'&&LIB.byId(top.params.deck);if(!d)return;
  LIB.step(d,top.params.id,t.dataset.cwart,+t.dataset.cwdeck);nav.redraw()},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-cwhl]');if(!t)return;e.preventDefault();
  const top=(nav.cur().pops||[]).slice(-1)[0],d=top&&top.name==='card'&&cwDeck(top.params);if(!d)return;
  HL.set(d,top.params.id,+t.dataset.cwhl);d.ts=Date.now();store.save();nav.redraw()});
document.addEventListener('change',e=>{if(e.target.id!=='cw-hls')return;
  const top=(nav.cur().pops||[]).slice(-1)[0],d=top&&top.name==='card'&&cwDeck(top.params),h=d&&HL.of(d,top.params.id);if(!h)return;
  h.s=+e.target.value;d.ts=Date.now();store.save();nav.redraw()});
/* a leader's "build a deck": makes the deck and opens it; back comes back to this card window */
document.addEventListener('click',e=>{const t=e.target.closest('[data-buildwith]');if(!t)return;e.preventDefault();const d=LIB.mkDeck(t.dataset.buildwith);nav.go('deck',{id:d.id})});
/* card before / after: same history entry too, so back still closes the card window instead of stepping through cards.
   From the big picture it moves the big picture and the card window underneath together, so closing it lands on that card. */
const cardGo=id=>{if(!id||!E.BY[id])return;const s=nav.cur(),pops=s.pops||[];
  /* from a deck, the card window stays "in this deck" and shows the deck's art for the next card */
  const at=n=>pops.map(p=>p.name).lastIndexOf(n),ci=at('card'),zi=at('zoom'),cw=pops[ci],lv=cw&&cw.params.lv?{lv:cw.params.lv}:{};
  const dk=cw&&cw.params.deck&&LIB.byId(cw.params.deck),cp=dk?{...artParams(DK.art(dk,id)),deck:dk.id}:{id,...lv};
  if(zi>=0)nav.carry({card:cp},'zoom');
  nav.replace({...s,pops:pops.map((p,i)=>i===ci?{...p,params:cp}:i===zi?{...p,params:{id,...lv}}:p)})};
document.addEventListener('click',e=>{const t=e.target.closest('[data-card]');if(!t)return;e.preventDefault();cardGo(t.dataset.card)});
addEventListener('keydown',e=>{const c=nav.cur(),top=(c.pops||[]).slice(-1)[0];if(!top||(top.name!=='card'&&top.name!=='zoom')||e.target.closest&&e.target.closest('input,textarea,select'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const nb=CARDSEQ.near(top.params.id,top.params.lv);cardGo(e.key==='ArrowLeft'?nb.prev:nb.next)}});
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

/* The picture, big. Tap it (or ×, back, Escape) to go back to the card window, still on the same art.
   ‹ › go to the card before / after and stay big; add to deck / add to list sit underneath (Z, 2026-12-11). */
SCREENS.zoom=p=>{
  const c=E.BY[p.id];if(!c)return '';
  const img=p.t?`<img id="zoom-img" data-t="${+p.t}" referrerpolicy="no-referrer" src="${tcgBig(+p.t)}" alt="${esc(c.name)}" onerror="${tcgBigErr(+p.t)}">`
    :`<img id="zoom-img" data-v="${esc(p.v||c.ver[0][0])}" referrerpolicy="no-referrer" src="${cardImg(p.v||c.ver[0][0])}" alt="${esc(c.name)}" onerror="${NOIMG}">`;
  const nb=CARDSEQ.near(c.id,p.lv),art=p.t?(E.tcgOwnVer(PRICES.P,c.id,+p.t)||c.id+'~t'+p.t):(p.v||c.ver[0][0]);
  const side=(k,id)=>id?`<button class="zoom-nav ${k}" data-card="${esc(id)}" aria-label="${esc(W(k==='prev'?'prevCard':'nextCard'))}">${k==='prev'?ICON.back:ICON.back.replace('<svg','<svg style="transform:scaleX(-1)"')}</button>`:'';
  return `<button class="round dark zoom-x" data-close aria-label="${esc(W('close'))}">${ICON.x}</button>${side('prev',nb.prev)}${side('next',nb.next)}<button class="zoom-body" data-close aria-label="${esc(W('close'))}"><span class="ph">${img}</span></button>${addBtns(c,art,'zoom-acts')}`;
};
SCREENS.zoom.popup=true;
