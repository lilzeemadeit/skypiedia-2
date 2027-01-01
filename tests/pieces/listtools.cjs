// Library edit (merge, add to a deck, tag), cards you own, and sending a picture.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[{id:'t1',name:'keep',color:'#4f8fe0'}],decks:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':3},vers:{},ts:1},
    {id:'l1',type:'list',name:'red bits',tags:['t1'],cards:{'OP01-016':2,'OP01-025':6},cnotes:{'OP01-025':'big one'},notes:'one',ts:3},{id:'l2',type:'list',name:'mix',tags:[],cards:{'OP01-016':1,'OP01-077':2},ts:2}]}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n),pops=()=>p.evaluate(()=>nav.cur().pops.map(x=>x.name).join()),L=id=>p.evaluate(i=>LIB.byId(i),id);
  await p.evaluate(()=>nav.go('library',{tab:'lists'}));await w();await p.click('[data-lbedit="1"]');await w();
  check('in library edit, merge, add to a deck and tag wait until something is picked',await p.evaluate(()=>['merge','todeck','tag'].every(k=>document.querySelector(`[data-lbact=${k}]`).disabled)));
  await p.click('[data-lbsel=l1]');await p.click('[data-lbsel=l2]');await w();
  await p.click('[data-lbact=tag]');await w();await p.click('#lt-sugg [data-tagid=t1]');await w();
  check('tagging picked lists puts the tag on all of them',(await L('l1')).tags.join()==='t1'&&(await L('l2')).tags.join()==='t1');
  await p.fill('#lt-tagq','shiny');await p.click('#lt-sugg [data-tagnew]');await w();
  check('a new tag made there goes on all of them too',(await L('l1')).tags.length===2&&(await L('l2')).tags.length===2);
  await p.click('[data-lttagoff=t1]');await w();check('× takes a tag off all of them',!(await L('l1')).tags.includes('t1')&&!(await L('l2')).tags.includes('t1'));
  await p.click('.pop-layer [data-close]');await w();check('closing it leaves you in edit with the same lists picked',(await pops())===''&&(await p.$$('.lb-lrow.on')).length===2);
  await p.click('[data-lbact=todeck]');await w();const fit=await p.textContent('.pop-layer .lib-card');
  await p.click('.pop-layer [data-ltcol="2"]');await w();await p.click('[data-ltdeck=d1]');await w();let d=await L('d1');
  check('add to a deck copies only cards in its colors, at most 4 of each, with the highlight you picked',/2 of 3/.test(fit)&&d.cards['OP01-016']===3&&d.cards['OP01-025']===4&&!d.cards['OP01-077']&&d.hl['OP01-025'].c===2,JSON.stringify(d));
  check('the lists stay exactly as they were',(await L('l1')).cards['OP01-025']===6);
  await p.click('[data-ltundo]');await w();d=await L('d1');check('undo takes them back out',d.cards['OP01-016']===3&&!d.cards['OP01-025']&&!d.hl);
  await p.click('.pop-layer [data-close]');await w();
  await p.click('[data-lbact=merge]');await w();await p.click('[data-nmput]');await p.fill('#nm-name','all red');await p.click('[data-nmgo]');await w();
  const m=await p.evaluate(()=>LIB.lists().find(l=>l.name==='all red'));
  check('merge makes a new list with every card added up, notes kept, and opens it',m&&m.cards['OP01-016']===3&&m.cards['OP01-025']===6&&m.cards['OP01-077']===2&&m.cnotes['OP01-025']==='big one'&&m.notes==='one'&&(await p.textContent('.top h1'))==='all red');
  check('the old lists go to the archive only because you asked, and nothing is deleted',(await L('l1')).archived&&(await L('l2')).archived);
  await p.goBack();await w();check('back from the merged list returns to your library',await p.evaluate(()=>nav.cur().name==='library'));
  // own
  await p.evaluate(()=>{GAL.save('browse','glist');nav.go('deck',{id:'d1'})});await w();check('a deck says nothing about owning until you mark something',!(await p.$('.dk-own')));
  await p.click('.ls-more');await p.click('[data-dkmenu=own]');await w();await p.click('.pop-layer [data-own="OP01-016"][data-d="1"]');await w();
  check('⋯ › cards i own counts each card',(await p.evaluate(()=>OWN.of('OP01-016')))===1&&/own 1 of 3/.test(await p.textContent('.pop-layer')));
  await p.click('[data-owdo=all]');await w();const allN=await p.evaluate(()=>[OWN.of('OP01-016'),OWN.of('OP01-001')].join());await p.click('[data-owdo=undo]');await w();
  check('"i have all of these" fills them in, the leader too, and undo puts the numbers back',allN==='3,1'&&(await p.evaluate(()=>[OWN.of('OP01-016'),OWN.of('OP01-001')].join()))==='1,0');
  await p.click('.pop-layer [data-close]');await w();check('the deck then says how much of it you own, on top and beside each card',/you own 1 of 3/.test(await p.textContent('.dk-own'))&&/own 1 of 3/.test(await p.textContent('.dk-page .ls-row:nth-child(2)')));
  await p.click('.dk-page [data-dkcard="OP01-016"]');await w();const quiet=/you have 1 in your collection/.test(await p.textContent('.cw-own'))&&!(await p.$('.cw-own [data-own]'));await p.click('[data-ownedit]');await w();await p.click('.pop-layer .cw-own [data-own][data-d="1"]');await w();
  check('the card window says how many you have in one quiet line, and "edit" opens − and + right there',quiet&&/you have 2 in your collection/.test(await p.textContent('.cw-own')));
  check('the card window shows the same number and changes it',(await p.evaluate(()=>OWN.of('OP01-016')))===2&&(await pops())==='card');
  await p.reload();await w(400);check('refresh keeps what you own',(await p.evaluate(()=>OWN.of('OP01-016')))===2);
  // picture
  await p.evaluate(()=>{nav.closeAll()});await w();await p.evaluate(()=>{const l=LIB.lists().find(l=>l.name==='all red');nav.go('list',{id:l.id})});await w();
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=60;c.height=84;const g=c.getContext('2d');g.fillStyle='#ff0000';g.fillRect(0,0,60,84);return c.toDataURL('image/png').split(',')[1]});
  await p.route(/card-img/,r=>r.fulfill({contentType:'image/png',headers:{'Access-Control-Allow-Origin':'*'},body:Buffer.from(png,'base64')}));
  await p.click('.ls-more');await p.click('[data-lsmenu=pic]');await p.waitForSelector('.pc-img');
  const px=await p.evaluate(async()=>{const i=document.querySelector('.pc-img');await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.drawImage(i,0,0);const a=g.getImageData(130,300,1,1).data;return [i.naturalWidth,a[0]>200&&a[1]<60]});
  check('send as a picture makes one real picture with the card art in it',px[0]===2160&&px[1],px.join());
  check('it can be saved as a file named after the list',(await p.getAttribute('.pc-box a','download'))==='all red.jpg');
};
