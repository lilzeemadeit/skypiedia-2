// Saving a theme, leaving without saving, placing and softening the pop-up picture, the picture behind menus, tapping beside a
// pop-up, and the parts of the account page (Z, 2026-12-31 and 2027-01-01). On the test version, phone size.
module.exports=async({open,check})=>{
  let p=await open({test:1});const w=n=>p.waitForTimeout(n||150),ev=(f,a)=>p.evaluate(f,a),txt=s=>p.textContent(s),at=()=>ev(()=>{const c=nav.cur();return c.name+'|'+c.pops.map(x=>x.name).join()}),saved=()=>ev(()=>({...THEME.saved(),n:THEME.mine().length})),bar=()=>p.$eval('#th-save',x=>x.textContent);
  const themes=async()=>{await ev(()=>{nav.go('home');nav.go('account')});await p.click('#go-themes');await w()},pick=async c=>{if(!(await p.$('[data-thacc]')))await p.click('[data-thopen="accent"]');await p.click(`[data-thacc="${c}"]`);await w(80)},css=k=>ev(k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim(),k);
  // the account page
  await p.click('#namepill');await w();
  check('your account shows who you are first, then the home page switches, then themes, with the theme editor on its own page',await ev(()=>{const y=s=>document.querySelector(s).getBoundingClientRect().top;return y('#tv-in')<y('#ac-home')&&y('#ac-home')<y('#go-themes')&&!document.querySelector('.th-tile')}));
  await p.click('#go-themes');await w();await p.reload();await w(300);const on=await at();await p.goBack();await w();check('the themes page survives refresh, and back goes to your account',on==='themes|'&&(await at())==='account|');
  // save
  await themes();await pick('#e8607a');await p.reload();await w(300);
  check('refresh keeps what you were changing, still not saved',(await ev(()=>THEME.cur().accent))==='#e8607a'&&(await saved()).accent!=='#e8607a'&&/not saved yet/.test(await bar()));
  await p.click('[data-sv="new"]');await w();check('"save as my own" says what it was saved as',/saved as “my sky island”/.test(await bar())&&(await saved()).accent==='#e8607a');
  await pick('#5b9cf0');check('your own theme offers both "save" and "save as new copy"',(await p.$$eval('#th-save .btn',a=>a.map(x=>x.textContent).join()))==='save,save as new copy');
  await p.click('[data-sv="save"]');await w();check('"save" changes that theme and makes no other',(await saved()).accent==='#5b9cf0'&&(await saved()).n===1&&!!(await p.$('[data-thacc]')));
  await pick('#5fbf7a');await p.click('[data-sv="new"]');await w();check('"save as new copy" makes a second one and leaves the first as it was',await ev(()=>THEME.mine().map(t=>t.accent).join()==='#5b9cf0,#5fbf7a'&&THEME.cur().name==='my sky island 2'));
  await pick('#f0904a');await p.click('[data-sv="undo"]');await w();check('"undo" goes back to what was saved and the bar goes away',(await css('--accent')).length>0&&(await ev(()=>THEME.cur().accent))==='#5fbf7a'&&(await bar())==='');
  // leaving
  await pick('#f0904a');await p.goBack();await w(300);check('back with unsaved changes stays on themes and asks',(await at())==='themes|themesave'&&/save your changes to “my sky island 2”/.test(await txt('.pop-sheet')));
  await p.reload();await w(300);check('refresh keeps the question',(await at())==='themes|themesave');
  await p.click('.ts-body [data-close]');await w(250);check('"keep editing" puts you back with your changes',(await at())==='themes|'&&(await ev(()=>THEME.cur().accent))==='#f0904a');
  await p.click('.top-nav [data-back]');await w(250);await p.click('[data-sv="drop"]');await w(300);check('"don\'t save" leaves, and nothing changed',(await at())==='account|'&&(await saved()).accent==='#5fbf7a'&&!(await ev(()=>THEME.dirty())));
  await themes();await pick('#f0904a');await p.click('.top-nav [data-go="home"]');await w(250);const q=await at();await p.click('.ts-body [data-sv="save"]');await w(300);check('the home button asks too, and "save" keeps it and takes you home',q==='themes|themesave'&&(await at())==='home|'&&(await saved()).accent==='#f0904a');
  await p.goBack();await w(250);check('back from there is the themes page again, with nothing to ask',(await at())==='themes|'&&(await bar())==='');
  await pick('#e8607a');await p.click('[data-thuse="paper"]');await w(250);const q2=await at();await p.click('[data-sv="drop"]');await w(300);check('tapping another theme asks first, then switches',q2==='themes|themesave'&&(await saved()).id==='paper'&&(await at())==='themes|');
  await pick('#5b9cf0');await ev(()=>nav.go('home'));await w(200);await ev(()=>nav.close());await w(250);await p.click('.top-nav [data-back]');await w(250);await p.click('.ts-body [data-sv="new"]');await w(300);check('saving while leaving a ready-made theme makes your copy, then goes where you were going',(await at())==='account|'&&(await saved()).name==='my paper');
  check('a theme you are still changing shows only on the themes page',await ev(()=>{nav.show({name:'themes'});history.replaceState({name:'themes',params:{},pops:[],depth:1},'');THEME.try({accent:'#123456'});const a=THEME.cur().accent;history.replaceState({name:'home',params:{},pops:[],depth:1},'');nav.redraw();const b=THEME.cur().accent;THEME.undo();THEME.apply();return a==='#123456'&&b!=='#123456'}));
  // the picture
  await themes();await p.click('[data-thopen="look"]');await p.click('[data-thset="look"][data-v="photo"]');
  const png=await ev(()=>{const c=document.createElement('canvas');c.width=600;c.height=900;const x=c.getContext('2d');for(let i=0;i<6;i++)for(let j=0;j<9;j++){x.fillStyle=(i+j)%2?'#f5e6c8':'#1b2a4a';x.fillRect(i*100,j*100,100,100)}return c.toDataURL('image/png').split(',')[1]});await p.setInputFiles('#th-popfile',{name:'a.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await w(600);
  check('the pop-up picture fills the pop-up to begin with',(await css('--pop-size'))==='cover');
  await p.click('[data-lkspot="0,0"]');await w(80);check('tapping a spot moves it there, on the sample right away',(await css('--pop-pos'))==='0% 0%'&&(await p.$eval('#th-samp .pop-look',x=>getComputedStyle(x).backgroundPosition)).includes('0% 0%'));
  await p.click('[data-thset="popfit"][data-v="small"]');await p.click('[data-lkspot="100,100"]');await p.$eval('[data-thsl="psize"]',x=>{x.value=55;x.dispatchEvent(new Event('input',{bubbles:true}))});
  check('it can be smaller, any size, in the corner you tap',(await css('--pop-size'))==='55% auto'&&(await css('--pop-pos'))==='100% 100%');
  await p.$eval('#th-samp',x=>x.scrollIntoView({block:'center'}));const b=await (await p.$('#th-samp .pop-look')).boundingBox();await p.mouse.move(b.x+b.width-20,b.y+b.height-40);await p.mouse.down();await p.mouse.move(b.x+b.width-80,b.y+b.height-90,{steps:5});await p.mouse.up();await w(120);const d=await ev(()=>[THEME.cur().ppx,THEME.cur().ppy]);
  check('dragging it on the sample moves it with your finger',d[0]<80&&d[0]>20&&d[1]<95&&d[1]>20,d.join());
  await p.click('#th-save .btn.accent');await w(250);await ev(()=>{nav.go('home');nav.pop('create')});await w(250);
  check('saved, real pop-ups show it in that spot, and every word is easy to read',(await p.$eval('.pop-sheet',x=>getComputedStyle(x).backgroundSize)).includes('55%')&&!(await ev(()=>READABLE())).length,(await ev(()=>READABLE())).join());await ev(()=>nav.close());await w(200);
  // soft
  const far=await ev(async()=>{const u=THEME.popPhoto(THEME.cur()),px=async d=>{const i=new Image();i.src=d;await i.decode();const c=document.createElement('canvas');c.width=300;c.height=450;const g=c.getContext('2d');g.drawImage(i,0,0,300,450);return [g.getImageData(0,0,300,450).data,i.naturalWidth]},A=(await px(u))[0],out=[];
    for(const n of [1,10,20,30,40,60,80,100]){const [B,W0]=await px(await PHOTO.soft(u,n));let s=0,jump=0;for(let i=0;i<A.length;i+=4){s+=Math.abs(A[i]-B[i]);if(i%1200)jump=Math.max(jump,Math.abs(B[i]-B[i-4]))}out.push({n,s:s/(A.length/4),jump,W0})}return out});
  check('"soften" starts with barely a touch and grows a little with every step',far[0].s<4&&far.every((x,i)=>!i||x.s>far[i-1].s&&x.s-far[i-1].s<30),JSON.stringify(far.map(x=>+x.s.toFixed(1))));
  check('a softened picture is smooth, with no blocks or hard edges',far.filter(x=>x.n>=40).every(x=>x.jump<30)&&far[0].W0>=600,JSON.stringify(far.map(x=>x.jump)));
  // menus
  const menus=await ev(()=>{const out=[],seen=new Set();const a=LIB.mkDeck('OP09-001'),l=LIB.mkList('combos');E.CARDS.filter(c=>c.cat!=='Leader'&&c.col==='R'&&E.legal(c)).slice(20,26).forEach(x=>{a.cards[x.id]=4;l.cards[x.id]=2});
    const V=[['deck',{id:a.id,menu:'open'}],['list',{id:l.id,menu:'open'}],['library',{tab:'lists',edit:1,sel:[l.id]}],['leader',{id:'OP09-001',menu:'open'}],['bounty',{menu:'open'}],['bounty',{menu:'clear'}]];
    const mine=JSON.parse(JSON.stringify(THEME.saved()));for(const t of THEME.READY)for(const fit of ['fill','small'])for(const word of ['casual','formal']){Object.assign(THEME.saved(),{bg:t.bg,glow:t.glow,shade:t.shade,accent:t.accent,panel:t.panel,popfit:fit,word});THEME.apply();
      for(const [n,q] of V){nav.show({name:n,params:q});document.querySelectorAll('.lib-menu,.ls-menu,.ls-pop,.lb-bar,.qs-kmenu,.sb-drop').forEach(m=>{if(/url\(/.test(getComputedStyle(m).backgroundImage))seen.add(n+(q.menu||''));else out.push('plain '+n)});out.push(...READABLE().map(x=>t.name+' '+n+' '+x))}}
    Object.assign(THEME.saved(),mine);THEME.apply();nav.show(nav.cur());return {out:[...new Set(out)].slice(0,5),seen:[...seen]}});
  check('menus on decks, lists, the library and the bounty board have the same picture behind them, faint enough to read in every theme',!menus.out.length&&menus.seen.length>=4,JSON.stringify(menus));
  await ev(()=>nav.go('search'));await p.fill('#qs-q','thr');await w(400);check('so do the search suggestions',/url\(/.test(await p.$eval('.sb-drop',x=>getComputedStyle(x).backgroundImage))&&!(await ev(()=>READABLE())).length,(await ev(()=>READABLE())).join());
  // beside a pop-up
  const out=()=>p.mouse.click(195,24);
  await ev(()=>{nav.go('home');nav.pop('card',{id:'OP09-001'});nav.pop('addto',{id:'OP09-001'})});await w(250);await out();await w(300);const one=await at();await out();await w(300);
  check('tapping beside a pop-up closes only the top one, and again the next',one==='home|card'&&(await at())==='home|');
  await ev(()=>nav.pop('create'));await w(200);await p.click('.pop-head .cw-name');await w(200);const inside=await at();await p.mouse.move(195,300);await p.mouse.down();await p.mouse.move(195,24,{steps:4});await p.mouse.up();await w(250);
  check('a tap inside, or a drag that ends outside, leaves it open',inside==='home|create'&&(await at())==='home|create');await ev(()=>nav.close());await w(200);
  await ev(()=>nav.pop('naming'));await w(200);await p.fill('#nm-name','east blue');await out();await w(200);const ask=await at()==='home|naming'&&/what you typed goes away/.test(await txt('.pop-keep'))&&!(await ev(()=>READABLE())).length;await p.click('[data-keep="stay"]');await w(100);const still=(await p.inputValue('#nm-name'))==='east blue';await out();await w(150);await p.click('[data-keep="close"]');await w(250);
  check('with a name half typed it asks first: "keep it open" keeps every letter, "close it" closes',ask&&still&&(await at())==='home|');
  await ev(()=>nav.pop('naming'));await w(200);await out();await w(250);check('with nothing typed it just closes',(await at())==='home|');
  await ev(()=>{nav.go('deck',{id:LIB.decks()[0].id});nav.pop('deckimport',{id:LIB.decks()[0].id})});await w(200);await p.fill('#dk-imp','4xOP01-016');await out();await w(150);check('a pasted list asks before it goes away too',!!(await p.$('.pop-keep')));await p.click('[data-keep="stay"]');
  // full
  await ev(()=>{nav.closeAll()});await w(200);await ev(()=>{while(THEME.mine().length<5)THEME.copy(THEME.cur(),'t'+THEME.mine().length)});await themes();await pick('#a77cf0');await p.click('[data-sv="new"]');await w();const four=(await p.$$('[data-sv="rep"]')).length;await p.click('#th-save [data-sv="back"]');await w(80);
  check('with five of your own, "save as new copy" asks which one to replace, and "never mind" goes back',four===4&&/not saved yet/.test(await bar())&&(await saved()).n===5);
  const hard=await ev(()=>{const o=[];THEME.undo();for(const t of THEME.READY)for(const word of ['casual','formal']){THEME._s().cur=t.id;t.word=word;THEME.apply();history.replaceState({name:'themes',params:{},pops:[],depth:3},'');THEME.try({accent:'#123456',look:'photo'});
      for(const s of [{name:'themes'},{name:'themes',pops:[{name:'themesave',params:{next:{back:1}}}]},{name:'themes',pops:[{name:'themesave',params:{full:1}}]},{name:'themes',pops:[{name:'themesave',params:{rep:THEME.mine()[0].id}}]},{name:'themes',params:{open:'look'}},{name:'account'}]){nav.show({params:{},pops:[],...s});o.push(...READABLE().map(x=>t.name+' '+s.name+x));if(document.documentElement.scrollWidth>innerWidth)o.push('spills '+t.name+word)}t.word='casual';THEME.undo()}return o.slice(0,5).join(' | ')});
  check('the save bar, the question and the account page are easy to read in every ready-made theme, casual and formal, and nothing spills',hard==='',hard);
};
