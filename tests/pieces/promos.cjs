// Promos Bandai's card list leaves out (tools/extra-cards.json): found by search, with TCGplayer's picture, usable in a deck.
module.exports=async({open,check})=>{
  const p=await open({test:1,seed:{'skypiedia2.v1':{v:1,lists:[{id:'d1',type:'deck',leader:'P-086',name:'my law',cards:{'P-136':4},vers:{},ts:1}]}}}),w=(n=200)=>p.waitForTimeout(n);
  const src=s=>p.$eval(s,x=>x.currentSrc||x.src).catch(()=>'');
  await p.evaluate(()=>nav.pop('card',{id:'P-086'}));await p.waitForSelector('.cw-th');
  check('P-086 opens in the card window with its own TCGplayer picture, life and words',/tcgplayer-cdn.*\/620834_/.test(await src('.cw-art img'))&&await p.evaluate(()=>/Trafalgar Law/.test(document.querySelector('.pop,.sheet,#app').ownerDocument.body.innerText)&&/Heart Pirates/.test(document.body.innerText)));
  await p.reload();await p.waitForSelector('.cw-th');check('refresh keeps it open with the same picture',/620834_/.test(await src('.cw-art img')));
  await p.goBack();await w();await p.evaluate(()=>nav.pop('card',{id:'P-038'}));await p.waitForSelector('.cw-th');
  check('P-038 shows all three of its printings, each with its own picture',(await p.$$eval('.cw-th',x=>x.map(y=>y.dataset.tcg).join()))==='544794,579984,580034');
  await p.goBack();await w();await p.evaluate(()=>nav.go('deck',{id:'d1'}));await w();
  const pics=await p.$$eval('.dk-grid .ph img',x=>x.map(y=>y.src));
  check('a deck led by P-086 shows pictures for the promos in it',pics.length===2&&pics.some(s=>s.includes('/620834_'))&&pics.some(s=>s.includes('/690672_')));
};
