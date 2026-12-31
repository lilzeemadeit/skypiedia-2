// Back and home, top left on every page (Z, 2026-12-31).
module.exports=async({open,check})=>{
  const many={};for(const n of [16,25,13,6,4,5,17,2,7,8,9,10])many['OP01-0'+String(n).padStart(2,'0')]=2;
  const seed={'skypiedia2.v1':{v:1,tags:[],lists:[{id:'d1',type:'deck',leader:'OP01-001',name:'a deck with a really long name to squeeze',cards:many,vers:{},ts:1},{id:'l1',type:'list',name:'red bits',tags:[],cards:many,ts:3}]}};
  const p=await open({test:1,seed}),w=(n=120)=>p.waitForTimeout(n);
  const pages=await p.evaluate(()=>Object.keys(SCREENS).filter(k=>!SCREENS[k].popup&&k!=='home'&&k!=='showshop')),args={deck:{id:'d1'},list:{id:'l1'},leader:{id:'OP01-001'},lvl55:{id:'d1'}},bad=[];
  for(const name of pages){await p.evaluate(([n,a])=>{nav.replace({name:'home',params:{},pops:[],depth:0});nav.go(n,a||{})},[name,args[name]]);await w();
    const r=await p.evaluate(n=>{const h=document.querySelector('.top-nav [data-go="home"]'),b=document.querySelector('.top-nav [data-back]'),t=document.querySelector('.top h1');if(!h||!b)return 'missing';const x=h.getBoundingClientRect(),y=t.getBoundingClientRect();return x.left<80&&x.top<40&&y.left>=x.right&&y.width>60&&Math.abs(y.top+y.height/2-x.top-x.height/2)<14&&document.documentElement.scrollWidth<=innerWidth?'':[x.left,x.top,y.left,y.width,y.top,document.documentElement.scrollWidth].join()},name);if(r)bad.push(name+' '+r);
    await p.click('.top-nav [data-go="home"]');await w();if(await p.evaluate(()=>nav.cur().name)!=='home')bad.push(name+' stays')}
  check('every page (but the one you hand to the seller) has back and home at the top left, beside its title, and home goes home',pages.length>=10&&!bad.length,bad.join(' | '));
  for(const [n,a] of [['deck',{id:'d1'}],['list',{id:'l1'}]]){await p.evaluate(([n,a])=>{nav.go(n,a);scrollTo(0,99999)},[n,a]);await w();
    check(`scrolled to the bottom of a ${n}, back and home are still there at the top left`,await p.evaluate(()=>scrollY>200&&[...document.querySelectorAll('.top-nav button')].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<80&&document.elementFromPoint(r.left+20,r.top+20).closest('button')===b})));
    const y=await p.evaluate(()=>scrollY);await p.click('.top-nav [data-go="home"]');await w();const at=await p.evaluate(()=>nav.cur().name);await p.goBack();await w();
    check(`home from a ${n}, then back, returns to the same spot in it`,at==='home'&&await p.evaluate(([n,y])=>nav.cur().name===n&&Math.abs(scrollY-y)<3,[n,y]))}
  await p.click('.top-nav [data-go="home"]');await w();await p.reload();await w(300);check('refresh after tapping home stays home, with nothing deleted',await p.evaluate(()=>nav.cur().name==='home'&&LIB.decks().length===1&&LIB.lists().length===1));
};
