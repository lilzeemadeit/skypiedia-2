/* Words for bringing things over from the test version (fromtest.js) */
Object.assign(WORDS,{
  fvTitle:  ['from your test version','From your test version'],
  fvHome:   [n=>`${n===1?'1 thing you made there isn\'t':n+' things you made there aren\'t'} here yet`,n=>`${n===1?'1 item you made there isn\'t':n+' items you made there aren\'t'} here yet`],
  fvSub:    ['tap anything you don\'t want. nothing here gets replaced','Tap anything you don\'t want. Nothing here is replaced'],
  fvDone:   ['the rest is here now','Everything else is here now'],
  fvDeck:   ['deck','Deck'], fvList:['list','List'], fvTheme:['theme','Theme'],
  fvAgain:  ['you changed it there, so it comes in as a second one','You changed it there, so it comes in as a second one'],
  fvBoard:  ['your bounty board','Your bounty board'], fvBoardSub:['most wanted cards and buy lists','Most wanted cards and buy lists'],
  fvOwned:  ['cards you own','Cards you own'],
  fvYes:    [n=>`bring over ${n}`,n=>`Bring over ${n}`], fvNo:['not now','Not now'],
  fvNone:   ['everything from there is here','Everything from there is here'],
  fvFull:   [x=>`no room for ${x}. you can have 5 themes of your own, so delete one and try again`,x=>`No room for ${x}. You can have 5 themes of your own, so delete one and try again`],
});
