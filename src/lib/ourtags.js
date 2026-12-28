/* Our own card tags: what a card does, in plain words (Z, 2026-12-09: every tag is searchable, including ones we add later).
   This list is all there is to edit: a tag added here shows up in the search suggestions and works by itself.
   name = what it's called · also = other words people type for it · which cards have it: fx (the engine's "what the card does"
   checks, any of them), or rx (its own check on the card text), and/or cards (card numbers picked by hand).
   link = the words in a card's text you can tap to find every card with this tag. */
const OURTAGS=[
  {id:'draw',name:'draws cards',also:['draw','draws','card draw'],fx:['draw'],link:/draw (?:up to )?\d+ cards?/gi},
  {id:'searcher',name:'searcher',also:['search','searches','looks at your deck'],fx:['search'],link:/look at (?:up to )?\d+ cards? from the top of your deck/gi},
  {id:'removal',name:'removal',also:['remove','removes a character'],fx:['ko','bounce'],rx:/place up to \d+ .{0,90}at the bottom of the owner/i},
  {id:'ko',name:'k.o.s a character',also:['ko','kos','k.o.'],fx:['ko'],link:/K\.O\. up to \d+/gi},
  {id:'rest',name:'rests their characters',also:['rest','rests'],fx:['rest'],link:/rest up to \d+(?= of your opponent)/gi},
  {id:'bounce',name:'returns to hand',also:['bounce','bounces','return to hand'],fx:['bounce']},
  {id:'costdown',name:'lowers cost',also:['minus cost','cost down'],fx:['costdown']},
  {id:'powerup',name:'adds power',also:['power up','boost','plus power'],fx:['powerup']},
  {id:'powerdown',name:'lowers power',also:['power down','minus power'],fx:['powerdown']},
  {id:'ramp',name:'adds don',also:['ramp','don up','adds don!!'],fx:['donadd'],link:/add up to \d+ DON!! cards?/gi},
  {id:'donminus',name:'returns don',also:['don minus','minus don'],fx:['donminus']},
  {id:'playhand',name:'plays from hand',also:['play from hand'],fx:['playhand']},
  {id:'playtrash',name:'plays from trash',also:['play from trash','revive'],fx:['playtrash']},
  {id:'discard',name:'trashes from hand',also:['discard','discards','trash from hand'],fx:['trashhand'],link:/trash \d+ cards? from your hand/gi},
  {id:'mill',name:'trashes from deck',also:['mill','trash from deck'],fx:['trashdeck'],link:/trash \d+ cards? from the top of your deck/gi},
  {id:'life',name:'uses life cards',also:['life'],fx:['life']},
  {id:'noko',name:"can't be k.o.'d",also:['cannot be ko','protected'],fx:['noko'],link:/cannot be K\.O\.['’]d/gi},
  {id:'unblock',name:"can't be blocked",also:['cannot be blocked'],fx:['unblock']},
  {id:'unlimited',name:'any number in a deck',also:['unlimited','no copy limit'],fx:['unlimited']},
];
