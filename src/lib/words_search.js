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
  scMix:      ['mix','Combine'],
  // what kind of thing a suggestion is
  kColor:['color','Color'], kHas:['ability','Ability'], kCard:['card','Card'], kOur:['what it does','What it does'], kType:['type','Type'],
  kAttr:['attribute','Attribute'], kStatus:['legality','Legality'], kName:['name','Name'], kText:['in the text','In the text'], kMine:['your tag','Your tag'],
});
/* card words (types, colors, abilities): lower case in the casual style, as printed in the formal one */
const lc=s=>((store.get().settings||{}).wording==='formal')?String(s):String(s).toLowerCase();
