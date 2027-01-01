// Making a deck or list while adding a card, and from create new: leader, then name, then it says it's made.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{},vers:{},ts:1},{id:'l1',type:'list',name:'to try',tags:[],cards:{},ts:1}],owned:{}}};
  const p=await open({test:1,seed}),w=(n=300)=>p.waitForTimeout(n),pops=()=>p.evaluate(()=>nav.cur().pops.map(x=>x.name).join()),top='.pop-layer:last-of-type ',txt=s=>p.$eval(s,x=>x.textContent).catch(()=>''),decks=()=>p.evaluate(()=>LIB.decks().map(d=>d.name+':'+d.leader+':'+(d.cards['OP01-016']||0)).sort().join('|'));
  await p.evaluate(()=>nav.pop('card',{id:'OP01-016'}));await w();await p.click('.cw-acts .btn.accent');await w();await p.click(top+'.lib-foot [data-pop=addto]');await w();
  check('"+ new deck" says what to do: pick a leader that can play this card, then name it',/new deck/.test(await txt(top+'.cw-name'))&&/pick a leader that can play Nami, then name it/.test(await txt(top+'.pop-head .sub')));
  check('each leader shows its picture, and ones that are out come last, marked',await p.evaluate(()=>{const a=[...document.querySelectorAll('#lib-leaders [data-mkdeck]')],o=a.map(x=>PL.notLegal(E.BY[x.dataset.mkdeck]));return a.every(x=>x.querySelector('img'))&&o.indexOf(true)>0&&!o.slice(o.indexOf(true)).includes(false)&&a.every((x,i)=>/rotated out|banned/.test(x.textContent)===o[i])}));
  await p.goBack();await w();check('back from the leaders returns to add to deck',await pops()==='card,addto');
  await p.click(top+'.lib-foot [data-pop=addto]');await w();await p.fill('#lib-find','luffy');const L=await p.$eval('#lib-leaders [data-mkdeck]:not([hidden])',x=>x.dataset.mkdeck);await p.click('#lib-leaders [data-mkdeck]:not([hidden])');await w();
  check('picking a leader opens the naming pop-up, a name already in it and selected, so typing replaces it',await pops()==='card,addto,addto,naming'&&await p.$eval('#nm-name',x=>document.activeElement===x&&x.value.length>3&&x.selectionStart===0&&x.selectionEnd===x.value.length)&&/with Nami in it/.test(await txt(top+'.sub')));
  await p.goBack();await w();check('back from the name returns to the leaders, and no deck was made',await pops()==='card,addto,addto'&&await decks()==='my zoro:OP01-001:0');
  await p.click(`[data-mkdeck="${L}"]`);await w();await p.keyboard.type('luffy rush');await p.reload();await w(500);check('refresh keeps the name you typed',await p.inputValue('#nm-name')==='luffy rush');
  await p.click('[data-nmgo]');await w(450);
  check('making it puts the card in, and lands back on add to deck',await pops()==='card,addto'&&await decks()===`luffy rush:${L}:1|my zoro:OP01-001:0`,await pops()+' '+await decks());
  check('it says the deck is made and the card is in it, and shows the deck below',/“luffy rush” is made/.test(await txt('.nd-made'))&&/Nami is in it/.test(await txt('.nd-made'))&&/luffy rush/.test(await txt('.lib-row')));
  await p.reload();await w(500);check('refresh keeps that, and makes nothing twice',/luffy rush/.test(await txt('.nd-made'))&&(await decks()).split('|').length===2);
  await p.click('.nd-made [data-go]');await w();check('"open it" opens the new deck, and back returns to add to deck',await p.evaluate(()=>nav.cur().name==='deck')&&(await txt('.top h1'))==='luffy rush');
  await p.goBack();await w();await p.goBack();await w();check('then back closes add to deck, with the card still open',await pops()==='card');
  await p.click('.cw-acts .btn.dark');await w();await p.click('.lib-foot [data-pop=naming]');await w();await p.fill('#nm-name','nami things');await p.click('[data-nmgo]');await w(450);
  check('a new list asks for a name too, then says it is made with the card in it',await pops()==='card,addto'&&/“nami things” is made/.test(await txt('.nd-made'))&&/Nami is in it/.test(await txt('.nd-made'))&&await p.evaluate(()=>LIB.count(LIB.lists().find(l=>l.name==='nami things'),'OP01-016')===1));
  await p.evaluate(()=>{nav.go('home');nav.pop('create')});await w();await p.click('.pop-layer [data-go=pickleader]');await w();await p.click('[data-plpick]');await w();await p.click('[data-lcbuild]');await w();
  check('create new asks for a name after the leader too',await pops()==='leadercard,naming');
  await p.keyboard.type('fresh start');await p.keyboard.press('Enter');await w();check('and then opens the new deck with that name',await p.evaluate(()=>nav.cur().name==='deck')&&(await txt('.top h1'))==='fresh start');
  await p.goBack();await w();check('back from it goes to the leader, not to the naming pop-up',await pops()==='leadercard');
  // you own, quietly
  await p.evaluate(()=>{nav.go('home');nav.pop('card',{id:'OP01-025'})});await w();
  check('"you have 0 in your collection" is a quiet line with a small edit, and no + until you tap it',/you have 0 in your collection/.test(await txt('.cw-own'))&&!(await p.$('.cw-own .accent'))&&!(await p.$('[data-own]')));
  await p.click('[data-ownedit]');await w();await p.click('[data-own][data-d="1"]');await w();check('edit opens − and +, and they count',await p.evaluate(()=>OWN.of('OP01-025'))===1&&/you have 1/.test(await txt('.cw-own')));
  await p.click('[data-ownedit]');await w();check('"done" folds it again, and nothing closed',!(await p.$('[data-own]'))&&await pops()==='card');
  check('nothing spills off the side',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
};
