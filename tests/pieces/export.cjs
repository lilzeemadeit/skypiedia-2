// "export" on the deck page: text in the format you pick, or a picture to save, send or print.
module.exports=async({open,check})=>{
  const cards={};['OP01-016','OP01-025','OP01-013','OP01-006','OP01-004','OP01-005'].forEach(c=>{cards[c]=4});
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards,vers:{},ts:1}]}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n);await p.evaluate(()=>nav.go('deck',{id:'d1'}));await w();
  check('the deck page has an "export/share" button right beside "import", and both fit on a phone',await p.evaluate(()=>{const i=document.querySelector('.dk-foot [data-pop="deckimport"]'),x=document.querySelector('.dk-foot [data-pop="deckshare"]');return i.textContent==='import'&&x.textContent==='export/share'&&i.nextElementSibling===x&&x.scrollWidth<=x.clientWidth&&x.getBoundingClientRect().right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth}));
  await p.click('[data-pop="deckshare"]');await w();
  check('export offers text or picture, and text comes in three formats',(await p.$$('.ex-seg button')).length===2&&(await p.$$('[data-dkkind]')).length===3&&/^1xOP01-001\n4xOP01-0/.test(await p.inputValue('#dk-exp')));
  await p.click('[data-dkkind="plain"]');await w();const v=await p.inputValue('#dk-exp');await p.click('.ex-seg [data-dkfmt="sim"]');await w();
  check('picking a format changes the text, and tapping "text" again keeps your format',!/OP01/.test(v)&&/Zoro/.test(v)&&await p.inputValue('#dk-exp')===v);
  // a stand-in for the card pictures, so this doesn't need the internet
  await p.route('**/functions/v1/card-img**',r=>r.fulfill({contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="838"><rect width="600" height="838" fill="#a33"/></svg>'}));
  await p.click('.ex-seg [data-dkfmt="image"]');await p.waitForSelector('.pc-img');
  check('the picture is big enough to print sharp (2160 across), and shows whole on the screen',await p.evaluate(()=>{const i=document.querySelector('.pc-img');return i.naturalWidth===2160&&i.getBoundingClientRect().width<innerWidth}));
  const drawn=()=>p.evaluate(()=>DECKPIC._c.d1.key),sw=()=>p.getAttribute('[data-pcprice]','aria-checked');const k0=await drawn();
  check('prices start switched off, and the switch says which day they are from',(await sw())==='false'&&!/\$/.test(k0)&&/TCGplayer market prices, \w+ \d+, 20\d\d/.test(await p.textContent('.pc-asof')));
  await p.click('[data-pcprice]');await w(300);await p.waitForSelector('.pc-img');
  check('switching prices on puts one beside every count, for the version in the deck, with the total and the date on top',await p.evaluate(()=>{const d=LIB.byId('d1'),s=DECKPIC.spec(d),one=k=>PRICES.of(k).m,sum=s.items.reduce((a,x)=>a+one(x.art)*x.n,one(s.lead));return s.items.length===6&&s.items.every(x=>x.price===money(one(x.art)))&&s.sub2.includes(money(sum))&&s.sub3.includes(PRICES.P.asOf)&&DECKPIC._c.d1.key===DECKPIC.key(s)}),await p.evaluate(()=>JSON.stringify(DECKPIC.spec(LIB.byId('d1')).sub2)));
  check('a card with two versions shows both prices, and one with no price shows a dash',await p.evaluate(()=>{const P=PRICES.P,c=E.BY['OP01-016'],[a,b]=c.ver.map(x=>x[0]).filter(k=>PRICES.of(k)&&PRICES.of(k).m!=null);const l={id:'x',type:'list'},s=DECKPIC.priced(l,{sub:'',lead:null,items:[{c,n:2,art:a,v:[[a,1],[b,1]]},{c,n:1,art:'zz',v:[['nope',1]]}]});const m=[PRICES.of(a).m,PRICES.of(b).m].sort((x,y)=>x-y);return s.items[0].price===money(m[0])+'–'+m[1].toFixed(2)&&s.items[1].price==='—'&&/1 card has no price/.test(s.sub2)}));
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('.pc-box a[download]')]);
  check('"save picture" really saves a picture file named after the deck',d.suggestedFilename()==='my zoro.jpg'&&require('fs').statSync(await d.path()).size>20000);
  check('printing gets just the picture',await p.evaluate(()=>new Promise(ok=>{const add=document.body.append.bind(document.body);document.body.append=f=>{const go=f.onload;f.onload=()=>{f.contentWindow.print=()=>ok(f.contentDocument.images.length===1&&f.contentDocument.images[0].naturalWidth===2160);go()};add(f)};DECKPIC.print(DECKPIC.got(LIB.byId('d1')).pic)})));
  await p.reload();await w(400);check('refresh keeps export open on the picture, with prices still on',(await sw())==='true'&&await p.evaluate(()=>nav.cur().pops.map(x=>x.name).join()==='deckshare')&&!!(await p.$('.pc-box')));
  await p.goBack();await w();check('back closes export and leaves you on the deck',await p.evaluate(()=>nav.cur().name==='deck'&&!(nav.cur().pops||[]).length));
  const big=await p.evaluate(async()=>{const s={title:'x',sub:'',lead:null,items:Object.values(E.BY).slice(0,300).map(c=>({c,n:1,art:c.id}))};const g=DECKPIC.img;DECKPIC.img=async()=>null;const r=await DECKPIC.make(s);DECKPIC.img=g;return r.w*r.h<=16e6&&r.h<=16000});
  check('a very long list still makes a picture a phone can hold',big);
  const D=await p.context().browser().newContext({viewport:{width:1440,height:900},hasTouch:false}),q=await D.newPage();await q.goto(p.url());await q.evaluate(s=>{localStorage.setItem('skypiedia2.test.v1',JSON.stringify(s))},seed['skypiedia2.v1']);await q.reload();await q.route('**/functions/v1/card-img**',r=>r.abort());
  await q.evaluate(()=>{nav.go('deck',{id:'d1'});nav.pop('deckshare',{id:'d1',f:'image'})});await q.waitForSelector('.pc-img',{timeout:15000});
  check('on a computer there is a "print" button beside "save picture"',/print/.test(await q.textContent('.pc-box .lib-foot'))&&/save picture/.test(await q.textContent('.pc-box .lib-foot')));await D.close();
};
