/* Words for pair bans (lib/pairban.js). [casual, formal] */
Object.assign(WORDS,{
  pairOr:     ['or','or'],
  pairInDeck: [(a,b)=>`pair ban: ${a} and ${b} can't be in the same deck`,(a,b)=>`Pair ban: ${a} and ${b} are not allowed in the same deck`],
});
