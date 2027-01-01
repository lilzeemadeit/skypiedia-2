/* Words only the test version shows: [casual, formal], same format as words.js. */
Object.assign(WORDS,{
  tvTag:  ['test version','Test version'],
  tvTitle:['this is the test version','This is the test version'],
  tvAd:   ['for now, everyone means people using the test version. the real site doesn\'t show these yet.','For now, this means people using the test version. The real site doesn\'t show these yet.'],
  tvSub:  ['it started with a copy of your decks and lists. try anything, the real ones never change, signed in or not.','It started with a copy of your decks and lists. Changes here never reach the real ones, signed in or not.'],
  tvOut:  ['you\'re not signed in','You\'re not signed in'],
  tvWhy:  ['signing in here only opens the admin\'s part, themes for everyone.','Signing in here only opens the admin section, themes for everyone.'],
  tvIn:   [n=>`you're signed in as ${n}`,n=>`You're signed in as ${n}`],
  tvAdmin:['admin','Admin'],
  tvSwitch:['switch account','Switch account'],
  tvOutAsk:['this signs you out on the real site too, on this device. your decks stay on this device. sign out?','This also signs you out of the real site on this device. Your decks stay on this device. Sign out?'],
  tvFresh:['copy my real decks again','Copy my real decks again'],
  tvAsk:  ['this puts back a fresh copy, and what you made in the test version goes away. sure?','This replaces everything in the test version with a fresh copy. Continue?'],
  tvYes:  ['yes, fresh copy','Yes, replace it'],
  tvNo:   ['keep what\'s here','Keep what\'s here'],
});
