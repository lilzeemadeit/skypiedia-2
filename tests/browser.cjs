// Browser checks: opens index.html at phone and desktop size. Run with: node tests/browser.cjs
// Needs Playwright with Chrome (path from PLAYWRIGHT_PATH, else the global install).
const path=require('path');
let pw;try{pw=require(process.env.PLAYWRIGHT_PATH||'playwright')}catch(e){try{pw=require('/opt/node22/lib/node_modules/playwright')}catch(e2){console.log('SKIPPED: Playwright not installed');process.exit(2)}}
// served over a tiny local web server (not file://) so prices.json loads the same way it does on the real site
const http=require('http'),fs=require('fs');const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.json':'application/json','.js':'text/javascript','.png':'image/png'};
const server=http.createServer((q,r)=>{if(q.url==='/favicon.ico'){r.writeHead(204);return r.end()}const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/,'')||'index.html');
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const FILE=()=>`http://127.0.0.1:${server.address().port}/index.html`;
const SIZES=[['phone',390,844],['desktop',1440,900]];
const results=[];const check=(name,ok,note)=>results.push({name,ok:!!ok,note});
(async()=>{const b=await pw.chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});
  for(const [nm,w,h] of SIZES){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];
    p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.googleapis|ERR_/.test(m.text()))errs.push(m.text())});
    await p.addInitScript(()=>{localStorage.setItem('skypiedia.v1','{"lists":["old app data"]}')});
    await p.goto(FILE());await p.waitForTimeout(600);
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
    // ---- card window ----
    const pops=()=>p.getAttribute('#app','data-pops');
    await p.goto(FILE()+'#card=OP05-119');await p.waitForTimeout(900);
    check(`An address ending #card=OP05-119 opens that card's window over home on ${nm}`,(await scr())==='home'&&(await pops())==='card'&&/Monkey\.D\.Luffy/.test(await t('.pop-layer .cw-name')));
    const stats=await t('.cw-stats');
    check(`The card window shows cost 10, power 12000, counter —, purple, Straw Hat Crew, strike on ${nm}`,/cost 10/.test(stats)&&/power 12000/.test(stats)&&/counter —/.test(stats)&&/purple/.test(stats)&&/Straw Hat Crew/.test(stats)&&/strike/.test(stats),stats.replace(/\s+/g,' ').slice(0,120));
    check(`The card window shows a TCGplayer price for the picked art on ${nm}`,/^\$\d+\.\d\d/.test(await t('#cw-price .big')),await t('#cw-price .big'));
    const th=await p.$$eval('.cw-th',a=>a.map(x=>x.textContent.trim()));
    const nTcg=await p.evaluate(()=>PRICES.all('OP05-119').length);
    check(`The art strip shows every TCGplayer version of the card (${nTcg}), each with its price under it on ${nm}`,nTcg>=9&&th.length===nTcg&&th.every(x=>/^\$\d|^—$/.test(x)),th.join(' | '));
    const regPid=await p.evaluate(()=>String(PRICES.of('OP05-119').pid)),onT=await p.$$eval('.cw-th.on',a=>a.map(x=>[x.dataset.tcg,x.textContent.trim()]));
    check(`At first the regular print (not just the cheapest) is picked and the big price is its price on ${nm}`,onT.length===1&&onT[0][0]===regPid&&(await t('#cw-price .big'))===onT[0][1]&&(await p.getAttribute('#cw-img','data-v'))==='OP05-119',JSON.stringify(onT)+' regular '+regPid+' big '+await t('#cw-price .big'));
    const want=await p.getAttribute('.cw-th:nth-child(4)','data-tcg');await p.click('.cw-th:nth-child(4)');await p.waitForTimeout(150);
    check(`Tapping another art switches the big picture to that TCGplayer version and marks it on ${nm}`,(await p.getAttribute('#cw-img','data-t'))===want&&(await p.getAttribute('#cw-img','src')).includes('/'+want+'_')&&(await p.$$('.cw-th.on')).length===1&&await p.$eval('.cw-th:nth-child(4)',x=>x.classList.contains('on')));
    const nth=await p.$$('.cw-th');let bad=[];
    for(let i=0;i<nth.length;i++){await p.click(`.cw-th:nth-child(${i+1})`);await p.waitForTimeout(80);
      const lab=await t(`.cw-th:nth-child(${i+1}) small`),big=await t('#cw-price .big');
      if(/^\$/.test(lab)?big!==lab:big!=='—')bad.push(`${i+1}: ${lab} vs ${big}`)}
    check(`The big price always matches the picked art (its own price, or "—" if that art has none yet) on ${nm}`,bad.length===0,bad.join(' | '));
    await p.click('.cw-th:nth-child(2)');await p.waitForTimeout(100);
    await p.reload();await p.waitForTimeout(700);
    check(`Refresh keeps the card window open on the same art on ${nm}`,(await pops())==='card'&&await p.$eval('.cw-th:nth-child(2)',x=>x.classList.contains('on')));
    await p.click('.cw-art');await p.waitForTimeout(400);
    check(`Tapping the big picture opens "all versions & prices" on top of the card window on ${nm}`,(await pops())==='card prices');
    const rowsP=await p.$$eval('.pr-row .pr-end b',a=>a.map(x=>x.textContent.trim())),rowsId=await p.$$eval('.pr-row',a=>a.map(x=>x.href.split('/').pop()));
    const stripId=await p.$$eval('.pop-layer .cw-th',a=>a.map(x=>x.dataset.tcg));
    check(`The art strip has the same versions, in the same order and at the same prices, as "all versions & prices" on ${nm}`,rowsId.join()===stripId.join()&&rowsP.map(x=>/^\$/.test(x)?x:'—').join()===th.join(),rowsP.join(' ')+' vs '+th.join(' '));
    const rows=await p.$$eval('.pr-row',a=>a.map(x=>({h:x.href,v:parseFloat((x.querySelector('.pr-end b').textContent||'').replace(/[$,]/g,''))})));
    check(`"all versions & prices" lists every TCGplayer version (10 for this card) on ${nm}`,rows.length===10,rows.length+' rows');
    check(`Every version links to its own TCGplayer page on ${nm}`,rows.every(x=>/^https:\/\/www\.tcgplayer\.com\/product\/\d+$/.test(x.h)));
    check(`Versions are listed cheapest first on ${nm}`,rows.every((x,i)=>i===0||isNaN(x.v)||isNaN(rows[i-1].v)||rows[i-1].v<=x.v));
    check(`The prices pop-up says which day the prices are from on ${nm}`,/prices as of \w{3} \d+, \d{4}/.test(await t('.pop-layer[data-pop-name=prices] .pop-body')));
    await p.reload();await p.waitForTimeout(700);
    check(`Refresh keeps both pop-ups open on ${nm}`,(await pops())==='card prices');
    await p.goBack();await p.waitForTimeout(250);
    check(`Browser back (or swipe) closes only the prices pop-up, the card window stays on ${nm}`,(await pops())==='card');
    await p.click('.cw-price');await p.waitForTimeout(250);
    check(`Tapping the price also opens "all versions & prices" on ${nm}`,(await pops())==='card prices');
    await p.click('.pop-layer[data-pop-name=prices] [data-close]');await p.waitForTimeout(250);
    check(`The back arrow in the prices pop-up returns to the card window on ${nm}`,(await pops())==='card');
    await p.keyboard.press('Escape');await p.waitForTimeout(250);
    check(`Escape closes only the top pop-up on ${nm}`,(await pops())===''&&(await scr())==='home');
    await p.goForward();await p.waitForTimeout(250);await p.click('.cw-art');await p.waitForTimeout(250);
    await p.click('[data-closeall]');await p.waitForTimeout(300);
    check(`× in the prices pop-up closes both pop-ups and leaves you on home on ${nm}`,(await pops())===''&&(await scr())==='home');
    await p.goto(FILE()+'#card=OP05-119');await p.waitForTimeout(600);
    await p.click('.cw-acts .btn.accent');await p.waitForTimeout(250);
    check(`"add to deck" opens the library on ${nm}`,(await p.evaluate(()=>history.state.name))==='library'&&(await pops())==='');
    await p.goBack();await p.waitForTimeout(300);
    check(`Back from there returns to the card window, still open on ${nm}`,(await pops())==='card');
    await p.click('.pop-layer [data-close]');await p.waitForTimeout(250);
    check(`× on the card window closes it and nothing else on ${nm}`,(await pops())===''&&(await scr())==='home');
    for(const [id,word,key] of [['OP06-047','banned','banned'],['OP01-004','rotated out','rotated'],['EB05-001','pair ban','pair']]){
      await p.goto(FILE()+'#card='+id);await p.waitForTimeout(500);
      const tag=await p.$('.cw-art .stag.st-'+key);const pos=tag&&await p.evaluate(()=>{const a=document.querySelector('.cw-art').getBoundingClientRect(),g=document.querySelector('.cw-art .stag').getBoundingClientRect();return {c:(g.left+g.right)/2-(a.left+a.right)/2,top:g.top-a.top,w:g.width/a.width}});
      check(`A ${word} card shows a soft "${word}" tag top-center on its picture, away from cost and power, on ${nm}`,!!tag&&Math.abs(pos.c)<2&&pos.top<20&&pos.w<0.8,JSON.stringify(pos));
      const bg=tag&&await p.$eval('.cw-art .stag',x=>getComputedStyle(x).backgroundColor);
      check(`The "${word}" tag is see-through, not solid, on ${nm}`,!!bg&&/rgba\(.*, 0\.\d+\)/.test(bg),bg);
      check(`The card window explains why it's ${word} on ${nm}`,/\w/.test((await t('.cw-warn'))||''),await t('.cw-warn'));
    }
    await p.goto(FILE()+'#card=OP05-119');await p.waitForTimeout(500);
    check(`A legal card shows no status tag on ${nm}`,!(await p.$('.cw-art .stag'))&&!(await p.$('.cw-warn')));
    await p.goto(FILE()+'#card=OP05-002');await p.waitForTimeout(500);
    const ls=await t('.cw-stats');
    check(`A leader shows life (not cost) and "build a deck" on ${nm}`,/life 4/.test(ls)&&!/cost/.test(ls)&&/build a deck/.test(await t('.cw-acts')));
    const spill=await p.evaluate(()=>{const s=document.querySelector('.pop-sheet');return s.scrollWidth>s.clientWidth+1});
    check(`Nothing in the card window spills off the side on ${nm}`,!spill);
    // ---- newer version on the site ----
    let loads=0;p.on('load',()=>loads++);
    await p.goto(FILE()+'#card=OP05-119');await p.waitForTimeout(500);
    await p.click('.cw-th:nth-child(3)');await p.waitForTimeout(150);const pickedT=await p.getAttribute('#cw-img','data-t');
    loads=0;await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(1200);
    check(`With no newer version on the site, coming back to the page doesn't reload it on ${nm}`,loads===0,'loads '+loads);
    await p.route('**/version.json*',r=>r.fulfill({contentType:'application/json',body:'{"v":"newer-test"}'}));
    loads=0;await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(1500);
    check(`When the site has a newer version, the page reloads itself exactly once (no loop) and keeps the card window on the same art on ${nm}`,loads===1&&(await pops())==='card'&&(await p.getAttribute('#cw-img','data-t'))===pickedT,'loads '+loads+', pops '+(await pops()));
    check(`The newer-version note is kept under a skypiedia2.* key on ${nm}`,await p.evaluate(()=>sessionStorage.getItem('skypiedia2.fresh'))==='newer-test');
    await p.unroute('**/version.json*');
    await p.close()}
  await b.close();server.close();
  for(const r of results)console.log(`${r.ok?'✓':'✗'} ${r.name}${r.note?'  ('+r.note+')':''}`);
  const pass=results.filter(r=>r.ok).length;console.log(`\n${pass} of ${results.length} browser checks pass`);process.exit(pass===results.length?0:1)})();
