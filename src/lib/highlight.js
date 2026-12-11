/* Highlights on deck cards (Z, 2026-12-09; say "highlight", never "halo").
   A highlight is just a color stored on the deck's card: d.hl[cardId] = {c: color slot, s: strength 0–100, g: list name it came from}.
   No live link back to the list. Colors come from the theme's 7 highlight slots (+ "none"); until themes are built,
   these are the defaults. Strength 0 means off. */
const HL={
  COLORS:['#f2c14e','#3cc8b4','#e8607a','#5b9cf0','#a77cf0','#f0904a','#7ccf6a'],
  of(d,cid){const h=d&&d.hl&&d.hl[cid];return h&&HL.COLORS[h.c]&&d.cards&&(d.cards[cid]||cid===d.leader)?h:null},
  rgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`},
  /* inline style for a glowing picture / striped row; empty when off */
  style(h){if(!h||!(h.s>0))return '';const a=Math.max(.25,h.s/100);return ` style="--hl:${HL.rgba(HL.COLORS[h.c],a)};--hlg:${HL.rgba(HL.COLORS[h.c],a*.75)}"`},
  /* the first color this deck doesn't use yet (never "none") */
  next(d){const used=new Set(Object.values(d.hl||{}).map(h=>h.c));const i=HL.COLORS.findIndex((x,k)=>!used.has(k));return i<0?0:i},
  set(d,cid,c,g){d.hl=d.hl||{};if(c==null||c<0){delete d.hl[cid];return}const o=d.hl[cid]||{s:70};d.hl[cid]={...o,c,...(g!==undefined?{g}:{})};if(!(d.hl[cid].s>0))d.hl[cid].s=70},
  /* highlighted cards in this deck: [{cid, h, n}] */
  list(d){return Object.keys(d.hl||{}).filter(cid=>HL.of(d,cid)).map(cid=>({cid,h:d.hl[cid],n:d.cards[cid]||1}))},
};
