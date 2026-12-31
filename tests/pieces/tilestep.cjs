// − and + under every picture, on decks and lists.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':4,'OP01-025':2,'OP01-013':1,'OP01-006':1},vers:{},ts:1},{id:'l1',type:'list',name:'red bits',tags:[],cards:{'OP01-016':2,'OP01-025':12,'OP01-013':1,'OP01-006':1},ts:3}]}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n),n=(id,c)=>p.evaluate(([id,c])=>LIB.byId(id).cards[c]||0,[id,c]);
  for(const [pg,id,at,plus] of [['deck','d1','dkstep','OP01-025'],['list','l1','lstep','OP01-025']])for(const [size,kind] of [['g2','big'],['g3','middle'],['g4','small']]){
    await p.evaluate(([s,pg,id])=>{GAL.save('list',s);GAL.save('browse',s);nav.go(pg,{id})},[size,pg,id]);await w();
    const fit=await p.evaluate(()=>[...document.querySelectorAll('.ls-tile:has(.ls-step button)')].map(x=>{const c=x.getBoundingClientRect(),b=[...x.querySelectorAll('.ls-step button')].map(y=>y.getBoundingClientRect());return b.length===2&&b.every(y=>y.left>=c.left-1&&y.right<=c.right+1&&y.width>=28&&y.top>=x.querySelector('.ph').getBoundingClientRect().bottom-1)}));
    check(`on a ${pg} with ${kind} pictures, − and + sit under each picture and stay inside its width`,fit.length>=4&&fit.every(Boolean),fit.join());
    await p.$eval(`[data-${at}="${plus}"][data-d="1"]`,x=>x.scrollIntoView({block:'center'}));const a=await n(id,plus),y=await p.evaluate(()=>scrollY);await p.click(`[data-${at}="${plus}"][data-d="1"]`);await w();const b=await n(id,plus);await p.click(`[data-${at}="${plus}"][data-d="-1"]`);await w();
    check(`one tap adds one and one tap takes one off, right there on the ${pg} (${kind})`,b===a+1&&await n(id,plus)===a&&await p.evaluate(()=>scrollY)===y&&!(await p.evaluate(()=>(nav.cur().pops||[]).length)));
  }
  await p.evaluate(()=>nav.go('deck',{id:'d1'}));await w();check('+ is off once a deck has all 4 copies, and the leader has no − or +',await p.isDisabled('[data-dkstep="OP01-016"][data-d="1"]')&&!(await p.$('.ls-tile:has([data-lhbig]) .ls-step button')));
  await p.click('[data-dkstep="OP01-013"][data-d="-1"]');await w();check('− on the last copy takes the card out of the deck, and the deck stays',!(await n('d1','OP01-013'))&&await p.evaluate(()=>LIB.size(LIB.byId('d1'))===7));
  await p.reload();await w(400);check('refresh keeps the new amounts',await p.evaluate(()=>nav.cur().name==='deck'&&LIB.size(LIB.byId('d1'))===7));
  await p.evaluate(()=>{const a=VERS.all('OP01-025').find(x=>x.art!=='OP01-025').art;VSET.step(LIB.byId('d1'),'OP01-025',a,1);nav.redraw()});await w();await p.click('.ls-tile:has([data-dkcard="OP01-025"]) .ls-step .accent');await w();
  check('with two versions in, + opens the pop-up where you choose which version',await p.evaluate(()=>(nav.cur().pops||[]).map(x=>x.name).join()==='version'&&LIB.byId('d1').cards['OP01-025']===3));
};
