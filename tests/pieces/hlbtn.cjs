// The highlight button beside each card's amount, on lists and decks.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':4,'OP01-025':4,'OP01-013':4,'OP01-006':12},vers:{},ts:1},{id:'l1',type:'list',name:'red bits',tags:[],cards:{'OP01-016':2,'OP01-025':12,'OP01-013':1,'OP01-006':1},ts:3}]}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n),pops=()=>p.evaluate(()=>(nav.cur().pops||[]).length),hl=id=>p.evaluate(id=>LIB.byId(id).hl||{},id),b='[data-hlopen="OP01-016"]';
  for(const [size,kind] of [['g2','big'],['g3','middle'],['g4','small']])for(const [pg,id] of [['list','l1'],['deck','d1']]){
    await p.evaluate(([s,pg,id])=>{GAL.save('list',s);GAL.save('browse',s);nav.go(pg,{id})},[size,pg,id]);await w();
    const r=await p.evaluate(()=>[...document.querySelectorAll('.ls-tile:not(:has([data-lhbig]))')].map(x=>{const q=s=>x.querySelector(s).getBoundingClientRect(),h=q('.hl-btn'),v=q('.ls-ver'),n=q('.dk-n'),c=x.getBoundingClientRect();return h.left>=v.right&&v.left>=n.right&&h.right<=c.right+2&&Math.abs(h.top+h.height/2-v.top-v.height/2)<3}));
    check(`on a ${pg} with ${kind} pictures: amount, version and highlight sit in one line under the card`,r.length>=3&&r.every(Boolean),r.join())}
  for(const [pg,id] of [['list','l1'],['deck','d1']]){
    await p.evaluate(([pg,id])=>{GAL.save('list','g3');GAL.save('browse','g3');nav.go(pg,{id})},[pg,id]);await w();
    await p.click(b);await w();const a=await p.evaluate(()=>{const t=document.querySelector('.hl-tray').getBoundingClientRect(),c=document.querySelector('.ls-tile:has([data-hlopen="OP01-016"])').getBoundingClientRect(),z=[...document.querySelectorAll('.ls-tile')].filter(x=>Math.abs(x.getBoundingClientRect().top-c.top)<2).length;return {below:t.top>=c.bottom-1&&t.top<c.bottom+40,row:z,in:t.bottom<=innerHeight+1,dots:document.querySelectorAll('[data-hlset]').length}});
    check(`on a ${pg}, tapping it opens the theme's 7 colors and "none" right under that card, with no pop-up`,a.below&&a.row===3&&a.dots===8&&!(await pops()),JSON.stringify(a));
    await p.reload();await w(400);check(`refresh keeps the colors open on a ${pg}`,!!(await p.$('.hl-tray')));
    await p.click('[data-hlset="2"]');await w();check(`one tap colors the card, on a ${pg}, and closes the row`,(await hl(id))['OP01-016'].c===2&&!(await p.$('.hl-tray'))&&!!(await p.$('.ls-tile:has([data-hlopen="OP01-016"]) .dk-glow')));
    await p.evaluate(()=>{GAL.save('list','glist');GAL.save('browse','glist');nav.redraw()});await w();check(`rows on a ${pg} show the color as a stripe, and have the button too`,!!(await p.$('.dk-stripe:has([data-hlopen="OP01-016"])')));
    const fit=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.ls-row')].every(x=>x.scrollWidth<=x.clientWidth+1));check(`nothing spills off the side in rows on a ${pg}`,fit);
    await p.click(b);await w();await p.click('[data-hlset="-1"]');await w();check(`"none" takes it off again on a ${pg}`,!(await hl(id))['OP01-016']);
  }
  await p.evaluate(()=>{const l=LIB.byId('l1');HL.set(l,'OP01-013',1);store.save();nav.go('list',{id:'l1'})});await w();await p.click('[data-lstep="OP01-013"][data-d="-1"]');await w();
  check('taking a card off a list takes its highlight along',!(await hl('l1'))['OP01-013']);
  check('a list\'s highlight stays when you switch the card\'s version',await p.evaluate(()=>{const l=LIB.byId('l1');HL.set(l,'OP01-016',3);const a=VERS.all('OP01-016').find(x=>x.art!=='OP01-016').art;VSET.all(l,'OP01-016',a);return HL.of(l,'OP01-016').c===3}));
  check('the leader can be highlighted as well',await p.evaluate(()=>{nav.go('deck',{id:'d1'});return !!document.querySelector('[data-hlopen="OP01-001"]')}));
};
