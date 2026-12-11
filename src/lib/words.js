/* Every word the app shows, in two styles: [casual, formal].
   Casual is Z's wording (lower case, cute). Formal is short and plain.
   The wording switch will live in the theme settings; until then casual is used.
   Add new words here as each screen is built. A word can be a function when it needs numbers. */
const plural=(n,one,many)=>`${n} ${n===1?one:many}`;
const WORDS={
  appTitle:   ['skypiedia','Skypiedia'],
  signIn:     ['sign in','Sign in'],
  search:     ['search cards','Search cards'],
  searchSub:  ['type here :)','Search by name, type or effect'],
  createNew:  ['create new','Create new'],
  createSub:  ['deck or list','Deck or list'],
  library:    ['your library','Your Library'],
  libCount:   [(d,l)=>`${plural(d,'deck','decks')} · ${plural(l,'list','lists')}`,(d,l)=>`${plural(d,'deck','decks')} · ${plural(l,'list','lists')}`],
  account:    ['your account','Your account'],
  back:       ['back','Back'],
  soon:       ['this part is being rebuilt. back soon!','This screen is being rebuilt.'],
  close:      ['close','Close'],
  notFound:   ['can\'t find that card','Card not found'],
  cost:       ['cost','Cost'],
  life:       ['life','Life'],
  power:      ['power','Power'],
  counter:    ['counter','Counter'],
  color:      ['color','Color'],
  type:       ['type','Type'],
  attribute:  ['attribute','Attribute'],
  art:        ['art','Art'],
  arts:       [n=>`arts · ${n}`,n=>`Arts (${n})`],
  allPrices:  ['all prices','All prices'],
  prevCard:   ['card before','Previous card'],
  nextCard:   ['card after','Next card'],
  seeBig:     ['see it big','View larger'],
  noArtPrice: ['see prices for this art','See prices for this art'],
  allPricesTitle:['all versions & prices','All versions & prices'],
  pricesAsOf: [d=>`every version on TCGplayer, cheapest first. prices as of ${d}. tap one to open it on TCGplayer.`,d=>`Every TCGplayer version, cheapest first. Market prices as of ${d}. Tap one to open it on TCGplayer.`],
  pricesFailed:['prices didn\'t load. you can still look on TCGplayer.','Prices could not be loaded. You can still search TCGplayer.'],
  searchTcg:  ['search TCGplayer','Search TCGplayer'],
  notOnTcg:   ['TCGplayer doesn\'t list this card yet.','TCGplayer doesn\'t list this card yet.'],
  noPrice:    ['no price','No price'],
  regular:    ['regular','Regular'],
  loading:    ['loading…','Loading…'],
  addDeck:    ['add to deck','Add to deck'],
  addList:    ['add to list','Add to list'],
  buildDeck:  ['build a deck','Build a deck'],
  stBanned:   ['banned','Banned'],
  stBannedWhy:['can\'t go in a legal deck','Not allowed in a legal deck'],
  stRotated:  ['rotated out','Rotated out'],
  stRotatedWhy:['rotated out, so it\'s not legal in standard play','Rotated out of Standard play'],
  stPair:     ['pair ban','Pair ban'],
  stPairWhy:  [o=>`can\'t be in the same deck as ${o}`,o=>`Not allowed in the same deck as ${o}`],
};
function W(key,...args){
  const style=((store.get().settings||{}).wording==='formal')?1:0;
  const v=(WORDS[key]||[key,key])[style];
  return typeof v==='function'?v(...args):v;
}
