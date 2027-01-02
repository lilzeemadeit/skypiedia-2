/* Words for the shared search bar and its drop-down. Same format as words.js: [casual, formal]. */
Object.assign(WORDS,{
  sbPh:       ['name, number, type, effect…','Name, number, type, effect…'],
  sbMore:     ['add more…','Add more…'],
  sbLeadPh:   ['leader name or number…','Leader name or number…'],
  sbClear:    ['clear the search','Clear the search'],
  sbCards:    [n=>`${nice(n)} ${n===1?'card':'cards'}`,n=>`${nice(n)} ${n===1?'card':'cards'}`],
  sbLeads:    [n=>`${nice(n)} ${n===1?'leader':'leaders'}`,n=>`${nice(n)} ${n===1?'leader':'leaders'}`],
  sbNothing:  [(q,f)=>`nothing fits “${q}”${f?' with these filters on':''}`,(q,f)=>`Nothing fits “${q}”${f?' with these filters on':''}`],
  sbMeant:    ['did you mean','Did you mean'],
  sbInstead:  [w=>`search ${w} instead`,w=>`Search ${w} instead`],
  sbAny:      [q=>`any “${q}”`,q=>`Any “${q}”`],
  // the headings in the drop-down
  shType:['type','Type'], shName:['card name','Card name'], shAbility:['ability','Ability'], shDoes:['what it does','What it does'], shDoesOpp:["effects on opponent's side","Effects on opponent's side"], shDoesYou:['effects on your side','Effects on your side'], shDoesAny:['effects on either side, or both','Effects on either side, or both'],
  // the small headings under those, in advanced search
  zc:['Character, Leader, Stage','Character, Leader, Stage'], zp:['Cost, power, Counter','Cost, power, Counter'], zh:['Hand, deck, trash','Hand, deck, trash'], zl:['Life','Life'], zd:['DON!!','DON!!'], zr:['Other','Other'],
  // whose turn an effect works on
  sbTurn:['whose turn it works on','Whose turn it works on'], trnAny:['any turn','Any turn'], trnYours:['your turn','Your turn'], trnTheirs:["opponent's turn","Opponent's turn"],
  onYours:[x=>`${x}, on your turn`,x=>`${x}, on your turn`], onTheirs:[x=>`${x}, on opponent's turn`,x=>`${x}, on opponent's turn`],
  shColor:['color','Color'],
  shKind:['kind of card','Kind of card'], shNumber:['cost, power, counter','Cost, power, counter'], shId:['card number','Card number'], shSet:['set','Set'],
  shAttr:['attribute','Attribute'], shRar:['rarity','Rarity'], shBlock:['block number','Block number'], shLegal:['legal or not','Legality'], shMine:['your tag','Your tag'], shText:['in the card text','In the card text'],
  // when nothing is found: why, and how to see them
  whyLeader:  [n=>`${plural(n,'card fits','cards fit')}, but only as a leader. leaders can't be added here.`,n=>`${plural(n,'card fits','cards fit')}, but only as a Leader. Leaders can't be added here.`],
  otherRule:  [n=>`can't go in · ${plural(n,'deck','decks')}`,n=>`Can't go in (${n})`],
  otherRuleWhy:['their leader has other colors, or a rule against it','Their Leader has other colors, or a rule against it'],
  numberIs:   [x=>`number ${x}`,x=>`Number ${x}`],
  noPic:      ['no picture yet','No picture yet'],
  whyFits:    [n=>`${plural(n,'card fits','cards fit')}, but this deck's leader can't hold ${n===1?'it':'them'}.`,n=>`${plural(n,'card fits','cards fit')}, but this Leader can't hold ${n===1?'it':'them'}.`],
  whyLegal:   [n=>`${plural(n,"card fits, but it isn't","cards fit, but they aren't")} legal right now.`,n=>`${plural(n,"card fits, but it isn't","cards fit, but they aren't")} legal right now.`],
  whyColor:   [n=>`${plural(n,'card fits','cards fit')} in other colors.`,n=>`${plural(n,'card fits','cards fit')} in other colors.`],
  whyCost:    [n=>`${plural(n,'card fits','cards fit')} at another cost.`,n=>`${plural(n,'card fits','cards fit')} at another cost.`],
  whyAlone:   ['no card has all of these together. on their own:','No card has all of these together. On their own:'],
  fixLegal:   ['show all cards','Show all cards'], fixColor:['take off the color','Remove the color'], fixCost:['take off the cost','Remove the cost'],
  whyFit:     [n=>`${plural(n,'card fits','cards fit')}, but nothing on ${n===1?'it works':'them works'} with your leader.`,n=>`${plural(n,'card fits','cards fit')}, but nothing on ${n===1?'it works':'them works'} with your Leader.`],
  fixFit:     ['show them anyway','Show them anyway'],
  // cards whose effects need another leader
  fitHide:    ["hide cards that can't work with your leader","Hide cards that can't work with your Leader"],
  lockAll:    [x=>`only works with a leader that's ${x}`,x=>`Only works with a Leader that's ${x}`],
  lockPart:   [x=>`one part needs a leader that's ${x}`,x=>`One part needs a Leader that's ${x}`],
  lockOr:     [' or ',' or '],
  whyKind:    [n=>`${plural(n,'card fits','cards fit')}, but not of the card types you ticked.`,n=>`${plural(n,'card fits','cards fit')}, but not of the card types selected.`],
  fixKind:    ['show every card type','Show every card type'],
  // card types to tick on and off
  kinds:      ['card types','Card types'], kindNo:[x=>`no ${x}`,x=>`No ${x}`], kindSome:[(a,b)=>`${a} of ${b} types`,(a,b)=>`${a} of ${b} types`],
  kdCharacter:['characters','Characters'], kdEvent:['events','Events'], kdStage:['stages','Stages'], kdLeader:['leaders','Leaders'],
  // how cards are laid out
  sortedBy:   ['sorted by','Sorted by'], galSize:['size of the pictures','Picture size'], galg2:['large pictures','Large pictures'], galg3:['medium pictures','Medium pictures'], galg4:['small pictures','Small pictures'], galglist:['list','List'],
  advanced:   ['advanced','Advanced'], advancedTitle:['advanced search','Advanced search'],
});
const nice=n=>Number(n).toLocaleString('en-US');
