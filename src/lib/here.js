/* The card window and the big picture, opened while you're inside a deck or a list (Z, 2027-01-01): one big button adds the card
   to that deck or list, with how many are in it and −, and a small "add to others" link opens the full add pop-up.
   Anywhere else the two buttons stay: add to deck, add to list (addBtns in screens/card.js). */
const HERE={
  /* the deck or list you're in: the one the card was opened from, the one "add cards" is filling, or the page underneath */
  of(p){const s=nav.cur(),add=(s.pops||[]).filter(x=>x.name==='addcards').pop(),id=p.deck||(add?add.params.id:['deck','list'].includes(s.name)?s.params.id:null);
    return id&&LIB.byId(id)||null},
  /* why it can't take one more, in words; '' when it can */
  stop(l,c){if(l.type!=='deck')return '';
    return !LIB.fits(l.leader,c.id)?W('hereNoFit'):LIB.count(l,c.id)>=E.maxCopies(c)?W('maxCopies',LIB.count(l,c.id)):LIB.size(l)>=50?W('hereFull'):''},
  acts(p,c,art,cls){
    const l=HERE.of(p),deck=l&&l.type==='deck';if(!l||deck&&c.cat==='Leader')return addBtns(c,art,cls);
    const n=LIB.count(l,c.id),stop=HERE.stop(l,c),b=(d,off,k,label,inner)=>`<button class="${k}" data-cwdeck="${d}" data-cwart="${esc(art)}" ${off?'disabled':''}${label?` aria-label="${esc(label)}"`:''}>${inner}</button>`;
    return `${c.cat==='Leader'?addBtns(c,art,cls):''}<div class="cw-here ${cls}-here">
      <div class="cw-here-row">${b(-1,!n,'round dark',W('oneLess'),'−')}<b id="cw-deckn">${n}</b>${b(1,stop,'btn accent','',ICON.plus+esc(W(deck?'addHereDeck':'addHereList')))}</div>
      <div class="cw-here-sub"><span class="sub">${esc([W(deck?'hereInDeck':'hereInList',n),deck?LIB.size(l)+' / 50':'',stop].filter(Boolean).join(' · '))}</span>${c.cat==='Leader'?'':`<button class="cw-others" data-pop="addto" data-params="${esc(JSON.stringify({id:c.id,art,tab:deck?'deck':'list'}))}">${esc(W('addOthers'))} ›</button>`}</div></div>`},
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-cwdeck]');if(!t)return;e.preventDefault();e.stopPropagation();
  const top=(nav.cur().pops||[]).slice(-1)[0],l=top&&['card','zoom'].includes(top.name)&&HERE.of(top.params),c=l&&E.BY[top.params.id];if(!c)return;
  const d=+t.dataset.cwdeck;if(d>0&&HERE.stop(l,c))return;
  LIB.step(l,c.id,t.dataset.cwart,d);nav.redraw()},true);
