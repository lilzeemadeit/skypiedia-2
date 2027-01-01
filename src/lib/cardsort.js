/* How the cards in a deck or list are sorted (Z, 2027-01-01): the same choices and arrow as search. Each deck and list remembers
   its own; a list starts by name, a deck by cost. Everything that follows the page's order (‹ › in the card window, the picture
   you send, the text you copy) uses the same one.
     l.by = [sort, 1 or -1], only kept when it isn't the usual one
     CSORT.cards(l, cards, usual)  sorted; usual = how to compare when nothing was picked
     CSORT.html(l)                 the menu and arrow for the line above the cards */
const CSORT={
  usual:l=>l.type==='deck'?'cost':'name',
  of(l){const b=l.by;return Array.isArray(b)&&E.LQSORTS[b[0]]?[b[0],b[1]===-1?-1:1]:[CSORT.usual(l),1]},
  set(l,k,d){if(k===CSORT.usual(l)&&d===1)delete l.by;else l.by=[k,d];store.save();nav.redraw()},
  /* compares two cards; the usual sort keeps the order the page always had, and flipped it is that order backwards */
  cmp(l,usual){const [k,d]=CSORT.of(l),f=k===CSORT.usual(l)?usual:E.LQSORTS[k][2];return (a,b)=>d*(f(a,b)||a.id.localeCompare(b.id))},
  deck(d){return E.deckCards(d).sort((a,b)=>CSORT.cmp(d,(x,y)=>(x.cost??99)-(y.cost??99)||x.name.localeCompare(y.name))(a.c,b.c))},
  html(l){const [k,d]=CSORT.of(l);return `<select id="cs-by" aria-label="${esc(W('sortBy'))}">${[['cost','sCost'],['color','sColor'],['name','sName'],['newest','sNewest']].map(([x,w])=>`<option value="${x}"${x===k?' selected':''}>${esc(W(w))}</option>`).join('')}</select><button class="qs-dir" data-csdir="${-d}" aria-label="${esc(E.lqDirLabel(k,d))}">${d===-1?'↓':'↑'}</button>`},
};
(()=>{
  const L=()=>{const s=nav.cur();return ['deck','list'].includes(s.name)&&!(s.pops||[]).length?LIB.byId(s.params.id):null};
  document.addEventListener('change',e=>{if(e.target.id!=='cs-by')return;const l=L();if(l)CSORT.set(l,e.target.value,1)});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-csdir]');if(!b)return;e.preventDefault();const l=L();if(l)CSORT.set(l,CSORT.of(l)[0],+b.dataset.csdir)});
})();
