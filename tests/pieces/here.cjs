// The card window opened inside a deck or list: one big button adds to it, "add to others" opens the rest.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':3,'OP01-025':2},vers:{},ts:1},{id:'l1',type:'list',name:'bits',tags:[],cards:{'OP01-025':1},ts:2}],owned:{}}};
  const p=await open({test:1,seed}),w=(n=200)=>p.waitForTimeout(n),txt=s=>p.$eval(s,x=>x.textContent).catch(()=>''),n=(id,c)=>p.evaluate(([a,b])=>LIB.count(LIB.byId(a),b),[id,c]),pops=()=>p.evaluate(()=>nav.cur().pops.map(x=>x.name).join());
  const bar='.pop-layer:last-of-type .cw-here',plus=bar+' [data-cwdeck="1"]',minus=bar+' [data-cwdeck="-1"]';
  for(const [vw,vh,how] of [[390,844,'phone'],[1440,900,'computer']]){
    await p.setViewportSize({width:vw,height:vh});
    await p.evaluate(()=>{const s=store.get();s.lists.find(x=>x.id==='d1').cards={'OP01-016':3,'OP01-025':2};s.lists.find(x=>x.id==='l1').cards={'OP01-025':1};store.save();nav.go('deck',{id:'d1'});nav.pop('addcards',{id:'d1'});nav.pop('card',{id:'OP01-006'})});await w(400);
    check(`from "add cards" in a deck, the card window has one big "add to this deck" (${how})`,/add to this deck/.test(await txt(plus))&&!(await p.$('.cw-acts'))&&/0 in this deck · 5 \/ 50/.test(await txt(bar)));
    check(`it is in view without scrolling (${how})`,await p.$eval(plus,x=>{const r=x.getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest('button')===x}));
    await p.click(plus);await w();await p.click(plus);await w();
    check(`two taps put two in this deck, and the window stays open (${how})`,await n('d1','OP01-006')===2&&/2 in this deck · 7 \/ 50/.test(await txt(bar))&&await pops()==='addcards,card');
    await p.click(minus);await w();check(`− takes one back out (${how})`,await n('d1','OP01-006')===1);
    await p.click(bar+' .cw-others');await w();check(`"add to others" opens your decks and lists on top (${how})`,await pops()==='addcards,card,addto'&&/my zoro/.test(await txt('.pop-layer[data-pop-name=addto]')));
    check(`there, decks of other colors say what they can't hold (${how})`,/can't hold red cards/.test(await p.evaluate(()=>W('cantHold','red'))));
    check(`and finding a deck by its leader says "leader: …" (${how})`,/^leader: \D/.test(await p.evaluate(()=>W('foundLeader','Zoro'))));
    await p.goBack();await w();check(`back comes back to the card (${how})`,await pops()==='addcards,card'&&/1 in this deck/.test(await txt(bar)));
    await p.reload();await w(500);check(`refresh keeps the card and the button (${how})`,await pops()==='addcards,card'&&/1 in this deck/.test(await txt(bar)));
    await p.click('#cw-img');await w(300);check(`the big picture has the same button (${how})`,await pops()==='addcards,card,zoom'&&/add to this deck/.test(await txt('.zoom-acts-here')));
    await p.click('.zoom-acts-here [data-cwdeck="1"]');await w();check(`and it adds too, staying on the big picture (${how})`,await n('d1','OP01-006')===2&&await pops()==='addcards,card,zoom');
    await p.goBack();await w();await p.goBack();await w();check(`closing the card lands on "add cards", with the new amount (${how})`,await pops()==='addcards'&&await p.evaluate(()=>LIB.size(LIB.byId('d1')))===7);
    await p.evaluate(()=>nav.pop('card',{id:'OP01-016'}));await w();await p.click(plus);await w();
    check(`at 4 copies the button stops and says why (${how})`,await n('d1','OP01-016')===4&&await p.$eval(plus,x=>x.disabled)&&/4 is the most/.test(await txt(bar)));
    await p.evaluate(()=>nav.update({id:'OP01-077'}));await w();check(`a card this leader can't hold can't be added, and it says so (${how})`,await p.$eval(plus,x=>x.disabled)&&/can't hold it/.test(await txt(bar)));
    await p.evaluate(()=>{nav.go('list',{id:'l1'});nav.pop('card',{id:'OP01-025'})});await w();await p.click(plus);await w();
    check(`inside a list it says "add to this list" and adds there (${how})`,/add to this list/.test(await txt(plus))&&await n('l1','OP01-025')===2&&/2 in this list/.test(await txt(bar)));
    await p.evaluate(()=>nav.update({id:'OP01-001'}));await w();check(`a leader in a list keeps "build a deck" too (${how})`,/build a deck/.test(await txt('.cw-acts'))&&/add to this list/.test(await txt(bar)));
    check(`nothing spills off the side (${how})`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.pop-sheet')].every(x=>x.scrollWidth<=x.clientWidth+1)));
    await p.evaluate(()=>{nav.go('search');nav.pop('card',{id:'OP01-025'})});await w();check(`from search it still has "add to deck" and "add to list" (${how})`,!(await p.$('.cw-here'))&&/add to deck.*add to list/.test(await txt('.cw-acts')));
  }
};
