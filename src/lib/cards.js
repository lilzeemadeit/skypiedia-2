/* Card helpers shared by every screen that shows cards: pictures, status tags (banned, rotated out, pair ban),
   stat lines and TCGplayer prices. Prices come from prices.json (daily job), read relative to the page. */
/* promos Bandai's card list leaves out (DATA.pics, from tools/extra-cards.json): no picture there either, so TCGplayer's.
   {cardNumber: [[productId, name, set], ...]}, the card's own picture first */
const PICS=DATA.pics||{};
const cardImg=v=>{const p=E.tcgPid(v)||(PICS[v]&&PICS[v][0][0]);return p?`https://tcgplayer-cdn.tcgplayer.com/product/${p}_200w.jpg`:CONFIG.cardImg+encodeURIComponent(String(v).split('@')[0])};
const tcgImg=pid=>`https://tcgplayer-cdn.tcgplayer.com/product/${pid}_200w.jpg`;
const tcgBig=pid=>`https://tcgplayer-cdn.tcgplayer.com/product/${pid}_in_1000x1000.jpg`;
/* big TCGplayer picture; if it's missing, the small one, then the placeholder */
const tcgBigErr=pid=>`if(!this.dataset.f){this.dataset.f=1;this.src='${tcgImg(pid)}'}else{${NOIMG}}`;
const tcgUrl=pid=>`https://www.tcgplayer.com/product/${pid}`;
const tcgSearchUrl=c=>`https://www.tcgplayer.com/search/one-piece-card-game/product?q=${encodeURIComponent(c.name+' '+c.id)}`;
/* if a picture can't load, show the soft card-shaped placeholder instead of a broken-image icon */
const NOIMG="this.classList.add('noimg')";
const picImg=k=>`<img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}">`;
/* card window details for an art key: a TCGplayer listing (CID~tPID) or a Bandai version */
const artParams=k=>{const cid=E.baseOf(k),pid=E.tcgPid(k);return pid?{id:cid,t:pid}:{id:cid,v:k}};
const money=n=>n==null?'':'$'+(+n).toFixed(2);
/* a price, always a link to that exact version's TCGplayer page (Z, 2026-12-28). pid = the listing, m = its price. Never put it
   inside a <button>; anything tappable around it doesn't get the tap. Totals stay plain text. */
const px=(pid,m,cls='')=>m==null?'':pid?`<a class="px ${cls}" href="${tcgUrl(pid)}" target="_blank" rel="noopener">${money(m)}</a>`:money(m);
document.addEventListener('click',e=>{if(e.target.closest('a.px'))e.stopPropagation()},true);
/* why a card can't go in a legal deck, or null. Tags are soft and sit top-center on pictures. */
function cardStatus(c){
  if(E.BANNED.has(c.id))return {key:'banned',tag:W('stBanned'),why:W('stBannedWhy')};
  if(!E.legal(c))return {key:'rotated',tag:W('stRotated'),why:W('stRotatedWhy')};
  const pair=E.PAIRS.find(p=>p.includes(c.id));
  if(pair){const o=E.BY[pair[0]===c.id?pair[1]:pair[0]];return {key:'pair',tag:W('stPair'),why:W('stPairWhy',o?o.name+' ('+o.id+')':'')}}
  return null;
}
const statusTag=c=>{const s=cardStatus(c);return s?`<span class="stag st-${s.key}">${esc(s.tag)}</span>`:''};
/* prices: loaded once, then every screen redraws with them */
const PRICES={P:null,loading:null,failed:false,
  load(){if(this.P||this.loading)return this.loading;
    this.loading=fetch(CONFIG.pricesUrl,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{this.P=this.pair(j);this.show()}).catch(()=>{this.failed=true;this.show()});
    return this.loading},
  /* look for newer prices (store mode does when it opens); the ones already here stay if that fails */
  fresh(){if(!this.P)return this.load();return fetch(CONFIG.pricesUrl,{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.asOf!==this.P.asOf){this.P=this.pair(j);this.show()}}).catch(()=>{})},
  /* promo arts whose listing was found by picture (PAIRS, made by tools/pairs.py). The daily file's own pairs always win,
     and a listing it already gave to another art is never used twice */
  pair(j){
    /* a card the price file doesn't have yet still shows its listings, without a price */
    for(const id in PICS){const c=j.c[id]=j.c[id]||PICS[id].map(([pid,name,set])=>[pid,name,null,set]),l=c.find(x=>x[0]===PICS[id][0][0]);if(l&&!j.v[id])j.v[id]=[l[0],l[2],l[2],1]}
    const used=new Set(Object.values(j.v).map(x=>x[0]));
    for(const k in PAIRS){const l=!j.v[k]&&!used.has(PAIRS[k])&&((j.c||{})[E.baseOf(k)]||[]).find(x=>x[0]===PAIRS[k]);if(l)j.v[k]=[l[0],l[2],l[2],1]}
    return j},
  /* a screen that can refresh just its prices (search, while you type) does that; the rest redraw */
  show(){const s=nav.cur(),d=SCREENS[s.name];if(d&&d.refresh&&!(s.pops||[]).length)d.refresh(s.params);else nav.redraw()},
  of(k){return this.P?E.priceOf(this.P,k):null},
  /* every TCGplayer listing of a card, cheapest first: [productId, name, price, set] */
  all(cid){const cs=(this.P&&this.P.c&&this.P.c[cid])||[];return [...cs].sort((a,b)=>(a[2]??1e9)-(b[2]??1e9))},
  cheapest(cid){const a=this.all(cid).find(x=>x[2]!=null);return a?a[2]:null},
};
