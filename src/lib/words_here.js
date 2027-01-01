/* Words for adding a card to the deck or list you're in (lib/here.js). [casual, formal] */
Object.assign(WORDS,{
  addHereDeck: ['add to this deck','Add to this deck'],
  addHereList: ['add to this list','Add to this list'],
  hereInDeck:     [n=>`${n} in this deck`,n=>`${n} in this deck`],
  hereInList:     [n=>`${n} in this list`,n=>`${n} in this list`],
  addOthers:   ['add to others','Add to others'],
  hereNoFit:   ["this leader can't hold it","This Leader can't hold it"],
  hereFull:    ['deck is full','Deck is full'],
});
