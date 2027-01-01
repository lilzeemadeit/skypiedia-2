// On the real site: bringing over what was made in the test version, without touching what's already there.
module.exports=async({open,check})=>{
  const deck=(id,name,cards,ts)=>({id,type:'deck',leader:'OP01-001',name,cards,vers:{},ts}),list=(id,name,cards,ts,x)=>({id,type:'list',name,tags:[],cards,ts,...x}),px='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const theme=(id,name,x)=>({id,name,bg:['#16405c','#0f2c47','#0a1c30'],glow:'#2f7f96',shade:'#06121f',accent:'#4fd1c5',panel:'dark',word:'casual',title:{k:'app'},hl:['#f2c14e','#3cc8b4','#e8607a','#5b9cf0','#a77cf0','#f0904a','#7ccf6a'],look:'glass',...x});
  const real={v:1,tags:[],lists:[deck('d1','same',{'OP01-016':4},5),deck('d2','changed',{'OP01-016':1},5),list('l9','mine only',{'OP01-025':1},5)],owned:{'OP01-016':2},themes:{cur:'m1',mine:[theme('m1','my sky')]}};
  const test={v:1,tags:[{id:'t1',name:'combos',color:'#4f8fe0'}],lists:[deck('d1','same',{'OP01-016':4},5),deck('d2','changed',{'OP01-016':4},9),list('l9','mine only',{'OP01-025':1},3),list('l2','DOF',{'OP01-025':2,'OP01-016_p1':1},9,{tags:['t1'],by:['cost',-1]})],
    owned:{'OP01-016':4,'OP01-025':3},themes:{cur:'m2',mine:[theme('m1','my sky'),theme('m2','sunset',{photo:7})]},bounty:{from:{l2:{name:'DOF',cards:{'OP01-025':2},at:1},b1:{name:'shop trip',cards:{'OP01-016':1},at:2}},me:{cards:{'OP05-119':1}}},homeShow:{gallery:true,calendar:true}};
  const seed={'skypiedia2.v1':real,'skypiedia2.test.v1':test,'skypiedia2.test.photo.m2':px};
  let p=await open({seed});const w=(n=200)=>p.waitForTimeout(n),pops=()=>p.evaluate(()=>(nav.cur().pops||[]).map(x=>x.name).join()),S=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('skypiedia2.v1'))),T=()=>p.evaluate(()=>localStorage.getItem('skypiedia2.test.v1')),t0=await T();
  check('home says there are things from the test version that aren\'t here yet',/5 things|5 items/.test(await p.textContent('#home-fromtest')));
  await p.click('#home-fromtest button');await w();const rows=()=>p.$$eval('[data-fvrow]',a=>a.map(x=>x.dataset.fvrow).join());
  check('it lists only what is missing or was changed there: a deck, a list, a theme, the bounty board and cards you own',await pops()==='fromtest'&&await rows()==='d2,l2,m2,board,owned',await rows());
  check('every row can be tapped with a thumb, and nothing spills off the side',await p.$$eval('[data-fvrow]',a=>a.every(x=>x.getBoundingClientRect().height>=44))&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.click('[data-fvrow="owned"]');await w();await p.reload();await w(400);check('a row you take off stays off after a refresh',await p.getAttribute('[data-fvrow="owned"]','aria-checked')==='false'&&/4/.test(await p.textContent('[data-fvyes]')));
  check('nothing has changed yet',JSON.stringify(await S())===JSON.stringify(real));
  await p.click('[data-fvyes]');await w();const s=await S(),L=n=>s.lists.filter(l=>l.name===n);
  check('the new list is here with its cards, versions, tag and sort',L('DOF').length===1&&JSON.stringify(L('DOF')[0].cards)===JSON.stringify(test.lists[3].cards)&&s.tags.some(x=>x.name==='combos')&&L('DOF')[0].by[0]==='cost');
  check('a deck changed in the test version comes in as a second one, and the one that was here is exactly as it was',JSON.stringify(s.lists.slice(0,3))===JSON.stringify(real.lists)&&L('changed (test)').length===1&&L('changed (test)')[0].cards['OP01-016']===4&&s.lists.length===5,s.lists.map(l=>l.name).join());
  check('the theme is here with its picture, and the one in use didn\'t change',s.themes.cur==='m1'&&s.themes.mine.map(x=>x.name).join()==='my sky,sunset'&&await p.evaluate(()=>localStorage.getItem('skypiedia2.photo.m2'))===px);
  check('most wanted and buy lists came along, and cards you own stayed as they were',s.bounty.me.cards['OP05-119']===1&&s.bounty.from.l2.cards['OP01-025']===2&&s.bounty.from.b1.name==='shop trip'&&JSON.stringify(s.owned)===JSON.stringify(real.owned));
  check('the pop-up closed by itself on home, which doesn\'t ask again',await pops()===''&&!(await p.$('#home-fromtest')));
  check('the test version still has everything',await T()===t0);
  await p.evaluate(()=>nav.go('account'));await w();await p.click('#go-fromtest');await w();check('your account page still has what you left out',await rows()==='owned');
  await p.click('[data-fvyes]');await w();check('bringing cards you own only fills in what was missing',JSON.stringify((await S()).owned)===JSON.stringify({'OP01-016':2,'OP01-025':3}));
  check('once everything is here the account page doesn\'t mention it',!(await p.$('#go-fromtest')));
  await p.evaluate(()=>{const l=LIB.all().find(x=>x.name==='DOF');l.cards['OP01-025']=9;l.ts=Date.now();store.save();nav.go('home')});await w();check('changing it here later never offers it again',await p.evaluate(()=>!FROMT.items().length));
  p=await open({seed});await p.click('#home-fromtest button');await w();await p.click('[data-fvno]');await w();check('"not now" changes nothing and home stops asking',JSON.stringify(await S())===JSON.stringify(real)&&!(await p.$('#home-fromtest')));
  const five={...real,themes:{cur:'m1',mine:['m1','x2','x3','x4','x5'].map(i=>theme(i,i==='m1'?'my sky':i))}};
  p=await open({seed:{...seed,'skypiedia2.v1':five}});await p.click('#home-fromtest button');await w();await p.click('[data-fvyes]');await w();
  check('with five themes already, it says which one had no room and loses nothing',/no room for sunset/i.test(await p.textContent('.pop-layer'))&&(await S()).themes.mine.length===5&&await rows()==='m2');
  p=await open({seed:{'skypiedia2.v1':real}});check('someone who never used the test version sees none of this',!(await p.$('#home-fromtest')));
  p=await open({test:1,seed});check('the test version itself doesn\'t show it',!(await p.$('#home-fromtest')));
};
