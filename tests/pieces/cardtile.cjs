// Nothing covers a card's picture, and every price is a link.
module.exports=async({open,check})=>{
  const seed={'skypiedia2.v1':{v:1,lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'my zoro',cards:{'OP01-016':3,'OP01-025':4},vers:{},ts:1},{id:'l1',type:'list',name:'red bits',tags:['L:OP01-001'],cards:{'OP01-016':2,'OP01-025':6},ts:3}]}};
  const p=await open({test:1,seed}),w=(n=150)=>p.waitForTimeout(n);
  const clear=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel)].map(x=>{const n=x.querySelector('.dk-n'),r=x.querySelector('.ph').getBoundingClientRect();return n&&n.getBoundingClientRect().top>=r.bottom-1}),sel);
  await p.evaluate(()=>nav.go('deck',{id:'d1'}));await w();let c=await clear('.dk-grid .ls-tile');
  check('on a deck, counts and the word "leader" sit under the pictures, so a leader\'s life always shows',c.length===3&&c.every(Boolean));
  await p.click('[data-gal=g2]');await w();await p.reload();await w(400);check('the deck uses the same size buttons as search, and refresh keeps your pick',await p.$eval('.dk-grid',x=>x.classList.contains('g2')));
  await p.evaluate(()=>{GAL.save('list','g3');nav.go('list',{id:'l1'})});await w();c=await clear('.gal .ls-tile');check('on a list, counts sit under the pictures too',c.length===2&&c.every(Boolean));
  await p.evaluate(()=>nav.go('leader',{id:'OP01-001',tab:'lists',big:'l1'}));await w();
  check('and on the leader page',await p.evaluate(()=>[...document.querySelectorAll('.lp-c')].every(x=>{const n=x.querySelector('.dk-n');return n&&n.getBoundingClientRect().top>=x.querySelector('.ph').getBoundingClientRect().bottom-1})));
  await p.evaluate(()=>{CARDSEQ.set(['OP01-016','OP01-025','OP01-017']);nav.pop('card',{id:'OP01-025'})});await p.waitForSelector('.cw-th a.px');
  check('in the card window every price is a link to that version on TCGplayer',await p.evaluate(()=>[...document.querySelectorAll('.cw-th')].every(x=>{const a=x.querySelector('a');return !a||a.href.endsWith('/product/'+x.dataset.tcg)&&a.target==='_blank'})&&/\/product\/\d+$/.test(document.querySelector('.cw-price a.big').href)));
  check('the arrows to the next card cover neither the picture nor the words',await p.evaluate(()=>{const b=s=>document.querySelector(s).getBoundingClientRect(),n=b('.cw-nav.next'),v=b('.cw-nav.prev'),a=b('.cw-art'),s=b('.cw-stats');return v.right<=a.left+1&&n.left>=s.right-1}));
};
