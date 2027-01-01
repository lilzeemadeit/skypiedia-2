// The two extras on home: a row of cards that aren't out yet, and the dates. Both off until switched on, on your account page
// (until 2027-01-01 the switches were part of each theme; Z moved them so they belong to the person).
module.exports=async({open,check})=>{
  const at=async(p,day)=>{await p.addInitScript(d=>{const go=()=>{if(typeof DAY!=='undefined')DAY.now=()=>d;else setTimeout(go,0)};document.addEventListener('DOMContentLoaded',()=>{DAY.now=()=>d;nav.redraw()})},day);await p.reload();await p.waitForTimeout(300)};
  const pops=p=>p.getAttribute('#app','data-pops'),tx=(p,s)=>p.textContent(s),wait=(p,n=150)=>p.waitForTimeout(n);
  let p=await open({test:1});await at(p,'2026-12-29');
  check('a fresh home shows neither extra',!(await p.$('.home-part')));
  await p.click('#namepill');await wait(p);  check('your account has both switches, off to begin with',(await p.$$('#ac-home [data-homeshow][aria-checked="false"]')).length===2);
  await p.click('[data-homeshow="gallery"]');await wait(p);
  check('switching on new cards leaves dates off',await p.evaluate(()=>HOMESHOW.on('gallery')&&!HOMESHOW.on('calendar'))&&!!(await p.$('[data-homeshow="gallery"].on')));
  check('what shows on home is yours: picking another theme or making one does not change it, and themes have no such line',await p.evaluate(()=>{THEME.use('paper');const a=HOMESHOW.on('gallery');THEME.copy(THEME.cur(),'x');const b=HOMESHOW.on('gallery')&&!HOMESHOW.on('calendar'),c=SCREENS.themes({});THEME.remove(THEME.cur().id);THEME.use('sky');return a&&b&&!/extras/.test(c)}));
  await p.goBack();await wait(p);
  check('home then shows the row of new cards, without the dates',!!(await p.$('#home-gallery'))&&!(await p.$('#home-calendar')));
  check('with only the cards on, home still fits a phone without scrolling',await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight));
  await p.click('#namepill');await wait(p);await p.click('[data-homeshow="calendar"]');await wait(p);await p.goBack();await wait(p);await p.reload();await wait(p,350);
  check('with both on, refresh keeps both, cards above dates',await p.evaluate(()=>{const a=document.querySelector('#home-gallery'),b=document.querySelector('#home-calendar');return a&&b&&a.getBoundingClientRect().bottom<=b.getBoundingClientRect().top}));
  // cards
  const n=await p.$$eval('.up-c',a=>a.length);check('every new card has a name, and the row says when the set is out',n===18&&/East Blue · out jan 29/.test(await tx(p,'#home-gallery .up-h')));
  await p.$eval('.up-row',x=>{x.scrollLeft=400});await wait(p);await p.click('.up-c:nth-child(6)');await wait(p);
  check('tapping a new card shows it big with its name and date',(await pops(p))==='upcard'&&/Monkey\.D\.Dragon/.test(await tx(p,'.up-cap'))&&/out jan 29/.test(await tx(p,'.up-cap')));
  await p.click('.zoom-nav.next');await wait(p);const nx=await tx(p,'.up-cap');await p.keyboard.press('ArrowLeft');await wait(p);
  check('the arrows go to the next card and back',/Arlong/.test(nx)&&/Dragon/.test(await tx(p,'.up-cap')));
  await p.click('.zoom-nav.next');await p.reload();await wait(p,350);check('refresh keeps the big card you were on',/Arlong/.test(await tx(p,'.up-cap')));
  await p.goBack();await wait(p,200);check('back closes only the big card and lands on home',(await pops(p))===''&&!!(await p.$('#home-gallery')));
  await p.$eval('.up-row',x=>{x.scrollLeft=300});await wait(p);await p.click('.up-c:nth-child(5)');await wait(p);await p.click('.zoom-x');await wait(p,200);
  check('closing the big card leaves the row where you had it',Math.abs(await p.$eval('.up-row',x=>x.scrollLeft)-300)<60);
  await p.click('.up-c:nth-child(4)');await wait(p);await p.click('.up-big');await wait(p,200);check('tapping the big card closes it',(await pops(p))==='');
  check('the first card has no "before" and the last has no "next"',await p.evaluate(()=>{const l=GALLERY.list(),h=i=>SCREENS.upcard({id:l[i].n});return !/zoom-nav prev/.test(h(0))&&!/zoom-nav next/.test(h(l.length-1))}));
  // dates
  check('every date is a real day, in order, with its own id',await p.evaluate(()=>{const D=COMING.DATES,ok=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&new Date(s).toISOString().slice(0,10)===s;return new Set(D.map(x=>x.id)).size===D.length&&D.every((x,i)=>ok(x.d)&&(!x.to||ok(x.to)&&x.to>=x.d)&&(!i||D[i-1].d<=x.d))}));
  check('home shows the next four dates, a running one as "now"',(await p.$$('#home-calendar .da-row')).length===4&&/now/.test(await tx(p,'#home-calendar .da-row'))&&/until jan 10/.test(await tx(p,'#home-calendar .da-row')));
  await p.click('.da-all');await wait(p);const scr=()=>p.getAttribute('#app','data-screen'),rows=()=>p.$$eval('.da-list .da-row',a=>a.length);
  check('see all opens the calendar page on this month, starting today, with all five kinds checked',(await scr())==='dates'&&/december 2026/.test(await tx(p,'.da-mh'))&&await p.isDisabled('.da-mh button:first-child')&&(await p.$$('.da-k[aria-checked="true"]')).length===5);
  await p.click('.da-mh button:last-child');await wait(p);
  check('next month shows january with its dates',/january 2027/.test(await tx(p,'.da-mh'))&&/East Blue/.test(await p.$$eval('.da-list',a=>a.map(x=>x.textContent).join())));
  await p.click('[data-daday="2027-01-29"]');await wait(p);const two=await rows();await p.reload();await wait(p,350);
  check('tapping a day shows only that day, and refresh keeps it',two===2&&(await rows())===2);
  await p.click('[data-daday="2027-01-29"]');await wait(p);check('tapping the day again shows the whole month',(await rows())===11);
  await p.click('[data-dakind="event"]');await p.click('[data-dakind="sign"]');await wait(p);
  check('unchecking events and sign ups leaves the sets, products and store orders',(await rows())===3&&!/release event|tournament/.test(await tx(p,'.da-list')));
  await p.click('[data-dakind="sign"]');await wait(p);check('checking sign ups again brings them back, with events still off',(await rows())===6&&/nike tournament/.test(await tx(p,'.da-list')));
  await p.reload();await wait(p,350);check('refresh remembers what you checked',(await rows())===6&&(await p.$$('.da-k[aria-checked="false"]')).length===1);
  await p.goBack();await wait(p,200);check('back goes home, and home leaves out the kind you unchecked',(await scr())==='home'&&(await p.$$('#home-calendar .da-row')).length===4&&!/release event.*event ·/.test(await tx(p,'#home-calendar'))&&!/ST-37/.test(await tx(p,'#home-calendar')));
  check('what you checked is yours: another theme keeps it',await p.evaluate(()=>{const t=store.get().themes,keep=JSON.stringify(t);store.get().themes={cur:'x',mine:[{...THEME.READY[1],id:'x',ready:false}]};const ok=!DATES.on_('event')&&DATES.on_('set');store.get().themes=JSON.parse(keep);return ok}));
  await p.click('.da-all');await wait(p);await p.click('[data-daview="all"]');await wait(p);
  check('everything lists every month in order, without the calendar',!(await p.$('.da-cal'))&&await p.evaluate(()=>{const n=DATES.list().length;return n>10&&document.querySelectorAll('.da-list .da-row').length===n})&&/january 2027/.test(await tx(p,'.da-mo')));
  await p.reload();await wait(p,350);check('refresh stays on everything',!(await p.$('.da-cal')));
  for(const k of ['set','prod','sign','pre'])await p.click(`[data-dakind="${k}"]`);await wait(p);
  check('with nothing checked it says so and the checkboxes stay',/nothing is checked/.test(await tx(p,'.da-page'))&&(await p.$$('.da-k')).length===5);
  await p.goBack();await wait(p,200);check('home says so too, instead of an empty box',/nothing is checked/.test(await tx(p,'#home-calendar')));
  await p.click('.da-all');await wait(p);for(const k of ['set','prod','sign','pre','event'])await p.click(`[data-dakind="${k}"]`);await p.click('[data-daview="month"]');await wait(p);
  check('checking all again saves nothing extra',await p.evaluate(()=>!Object.keys(store.get().dateKinds).length));
  check('every date opens its own page in a new tab',await p.evaluate(()=>COMING.DATES.every(x=>/^https:\/\/(en\.onepiece-cardgame\.com|collectaconusa\.com|www\.southernhobby\.com|www\.asmodee\.co\.uk|spiedagames\.com|www\.ontreasure\.com)\//.test(x.u)))&&await p.evaluate(()=>/target="_blank"/.test(SCREENS.dates({m:'2027-01'}))));
  await p.goBack();await wait(p,200);check('back leaves the calendar and lands on home',(await scr())==='home'&&!!(await p.$('#home-calendar')));
  await p.click('#home-calendar .da-row:last-of-type');await wait(p);check('tapping a date on home opens its month',/january 2027/.test(await tx(p,'.da-mh')));await p.click('.top-nav [data-go="home"]');await wait(p,200);check('the home button goes home',(await scr())==='home');
  check('the weekday lines up: january 29, 2027 is a friday',await p.evaluate(()=>{nav.go('dates',{m:'2027-01'});const g=[...document.querySelectorAll('.da-g>*')];const i=g.indexOf(document.querySelector('[data-daday="2027-01-29"]'));nav.back();return i%7===5}));await wait(p,200);
  await p.click('#namepill');await wait(p);await p.click('[data-homeshow="gallery"]');await wait(p);await p.click('[data-homeshow="calendar"]');await wait(p);await p.goBack();await wait(p);
  check('switching both off again brings back the simple home',!(await p.$('.home-part')));
  await p.evaluate(()=>{HOMESHOW.set('gallery',1);HOMESHOW.set('calendar',1);nav.redraw()});
  // looks
  const bad=await p.evaluate(()=>{const out=[],keep=JSON.stringify(store.get().themes);for(const wd of ['casual','formal'])for(const t of THEME.READY){store.get().themes={cur:'x',mine:[{...t,id:'x',ready:false,word:wd}]};THEME.apply();
    for(const s of [{name:'home'},{name:'dates',params:{m:'2027-01'}},{name:'dates',params:{v:'all'}},{name:'account'}]){nav.show({params:{},pops:[],...s});out.push(...READABLE().filter(x=>!/up-/.test(x)).map(x=>t.name+' '+x));if(document.documentElement.scrollWidth>innerWidth)out.push('wide '+t.name)}}
    store.get().themes=JSON.parse(keep);THEME.apply();nav.redraw();return out});
  check('every word is easy to read in all six themes and nothing spills off the side',!bad.length,[...new Set(bad)].slice(0,6).join(' | '));
  // time passing
  await at(p,'2027-01-29');check('the day a set comes out, its cards leave the row and home says so kindly',/no new cards shown yet/.test(await tx(p,'#home-gallery')));
  await at(p,'2027-02-05');check('dates that have passed are gone',!/EB-06/.test(await tx(p,'#home-calendar')));
  check('once the last store order day has passed, that kind counts 0',await p.evaluate(()=>{nav.go('dates',{});return document.querySelector('[data-dakind="pre"] small').textContent==='0'}));await p.goBack();await wait(p,200);
  await at(p,'2028-01-01');check('with nothing left, the dates say so instead of breaking',/nothing on the calendar yet/.test(await tx(p,'#home-calendar'))&&await p.evaluate(()=>SCREENS.dates({}).includes('da-g')));
  p=await open({test:1});await p.evaluate(()=>{HOMESHOW.set('calendar',1);nav.go('account')});await wait(p);await p.click('#ac-home [data-go="dates"]');await wait(p);const dt=await p.getAttribute('#app','data-screen');await p.goBack();await wait(p,200);
  check('with dates on, "choose which dates" on your account opens the calendar page, and back returns to your account',dt==='dates'&&(await p.getAttribute('#app','data-screen'))==='account');
  // from when they were part of a theme
  p=await open({test:1,seed:{'skypiedia2.v1':{v:1,decks:[],lists:[],themes:{cur:'t1',mine:[{id:'t1',name:'mine',bg:['#eceef3','#e5e8ee','#dce0e8'],glow:'#ffffff',shade:'#cfd5e0',accent:'#2563c9',panel:'light',look:'glass',word:'casual',title:{k:'app'},hl:['#f2c14e','#3cc8b4','#e8607a','#5b9cf0','#a77cf0','#f0904a','#7ccf6a'],calendar:true}]}}}});
  check('someone who had dates switched on in their theme still has them on home, now as their own setting',await p.evaluate(()=>!!document.querySelector('#home-calendar')&&!document.querySelector('#home-gallery')&&!('calendar' in THEME.cur())&&HOMESHOW.on('calendar')));
};
