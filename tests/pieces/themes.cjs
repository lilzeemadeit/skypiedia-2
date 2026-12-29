// The theme page: pop-up look, tint, sliders, color picker, dropper, themes for everyone. On the test version, phone size.
module.exports=async({open,check})=>{
  let p=await open({test:1});const w=n=>p.waitForTimeout(n||150),th=()=>p.evaluate(()=>THEME.cur()),pops=()=>p.getAttribute('#app','data-pops'),row=async k=>{await p.click(`[data-thopen="${k}"]`);await w(80)};
  const slide=(k,v)=>p.$eval(`[data-thsl="${k}"]`,(x,v)=>{x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))},v),sheet=()=>p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--sheet').trim()),bg=s=>p.$eval(s,x=>getComputedStyle(x).backgroundColor);
  const readable=()=>p.evaluate(()=>READABLE());
  await p.click('#namepill');await w();
  check('themes for everyone are in one sideways row, with "default" on sky island',await p.evaluate(()=>{const r=[...document.querySelectorAll('#th-pub .th-tile')].map(x=>Math.round(x.getBoundingClientRect().top));return r.length===6&&new Set(r).size===1&&document.querySelector('#th-pub .th-tile').dataset.badge==='default'}));
  check('your own themes have their own row, "yours · 0 of 5", with "make one"',/yours · 0 of 5/.test(await p.textContent('.page'))&&/make one/.test(await p.textContent('#th-mine')));
  await row('look');
  check('pop-up look offers glass, solid and picture, with a sample pop-up',(await p.$$eval('[data-thset="look"]',a=>a.map(x=>x.textContent).join()))==='glass,solid,picture'&&!!(await p.$('.th-samp .pop-look')));
  await slide('clear',20);const s20=await sheet();await slide('clear',95);const s95=await sheet();await p.$eval('[data-thsl="clear"]',x=>x.dispatchEvent(new Event('change',{bubbles:true})));await w(80);
  check('the slider makes the glass more see-through or more solid, and the sample changes as you slide',s20.endsWith('/0.2)')&&s95.endsWith('/0.95)')&&(await th()).clear===95&&!!(await p.$('[data-thsl="clear"]')));
  await slide('clear',30);await p.click('[data-thtint="#103e54"]');await w(80);
  check('tapping a ready tint colors pop-ups only, not the boxes on the page',(await sheet()).startsWith('rgb(16 62 84')&&(await p.evaluate(()=>THEME.colors({...THEME.cur(),tint:''}).vars['--dark']===THEME.colors(THEME.cur()).vars['--dark'])));
  await p.click('.th-in [data-pop="card"]');await w(250);
  check('a real pop-up shows the glass, tint and see-through you picked',/^rgba\(16, 62, 84, 0\.3/.test(await bg('.pop-sheet'))&&!(await readable()).length,(await readable()).join()+await bg('.pop-sheet'));
  await p.goBack();await w(250);check('back from it returns to the same open line',(await pops())===''&&!!(await p.$('[data-thsl="clear"]')));
  // any exact color
  await p.click('.th-in [data-pop="colorpick"]');await w(200);await p.fill('#cp-hex','#7b2d8e');await w(60);
  const before=(await th()).tint;await p.reload();await w(400);
  check('the color picker takes any exact code, changes nothing until you say so, and refresh keeps it open',before==='#103e54'&&(await pops())==='colorpick'&&(await p.inputValue('#cp-hex'))==='#7b2d8e');
  await p.click('[data-cpuse]');await w(300);check('"use this color" uses that exact color and closes the picker',(await th()).tint==='#7b2d8e'&&(await pops())==='');
  await p.click('.th-in [data-pop="colorpick"]');await w(200);const b=await (await p.$('#cp-sv')).boundingBox();await p.mouse.move(b.x+20,b.y+20);await p.mouse.down();await p.mouse.move(b.x+b.width*.75,b.y+b.height*.5,{steps:4});await p.mouse.up();const h1=await p.inputValue('#cp-hex');
  await p.$eval('#cp-hue',x=>{x.value=120;x.dispatchEvent(new Event('input',{bubbles:true}))});const h2=await p.inputValue('#cp-hex');
  check('dragging in the square and moving the rainbow both change the color',h1!=='#7b2d8e'&&h2!==h1&&await p.evaluate(h=>COLOR.word(h)==='cGreen',h2),h1+' '+h2);
  await p.click('.pop-layer [data-close]');await w(250);check('× on the picker leaves your color as it was',(await th()).tint==='#7b2d8e'&&(await pops())==='');
  // dropper
  await p.click('.th-in [data-pop="dropper"]');await w(400);
  const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=600;const x=c.getContext('2d');x.fillStyle='#c03020';x.fillRect(0,0,600,600);x.fillStyle='#2050c0';x.fillRect(300,0,300,600);return c.toDataURL('image/png').split(',')[1]}),file={name:'a.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')};
  check('the dropper opens on your background, even without a photo',/^#[0-9a-f]{6}$/.test(await p.textContent('#dr-hex')));
  await p.setInputFiles('#dr-file',file);await w(600);const d=await (await p.$('.dr-pic')).boundingBox();await p.mouse.move(d.x+d.width*.2,d.y+100);await p.mouse.down();await p.mouse.move(d.x+d.width*.8,d.y+100,{steps:5});await p.mouse.up();const c=await p.textContent('#dr-hex');
  const near=(a,b)=>p.evaluate(([a,b])=>COLOR.apart(a,b)<6,[a,b]);
  check('sliding the circle over another picture takes the color under it',await near(c,'#2050c0'),c);
  await p.click('[data-druse]');await w(300);check('"use this color" there sets the tint and closes',(await th()).tint===c&&(await pops())==='');
  await p.click('.th-in [data-pop="colorpick"]');await w(200);await p.click('[data-cpdrop]');await w(400);await p.click('[data-drsrc="bg"]');await w(300);const c2=await p.textContent('#dr-hex');await p.click('[data-druse]');await w(350);
  check('from the color picker, the dropper brings its color back to the picker',(await pops())==='colorpick'&&(await p.inputValue('#cp-hex'))===c2,c2+' '+await p.inputValue('#cp-hex'));
  await p.click('.pop-layer [data-close]');await w(250);
  // any picture
  await p.click('[data-thset="look"][data-v="photo"]');await w(100);await p.setInputFiles('#th-popfile',file);await w(700);
  check('pop-ups can have a picture of their own while the background stays as it is',await p.evaluate(()=>/^url\(/.test(getComputedStyle(document.documentElement).getPropertyValue('--pop-photo').trim())&&!THEME.cur().photo&&!!THEME.popPhoto(THEME.cur())&&getComputedStyle(document.querySelector('.pop-look')).backgroundImage.includes('data:image')));
  await slide('pfade',0);await slide('psoft',50);await w(400);
  check('softening the picture and taking the color off it both work, and words stay readable',(await th()).psoft===50&&await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--pop-photo').length)<60000&&await p.evaluate(()=>{nav.pop('card',{id:'OP01-001'});const r=READABLE();nav.close();return r.length===0}));
  await w(300);await p.reload();await w(400);check('refresh keeps the pop-up picture',await p.evaluate(()=>!!THEME.popPhoto(THEME.cur())&&THEME.cur().look==='photo'));
  await p.click('[data-thpopbg]');await w(150);check('"my background" shares the background again',await p.evaluate(()=>!THEME.popPhoto(THEME.cur())&&THEME.cur().look==='photo'));
  // boxes + dim
  await row('box');await p.click('[data-thbox="#1c4636"]');await w(80);await slide('box',100);
  check('boxes on the page can have their own color and see-through',await p.evaluate(()=>getComputedStyle(document.querySelector('.th-edit')).backgroundColor==='rgb(28, 70, 54)')&&!(await readable()).length);
  await p.click('[data-thbox=""]');await w(80);check('"matches the theme" puts them back',(await th()).box===null);
  await row('photo');await p.setInputFiles('#th-file',file);await w(700);await p.$eval('#th-dim',x=>{x.value=60;x.dispatchEvent(new Event('input',{bubbles:true}))});
  check('the background photo can be darkened, and everything on the page stays readable',(await th()).dim===60&&await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--dim').trim()==='0.6')&&!(await readable()).length,(await readable()).join());
  // copies keep everything
  await p.click('[data-thnew="copy"]');await w(200);check('making a copy keeps its photo and look',await p.evaluate(()=>THEME.mine().length===2&&!!THEME.photo(THEME.cur())&&THEME.cur().dim===60));
  // admin
  await p.click('[data-pop="pubthemes"]');await w(250);
  await p.click('[data-puid="sunny"] [data-pu="open"]');await p.click('[data-puid="sunny"] [data-pu="def"]');await w(100);
  check('the admin can choose the site default',await p.evaluate(()=>PUB.def()==='sunny')&&/site default/.test(await p.textContent('[data-puid="sunny"]')));
  await p.click('[data-pu="up"]');await p.click('[data-puup]');await w(150);const n=await p.evaluate(()=>PUB.added().length);
  await p.click('[data-puid="paper"] [data-pu="open"]');await p.click('[data-puid="paper"] [data-pu="down"]');const asked=/nobody new can pick it/.test(await p.textContent('[data-puid="paper"]'))&&await p.evaluate(()=>THEME.pub().some(t=>t.id==='paper'));await p.click('[data-puid="paper"] [data-pu="yes"]');await w(100);
  check('the admin can put a theme up for everyone, and taking one down asks first',n===1&&asked&&await p.evaluate(()=>!THEME.pub().some(t=>t.id==='paper')&&THEME.pub().length===6));
  await p.click('[data-puid="paper"] [data-pu="back"]');await w(80);const pid=await p.evaluate(()=>PUB.added()[0].id);await p.click(`[data-puid="${pid}"] [data-pu="open"]`);await p.click(`[data-puid="${pid}"] [data-pu="name"]`);await p.fill('#pu-name','crew colors');await p.press('#pu-name','Enter');await w(100);
  check('one taken down can be put back, and one put up can be renamed',await p.evaluate(()=>THEME.pub().length===7&&PUB.added()[0].name==='crew colors'));
  const hard=await p.evaluate(()=>{const out=[];for(const t of THEME.READY)for(const word of ['casual','formal']){store.get().themes.cur=t.id;t.word=word;THEME.apply();for(const [n,q] of [['pubthemes',{id:'sky'}],['pubthemes',{id:'sky',ask:1}],['colorpick',{for:'tint'}],['dropper',{for:'accent'}]]){nav.show({name:'account',params:{},pops:[{name:n,params:q}]});out.push(...READABLE().map(x=>t.name+n+x));if(document.documentElement.scrollWidth>innerWidth||[...document.querySelectorAll('.pop-sheet')].some(x=>x.scrollWidth>x.clientWidth))out.push('spills '+n+word)}for(const o of ['look','box','accent','photo']){nav.show({name:'account',params:{open:o},pops:[]});out.push(...READABLE().map(x=>t.name+o+x))}t.word='casual'}return out.slice(0,6).join(' | ')});
  check('themes for everyone, the picker, the dropper and every line are easy to read in every ready-made theme, casual and formal',hard==='',hard);
};
