// Lvl5.5 › finds: what each card can reach in a deck.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],decks:[],lists:[{id:'d1',type:'deck',leader:'OP08-001',name:'animals',cards:{'OP08-007':4,'EB01-009':4,'EB01-006':4,'OP01-016':4},vers:{},ts:1},{id:'d2',type:'deck',leader:'OP01-001',name:'plain',cards:{'OP01-025':4,'OP01-013':4},vers:{},ts:1}]}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n);
  await p.evaluate(()=>nav.go('lvl55',{id:'d1'}));await w();await p.click('[data-lab*="finds"]');await w();const items=await p.$$eval('.rc-item',a=>a.map(x=>x.textContent.replace(/\s+/g,' '))),chop=items.find(x=>/OP08-007/.test(x));
  check('finds lists each card that looks into the deck, with its exact limits, any cost or any power said too',/looks at 5, plays 1, rested: \{animal\} · character · any cost|\{animal\} · character · 0 to 4000 power · any cost/.test(chop)&&/cost 0 to 3 · any power/.test(items.find(x=>/EB01-009/.test(x))),chop);
  const want=await p.evaluate(()=>{const d=LIB.byId('d1'),n=E.deckCards(d).filter(k=>k.c.types.includes('Animal')&&k.c.cat==='Character'&&(k.c.power||0)<=4000).reduce((a,k)=>a+k.n,0),q=[...Array(5).keys()].reduce((a,i)=>a*Math.max(0,15-n-i)/(15-i),1);return [n,LAB.pc(1-q)]});
  check('how many of your other cards fit, and the chance, are exactly right',new RegExp(`find ${want[0]} of your other 15 cards`).test(chop)&&chop.includes(want[1]),want.join()+' '+chop);
  check('a card that comes close says why it can\'t: Chopper himself has too much power',/so close/.test(chop)&&/5000 power/.test(chop),chop);
  await p.click('[data-lab*="fmath"]');await w();check('"how we got this" shows the math',/chance of no card it can find/.test(await p.textContent('.fl-list')));
  await p.reload();await w(400);check('refresh stays on finds',!!(await p.$('.rc-item')));
  await p.click('.rc-item [data-labcard]');await w();const c=await p.evaluate(()=>nav.cur().pops.map(x=>x.name).join());await p.goBack();await w();check('tapping a picture opens the card, and back returns to finds',c==='card'&&!!(await p.$('.rc-item')));
  await p.selectOption('#lab-deck','d2');await w();check('another deck shows its own, or says there is nothing',/nothing in this deck looks into your deck/.test(await p.textContent('.od-panel')));
  const wide=await p.evaluate(()=>{const b=[];for(const v of ['casual','formal']){THEME.edit({word:v});nav.show({name:'lvl55',params:{id:'d1',tab:'finds',fmath:1},pops:[]});if(document.documentElement.scrollWidth>innerWidth)b.push(v)}return b});check('nothing spills off the side, casual or formal',!wide.length);
};
