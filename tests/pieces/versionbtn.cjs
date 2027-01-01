// A small "version" button beside every amount, and the same card in several versions in one list.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':3,'OP01-025':4},vers:{},ts:1},{id:'l1',type:'list',name:'red bits',tags:[],cards:{'OP01-016':2,'OP01-025':6},cnotes:{'OP01-016':'binder'},ts:3}]}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n),pops=()=>p.evaluate(()=>(nav.cur().pops||[]).map(x=>x.name).join()),L=()=>p.evaluate(()=>LIB.byId('l1').cards),tile='.gal .ls-tile:has([data-lcard="OP01-016"])';
  for(const [size,kind] of [['g2','big'],['g3','middle'],['g4','small']])for(const [pg,id] of [['list','l1'],['deck','d1']]){
    await p.evaluate(([s,pg,id])=>{GAL.save('list',s);GAL.save('browse',s);nav.go(pg,{id})},[size,pg,id]);await w();
    const r=await p.evaluate(()=>[...document.querySelectorAll('.ls-tile')].map(x=>{const b=q=>x.querySelector(q).getBoundingClientRect(),v=b('.ls-ver'),n=b('.dk-n'),c=x.getBoundingClientRect();return v.top>=b('.ph').bottom-1&&v.top>=n.bottom-1&&v.right<=c.right+1&&v.left>=c.left-1&&v.width>=26}));
    check(`on a ${pg} with ${kind} pictures, a version button sits right under every amount, under the picture`,r.length>=2&&r.every(Boolean),r.join());
  }
  await p.evaluate(()=>{GAL.save('list','g2');nav.go('list',{id:'l1'})});await w();
  await p.click(tile+' .ls-open');await w();check('tapping the picture still opens the card',(await pops())==='card');await p.goBack();await w();
  await p.click(tile+' .ls-ver');await p.waitForSelector('.vr-t.on');const n=a=>p.$eval(`.vr-t:has([data-vr="${a}"]) .vr-step b`,b=>+b.textContent);
  check('the button opens change version, with an amount under every version',(await pops())==='version'&&(await p.$$('.vr-step')).length===(await p.$$('.vr-t')).length&&await n('OP01-016')===2);
  const a=await p.$eval('.vr-t:not(.on) [data-vr]',x=>x.dataset.vr),st=(k,d)=>`[data-vrstep="${k}"][data-d="${d}"]`;
  await p.click(st(a,1));await w();let c=await L();check('+ under another version adds it next to the one you have, which keeps its amount and note',(await pops())==='version'&&c['OP01-016']===2&&c[a]===1&&await p.evaluate(()=>VSET.note(LIB.byId('l1'),'OP01-016')==='binder'),JSON.stringify(c));
  await p.reload();await w(400);check('refresh keeps the pop-up open with the amounts',(await pops())==='version'&&await n(a)===1);
  await p.click('.bb-foot [data-close]');await w();
  const spl=await p.evaluate(()=>[...document.querySelectorAll('.gal .ls-tile')].map(x=>[x.querySelectorAll('.ph img').length,x.querySelector('.dk-n').textContent].join()));
  check('on the list it is one card with its art split between the versions, and one total',(await pops())===''&&spl.length===2&&spl.includes('2,×3')&&spl.includes('1,×6'),spl.join(' '));
  await p.evaluate(()=>{GAL.save('list','glist');nav.redraw()});await w();const row='.ls-row:has(.by-split)';check('in rows too, with how many of each written out',/2 regular/.test(await p.textContent(row))&&/×3/.test(await p.textContent(row))&&/binder/.test(await p.textContent(row)));
  await p.click(row+' .by-ver');await w();await p.click(st('OP01-016',-1));await w();await p.click(st('OP01-016',-1));await w();c=await L();
  check('− takes one version out, the note stays with the card, and the last copy can\'t slip away',!c['OP01-016']&&c[a]===1&&await p.$eval(st(a,-1),b=>b.disabled)&&await p.evaluate(()=>VSET.note(LIB.byId('l1'),'OP01-016')==='binder'),JSON.stringify(c));
  await p.click(st(a,1));await w();await p.click('[data-vr="OP01-016"]');await w();check('tapping a picture offers to switch all of them',/switch all to this/.test(await p.textContent('.bb-foot')));
  await p.goBack();await w();check('back without pressing it changes nothing',(await pops())===''&&(await L())[a]===2);
  await p.click(`.ls-row:has([data-lcard="${a}"]) .by-ver`);await w();await p.click('[data-vr="OP01-016"]');await w();await p.click('[data-vruse]');await w();c=await L();check('"switch all to this" moves every copy, and no card is lost',(await pops())===''&&!c[a]&&c['OP01-016']===2,JSON.stringify(c));
  // decks
  await p.evaluate(()=>{GAL.save('browse','g3');nav.go('deck',{id:'d1'})});await w();const dt='.ls-tile:has([data-dkcard="OP01-016"])',D=()=>p.evaluate(()=>{const d=LIB.byId('d1');return {n:d.cards['OP01-016'],v:VSET.of(d,'OP01-016'),size:LIB.size(d)}});
  await p.click(dt+' .ls-ver');await p.waitForSelector('.vr-t:not(.on)');await p.click(st(a,1));await w();let d=await D();
  check('a deck can hold two versions of a card too, and still never more than 4 copies',d.n===4&&d.size===8&&d.v.length===2&&await p.$eval(st(a,1),b=>b.disabled)&&/another copy/.test(await p.textContent('.pop-body')),JSON.stringify(d));
  await p.click(st('OP01-016',-1));await w();await p.click(st(a,1));await w();await p.goBack();await w();d=await D();check('take one off, put one on: 2 and 2, one split card, ×4',JSON.stringify(d.v)===JSON.stringify([['OP01-016',2],[a,2]])&&(await p.$$(dt+' .ph img')).length===2&&/×4/.test(await p.textContent(dt)),JSON.stringify(d));
  await p.reload();await w(400);check('refresh keeps it',(await D()).v.length===2);
  check('rules, colors and the buy list still count it as 4 of one card',await p.evaluate(()=>{const d=LIB.byId('d1');return OWN.needs(d).find(x=>x[0]==='OP01-016')[1]===4&&E.deckCards(d).find(x=>x.c.id==='OP01-016').n===4}));
  check('taking copies out goes down to nothing, with nothing left behind',await p.evaluate(()=>{const d=LIB.copyList(LIB.byId('d1'));let i=0;while(LIB.step(d,'OP01-016',DK.art(d,'OP01-016'),-1))i++;const ok=i===4&&!d.cards['OP01-016']&&!(d.alts||{})['OP01-016'];LIB.remove(d);return ok}));
  check('adding another art of a card already in the deck puts it next to the first',await p.evaluate(a=>{const d=LIB.mkDeck('OP01-001');LIB.step(d,'OP01-016','OP01-016',1);LIB.step(d,'OP01-016',a,1);const v=VSET.of(d,'OP01-016');LIB.remove(d);return v.length===2&&v.every(x=>x[1]===1)},a));
  check('copying from a list or deck with two versions, or adding it as a package, brings both',await p.evaluate(a=>{const l=LIB.mkList('two');l.cards={'OP01-016':2,[a]:2};const mk=()=>LIB.mkDeck('OP01-001'),is=d=>JSON.stringify(VSET.of(d,'OP01-016').map(x=>x[1]))==='[2,2]',x=mk(),y=mk(),z=mk();FROM.addAll(x,l);FROM.addAll(y,x);PK.add(z,l,null);const ok=is(x)&&is(y)&&is(z);[l,x,y,z].forEach(i=>LIB.remove(i));return ok},a));
  await p.click('.ls-tile:has([data-lhbig]) .ls-ver');await p.waitForSelector('.vr-t:not(.on)');check('there is one leader, so its pop-up has no amounts',!(await p.$('.vr-step')));
  await p.click('.vr-t:not(.on) [data-vr]');await w();const la=await p.$eval('.vr-t.on [data-vr]',x=>x.dataset.vr);await p.click('[data-vruse]');await w();check('the leader\'s art can be switched the same way',await p.evaluate(la=>{const d=LIB.byId('d1');return DK.art(d,d.leader)===la},la));
  await p.evaluate(()=>{GAL.save('browse','glist');nav.redraw()});await w();check('and from its row',!!(await p.$('.ls-row:has([data-lhbig]) .by-ver')));
  // a printing saved under TCGplayer's number before we knew which of Bandai's arts it is
  const tw=await p.evaluate(async()=>{await PRICES.load();const k=Object.keys(PAIRS).find(k=>E.BY[E.baseOf(k)].cat==='Character'&&E.BY[E.baseOf(k)].col.includes('R')&&PRICES.of(k)),id=E.baseOf(k),old=id+'~t'+PRICES.of(k).pid,l=LIB.mkList('old'),d=LIB.mkDeck('OP01-001');
    LIB.step(l,id,old,1);LIB.step(l,id,k,1);LIB.step(d,id,old,1);LIB.step(d,id,k,1);return {k,id,old,l:l.id,lc:l.cards,dv:VSET.of(d,id),held:QS.held(l,E.BY[id],k)}});
  check('adding the same printing again counts up the one you saved before, on lists and decks',JSON.stringify(tw.lc)===JSON.stringify({[tw.old]:2})&&JSON.stringify(tw.dv)===JSON.stringify([[tw.old,2]])&&tw.held===2,JSON.stringify(tw));
  await p.evaluate(t=>{nav.go('list',{id:t.l});nav.pop('version',{for:'own',id:t.l,k:t.old})},tw);await p.waitForSelector('.vr-t.on');
  check('change version shows that printing once, with its amount',(await p.$$('.vr-t')).length===await p.evaluate(id=>PRICES.all(id).length,tw.id)&&await n(tw.old)===2&&!(await p.$(`[data-vr="${tw.k}"]`)));
  await p.click(st(tw.old,1));await w();check('and + there adds to it',await p.evaluate(t=>JSON.stringify(LIB.byId(t.l).cards)===JSON.stringify({[t.old]:3}),tw));await p.goBack();await w();
  check('nothing spills off the side',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
};
