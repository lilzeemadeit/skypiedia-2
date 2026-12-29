// One naming pop-up for every list and deck.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,decks:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':4},vers:{},ts:1},{id:'l1',type:'list',name:'good combos',tags:[],cards:{'OP01-016':2},ts:1}]}};
  const p=await open({test:1,seed});const pops=()=>p.evaluate(()=>nav.cur().pops.map(x=>x.name).join()),w=()=>p.waitForTimeout(150),lists=()=>p.evaluate(()=>LIB.lists().map(l=>l.name).sort().join());
  const focus=()=>p.evaluate(()=>document.activeElement.id==='nm-name');
  await p.evaluate(()=>nav.pop('create'));await w();await p.click('.cn-opt [data-pop=naming]');await w();
  check('tapping list in create new opens the naming pop-up with the cursor ready',(await pops())==='create,naming'&&await focus());
  check('"make it" waits until there is a name',await p.$eval('[data-nmgo]',b=>b.disabled));
  await p.fill('#nm-name','Good Combos');check('it says so when you already have a list with that name, and still lets you',await p.$eval('.nm-same',x=>!x.hidden)&&await p.$eval('[data-nmgo]',b=>!b.disabled));
  await p.fill('#nm-name','half typed');await p.reload();await p.waitForTimeout(300);
  check('refresh keeps the pop-up and what you typed',(await pops())==='create,naming'&&await p.inputValue('#nm-name')==='half typed');
  await p.click('.pop-layer:last-child [data-close]');await w();check('× closes only the naming pop-up and makes nothing',(await pops())==='create'&&(await lists())==='good combos');
  await p.click('.cn-opt [data-pop=naming]');await w();await p.click('[data-nmidea]');const idea=await p.inputValue('#nm-name');await p.click('[data-nmgo]');await w();
  check('an idea fills in the name, and "make it" opens the new list',idea==='good combos'&&await p.evaluate(()=>nav.cur().name==='list')&&(await p.textContent('.top h1'))==='good combos');
  await p.goBack();await w();check('back from the new list lands on create new, not on the naming pop-up',(await pops())==='create');
  await p.evaluate(()=>{nav.closeAll()});await w();await p.evaluate(()=>{nav.pop('card',{id:'OP01-025'});nav.pop('addto',{id:'OP01-025',tab:'list'})});await w();
  await p.click('.lib-foot [data-pop=naming]');await w();await p.fill('#nm-name','to try');await p.press('#nm-name','Enter');await p.waitForTimeout(250);
  check('"+ new list" while adding a card makes the list with that card in it, and lands back on add to list',(await pops())==='card,addto'&&await p.evaluate(()=>{const l=LIB.lists().find(l=>l.name==='to try');return l&&LIB.count(l,'OP01-025')===1})&&/to try/.test(await p.textContent('.lib-body')));
  await p.evaluate(()=>nav.closeAll());await w();
  for(const [scr,id,menu,was,now] of [['list','l1','lsmenu','good combos','best combos'],['deck','d1','dkmenu','my zoro','zoro rush']]){
    await p.evaluate(([s,i])=>nav.go(s,{id:i}),[scr,id]);await w();await p.click(`[data-${menu}=open],.ls-more`);await w();await p.click(`[data-${menu}=rename]`);await w();
    const had=await p.inputValue('#nm-name');await p.fill('#nm-name',now);await p.click('[data-nmgo]');await p.waitForTimeout(250);
    check(`rename on a ${scr} opens the same pop-up with its name in it, and saves`,had===was&&(await pops())===''&&(await p.textContent('.top h1'))===now);
  }
};
