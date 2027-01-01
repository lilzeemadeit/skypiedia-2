// The test version keeps to its own saved data. It shares the real site's sign-in, but "your account" in it is a practice one kept on
// this device (Z, 2027-01-01: try logging out and in without any risk to the real decks), so nothing goes online.
module.exports=async({open,check})=>{
  const real={v:1,decks:[],lists:[{id:'lreal',type:'list',name:'real list',cards:{'OP01-016':2},ts:1}],themes:{cur:'sunset',mine:[]}},who=(id,name)=>({access:'t-'+id,refresh:'y',until:9e15,user:{id,email:id+'@test.invalid',name}});
  const seed={'skypiedia2.v1':real,'skypiedia2.auth':who('me','Real'),'skypiedia.v1':'old'};
  let p=await open({test:1,seed});const get=k=>p.evaluate(k=>localStorage.getItem(k),k),calls=[],w=n=>p.waitForTimeout(n||150),names=()=>p.evaluate(()=>LIB.lists().map(l=>l.name).sort().join());p.on('request',r=>{if(/supabase\.co\/rest\/v1\/(states|photos)/.test(r.url()))calls.push(r.url())});
  const fake=r=>r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}}),out=async()=>{await p.click('[data-acdo="out"]');await p.waitForSelector('[data-acdo="leave"]');await p.click('[data-acdo="leave"]');await w()},enter=async(id,name)=>{await p.evaluate(a=>{localStorage.setItem('skypiedia2.auth',JSON.stringify({...a,fresh:1}));SYNC.arrived();SYNC.run();nav.redraw()},who(id,name));await w(300)};await p.route('**/auth/v1/**',fake);
  check('the test version opens with a copy of your real decks, lists and theme',(await names())==='real list'&&await p.evaluate(()=>THEME.cur().id==='sunset'));
  check('home says it is the test version',/test version/.test(await p.textContent('.tv-tag')));
  await p.evaluate(()=>{LIB.mkList('only a test');THEME.edit({accent:'#123456'})});await w(100);
  const safe=async()=>(await get('skypiedia2.v1'))===JSON.stringify(real)&&(await get('skypiedia.v1'))==='old';
  check('what you make in the test version stays there, and the real decks are exactly as they were',/only a test/.test(await get('skypiedia2.test.v1'))&&await safe());
  await p.reload();await w(300);check('refresh keeps what you made in the test version',(await names())==='only a test,real list');
  await p.click('#namepill');await w(100);
  check('the account page says who you are, with your email, "switch account" and "log out", and that the real decks never change',/you're signed in as/.test(await p.textContent('#ac-in'))&&/Real/.test(await p.textContent('.ac-nm'))&&/me@test\.invalid/.test(await p.textContent('.ac-mail'))&&!!(await p.$('[data-acdo="switch"]'))&&/practice account.*real ones never change/.test(await p.textContent('#tv-card')));
  // log out and back in
  await p.click('[data-acdo="out"]');await p.waitForSelector('[data-acdo="leave"]');const ask=await p.textContent('.ac-ask');await p.click('[data-acdo="stay"]');await w(80);const stay=await p.evaluate(()=>AUTH.on())&&(await names())==='only a test,real list';
  check('"log out" says what happens first, and "stay logged in" changes nothing',/practice account.*takes them off this device until you log in again/.test(ask)&&stay);
  await out();check('logging out clears this device and offers Google again, with the real decks exactly as they were',(await names())===''&&!!(await p.$('.ac-g'))&&!(await p.evaluate(()=>AUTH.on()))&&await safe());
  await p.reload();await w(300);check('refresh keeps it cleared',(await names())==='');
  await enter('friend','Nami');check('another account sees none of your decks',(await names())===''&&!(await p.$('[data-acdo="mix"]')));await p.evaluate(()=>LIB.mkList('nami list'));await out();
  await enter('me','Real');check('logging back in brings every deck and your own theme back, and nothing of the other account',(await names())==='only a test,real list'&&await p.evaluate(()=>THEME.cur().accent==='#123456'),await names());
  await p.context().setOffline(true);await p.evaluate(()=>LIB.mkList('on a plane'));await p.click('[data-acdo="out"]');await p.waitForSelector('[data-acdo="out"]');await w(200);
  check('with no internet, logging out takes nothing away and says why',/haven't reached your account/.test(await p.textContent('.ac-ask'))&&/on a plane/.test(await names())&&await p.evaluate(()=>AUTH.on()));await p.context().setOffline(false);await p.click('[data-acdo="stay"]');
  await out();await p.evaluate(()=>LIB.mkList('no account'));await enter('me','Real');const q=/before logging in\. add them/.test(await p.textContent('.ac-ask'));await p.click('[data-acdo="mix"]');await w(300);check('decks made while logged out are offered to your account when you log in',q&&/no account.*on a plane/.test(await names()),await names());
  // a fresh copy
  await p.click('[data-testv=ask]');await p.click('[data-testv=no]');const kept=(await names()).split(',').length;await p.click('[data-testv=ask]');await p.click('[data-testv=yes]');await w(100);
  check('"copy my real decks again" asks first, then puts back a fresh copy',kept===4&&(await names())==='real list');
  await w(2500);await p.reload();await w(400);check('…and it stays that way after a refresh',(await names())==='real list');
  check('the test version never reads or saves decks, lists or photos online',!calls.length&&await safe(),calls.join());
  check('prices load from the real site\'s folder',await p.evaluate(()=>CONFIG.pricesUrl==='../prices.json'&&fetch(CONFIG.pricesUrl).then(r=>r.ok)));
  check('home shows your name when you are signed in',await p.evaluate(()=>{nav.go('home');return document.getElementById('namepill').textContent})==='Real');
  await p.evaluate(()=>{AUTH.out();nav.go('home')});check('signed out, home says "sign in"',(await p.textContent('#namepill'))==='sign in');
  p=await open({test:1,seed});await p.route('**/auth/v1/**',r=>r.fulfill({contentType:'text/html',body:'google'}));await p.evaluate(()=>nav.go('account'));await p.click('[data-acdo=switch]');await p.waitForURL(/authorize/);
  check('"switch account" opens Google\'s list of accounts',/prompt=select_account/.test(p.url()));
  p=await open({seed:{'skypiedia2.v1':real}});check('the real site shows nothing about a test version',!(await p.$('.tv-tag'))&&await p.evaluate(()=>CONFIG.keys.state==='skypiedia2.v1'&&!/test version/.test(SCREENS.account({}))));
};
