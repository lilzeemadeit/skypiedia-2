// Browser checks: opens index.html at phone and desktop size. Run with: node tests/browser.cjs
// Needs Playwright with Chrome (path from PLAYWRIGHT_PATH, else the global install).
const path=require('path');
let pw;try{pw=require(process.env.PLAYWRIGHT_PATH||'playwright')}catch(e){try{pw=require('/opt/node22/lib/node_modules/playwright')}catch(e2){console.log('SKIPPED: Playwright not installed');process.exit(2)}}
const FILE='file://'+path.join(__dirname,'..','index.html');
const SIZES=[['phone',390,844],['desktop',1440,900]];
const results=[];const check=(name,ok,note)=>results.push({name,ok:!!ok,note});
(async()=>{const b=await pw.chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
  for(const [nm,w,h] of SIZES){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];
    p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.googleapis|ERR_/.test(m.text()))errs.push(m.text())});
    await p.addInitScript(()=>{localStorage.setItem('skypiedia.v1','{"lists":["old app data"]}')});
    await p.goto(FILE);await p.waitForTimeout(600);
    check(`Page opens on ${nm} with no errors`,errs.length===0,errs.join(' | '));
    const txt=await p.textContent('#app');check(`Page shows content on ${nm}`,txt.trim().length>0,txt.trim().slice(0,60));
    const keys=await p.evaluate(()=>Object.keys(localStorage));const old=await p.evaluate(()=>localStorage.getItem('skypiedia.v1'));
    check(`Old Skypiedia saved data is left untouched on ${nm}`,old==='{"lists":["old app data"]}');
    check(`Only skypiedia2.* keys are added on ${nm}`,keys.every(k=>k==='skypiedia.v1'||k.startsWith('skypiedia2.')),keys.join(', '));
    const over=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);check(`Nothing spills off the side on ${nm}`,!over);
    await p.reload();await p.waitForTimeout(400);check(`Refresh shows the page again on ${nm}`,(await p.textContent('#app')).trim().length>0);
    // ---- home ----
    const scr=()=>p.getAttribute('#app','data-screen');
    const t=async sel=>((await p.textContent(sel))||'').trim();
    check(`Home is the first screen on ${nm}`,(await scr())==='home');
    check(`Home shows "search cards", "create new" and "your library" on ${nm}`,/search cards/.test(await t('#go-search'))&&/create new/.test(await t('#go-create'))&&/your library/.test(await t('#go-library')));
    check(`The name pill reads "sign in" when signed out on ${nm}`,(await t('#namepill'))==='sign in');
    check(`Your library counts "0 decks · 0 lists" on a fresh start on ${nm}`,/0 decks · 0 lists/.test(await t('#go-library')));
    const fits=await p.evaluate(()=>['#go-search','#go-create','#go-library','#namepill'].every(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));
    check(`All home buttons fit on screen without scrolling on ${nm}`,fits);
    await p.screenshot({path:path.join(__dirname,'shots',nm+'.png')});
    for(const [id,name] of [['#go-search','search'],['#go-create','create'],['#go-library','library'],['#namepill','account']]){
      await p.click(id);await p.waitForTimeout(150);
      check(`Tapping ${id.slice(1)} opens the ${name} screen on ${nm}`,(await scr())==='soon'&&(await p.evaluate(()=>history.state.name))===name);
      await p.reload();await p.waitForTimeout(400);
      check(`Refresh on the ${name} screen stays there on ${nm}`,(await p.evaluate(()=>history.state.name))===name);
      await p.click('[data-back]');await p.waitForTimeout(200);
      check(`The back arrow on ${name} returns home on ${nm}`,(await scr())==='home');
    }
    await p.click('#go-search');await p.waitForTimeout(150);await p.goBack();await p.waitForTimeout(200);
    check(`Browser back (or swipe) from search returns home on ${nm}`,(await scr())==='home');
    await p.goForward();await p.waitForTimeout(200);
    check(`Browser forward goes to search again on ${nm}`,(await p.evaluate(()=>history.state.name))==='search');
    await p.evaluate(()=>{history.replaceState({name:'library',params:{},depth:0},'');});await p.reload();await p.waitForTimeout(400);
    await p.click('[data-back]');await p.waitForTimeout(200);
    check(`Back on a screen with nothing behind it goes home (never off the app) on ${nm}`,(await scr())==='home');
    const keys2=await p.evaluate(()=>Object.keys(localStorage));
    check(`Moving around home writes no saved data on ${nm}`,keys2.every(k=>k==='skypiedia.v1'),keys2.join(', '));
    await p.close()}
  await b.close();
  for(const r of results)console.log(`${r.ok?'✓':'✗'} ${r.name}${r.note?'  ('+r.note+')':''}`);
  const pass=results.filter(r=>r.ok).length;console.log(`\n${pass} of ${results.length} browser checks pass`);process.exit(pass===results.length?0:1)})();
