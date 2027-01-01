/* Our own card tags: what a card does, in plain words (Z, 2026-12-09: every tag is searchable, including ones we add later).
   This list is all there is to edit: a tag added here shows up in the search suggestions and works by itself.
   name = what it's called · also = other words people type for it · which cards have it: fx (the engine's "what the card does"
   checks, any of them), or rx (its own check on the card text), and/or cards (card numbers picked by hand).
   Most get their cards from DOES (does_data.js), made by tools/read_effects.cjs, which reads every sentence on every card; fx and rx add to it.
   side = whose cards it's about: 'opp' your opponent's, 'you' your own, 'any' when you pick a card on either side (or it hits both). The drop-down
   and advanced search show them under those headings. A card that lets you pick either side is in all three.
   both = an older one that doesn't say whose. Never offered, still understood when typed or saved; say = what it's called then.
   find = more words that bring it up in the drop-down. Unlike also, typing one of these never changes what a plain search finds.
   only = DOES alone decides, because the plain check also caught other things (k.o.s a stage, rests don).
   link = the words in a card's text you can tap to find every card with this tag. */
const OURTAGS=[
  {id:'draw',side:'you',name:'draws cards',also:['draw','draws','card draw'],fx:['draw'],link:/draw (?:up to )?\d+ cards?/gi},
  {id:'searcher',side:'you',name:'searcher',also:['search','searches','looks at your deck'],fx:['search'],link:/look at (?:up to )?\d+ cards? from the top of your deck/gi},
  {id:'removal',side:'opp',name:"removes opponent's character",also:['removal','remove','removes a character'],fx:['ko','bounce'],only:1},
  {id:'ko',side:'opp',name:"k.o.s opponent's character",also:['k.o.s a character','ko','kos','k.o.'],fx:['ko'],only:1,link:/K\.O\. up to \d+/gi},
  {id:'rest',side:'opp',name:"rests opponent's characters",also:['rests their characters','rest','rests'],fx:['rest'],only:1,link:/rest up to \d+(?= of your opponent)/gi},
  {id:'bounce',both:1,say:'returns to hand, either side',name:'returns to hand',also:['bounce','bounces','return to hand'],fx:['bounce']},
  {id:'costdown',both:1,say:'lowers cost, either side',name:'lowers cost',also:['minus cost','cost down'],fx:['costdown']},
  {id:'powerup',side:'you',name:'raises your power',also:['adds power','power up','boost','plus power'],fx:['powerup']},
  {id:'powerdown',both:1,say:'lowers power, either side',name:'lowers power',also:['power down','minus power'],fx:['powerdown']},
  {id:'ramp',side:'you',name:'adds don!! to your field',also:['adds don','ramp','don up','adds don!!'],fx:['donadd'],link:/add up to \d+ DON!! cards?/gi},
  {id:'donminus',side:'you',name:'returns your own don!!',also:['returns don','don minus','minus don'],fx:['donminus']},
  {id:'playhand',side:'you',name:'plays a card from your hand',also:['plays from hand','play from hand'],fx:['playhand']},
  {id:'playtrash',side:'you',name:'plays a card from your trash',also:['plays from trash','play from trash','revive'],fx:['playtrash']},
  {id:'discard',both:1,say:'trashes from hand, either side',name:'trashes from hand',also:['discard','discards','trash from hand'],cards:['OP13-079'],fx:['trashhand']},
  {id:'life',both:1,say:'uses life cards, either side',name:'uses life cards',also:['life'],fx:['life']},
  {id:'noko',side:'you',name:'protects your own characters',also:['protected from k.o.',"can't be k.o.'d",'cannot be ko','protected','protects','protection','saves'],fx:['noko'],link:/cannot be K\.O\.['’]d/gi},
  {id:'unblock',turn:'y',side:'you',name:"your attack can't be blocked",also:["can't be blocked",'cannot be blocked'],fx:['unblock'],rx:/\[Unblockable\]/},
  {id:'unlimited',side:'you',name:'any number in a deck',also:['unlimited','no copy limit'],fx:['unlimited']},
  /* whose card and what it is, one by one (Z, 2027-01-01: "if i type in trash i want it to show me: trash opponent's character, trash your character, trash opponent's life") */
  {id:'trashopp',side:'opp',name:"trashes opponent's character",find:'outright'},
  {id:'lifetrashopp',side:'opp',name:"trashes opponent's life",find:'hits take remove burn cards'},
  {id:'discardopp',side:'opp',name:"trashes cards from opponent's hand",find:'discards makes them'},
  {id:'bounceopp',side:'opp',name:"returns opponent's character to hand",find:'bounces sends back'},
  {id:'bottomopp',side:'opp',name:"puts opponent's character under the deck",find:'bottom places returns'},
  {id:'tolifeopp',side:'opp',name:"puts opponent's character into life",find:'places adds cards'},
  {id:'lifehandopp',side:'opp',name:"puts opponent's life into their hand",find:'hits takes adds removes cards'},
  {id:'damage',side:'opp',name:'deals damage with an effect',find:"opponent hits life burn"},
  {id:'costdownopp',side:'opp',name:"lowers cost of opponent's characters",find:'reduces minus less decrease character'},
  {id:'powerdownopp',side:'opp',name:"lowers opponent's power",find:'reduces minus less decrease weakens character'},
  {id:'freeze',side:'opp',name:"keeps opponent's cards rested",find:'freeze stays locks stun refresh active character'},
  {id:'noattack',side:'opp',name:"stops opponent's character attacking",find:"cannot can't attacks locks"},
  {id:'norest',side:'opp',name:"keeps opponent's character from resting",find:"cannot can't be rested locks stops blocking attacking"},
  {id:'noblock',side:'opp',name:'stops opponent blocking',find:"cannot can't activate blockers"},
  {id:'negate',side:'opp',name:"cancels opponent's effects",find:'negates silence turns off character'},
  {id:'stageopp',side:'opp',name:"removes opponent's stage",find:'k.o.s returns bounces destroys'},
  {id:'donopp',side:'opp',name:"rests or returns opponent's don!!",find:'locks minus'},
  {id:'dongiveopp',side:'opp',name:"gives don!! to opponent's character",find:'attaches puts'},
  {id:'handdeckopp',side:'opp',name:"puts opponent's hand into their deck",find:'returns places bottom cards'},
  {id:'trashdeckopp',side:'opp',name:"puts opponent's trash into their deck",find:'returns places bottom cards'},
  {id:'lookopp',side:'opp',name:"looks at opponent's hand or deck",find:'reveals sees peeks cards'},
  {id:'basepoweropp',side:'opp',name:"sets opponent's base power",find:'swaps changes becomes'},
  {id:'lifelookopp',side:'opp',name:"looks at opponent's life",find:'rearranges order peeks cards'},
  {id:'giveopp',side:'opp',name:'gives opponent a card or don!!',find:'lets draws plays adds drawback'},

  {id:'trashown',side:'you',name:'trashes your own character',find:'sacrifice itself pays'},
  {id:'discardown',side:'you',name:'trashes cards from your hand',cards:['OP13-079'],link:/trash \d+ cards? from your hand/gi,find:'discards own pays'},
  {id:'lifetrashown',side:'you',name:'trashes your own life',find:'pays loses removes cards'},
  {id:'mill',side:'you',name:'trashes from your deck',also:['trashes from deck','mill','trash from deck'],fx:['trashdeck'],link:/trash \d+ cards? from the top of your deck/gi},
  {id:'stageown',side:'you',name:'trashes or k.o.s your own stage',find:'sacrifice itself kills'},
  {id:'koown',side:'you',name:'k.o.s your own character',find:'sacrifice kills'},
  {id:'bounceown',side:'you',name:'returns your own character to hand',find:'bounces picks up'},
  {id:'bottomown',side:'you',name:'puts your own character under the deck',find:'bottom places returns'},
  {id:'restown',side:'you',name:'rests your own cards',find:'character leader pays'},
  {id:'lifegain',side:'you',name:'adds to your life',find:'gains heals cards'},
  {id:'tolifeown',side:'you',name:'puts your own character into life',find:'places adds cards gains'},
  {id:'lifehandown',side:'you',name:'takes your own life into hand',find:'adds pulls puts cards pays'},
  {id:'lifelook',side:'you',name:'looks at your own life',find:'your rearranges order peeks top bottom'},
  {id:'cheaper',side:'you',name:'costs you less to play',find:'cheaper reduces lowers minus discount play'},
  {id:'costup',side:'you',name:'raises cost of your characters',find:'plus increases gains adds'},
  {id:'powerdownown',side:'you',name:'lowers your own power',find:'reduces minus less leader character'},
  {id:'basepower',side:'you',name:'sets your own base power',find:'becomes changes same copies'},
  {id:'playself',side:'you',name:'plays itself from its trigger',find:'free triggers played this card'},
  {id:'playdeck',side:'you',name:'plays a card from your deck',find:'puts out your character'},
  {id:'playlife',side:'you',name:'plays a card from your life',find:'puts out character'},
  {id:'useevent',side:'you',name:'uses an event without playing it',find:'activates from your hand trash free main effect'},
  {id:'lifeflip',side:'you',name:'turns your life face-up or face-down',find:'flips cards over'},
  {id:'win',side:'you',name:'wins you the game',find:'deck instead of losing'},
  {id:'extraturn',side:'you',name:'gives you an extra turn',find:'takes another'},
  {id:'recover',side:'you',name:'takes a card back from your trash',find:'your adds returns hand recovers'},
  {id:'recycle',side:'you',name:'puts your trash back into your deck',find:'returns bottom recycles shuffles own cards'},
  {id:'handdeckown',side:'you',name:'puts your hand back into your deck',find:'returns places bottom top own cards'},
  {id:'peek',side:'you',name:'looks at your deck and puts it in order',find:'rearranges top bottom reorders scry peeks'},
  {id:'ready',side:'you',name:'stands your cards back up',find:'sets active untaps ready refresh attacks twice character'},
  {id:'donready',side:'you',name:'sets your don!! active',find:'untaps ready refresh stands'},
  {id:'restdonown',side:'you',name:'rests your own don!!',find:'pays uses spends cost'},
  {id:'dongive',side:'you',name:'gives don!! to your cards',find:'attaches character leader'},
  {id:'hitactive',side:'you',name:'attacks active characters',find:'hits standing untapped'},
  {id:'rushchar',turn:'y',side:'you',name:'attacks characters right away',find:'rush fast same turn',rx:/\[Rush: Character\]/},
  {id:'redirect',side:'you',name:'changes the attack target',find:'redirects moves new'},
  {id:'counterup',turn:'o',side:'you',name:'raises counter',find:'plus gives increases adds',rx:/without a Counter|ha(?:ve|s) a \+\d+ Counter|The counter of all/},
  {id:'selflimit',side:'you',name:"has a drawback: something you can't do",find:"cannot can't play attack stops limits"},
  {id:'chooseone',side:'you',name:'lets you choose one of its effects',find:'pick option either or'},

  {id:'koany',side:'any',name:"k.o.s a character, either side",find:'your opponent pick choose'},
  {id:'bounceany',side:'any',name:"returns a character to hand, either side",find:'bounces your opponent pick choose'},
  {id:'bottomany',side:'any',name:"puts a character under the deck, either side",find:'bottom your opponent pick choose'},
  {id:'tolifeany',side:'any',name:"puts a character into life, either side",find:'your opponent pick choose'},
  {id:'lifelookany',side:'any',name:"looks at life, either side",find:'your opponent pick choose cards'},
  {id:'stageany',side:'any',name:"removes a stage, either side",find:'returns bounces your opponent pick choose'},
  {id:'powerany',side:'any',name:"raises or lowers power, either side",find:'your opponent pick choose reduces'},
  {id:'bothsides',side:'any',name:'hits both sides at once',find:'k.o.s trashes returns bounces all every characters life your opponent wipes'},
];
/* does this card have the tag? w: only by its effect ('eff') or only by its trigger ('trg') · at: only where it works on your turn ('y') or on your
   opponent's ('o'). A trigger is always your opponent's turn. turn = the same for a tag with its own check; without one it counts as both. */
OURTAGS.sets={};
OURTAGS.hit=(E,o,c,w,at)=>{const d=DOES[o.id],S=k=>new Set(d[k].split(' ')),s=d&&(OURTAGS.sets[o.id]=OURTAGS.sets[o.id]||{e:S('e'),t:S('t'),o:S('o'),x:S('x')}),i=c.id;
  if(s&&(w!=='trg'&&s.e.has(i)&&(!at||(at==='o'?s.o.has(i):!s.x.has(i)))||w!=='eff'&&at!=='y'&&s.t.has(i)))return true;
  if(at&&(s&&(s.e.has(i)||s.t.has(i))||o.turn&&o.turn!==at))return false;
  return !!(!w&&(o.cards||[]).includes(i)||!(s&&o.only)&&((o.fx||[]).some(v=>E.termTest({k:'fx',v,w},c))||o.rx&&o.rx.test(w==='eff'?c.text:w==='trg'?c.trig:c.text+' '+c.trig)))};
