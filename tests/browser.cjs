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
    await p.screenshot({path:path.join(__dirname,'shots',nm+'.png')});await p.close()}
  await b.close();
  for(const r of results)console.log(`${r.ok?'✓':'✗'} ${r.name}${r.note?'  ('+r.note+')':''}`);
  const pass=results.filter(r=>r.ok).length;console.log(`\n${pass} of ${results.length} browser checks pass`);process.exit(pass===results.length?0:1)})();
