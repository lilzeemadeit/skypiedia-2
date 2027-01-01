/* Words only the test version shows: [casual, formal], same format as words.js. */
Object.assign(WORDS,{
  tvTag:  ['test version','Test version'],
  tvYou:  ['account','Account'],
  tvTitle:['this is the test version','This is the test version'],
  tvSub:  ['it started with a copy of your decks and lists. try anything, the real ones never change.','It started with a copy of your decks and lists. Changes here never reach the real ones.'],
  tvWhy:  ['signing in here only opens the admin\'s part, themes for everyone. your decks here still stay separate from your account.','Signing in here only opens the admin section, themes for everyone. Decks here stay separate from your account.'],
  tvIn:   [n=>`signed in as ${n}. your decks here still stay separate from your account.`,n=>`Signed in as ${n}. Decks here stay separate from your account.`],
  tvAdmin:[n=>`signed in as ${n}, the admin. themes for everyone are further down. your decks here still stay separate from your account.`,n=>`Signed in as ${n}, the admin. Themes for everyone are further down. Decks here stay separate from your account.`],
  tvAd:   ['for now, everyone means people using the test version. the real site doesn\'t show these yet.','For now, this means people using the test version. The real site doesn\'t show these yet.'],
  tvFresh:['copy my real decks again','Copy my real decks again'],
  tvAsk:  ['this puts back a fresh copy, and what you made in the test version goes away. sure?','This replaces everything in the test version with a fresh copy. Continue?'],
  tvYes:  ['yes, fresh copy','Yes, replace it'],
  tvNo:   ['keep what\'s here','Keep what\'s here'],
});
