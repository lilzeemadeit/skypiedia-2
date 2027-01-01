/* Our own card tags: what a card does, in plain words (Z, 2026-12-09: every tag is searchable, including ones we add later).
   This list is all there is to edit: a tag added here shows up in the search suggestions and works by itself.
   name = what it's called · also = other words people type for it · which cards have it: fx (the engine's "what the card does"
   checks, any of them), or rx (its own check on the card text), and/or cards (card numbers picked by hand).
   Most get their cards from DOES (does_data.js), made by tools/read_effects.cjs, which reads every sentence on every card; fx and rx add to it.
   only = DOES alone decides, because the plain check also caught other things (k.o.s a stage, rests don).
   link = the words in a card's text you can tap to find every card with this tag. */
const OURTAGS=[
  {id:'draw',name:'draws cards',also:['draw','draws','card draw'],fx:['draw'],link:/draw (?:up to )?\d+ cards?/gi},
  {id:'searcher',name:'searcher',also:['search','searches','looks at your deck'],fx:['search'],link:/look at (?:up to )?\d+ cards? from the top of your deck/gi},
  {id:'removal',name:'removal',also:['remove','removes a character'],fx:['ko','bounce'],only:1},
  {id:'ko',name:'k.o.s a character',also:['ko','kos','k.o.'],fx:['ko'],only:1,link:/K\.O\. up to \d+/gi},
  {id:'rest',name:'rests their characters',also:['rest','rests'],fx:['rest'],only:1,link:/rest up to \d+(?= of your opponent)/gi},
  {id:'bounce',name:'returns to hand',also:['bounce','bounces','return to hand'],fx:['bounce']},
  {id:'costdown',name:'lowers cost',also:['minus cost','cost down'],fx:['costdown']},
  {id:'powerup',name:'adds power',also:['power up','boost','plus power'],fx:['powerup']},
  {id:'powerdown',name:'lowers power',also:['power down','minus power'],fx:['powerdown']},
  {id:'ramp',name:'adds don',also:['ramp','don up','adds don!!'],fx:['donadd'],link:/add up to \d+ DON!! cards?/gi},
  {id:'donminus',name:'returns don',also:['don minus','minus don'],fx:['donminus']},
  {id:'playhand',name:'plays from hand',also:['play from hand'],fx:['playhand']},
  {id:'playtrash',name:'plays from trash',also:['play from trash','revive'],fx:['playtrash']},
  {id:'discard',name:'trashes from hand',also:['discard','discards','trash from hand'],cards:['OP13-079'],fx:['trashhand'],link:/trash \d+ cards? from your hand/gi},
  {id:'mill',name:'trashes from deck',also:['mill','trash from deck'],fx:['trashdeck'],link:/trash \d+ cards? from the top of your deck/gi},
  {id:'life',name:'uses life cards',also:['life'],fx:['life']},
  {id:'noko',name:'protected from k.o.',also:["can't be k.o.'d",'cannot be ko','protected','protects','protection','saves'],fx:['noko'],link:/cannot be K\.O\.['’]d/gi},
  {id:'unblock',name:"can't be blocked",also:['cannot be blocked'],fx:['unblock'],rx:/\[Unblockable\]/},
  {id:'unlimited',name:'any number in a deck',also:['unlimited','no copy limit'],fx:['unlimited']},
];
/* does this card have the tag? w: only by its effect ('eff') or only by its trigger ('trg') */
OURTAGS.sets={};
OURTAGS.hit=(E,o,c,w)=>{const d=DOES[o.id],s=d&&(OURTAGS.sets[o.id]=OURTAGS.sets[o.id]||{e:new Set(d.e.split(' ')),t:new Set(d.t.split(' '))});
  return !!(!w&&(o.cards||[]).includes(c.id)||s&&(w!=='trg'&&s.e.has(c.id)||w!=='eff'&&s.t.has(c.id))||!(s&&o.only)&&((o.fx||[]).some(v=>E.termTest({k:'fx',v,w},c))||o.rx&&o.rx.test(w==='eff'?c.text:w==='trg'?c.trig:c.text+' '+c.trig)))};
