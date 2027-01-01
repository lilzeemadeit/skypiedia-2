/* How cards are laid out, the same everywhere cards are shown (Z, 2026-12-29): pictures in three sizes, or a list.
   A gallery is the default for browsing and building decks; a list is the default for adding to a list, where you know what you
   want. What you pick is remembered for each of those two, on this device.
     GAL.line(sort, place)   the quiet line above the cards: how they're sorted (text, not a filter) and the size buttons
     GAL.cls(place)          class for the grid around the tiles: gal g2 / g3 / g4 / glist */
const GAL={
  SIZES:['g2','g3','g4','glist'],_m:{},
  key(){return CONFIG.keys.state+'.view'},
  read(){try{return {...JSON.parse(localStorage.getItem(GAL.key())||'{}'),...GAL._m}}catch(e){return GAL._m}},
  save(place,v){GAL._m[place]=v;try{localStorage.setItem(GAL.key(),JSON.stringify(GAL.read()))}catch(e){}},
  place(t){return t&&t.type!=='deck'?'list':'browse'},
  view(place){const v=GAL.read()[place];return GAL.SIZES.includes(v)?v:place==='list'?'glist':'g3'},
  cls(place){return 'gal '+GAL.view(place)},
  /* on a phone the bars are how many fit across; on a computer more do, so there it's one big, medium or small card */
  icon(v){const n=matchMedia('(min-width:900px)').matches&&v[1]!=='l'?0:+v[1],w=n&&(20-(n-1)*2)/n,c={g2:[14,19],g3:[10,14],g4:[7,9.5]}[v];
    if(c&&!n)return `<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="${(20-c[0])/2}" y="${(20-c[1])/2}" width="${c[0]}" height="${c[1]}" rx="1.6"/></svg>`;
    return `<svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true">${n?[...Array(n).keys()].map(i=>`<rect x="${(i*(w+2)).toFixed(2)}" y="3" width="${w.toFixed(2)}" height="14" rx="1.2"/>`).join(''):[3,8.5,14].map(y=>`<rect x="0" y="${y}" width="4" height="3.4" rx=".8"/><rect x="6" y="${y+.8}" width="14" height="1.8" rx=".9"/>`).join('')}</svg>`},
  line(sort,place,sizes=GAL.SIZES){const on=GAL.view(place),now=sizes.includes(on)?on:'g3';
    return `<div class="gal-line"><span class="gal-sort">${esc(W('sortedBy'))} ${sort}</span><span class="gal-sizes" role="group" aria-label="${esc(W('galSize'))}">${sizes.map(v=>`<button class="${v===now?'on':''}" data-gal="${v}" data-galp="${place}" aria-pressed="${v===now}" aria-label="${esc(W('gal'+v))}">${GAL.icon(v)}</button>`).join('')}</span></div>`},
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-gal]');if(!b)return;e.preventDefault();GAL.save(b.dataset.galp,b.dataset.gal);nav.redraw()});
