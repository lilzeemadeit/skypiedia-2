/* Our own card tags: what a card does, in plain words (Z, 2026-12-09: every tag is searchable, including ones we add later).
   This list is all there is to edit: a tag added here shows up in the search suggestions and works by itself.
   name = what it's called · also = other words people type for it · which cards have it: fx (the engine's "what the card does"
   checks, any of them), or rx (its own check on the card text), and/or cards (card numbers picked by hand).
   Most get their cards from DOES (does_data.js), made by tools/read_effects.cjs, which reads every sentence on every card; fx and rx add to it.
   side = whose cards it's about: 'opp' your opponent's, 'you' your own. The drop-down and advanced search show them under those two headings.
   both = finds either side's; suggested only when you type its whole name, because the ones below say whose.
   find = more words that bring it up in the drop-down. Unlike also, typing one of these never changes what a plain search finds.
   only = DOES alone decides, because the plain check also caught other things (k.o.s a stage, rests don).
   link = the words in a card's text you can tap to find every card with this tag. */
const OURTAGS=[
  {id:'draw',side:'you',name:'draws cards',also:['draw','draws','card draw'],fx:['draw'],link:/draw (?:up to )?\d+ cards?/gi},
  {id:'searcher',side:'you',name:'searcher',also:['search','searches','looks at your deck'],fx:['search'],link:/look at (?:up to )?\d+ cards? from the top of your deck/gi},
  {id:'removal',side:'opp',name:'removal',also:['remove','removes a character'],fx:['ko','bounce'],only:1},
  {id:'ko',side:'opp',name:"k.o.s opponent's character",also:['k.o.s a character','ko','kos','k.o.'],fx:['ko'],only:1,link:/K\.O\. up to \d+/gi},
  {id:'rest',side:'opp',name:"rests opponent's characters",also:['rests their characters','rest','rests'],fx:['rest'],only:1,link:/rest up to \d+(?= of your opponent)/gi},
  {id:'bounce',both:1,name:'returns to hand',also:['bounce','bounces','return to hand'],fx:['bounce']},
  {id:'costdown',both:1,name:'lowers cost',also:['minus cost','cost down'],fx:['costdown']},
  {id:'powerup',side:'you',name:'adds power',also:['power up','boost','plus power'],fx:['powerup']},
  {id:'powerdown',both:1,name:'lowers power',also:['power down','minus power'],fx:['powerdown']},
  {id:'ramp',side:'you',name:'adds don',also:['ramp','don up','adds don!!'],fx:['donadd'],link:/add up to \d+ DON!! cards?/gi},
  {id:'donminus',side:'you',name:'returns don',also:['don minus','minus don'],fx:['donminus']},
  {id:'playhand',side:'you',name:'plays from hand',also:['play from hand'],fx:['playhand']},
  {id:'playtrash',side:'you',name:'plays from trash',also:['play from trash','revive'],fx:['playtrash']},
  {id:'discard',both:1,name:'trashes from hand',also:['discard','discards','trash from hand'],cards:['OP13-079'],fx:['trashhand'],link:/trash \d+ cards? from your hand/gi},
  {id:'life',both:1,name:'uses life cards',also:['life'],fx:['life']},
  {id:'noko',side:'you',name:'protected from k.o.',also:["can't be k.o.'d",'cannot be ko','protected','protects','protection','saves'],fx:['noko'],link:/cannot be K\.O\.['’]d/gi},
  {id:'unblock',side:'you',name:"can't be blocked",also:['cannot be blocked'],fx:['unblock'],rx:/\[Unblockable\]/},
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
  {id:'costdownopp',side:'opp',name:"lowers opponent's cost",find:'reduces minus less decrease character'},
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
  {id:'trashown',side:'you',name:'trashes your own character',find:'sacrifice itself pays'},
  {id:'discardown',side:'you',name:'trashes cards from your hand',cards:['OP13-079'],find:'discards own pays'},
  {id:'lifetrashown',side:'you',name:'trashes your own life',find:'pays loses removes cards'},
  {id:'mill',side:'you',name:'trashes from your deck',also:['trashes from deck','mill','trash from deck'],fx:['trashdeck'],link:/trash \d+ cards? from the top of your deck/gi},
  {id:'stageown',side:'you',name:'trashes or k.o.s your own stage',find:'sacrifice itself kills'},
  {id:'koown',side:'you',name:'k.o.s your own character',find:'sacrifice kills'},
  {id:'bounceown',side:'you',name:'returns your own character to hand',find:'bounces picks up'},
  {id:'bottomown',side:'you',name:'puts your own character under the deck',find:'bottom places returns'},
  {id:'restown',side:'you',name:'rests your own cards',find:'character leader pays'},
  {id:'lifegain',side:'you',name:'adds to your life',find:'gains heals cards'},
  {id:'lifehandown',side:'you',name:'takes your own life into hand',find:'adds pulls puts cards pays'},
  {id:'lifelook',side:'you',name:'looks at life cards',find:'your rearranges order peeks top bottom'},
  {id:'cheaper',side:'you',name:'makes your cards cost less',find:'cheaper reduces lowers minus discount play'},
  {id:'costup',side:'you',name:"raises your character's cost",find:'plus increases gains adds'},
  {id:'powerdownown',side:'you',name:'lowers your own power',find:'reduces minus less leader character'},
  {id:'basepower',side:'you',name:'sets or swaps base power',find:'becomes changes same copies'},
  {id:'playself',side:'you',name:'plays itself from its trigger',find:'free triggers played this card'},
  {id:'playdeck',side:'you',name:'plays from deck',find:'puts out your character'},
  {id:'recover',side:'you',name:'takes a card back from trash',find:'your adds returns hand recovers'},
  {id:'recycle',side:'you',name:'puts your trash back into your deck',find:'returns bottom recycles shuffles own cards'},
  {id:'handdeckown',side:'you',name:'puts your hand back into your deck',find:'returns places bottom top own cards'},
  {id:'peek',side:'you',name:'looks at your deck and puts it in order',find:'rearranges top bottom reorders scry peeks'},
  {id:'ready',side:'you',name:'stands your cards back up',find:'sets active untaps ready refresh attacks twice character'},
  {id:'donready',side:'you',name:'sets your don!! active',find:'untaps ready refresh stands'},
  {id:'dongive',side:'you',name:'gives don!! to your cards',find:'attaches character leader'},
  {id:'hitactive',side:'you',name:'attacks active characters',find:'hits standing untapped'},
  {id:'rushchar',side:'you',name:'attacks characters right away',find:'rush fast same turn',rx:/\[Rush: Character\]/},
  {id:'redirect',side:'you',name:'changes the attack target',find:'redirects moves new'},
  {id:'counterup',side:'you',name:'raises counter',find:'plus gives increases adds',rx:/without a Counter|ha(?:ve|s) a \+\d+ Counter|The counter of all/},
];
/* does this card have the tag? w: only by its effect ('eff') or only by its trigger ('trg') */
OURTAGS.sets={};
OURTAGS.hit=(E,o,c,w)=>{const d=DOES[o.id],s=d&&(OURTAGS.sets[o.id]=OURTAGS.sets[o.id]||{e:new Set(d.e.split(' ')),t:new Set(d.t.split(' '))});
  return !!(!w&&(o.cards||[]).includes(c.id)||s&&(w!=='trg'&&s.e.has(c.id)||w!=='eff'&&s.t.has(c.id))||!(s&&o.only)&&((o.fx||[]).some(v=>E.termTest({k:'fx',v,w},c))||o.rx&&o.rx.test(w==='eff'?c.text:w==='trg'?c.trig:c.text+' '+c.trig)))};
