// A pair ban names the other card as a link: tap it to see that card, and come back to where you were.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP11-040',name:'luffy',cards:{'OP11-067':2,'OP08-069':1},vers:{},ts:1}],owned:{}}};
  const p=await open({test:1,seed}),w=(n=250)=>p.waitForTimeout(n),pops=()=>p.evaluate(()=>nav.cur().pops.map(x=>x.name+':'+(x.params.id||'')).join()),top='.pop-layer:last-of-type ',txt=s=>p.$eval(s,x=>x.textContent).catch(()=>''),links=s=>p.$$eval(s+' [data-pairsee]',a=>a.map(x=>x.dataset.pairsee).join());
  for(const [vw,vh,how] of [[390,844,'phone'],[1440,900,'computer']]){
    await p.setViewportSize({width:vw,height:vh});
    await p.evaluate(()=>{nav.go('search');CARDSEQ.set(['OP01-016','EB04-058','OP07-115']);nav.pop('card',{id:'EB04-058'})});await w();
    check(`the card window's pair ban names the other card as a link (${how})`,/can't be in the same deck as I Re-Quasar Helllp!! \(OP07-115\)/.test(await txt(top+'.cw-warn'))&&await links(top+'.cw-warn')==='OP07-115');
    await p.click(top+'[data-pairsee]');await w();check(`tapping it opens that card on top (${how})`,await pops()==='card:EB04-058,card:OP07-115');
    await p.reload();await w(500);check(`refresh keeps both open (${how})`,await pops()==='card:EB04-058,card:OP07-115');
    await p.goBack();await w();check(`back returns to the first card, with its ‹ › order as it was (${how})`,await pops()==='card:EB04-058'&&await p.evaluate(()=>CARDSEQ.near('EB04-058').prev==='OP01-016'));
    await p.click(top+'[data-pairsee]');await w();await p.click(top+'[data-close]');await w();check(`× on it closes only that card (${how})`,await pops()==='card:EB04-058');
    await p.evaluate(()=>nav.update({id:'EB05-001'}));await w();check(`a card with two pair bans links both (${how})`,await links(top+'.cw-warn')==='OP13-001,OP01-002'&&/ or /.test(await txt(top+'.cw-warn')));
    await p.evaluate(()=>nav.go('deck',{id:'d1'}));await w();if(!(await p.$('.dk-issues'))){await p.click('[data-dkchk]');await w()}
    check(`a deck's "to fix" links every card in its pair bans, and the number matches (${how})`,await links('.dk-issues')==='OP11-040,OP11-067,OP11-040,OP08-069'&&(await p.$$('.dk-issues>div')).length===+(await txt('[data-dkchk]')).match(/\d+/)[0]);
    await p.click('.dk-issues [data-pairsee="OP08-069"]');await w();check(`tapping one opens it over the deck (${how})`,await pops()==='card:OP08-069'&&/1 in this deck/.test(await txt('.cw-here')));
    await p.click(top+'[data-pairsee="OP11-040"]');await w();check(`and from there its partner, the leader (${how})`,await pops()==='card:OP08-069,card:OP11-040');
    await p.goBack();await w();await p.goBack();await w();check(`back twice lands on the deck with "to fix" still open (${how})`,await pops()===''&&!!(await p.$('.dk-issues')));
    await p.evaluate(()=>{nav.pop('addcards',{id:'d1'});nav.pop('card',{id:'OP11-067'})});await w();await p.click(top+'[data-pairsee]');await w();await p.goBack();await w();
    check(`from "add cards" it comes back to the card you were adding (${how})`,await pops()==='addcards:d1,card:OP11-067');
    check(`nothing spills off the side (${how})`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.pop-sheet')].every(x=>x.scrollWidth<=x.clientWidth+1)));
  }
};
