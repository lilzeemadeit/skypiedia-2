// The test version keeps to its own saved data. Since 2026-12-31 it shares the real site's sign-in, only so Z can try the admin's
// part (themes for everyone, tests/pieces/pubthemes.cjs); it still never reads or saves anyone's decks, lists or photos online.
module.exports=async({open,check})=>{
  const real={v:1,decks:[],lists:[{id:'lreal',type:'list',name:'real list',cards:{'OP01-016':2},ts:1}],themes:{cur:'sunset',mine:[]}};
  const seed={'skypiedia2.v1':real,'skypiedia2.auth':{access:'x',refresh:'y',until:9e15,user:{id:'u',email:'e',name:'Real'}},'skypiedia.v1':'old'};
  let p=await open({test:1,seed});const get=k=>p.evaluate(k=>localStorage.getItem(k),k),calls=[];p.on('request',r=>{if(/supabase\.co\/(rest\/v1\/(states|photos)|auth)/.test(r.url()))calls.push(r.url())});
  check('the test version opens with a copy of your real decks, lists and theme',await p.evaluate(()=>LIB.lists().map(l=>l.name).join()==='real list'&&THEME.cur().id==='sunset'));
  check('home says it is the test version',/test version/.test(await p.textContent('.tv-tag')));
  await p.evaluate(()=>{LIB.mkList('only a test');THEME.edit({accent:'#123456'})});await p.waitForTimeout(100);
  check('what you make in the test version stays there, and the real decks are exactly as they were',/only a test/.test(await get('skypiedia2.test.v1'))&&(await get('skypiedia2.v1'))===JSON.stringify(real)&&(await get('skypiedia.v1'))==='old');
  await p.reload();await p.waitForTimeout(300);
  check('refresh keeps what you made in the test version',await p.evaluate(()=>LIB.lists().some(l=>l.name==='only a test')));
  await p.click('#namepill');await p.waitForTimeout(100);
  check('signed in on the real site, the test version says so, says decks stay separate, and never offers to sign you out',!(await p.$('[data-acdo]'))&&/signed in as Real/.test(await p.textContent('#tv-in'))&&/decks here still stay separate/.test(await p.textContent('#tv-in')));
  await p.evaluate(()=>{LIB.mkList('mine');SYNC.run();SYNC.soon();SYNC.start()});await p.waitForTimeout(60);await p.evaluate(()=>LIB.remove(LIB.lists().find(l=>l.name==='mine')));
  await p.click('[data-testv=ask]');await p.click('[data-testv=no]');const kept=await p.evaluate(()=>LIB.lists().length);await p.click('[data-testv=ask]');await p.click('[data-testv=yes]');await p.waitForTimeout(100);
  check('"copy my real decks again" asks first, then puts back a fresh copy',kept===2&&await p.evaluate(()=>LIB.lists().map(l=>l.name).join()==='real list'));
  await p.waitForTimeout(2300);check('the test version never reads or saves your account\'s decks, lists or photos',!calls.length,calls.join());
  check('prices load from the real site\'s folder',await p.evaluate(()=>CONFIG.pricesUrl==='../prices.json'&&fetch(CONFIG.pricesUrl).then(r=>r.ok)));
  p=await open({seed:{'skypiedia2.v1':real}});check('the real site shows nothing about a test version',!(await p.$('.tv-tag'))&&await p.evaluate(()=>CONFIG.keys.state==='skypiedia2.v1'));
};
