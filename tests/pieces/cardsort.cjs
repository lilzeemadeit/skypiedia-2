// Choosing how the cards in a list or deck are sorted.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':4,'OP01-025':2,'OP01-013':1,'OP01-006':1},vers:{},ts:1},{id:'l1',type:'list',name:'bits',tags:[],cards:{'OP01-025':1,'OP06-106':2,'OP01-016':1,'OP05-119':1,'OP01-016_p1':1,'OP09-051':3},cnotes:{'OP01-016':'binder'},ts:1},{id:'l2',type:'list',name:'other',tags:[],cards:{'OP01-025':1,'OP01-016':1},ts:1}]}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n),name=()=>p.$eval('#cs-by',x=>x.value);
  const ids=a=>p.$$eval(`.ls-tile [data-${a}],.ls-pic[data-${a}]`,(x,a)=>x.map(y=>y.getAttribute('data-'+a)),a),cs=async a=>p.evaluate(k=>k.map(x=>{const c=E.BY[E.baseOf(x)];return {id:c.id,cost:c.cost,name:c.name,col:'RGBPKY'.indexOf(c.col[0]),rel:E.relRank(c)}}),await ids(a));
  const up=(a,f)=>a.every((x,i)=>!i||f(a[i-1])<=f(x)),down=(a,f)=>a.every((x,i)=>!i||f(a[i-1])>=f(x));
  for(const [pg,id,at,first,total] of [['list','l1','lcard','name',5],['deck','d1','dkcard','cost',4]])for(const size of ['g3','glist']){
    await p.evaluate(([pg,id,s])=>{delete LIB.byId(id).by;GAL.save('list',s);GAL.save('browse',s);nav.go(pg,{id})},[pg,id,size]);await w();
    const at0=await ids(at),how=`on a ${pg} (${size==='g3'?'pictures':'rows'})`;
    check(`${how} it starts sorted by ${first}, and no card is missing`,await name()===first&&at0.length===total);
    for(const [k,f] of [['cost','cost'],['color','col'],['newest','rel'],['name','name']]){
      await p.selectOption('#cs-by',k);await w();const a=await cs(at);await p.click('[data-csdir]');await w();const b=await cs(at);
      check(`${how} sorting by ${k} works, and the arrow turns it around`,await name()===k&&a.length===total&&b.length===total&&up(a,x=>x[f])&&down(b,x=>x[f]),a.map(x=>x[f]).join()+' / '+b.map(x=>x[f]).join());
    }
    await p.reload();await w(400);check(`${how} refresh keeps the sort you picked`,await name()==='name'&&await p.$eval('[data-csdir]',x=>x.textContent)==='↓'&&down(await cs(at),x=>x.name));
  }
  await p.evaluate(()=>nav.go('list',{id:'l2'}));await w();check('another list keeps its own sort',await name()==='name'&&await p.$eval('[data-csdir]',x=>x.textContent)==='↑');
  await p.evaluate(()=>nav.go('list',{id:'l1'}));await w();await p.selectOption('#cs-by','cost');await w();const o=(await cs('lcard')).map(x=>x.id);
  await p.locator('.ls-pic').first().click();await w(250);check('‹ › in the card window follow the order you picked',await p.evaluate(a=>CARDSEQ.near(a[0]).next===a[1]||JSON.stringify(CARDSEQ.near(a[0])).includes(a[1]),o));await p.goBack();await w();
  check('the picture you send and the text you copy follow it too',await p.evaluate(a=>JSON.stringify(DECKPIC.what(LIB.byId('l1')).items.map(x=>x.c.id))===JSON.stringify(a)&&[...new Set(LS.text(LIB.byId('l1')).split('\n').map(x=>x.match(/x (\S+)/)[1]))].join()===a.join(),o));
  check('sorting changes no amounts, notes or versions, and a copy keeps the sort',await p.evaluate(()=>{const l=LIB.byId('l1'),c=LIB.copyList(l),ok=c.by[0]==='cost'&&LIB.size(l)===9&&VSET.of(l,'OP01-016').map(x=>x.join()).join('|')==='OP01-016,1|OP01-016_p1,1'&&VSET.note(l,'OP01-016')==='binder';LIB.remove(c);return ok}));
  await p.evaluate(()=>{GAL.save('browse','g3');nav.go('deck',{id:'d1'})});await w();await p.selectOption('#cs-by','newest');await w();
  check('the leader stays first in a deck, however it is sorted',await p.evaluate(()=>document.querySelector('.dk-grid [data-lhbig],.dk-grid [data-dkcard]').matches('[data-lhbig]')));
  /* an Event that costs 0 comes before the 1s, everywhere cards are sorted by cost (Z, 2027-01-01) */
  await p.evaluate(()=>{const l=LIB.byId('l1');l.cards={'OP05-119':1,'OP01-006':1,'OP02-068':1,'OP01-016':1};delete l.vers;const d=LIB.byId('d1');d.leader='OP02-049';d.cards={'OP02-068':2,'OP02-051':1,'OP01-077':1};store.save();GAL.save('list','g3')});
  for(const [pg,id,at] of [['list','l1','lcard'],['deck','d1','dkcard']]){await p.evaluate(([a,b])=>nav.go(a,{id:b}),[pg,id]);await w();await p.selectOption('#cs-by','cost');await w();const a=(await cs(at)).map(x=>x.cost);
    check(`on a ${pg} sorting by cost puts 0 first, before 1`,a[0]===0&&a[1]>=1&&up(a,x=>x),a.join())}
  for(const [how,go] of [['search',()=>nav.go('search',{cols:['B'],sort:'cost',hide:['Leader']})],['add cards',()=>{nav.go('list',{id:'l1'});nav.pop('addcards',{id:'l1',cols:['B'],sort:'cost'})}]]){
    await p.evaluate(go);await w(300);const seen=()=>p.$$eval(how==='search'?'.sc-grid [data-scart]':'[data-qscard]',a=>a.filter(x=>x.offsetParent).map(x=>E.BY[E.baseOf(x.dataset.qscard||x.dataset.scart)].cost)),a=await seen();
    check(`in ${how} sorting by cost puts 0 first`,a.length>5&&a[0]===0&&up(a,x=>x),a.slice(0,12).join());
    await p.locator('[data-qscost="0"]:visible').last().click();await w(300);const b=await seen();check(`in ${how} the cost 0 button shows the cards that cost 0`,b.length>0&&b.every(x=>x===0),b.join());
  }
  check('nothing spills off the side',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.setViewportSize({width:1440,height:900});await p.reload();await w(400);
  check('on a computer the size buttons show big, medium and small, since more than two or three fit across',await p.$$eval('.gal-sizes svg',a=>a.slice(0,3).map(x=>x.querySelectorAll('rect').length).join())==='1,1,1');
};
