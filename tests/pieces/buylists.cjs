// Buy lists: versions, notes, split art, sharing; change version on decks and lists; checking a pasted list.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],decks:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':3,'OP01-025':2},vers:{},ts:1},{id:'l1',type:'list',name:'mix',tags:[],cards:{'OP01-016':2},cnotes:{'OP01-016':'hm'},ts:2}],
    bounty:{me:{cards:{'OP01-077':1}},from:{d1:{name:'my zoro',leader:'OP01-001',cards:{'OP01-016':2,'OP01-025':0,'OP01-001':0},of:{'OP01-016':3,'OP01-025':2,'OP01-001':1}}},got:{'OP01-016':1}}}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n),pops=()=>p.evaluate(()=>nav.cur().pops.map(x=>x.name).join()),top='.pop-layer:last-child ';
  await p.evaluate(()=>nav.go('bounty'));await w(500);
  check('a board from before is all there: your own card as most wanted, the deck as a buy list, the one you had picked up',await p.evaluate(()=>BB.left(['bounty'])===1&&BB.left(['d1'])===1&&BB.gotN()===1)&&/my zoro/.test(await p.textContent('.by-card')));
  await p.click('[data-bblist=d1]');await w();await p.click('.by-ver');await w();const n=await p.$$eval('.vr-t',a=>a.length),links=await p.$$eval('.vr-t a.px',a=>a.every(x=>/tcgplayer\.com\/product\/\d+$/.test(x.href)&&!x.closest('button')));
  check('change version shows every TCGplayer listing, each price a link to its page',n===await p.evaluate(()=>PRICES.all('OP01-016').length)&&n>3&&links,n);
  const was=await p.evaluate(()=>BB.left(['d1'])),two=await p.$$eval('.vr-t:not(.on) [data-vr]',a=>a.slice(0,1).map(x=>x.dataset.vr));await p.click(`[data-vr="${two[0]}"]`);await w();
  check('on a buy list more than one version can be ticked, and nothing changes until you use them',/use these 2/.test(await p.textContent('[data-vruse]'))&&await p.evaluate(()=>!Object.keys(BB.get('d1').vs||{}).length));
  await p.click('[data-vruse]');await w();
  check('two okay versions share one picture, both prices show, and it is still the same number to get',(await pops())==='buylist'&&!!(await p.$(top+'.by-split img'))&&(await p.$$(top+'.by-v a.px')).length===2&&(await p.evaluate(()=>BB.left(['d1'])))===was);
  await p.click('.by-ver');await w();const ticked=await p.$$eval('.vr-t.on',a=>a.length);await p.click(top+'[data-close]');await w();check('opening it again shows both ticked, and × changes nothing',ticked===2&&await p.evaluate(()=>BB.get('d1').vs['OP01-016'].length===2));
  await p.click(top+'[data-pop=addcards]');await w();await p.fill('#qs-q','OP10-005');await w();await p.click('[data-qsstep][data-d="1"]');await w();
  check('add cards puts a card on this buy list, not in the deck',await p.evaluate(()=>BB.get('d1').cards['OP10-005']===1&&!LIB.byId('d1').cards['OP10-005']));
  await p.click(top+'.round[data-close]');await w();await p.click('[data-byact=missing]');await w();check('"what\'s missing" opens the deck\'s cards with your numbers, and keeps the card you added',await p.evaluate(()=>{const d=BB.get('draft:d1').cards;return d['OP01-016']===2&&d['OP01-025']===0&&d['OP10-005']===1}));
  await p.click('[data-bssend="0"]');await w();check('send from there comes back to the list',(await pops())==='buylist'&&await p.evaluate(()=>BB.get('d1').vs['OP01-016'].length===2));
  await p.evaluate(()=>{BB.note('d1','OP01-016','either one is fine')});const t1=await p.evaluate(()=>BB.text(['d1'])),t2=await p.evaluate(()=>BB.text(['d1'],false));
  check('sharing as text says both versions and your note, or leaves notes out',/ or .*— either one is fine/.test(t1)&&!/either one/.test(t2),t1);
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=60;c.height=84;const g=c.getContext('2d');g.fillStyle='#ff0000';g.fillRect(0,0,60,84);return c.toDataURL('image/png').split(',')[1]});
  await p.route(/card-img/,r=>r.fulfill({contentType:'image/png',headers:{'Access-Control-Allow-Origin':'*'},body:Buffer.from(png,'base64')}));
  await p.click('.bb-foot [data-pop=buyshare]');await p.waitForSelector('.pc-img');await w();const h1=await p.$eval('.pc-img',x=>x.getAttribute('height'));await p.click('[data-bhnotes]');await w(400);await p.waitForSelector('.pc-img');const h2=await p.$eval('.pc-img',x=>x.getAttribute('height'));
  check('sharing as a picture draws one, and hiding notes draws it again without them',+h1>+h2,h1+' '+h2);
  await p.goBack();await w();await p.goBack();await w();
  await p.click('[data-pop=buynew]');await w();await p.click('[data-bnempty]');await w();await p.fill('#nm-name','bulk bin');await p.press('#nm-name','Enter');await w(250);const op=(await pops())==='buylist'&&/bulk bin/.test(await p.textContent('.pop-title'));
  await p.click('[data-byact=name]');await w();const old=await p.inputValue('#nm-name');await p.fill('#nm-name','shop day');await p.press('#nm-name','Enter');await w();const ren=/shop day/.test(await p.textContent('.pop-title'));await p.goBack();await w();
  check('an empty buy list gets its name in the naming pop-up, opens, can be renamed, and back is the board',op&&old==='bulk bin'&&ren&&(await pops())===''&&(await p.$$('.by-card')).length===2);
  // versions on decks and lists
  await p.evaluate(()=>{GAL.save('browse','glist');GAL.save('list','glist');nav.go('deck',{id:'d1'})});await w();await p.click('.ls-row .by-ver');await w();const one=await p.$$eval('.vr-t.on',a=>a.length);await p.click('.vr-t:not(.on) [data-vr]');await w();
  const still=await p.$$eval('.vr-t.on',a=>a.length);await p.click('[data-vruse]');await w();check('a deck\'s card has change version too: one pick, and the count stays',one===1&&still===1&&await p.evaluate(()=>{const d=LIB.byId('d1');return Object.keys(d.vers).length===1&&LIB.size(d)===5}));
  await p.evaluate(()=>nav.go('list',{id:'l1'}));await w();await p.click('.ls-row .by-ver');await w();await p.click('.vr-t:not(.on) [data-vr]');await w();await p.click('[data-vruse]');await w();
  check('so has a list\'s, and the copies and the note move with it',await p.evaluate(()=>{const l=LIB.byId('l1'),k=Object.keys(l.cards);return k.length===1&&k[0]!=='OP01-016'&&l.cards[k[0]]===2&&l.cnotes[k[0]]==='hm'}));
  // pasting
  await p.evaluate(()=>nav.pop('addcards',{id:'l1',tab:'paste'}));await w();await p.fill('#qs-paste','4xOP01-025\n3 zorro the swordsman\n2 mystery card xyz');await p.click('[data-qspaste=add]');await w();
  check('after pasting you see each card with its picture and − / +, and the lines it could not read',(await p.$$(top+'.by-row')).length===1&&(await p.$$('.ic-line')).length===2);
  await p.click('[data-icstep="0"][data-d="-1"]');await w();await p.reload();await w(400);check('refresh keeps your place there, with what you changed',(await pops())==='addcards'&&/3/.test(await p.textContent(top+'.by-row .lib-step b')));
  await p.click(top+'.by-ver');await w();await p.click('.vr-t:not(.on) [data-vr]');await w();await p.click('[data-vruse]');await w();const vr=await p.$eval(top+'[data-iccard]',x=>x.dataset.iccard);check('change version works there too',(await pops())==='addcards'&&vr!=='OP01-025',vr);
  await p.click('[data-icfind="0"]');await w();const hit=await p.textContent('#ic-hits');await p.click('[data-flpick]');await w();
  check('"find it" already finds Zoro for "zorro", and puts in as many as the line said',/Zoro/.test(hit.slice(0,60))&&(await p.$$('.ic-line')).length===1&&await p.evaluate(()=>CHK.n(CHK.at().p.chk))===6,hit.slice(0,60));
  await p.click('[data-iclater]');await w();await p.click('[data-ic=add]');await w();const n6=await p.evaluate(()=>LIB.size(LIB.byId('l1')));await p.click('[data-qspaste=more]');await w();
  check('"later" keeps the line with the list and offers it again next time',n6===8&&/mystery card/.test(await p.textContent('.ic-bad')));
  await p.click('[data-icdrop]');await w();check('"forget it" lets it go',!(await p.$('.ic-bad')));
};
