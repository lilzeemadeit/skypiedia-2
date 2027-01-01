/* Words for the search page's tags and for tappable card text. Same format as words.js: [casual, formal]. */
Object.assign(WORDS,{
  opand:['and','and'], opor:['or','or'], opnot:['not','not'],
  opSwitch:   [w=>`${w}. tap to switch between and, or, not`,w=>`${w}. Tap to switch between and, or, not`],
  trOff:      [t=>`take off ${t}`,t=>`Remove ${t}`],
  trHas:      [v=>`has ${v}`,v=>`Has ${v}`],
  trNo:       [v=>`no ${v}`,v=>`no ${v}`],
  trMine:     [v=>`tagged ${v}`,v=>`Tagged ${v}`],
  costIs:     [n=>`cost ${n}`,n=>`Cost ${n}`],
  lifeIs:     [n=>`life ${n}`,n=>`Life ${n}`],
  powerIs:    [n=>`${n} power`,n=>`${n} power`],
  counterIs:  [n=>`${n} counter`,n=>`${n} counter`],
  orLess:     [x=>`${x} or less`,x=>`${x} or less`],
  orMore:     [x=>`${x} or more`,x=>`${x} or more`],
  fromTo:     [(a,b)=>`${a} to ${b}`,(a,b)=>`${a} to ${b}`],
  noCounter:  ['no counter','No counter'],
  // add cards: from decks, from lists, paste / import
  fromNoDecks:['no other decks with cards in them yet','No other decks with cards yet'],
  fromNoLists:['no other lists with cards in them yet','No other lists with cards yet'],
  allDecksBack:['all decks','All decks'], allListsBack:['all lists','All lists'],
  addAllN:    [n=>`add all ${n} cards`,n=>`Add all ${n} cards`],
  didntFit:   [n=>`${plural(n,'card','cards')} didn't fit.`,n=>`${plural(n,'card','cards')} did not fit.`],
  leftOut:    [n=>`${plural(n,'card','cards')} left out: this deck's leader can't hold them`,n=>`${plural(n,'card','cards')} left out: this leader can't hold them`],
  there:      ['there','there'],
  undo:       ['undo','Undo'],
  secondLeader:[(n,id)=>`${n} (${id}): a deck has one leader`,(n,id)=>`${n} (${id}): a deck has one leader`],
  importAddList:['add to this list','Add to this list'],
  pasteMore:  ['paste more','Paste more'],
  pasteHint:  ['paste cards from a deck builder, sim, spreadsheet or message. these all work: 4xOP01-016 · 4 OP01-016 Nami · 4 Nami · OP01-016 x4','Paste cards from a deck builder, simulator, spreadsheet or message. Accepted: 4xOP01-016, 4 OP01-016 Nami, 4 Nami, OP01-016 x4.'],
  scMix:      ['mix','Combine'],
  // what kind of thing a suggestion is
  kColor:['color','Color'], kHas:['ability','Ability'], kCard:['card','Card'], kOur:['what it does','What it does'], kType:['type','Type'],
  kAttr:['attribute','Attribute'], kStatus:['legality','Legality'], kBlock:['block number','Block number'], blockN:[b=>`block ${b}`,b=>`Block ${b.toUpperCase()}`], kName:['name','Name'], kText:['in the text','In the text'], kMine:['your tag','Your tag'], kSet:['set','Set'], kRar:['rarity','Rarity'],
});
/* card words (types, colors, abilities): lower case in the casual style, as printed in the formal one */
const lc=s=>THEME.cur().word==='formal'?String(s):String(s).toLowerCase();
