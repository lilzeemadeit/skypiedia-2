/* Our own card tags: what a card does, in the game's own words.
   Z, 2027-01-02: written for players, in exact game terms, never casual or a vague bucket. One effect = its own line;
   a tag that covers several effects lists every one of them in parts, with commas.
   This list is all there is to edit: a tag added here shows up in the search suggestions and works by itself.
   name = what it's called · parts = the effects it covers, shown small beside the name · also = other words people type for it (the name it
   had before is one of them) · which cards have it: fx (the engine's "what the card does" checks, any of them), or rx (its own check on the
   card text), and/or cards (card numbers picked by hand).
   Most get their cards from DOES (does_data.js), made by tools/read_effects.cjs, which reads every sentence on every card; fx and rx add to it.
   side = whose cards it's about: 'opp' your opponent's, 'you' your own, 'any' when you pick a card on either side (or it hits both). The drop-down
   and advanced search show them under those headings. A card that lets you pick either side is in all three.
   z = which small heading it's under in advanced search: c characters, leader, stage · p cost and power · h hand, deck, trash · l life · d don · r other.
   Keep the tags of one side and one z together; the list is shown in this order.
   both = an older one that doesn't say whose. Never offered, still understood when typed or saved; say = what it's called then.
   find = more words that bring it up in the drop-down. Unlike also, typing one of these never changes what a plain search finds.
   only = DOES alone decides, because the plain check also caught other things (k.o.s a stage, rests don).
   link = the words in a card's text you can tap to find every card with this tag. */
