/* What's coming, for the two extras on home (gallery.js, calendar.js). Edit this file to add a card or a date;
   anything whose day has passed hides by itself.
   SETS: card number start -> [name, day it's out in English].
   CARDS: [number, name, picture address]. Only cards shown by Bandai and listed by two card sites. No picture = its name shows.
   DATES: d = first day, to = last day (if more than one), k = set (booster sets and their pre-release) | prod (any other product) | sign (Bandai TCG+ sign-ups) | pre | event, t = [casual, formal] title,
     pre = the last day card shops can order from a distributor (Southern Hobby's public "orders due" list); other distributors may differ.
     w = [casual, formal] small line, u = the page it came from. Local events: only LA, Washington state, Georgia, North Carolina (Z, 2026-12-29 and 31), and only shows whose own page names One Piece.
   All checked on the page in u. Collect-A-Con lists One Piece but hasn't announced promos, so the line never says promo. */
const COMING={
  checked:'2027-01-01',
  SETS:{EB06:['East Blue','2027-01-29']},
  CARDS:[
    ['EB06-001','Monkey.D.Luffy','EB06-001-a6043fec870849c0'],['EB06-003','Shanks','EB06-003-d83d6f053e830bf9'],
    ['EB06-045','Nami','EB06-045-fc735ce51a3d248f'],['EB06-009','Roronoa Zoro','EB06-009-31cf959588f5a174'],
    ['EB06-055','Dracule Mihawk','EB06-055-36702ce287dab6aa'],['EB06-058','Monkey.D.Dragon','EB06-058-47cd0b073a3d1269'],
    ['EB06-022','Arlong','EB06-022-195b66ed8b25d84d'],['EB06-037','Smoker','EB06-037-d5ba5487cdb85381'],
    ['EB06-016','Kuro','EB06-016-346a0190b77d164e'],['EB06-024','Buggy','EB06-024-d7a7f51970673c14'],
    ['EB06-017','Makino','EB06-017-d20d8d8d17b9ac60'],['EB06-007','Yasopp','EB06-007-739ca8ff13799b21'],
    ['EB06-008','Lucky.Roux','EB06-008-ddda13cbc4a3fdca'],['EB06-013','Alvida','EB06-013-786ebad62d1add39'],
    ['EB06-025','Hatchan','EB06-025-7071b6619de1a921'],['EB06-033','Kaya & Merry','EB06-033-a3418f30c57419e0'],
    ['EB06-034','Crocus','EB06-034-a6a4c2b665c82aa3'],['EB06-052','Ushiano','EB06-052-4c11674556209f33'],
  ].map(([n,name,f])=>({n,name,img:`https://cdn.exburst.dev/cards/opcg/${f}.webp`})),
  DATES:[
    {id:'st37ev',k:'event',d:'2026-12-18',to:'2027-01-10',t:['ST-37 + ST-38 release event','ST-37 & ST-38 release event'],w:['at card shops','At local card shops'],u:'https://en.onepiece-cardgame.com/events/store-tournament-st37-38.html'},
    {id:'bs7',k:'prod',d:'2027-01-08',t:['Best Selection 7 card collection','Premium Card Collection Best Selection Vol. 7'],w:['uk date from a distributor, us shops may differ','UK date from a distributor. US date may differ'],u:'https://www.asmodee.co.uk/products/bcl2863372-one-piece-card-game-premium-card-collection-best-selection-vol-7'},
    {id:'wa1',k:'event',d:'2027-01-09',t:['Collectors Choice card show','Collectors Choice Card Show'],w:['washington, bellevue · one piece is on its list','Bellevue, Washington. One Piece is on its list'],u:'https://www.ontreasure.com/events/19-our-biggest-show-yet-collectors-choice-card-show-meydenbauer-center-bellevue-wa-01092027'},
    {id:'eb07pre',k:'pre',d:'2027-01-13',t:['EB-07 store orders due','EB-07 store orders due'],w:['shops order by now · ask yours about pre-orders','Shops order by this day. Ask yours about pre-orders'],u:'https://www.southernhobby.com/bandai-one-piece-card-game-extra-booster-box-eb-07-/p85148/'},
    {id:'eb06sign',k:'sign',d:'2027-01-15',t:['EB-06 release event','EB-06 release event'],w:['opens on TCG+','Opens on TCG+'],u:'https://en.onepiece-cardgame.com/events/store-tournament-eb06.html'},
    {id:'wa2',k:'event',d:'2027-01-16',t:['Cardfest Northwest everett','Cardfest Northwest Everett'],w:['washington · one piece is on its list','Washington. One Piece is on its list'],u:'https://www.ontreasure.com/events/cardfest-northwest-everett-january-16-2027-01162027'},
    {id:'nikesign2',k:'sign',d:'2027-01-18',t:['nike tournament, february','Nike tournament, February'],w:['opens 11 am pacific on TCG+','Opens at 11 AM Pacific on TCG+'],u:'https://en.onepiece-cardgame.com/events/02_573.html'},
    {id:'stsign2',k:'sign',d:'2027-01-18',t:['store tournaments, february','Store tournaments, February'],w:['opens on TCG+ or at your shop','Opens on TCG+ or at your local shop'],u:'https://en.onepiece-cardgame.com/events/02_597.html'},
    {id:'wa3',k:'event',d:'2027-01-23',to:'2027-01-24',t:['Cardfest Northwest bellevue','Cardfest Northwest Bellevue'],w:['washington · one piece is on its list','Washington. One Piece is on its list'],u:'https://www.ontreasure.com/events/cardfest-northwest-bellevue-january-2324-2027-01232027'},
    {id:'eb06',k:'set',d:'2027-01-29',t:['East Blue · EB-06','East Blue (EB-06)'],w:['booster set, $4.99 a pack','Extra booster, $4.99 per pack'],u:'https://en.onepiece-cardgame.com/products/eb06.html'},
    {id:'eb06ev',k:'event',d:'2027-01-29',to:'2027-02-04',t:['EB-06 release event','EB-06 release event'],w:['at card shops · promo nami for playing','At local card shops. Nami promo for participants'],u:'https://en.onepiece-cardgame.com/events/store-tournament-eb06.html'},
    {id:'nike',k:'event',d:'2027-02-01',to:'2027-04-30',t:['nike tournament','Nike collaboration tournament'],w:['at card shops, monthly · promo luffy for playing','At local card shops, monthly. Luffy promo for participants'],u:'https://en.onepiece-cardgame.com/events/02_573.html'},
    {id:'stsign3',k:'sign',d:'2027-02-15',t:['store tournaments, march','Store tournaments, March'],w:['opens on TCG+ or at your shop','Opens on TCG+ or at your local shop'],u:'https://en.onepiece-cardgame.com/events/02_597.html'},
    {id:'nikesign3',k:'sign',d:'2027-02-18',t:['nike tournament, march','Nike tournament, March'],w:['opens 11 am pacific on TCG+','Opens at 11 AM Pacific on TCG+'],u:'https://en.onepiece-cardgame.com/events/02_573.html'},
    {id:'atl1',k:'event',d:'2027-02-20',to:'2027-02-21',t:['Collect-A-Con atlanta','Collect-A-Con Atlanta'],w:['georgia · big card show with one piece','Georgia. Card show featuring One Piece'],u:'https://collectaconusa.com/atlanta/'},
    {id:'op19pre',k:'set',d:'2027-02-26',t:['OP-19 pre-release','OP-19 pre-release'],w:['a week early at card shops','One week early at local card shops'],u:'https://en.onepiece-cardgame.com/products/op19.html'},
    {id:'op19',k:'set',d:'2027-03-05',t:['Come In, World · OP-19','Come In, World (OP-19)'],w:['booster set, $4.99 a pack','Booster set, $4.99 per pack'],u:'https://en.onepiece-cardgame.com/products/op19.html'},
    {id:'dp14',k:'prod',d:'2027-03-05',t:['Double Pack Set 14 · DP-14','Double Pack Set Vol. 14 (DP-14)'],w:['date from a shop, not from bandai yet','Date from a shop. Not yet announced by Bandai'],u:'https://spiedagames.com/products/pre-order-one-piece-tcg-double-pack-set-volume-14-dp-14-expected-release-date-03-05-2027'},
    {id:'nikesign4',k:'sign',d:'2027-03-18',t:['nike tournament, april','Nike tournament, April'],w:['opens 11 am pacific on TCG+','Opens at 11 AM Pacific on TCG+'],u:'https://en.onepiece-cardgame.com/events/02_573.html'},
    {id:'peb01',k:'set',d:'2027-04-23',t:['The Drawing of Your Dreams · PEB-01','The Drawing of Your Dreams (PEB-01)'],w:['premium set, $7.99 a pack','Premium extra booster, $7.99 per pack'],u:'https://en.onepiece-cardgame.com/products/peb01.html'},
    {id:'st39',k:'prod',d:'2027-04-23',t:['six starter decks · ST-39 to ST-44','Starter Decks ST-39 to ST-44'],w:['date from a distributor, not from bandai yet','Date from a distributor. Not yet announced by Bandai'],u:'https://www.asmodee.co.uk/products/bcl2904570-one-piece-card-game-starter-deck-st-39'},
    {id:'la1',k:'event',d:'2027-04-24',to:'2027-04-25',t:['Collect-A-Con los angeles','Collect-A-Con Los Angeles'],w:['LA · big card show with one piece','Los Angeles. Card show featuring One Piece'],u:'https://collectaconusa.com/losangeles/'},
    {id:'ib11',k:'prod',d:'2027-06-04',t:['illustration boxes 11 + 12','Illustration Boxes 11 & 12'],w:['date from a distributor, not from bandai yet','Date from a distributor. Not yet announced by Bandai'],u:'https://www.southernhobby.com/products_recent.php'},
    {id:'eb07',k:'set',d:'2027-07-23',t:['EB-07 extra booster','EB-07 extra booster'],w:['date from a distributor, not from bandai yet','Date from a distributor. Not yet announced by Bandai'],u:'https://www.southernhobby.com/bandai-one-piece-card-game-extra-booster-box-eb-07-/p85148/'},
    {id:'clt',k:'event',d:'2027-08-14',to:'2027-08-15',t:['Collect-A-Con charlotte','Collect-A-Con Charlotte'],w:['north carolina · big card show with one piece','North Carolina. Card show featuring One Piece'],u:'https://collectaconusa.com/charlotte/'},
    {id:'atl2',k:'event',d:'2027-09-11',to:'2027-09-12',t:['Collect-A-Con atlanta, again','Collect-A-Con Atlanta (second show)'],w:['georgia · big card show','Georgia. Card show'],u:'https://collectaconusa.com/'},
    {id:'la2',k:'event',d:'2027-09-25',to:'2027-09-26',t:['Collect-A-Con los angeles, again','Collect-A-Con Los Angeles (second show)'],w:['LA · big card show','Los Angeles. Card show'],u:'https://collectaconusa.com/'},
  ],
};
/* days as "2027-01-29" text, always the day on your own phone */
const DAY={
  now(){const d=new Date();return DAY.of(d.getFullYear(),d.getMonth()+1,d.getDate())},
  of:(y,m,d)=>`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`,
  /* formal: "Jan 29" · casual: "jan 29" */
  mon(s,long){const n=new Date(+s.slice(0,4),+s.slice(5,7)-1,1).toLocaleDateString('en-US',{month:long?'long':'short'});return THEME.cur().word==='formal'?n:n.toLowerCase()},
  say:s=>`${DAY.mon(s)} ${+s.slice(8)}`,
};