const OURTAGS=[
  /* your opponent's side */
  {id:'removal',side:'opp',z:'c',name:"Remove opponent's Character",parts:'K.O., return to hand, place at bottom of deck, trash, add to Life',also:['removal','remove','removes a character',"removes opponent's character"],fx:['ko','bounce'],only:1},
  {id:'ko',side:'opp',z:'c',name:"K.O. opponent's Character",also:['k.o.s a character','ko','kos','k.o.',"k.o.s opponent's character"],fx:['ko'],only:1,link:/K\.O\. up to \d+/gi},
  {id:'bounceopp',side:'opp',z:'c',name:"Return opponent's Character to hand",also:["returns opponent's character to hand"],find:'bounces sends back'},
  {id:'bottomopp',side:'opp',z:'c',name:"Place opponent's Character at bottom of deck",also:["puts opponent's character under the deck"],find:'returns'},
  {id:'trashopp',side:'opp',z:'c',name:"Trash opponent's Character",also:["trashes opponent's character"],find:'outright'},
  {id:'tolifeopp',side:'opp',z:'c',name:"Add opponent's Character to Life",also:["puts opponent's character into life"],find:'places cards'},
  {id:'rest',side:'opp',z:'c',name:"Rest opponent's Character",also:['rests their characters','rest','rests',"rests opponent's characters"],fx:['rest'],only:1,link:/rest up to \d+(?= of your opponent)/gi},
  {id:'restleadopp',side:'opp',z:'c',name:"Rest opponent's Leader",find:'rests taps'},
  {id:'freeze',side:'opp',z:'c',name:"Opponent's Character doesn't become active in Refresh Phase",also:['freeze',"keeps opponent's cards rested"],find:'stays locks stun'},
  {id:'freezelead',side:'opp',z:'c',name:"Opponent's Leader doesn't become active in Refresh Phase",find:'freeze stays rested locks stun keeps'},
  {id:'noattack',side:'opp',z:'c',name:"Opponent's Character can't attack",also:["stops opponent's character attacking"],find:'cannot attacks locks'},
  {id:'norest',side:'opp',z:'c',name:"Opponent's Character can't be rested",also:["keeps opponent's character from resting"],find:'cannot locks stops blocking attacking'},
  {id:'noblock',side:'opp',z:'c',name:"Opponent can't activate [Blocker]",also:['stops opponent blocking'],find:'cannot blockers'},
  {id:'negate',side:'opp',z:'c',name:"Negate opponent's effects",parts:'Leader, Character, [On Play]',also:["cancels opponent's effects"],find:'silence turns off'},
  {id:'stageopp',side:'opp',z:'c',name:"K.O. opponent's Stage",also:["removes opponent's stage"],find:'destroys'},
  {id:'costdownopp',side:'opp',z:'p',name:"Give opponent's Character −cost",also:["lowers cost of opponent's characters"],find:'reduces minus less decrease'},
  {id:'powerdownopp',side:'opp',z:'p',name:"Give opponent's Leader or Character −power",also:["lowers opponent's power"],find:'reduces minus less decrease weakens'},
  {id:'basepoweropp',side:'opp',z:'p',name:"Change base power of opponent's Character",also:["sets opponent's base power"],find:'swaps becomes'},
  {id:'discardopp',side:'opp',z:'h',name:"Trash cards from opponent's hand",also:["trashes cards from opponent's hand"],find:'discards makes them'},
  {id:'handdeckopp',side:'opp',z:'h',name:"Place cards from opponent's hand in their deck",also:["puts opponent's hand into their deck"],find:'returns bottom shuffles'},
  {id:'trashdeckopp',side:'opp',z:'h',name:"Place cards from opponent's trash at bottom of their deck",also:["puts opponent's trash into their deck"],find:'returns'},
  {id:'lookopp',side:'opp',z:'h',name:"Reveal cards in opponent's hand",find:'looks sees peeks'},
  {id:'lookdeckopp',side:'opp',z:'h',name:"Reveal top card of opponent's deck",find:'looks sees peeks'},
  {id:'drawopp',side:'opp',z:'h',name:'Opponent draws cards',find:'gives lets'},
  {id:'playopp',side:'opp',z:'h',name:'Opponent plays a Character from hand',find:'gives lets'},
  {id:'lifetrashopp',side:'opp',z:'l',name:"Trash opponent's Life card",also:["trashes opponent's life"],find:'hits take remove burn'},
  {id:'lifehandopp',side:'opp',z:'l',name:"Add opponent's Life card to their hand",also:["puts opponent's life into their hand"],find:'hits takes removes'},
  {id:'damage',side:'opp',z:'l',name:'Deal damage to opponent by effect',also:['deals damage with an effect'],find:'hits life burn'},
  {id:'lifelookopp',side:'opp',z:'l',name:"Look at opponent's Life cards",also:["looks at opponent's life"],find:'rearranges order peeks'},
  {id:'donopp',side:'opp',z:'d',name:"Rest opponent's DON!!",find:'rests locks'},
  {id:'donlossopp',side:'opp',z:'d',name:"Return opponent's DON!! to DON!! deck",find:'minus loses'},
  {id:'freezedon',side:'opp',z:'d',name:"Opponent's DON!! doesn't become active in Refresh Phase",find:'freeze stays rested locks keeps'},
  {id:'dongiveopp',side:'opp',z:'d',name:"Give opponent's DON!! to their Character",also:["gives don!! to opponent's character"],find:'attaches'},
  {id:'donaddopp',side:'opp',z:'d',name:'Opponent adds DON!! from DON!! deck',find:'gives ramp lets'},

  /* your side */
  {id:'noko',side:'you',z:'c',name:'Protect your Character',parts:"can't be K.O.'d, can't be removed, trash or pay something instead",also:['protected from k.o.','protected','protects','protection','saves','protects your own characters'],fx:['noko'],link:/cannot be K\.O\.['’]d/gi},
  {id:'nokobattle',side:'you',z:'c',name:"Your Character can't be K.O.'d in battle",find:'cannot protects'},
  {id:'nokoeffect',side:'you',z:'c',name:"Your Character can't be K.O.'d by effects",find:'cannot protects'},
  {id:'noremove',side:'you',z:'c',name:"Your Character can't be removed from the field",find:'cannot protects leaves'},
  {id:'save',side:'you',z:'c',name:"Your Character would be K.O.'d or removed: do something else instead",find:'replacement protects saves leaves'},
  {id:'norestown',side:'you',z:'c',name:"Your Character can't be rested",find:'cannot protects effects'},
  {id:'ready',side:'you',z:'c',name:'Set your Character as active',also:['stands your cards back up'],find:'untaps ready refresh attacks twice'},
  {id:'readylead',side:'you',z:'c',name:'Set your Leader as active',find:'untaps ready refresh stands attacks twice'},
  {id:'readystage',side:'you',z:'c',name:'Set your Stage as active',find:'untaps ready refresh stands'},
  {id:'restown',side:'you',z:'c',name:'Rest your Character',also:['rests your own cards'],find:'pays itself'},
  {id:'restleadown',side:'you',z:'c',name:'Rest your Leader',find:'pays'},
  {id:'reststageown',side:'you',z:'c',name:'Rest your Stage',find:'pays'},
  {id:'koown',side:'you',z:'c',name:'K.O. your Character',also:['k.o.s your own character'],find:'sacrifice kills'},
  {id:'trashown',side:'you',z:'c',name:'Trash your Character',also:['trashes your own character'],find:'sacrifice itself pays'},
  {id:'bounceown',side:'you',z:'c',name:'Return your Character to hand',also:['returns your own character to hand'],find:'bounces picks up'},
  {id:'bottomown',side:'you',z:'c',name:'Place your Character at bottom of deck',also:['puts your own character under the deck'],find:'returns'},
  {id:'stageown',side:'you',z:'c',name:'Trash your Stage',find:'sacrifice itself'},
  {id:'kostageown',side:'you',z:'c',name:'K.O. your Stage',find:'sacrifice'},
  {id:'stagedeckown',side:'you',z:'c',name:'Place your Stage at bottom of deck',find:'returns'},
  {id:'unblock',side:'you',z:'c',name:"Your attack can't be blocked",parts:'[Unblockable]',also:["can't be blocked",'cannot be blocked'],turn:'y',fx:['unblock'],rx:/\[Unblockable\]/},
  {id:'hitactive',side:'you',z:'c',name:'Can attack active Characters',also:['attacks active characters'],find:'hits standing untapped'},
  {id:'rushchar',side:'you',z:'c',name:'[Rush: Character]: attack Characters on the turn played',also:['attacks characters right away'],turn:'y',rx:/\[Rush: Character\]/,find:'fast same'},
  {id:'redirect',side:'you',z:'c',name:'Change the attack target',also:['changes the attack target'],find:'redirects moves new'},
  {id:'powerup',side:'you',z:'p',name:'Give your Leader or Character +power',also:['adds power','power up','boost','plus power','raises your power'],fx:['powerup']},
  {id:'powerdownown',side:'you',z:'p',name:'Give your Leader or Character −power',also:['lowers your own power'],find:'reduces minus less'},
  {id:'basepower',side:'you',z:'p',name:'Change base power of your Leader or Character',also:['sets your own base power'],find:'becomes same copies swaps'},
  {id:'cheaper',side:'you',z:'p',name:'Give cards in your hand −cost',also:['cheaper to play'],find:'reduces lowers minus less discount'},
  {id:'costup',side:'you',z:'p',name:'Give your Character +cost',also:['raises cost of your characters'],find:'plus increases gains adds'},
  {id:'counterup',side:'you',z:'p',name:'Give your Characters +Counter',also:['raises counter'],turn:'o',rx:/without a Counter|ha(?:ve|s) a \+\d+ Counter|The counter of all/,find:'plus increases adds'},
  {id:'draw',side:'you',z:'h',name:'Draw cards',also:['draw','draws','card draw','draws cards'],fx:['draw'],link:/draw (?:up to )?\d+ cards?/gi},
  {id:'searcher',side:'you',z:'h',name:'Search your deck, add a card to hand',also:['searcher','search','searches'],fx:['search'],only:1,link:/look at (?:up to )?\d+ cards? from the top of your deck(?=[^.]*\badd )/gi},
  {id:'lookplay',side:'you',z:'h',name:'Look at top of your deck, play a card',link:/look at (?:up to )?\d+ cards? from the top of your deck(?=[^.]*\bplay up)/gi,find:'searches searcher reveals'},
  {id:'peek',side:'you',z:'h',name:'Look at top of your deck, change the order',also:['looks at your deck and puts it in order','looks at your deck'],link:/look at (?:up to )?\d+ cards? from the top of your deck/gi,find:'rearranges bottom reorders scry peeks searches'},
  {id:'revealtop',side:'you',z:'h',name:'Reveal top card of your deck',find:'looks flips'},
  {id:'playhand',side:'you',z:'h',name:'Play a card from hand',also:['plays from hand','play from hand','plays a card from your hand'],fx:['playhand']},
  {id:'playtrash',side:'you',z:'h',name:'Play a card from trash',also:['plays from trash','play from trash','revive','plays a card from your trash'],fx:['playtrash']},
  {id:'playdeck',side:'you',z:'h',name:'Play a card from deck',also:['plays a card from your deck'],find:'puts out'},
  {id:'useevent',side:'you',z:'h',name:'Activate an Event from hand or trash',also:['uses an event without playing it'],find:'free main effect'},
  {id:'recover',side:'you',z:'h',name:'Add a card from trash to hand',also:['takes a card back from your trash'],find:'returns recovers'},
  {id:'discardown',side:'you',z:'h',name:'Trash cards from your hand',also:['trashes cards from your hand'],cards:['OP13-079'],link:/trash \d+ cards? from your hand/gi,find:'discards own pays'},
  {id:'mill',side:'you',z:'h',name:'Trash cards from top of your deck',also:['trashes from deck','mill','trash from deck','trashes from your deck'],fx:['trashdeck'],link:/trash \d+ cards? from the top of your deck/gi},
  {id:'handdeckown',side:'you',z:'h',name:'Place cards from your hand in your deck',also:['puts your hand back into your deck'],find:'returns bottom top shuffles'},
  {id:'recycle',side:'you',z:'h',name:'Return cards from your trash to your deck',also:['puts your trash back into your deck'],find:'places bottom recycles shuffles'},
  {id:'unlimited',side:'you',z:'h',name:'Any number of copies in a deck',also:['unlimited','no copy limit','any number in a deck'],fx:['unlimited']},
  {id:'lifegain',side:'you',z:'l',name:'Add a card to your Life',parts:'from deck, hand, trash, field',also:['adds to your life'],find:'gains heals'},
  {id:'tolifeown',side:'you',z:'l',name:'Add your Character to Life',also:['puts your own character into life'],find:'places gains'},
  {id:'lifehandown',side:'you',z:'l',name:'Add your Life card to hand',also:['takes your own life into hand'],find:'pulls pays'},
  {id:'lifetrashown',side:'you',z:'l',name:'Trash your Life card',also:['trashes your own life'],find:'pays loses removes'},
  {id:'lifelook',side:'you',z:'l',name:'Look at your Life cards',also:['looks at your own life'],find:'rearranges order peeks top bottom'},
  {id:'lifeflip',side:'you',z:'l',name:'Turn your Life card face-up',find:'flips over'},
  {id:'lifedown',side:'you',z:'l',name:'Turn your Life card face-down',find:'flips over'},
  {id:'playlife',side:'you',z:'l',name:'Play a card from Life',also:['plays a card from your life'],find:'puts out'},
  {id:'playself',side:'you',z:'l',name:'[Trigger] Play this card',also:['plays itself from its trigger'],find:'free triggers played'},
  {id:'ramp',side:'you',z:'d',name:'Add DON!! from DON!! deck',also:['adds don','ramp','don up','adds don!!','adds don!! to your field'],fx:['donadd'],link:/add up to \d+ DON!! cards?/gi},
  {id:'donminus',side:'you',z:'d',name:'DON!! −: return your DON!! to DON!! deck',also:['returns don','don minus','minus don','returns your own don!!'],fx:['donminus']},
  {id:'donready',side:'you',z:'d',name:'Set your DON!! as active',also:['sets your don!! active'],find:'untaps ready refresh stands'},
  {id:'restdonown',side:'you',z:'d',name:'Rest your DON!!',also:['rests your own don!!'],find:'pays uses spends'},
  {id:'dongive',side:'you',z:'d',name:'Give DON!! to your Leader or Character',also:['gives don!! to your cards'],find:'attaches'},
  {id:'chooseone',side:'you',z:'r',name:'Choose one of the effects',also:['lets you choose one of its effects'],find:'pick option either or'},
  {id:'selflimit',side:'you',z:'r',name:"This card can't attack",find:'cannot drawback limits'},
  {id:'limitplay',side:'you',z:'r',name:"You can't play cards this turn",parts:'Characters, any card from hand',find:'cannot drawback limits characters'},
  {id:'limitlife',side:'you',z:'r',name:"You can't add Life cards to hand this turn",find:'cannot drawback limits'},
  {id:'limitlead',side:'you',z:'r',name:"You can't attack a Leader this turn",find:'cannot drawback limits'},
  {id:'limitdon',side:'you',z:'r',name:"You can't set DON!! as active this turn",find:'cannot drawback limits'},
  {id:'win',side:'you',z:'r',name:'Win the game',also:['wins you the game'],find:'deck instead of losing'},
  {id:'extraturn',side:'you',z:'r',name:'Take an extra turn',also:['gives you an extra turn'],find:'another'},

  /* either side: you pick yours or your opponent's, or it hits both */
  {id:'koany',side:'any',z:'c',name:"K.O. any Character, yours or opponent's",find:'pick choose either'},
  {id:'koall',side:'any',z:'c',name:'K.O. all Characters on both sides',find:'wipes board every opponent your'},
  {id:'bounceany',side:'any',z:'c',name:"Return any Character to hand, yours or opponent's",find:'bounces pick choose either'},
  {id:'bottomany',side:'any',z:'c',name:"Place any Character at bottom of deck, yours or opponent's",find:'pick choose either'},
  {id:'tolifeany',side:'any',z:'c',name:"Add any Character to Life, yours or opponent's",find:'pick choose either'},
  {id:'stageany',side:'any',z:'c',name:"Return any Stage to hand, yours or opponent's",find:'bounces pick choose either'},
  {id:'stagedeckany',side:'any',z:'c',name:"Place any Stage at bottom of deck, yours or opponent's",find:'pick choose either'},
  {id:'restall',side:'any',z:'c',name:'Rest all Characters on both sides',find:'every opponent your'},
  {id:'bottomall',side:'any',z:'c',name:'Place all Characters on both sides at bottom of deck',find:'wipes board every opponent your'},
  {id:'trashall',side:'any',z:'c',name:'Trash all Characters on both sides',find:'wipes board every opponent your'},
  {id:'freezeall',side:'any',z:'c',name:'No Character becomes active in Refresh Phase, both sides',find:'freeze all every opponent your'},
  {id:'noattackall',side:'any',z:'c',name:"Characters on both sides can't attack",find:'cannot all every opponent your'},
  {id:'powerany',side:'any',z:'p',name:"Give any Character +power or −power, yours or opponent's",find:'pick choose reduces lowers raises either'},
  {id:'discardall',side:'any',z:'h',name:'Both players trash cards from hand',find:'discards each opponent your'},
  {id:'lifelookany',side:'any',z:'l',name:"Look at any Life cards, yours or opponent's",find:'pick choose either'},
  {id:'lifetrashall',side:'any',z:'l',name:'Trash Life cards on both sides',find:'each opponent your'},

  /* older ones that don't say whose */
  {id:'bounce',both:1,name:'Return to hand',say:'Return to hand, either side',also:['bounce','bounces','returns to hand'],fx:['bounce']},
  {id:'costdown',both:1,name:'Minus cost',say:'−Cost, either side',also:['cost down','lowers cost'],fx:['costdown']},
  {id:'powerdown',both:1,name:'Minus power',say:'−Power, either side',also:['power down','lowers power'],fx:['powerdown']},
  {id:'discard',both:1,name:'Trash from hand',say:'Trash from hand, either side',also:['discard','discards','trashes from hand'],cards:['OP13-079'],fx:['trashhand']},
  {id:'life',both:1,name:'Use Life cards',say:'Use Life cards, either side',also:['life','uses life cards'],fx:['life']},
];
/* does this card have the tag? w: only by its effect ('eff') or only by its trigger ('trg') · at: only where it works on your turn ('y') or on your
   opponent's ('o'). A trigger is always your opponent's turn. turn = the same for a tag with its own check; without one it counts as both. */
OURTAGS.sets={};
OURTAGS.hit=(E,o,c,w,at)=>{const d=DOES[o.id],S=k=>new Set(d[k].split(' ')),s=d&&(OURTAGS.sets[o.id]=OURTAGS.sets[o.id]||{e:S('e'),t:S('t'),o:S('o'),x:S('x')}),i=c.id;
  if(s&&(w!=='trg'&&s.e.has(i)&&(!at||(at==='o'?s.o.has(i):!s.x.has(i)))||w!=='eff'&&at!=='y'&&s.t.has(i)))return true;
  if(at&&(s&&(s.e.has(i)||s.t.has(i))||o.turn&&o.turn!==at))return false;
  return !!(!w&&(o.cards||[]).includes(i)||!(s&&o.only)&&((o.fx||[]).some(v=>E.termTest({k:'fx',v,w},c))||o.rx&&o.rx.test(w==='eff'?c.text:w==='trg'?c.trig:c.text+' '+c.trig)))};
