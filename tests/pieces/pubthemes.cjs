// Themes for everyone, kept online: the admin makes them, everybody can pick them (Z, 2026-12-31). Against a stand-in database
// with the same rules as the real one: anyone reads, only the admin's sign-in writes.
module.exports=async({open,check})=>{
  const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},DB={themes:[],set:null},LOG={down:false,other:[],writes:0};
  const me=(id,name)=>({'skypiedia2.auth':{access:'t-'+id,refresh:'r',until:9e15,user:{id,email:'e',name}}});
  const rules=p=>p.route('**/*.supabase.co/{rest,auth}/**',async r=>{const q=r.request(),u=new URL(q.url()),m=q.method(),j=(o,s=200)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(o)});
    if(m==='OPTIONS')return r.fulfill({status:204,headers:H});if(LOG.down)return r.abort();const t=u.pathname.split('/').pop(),body=q.postData()?JSON.parse(q.postData()):null,tok=q.headers().authorization||'',boss=tok==='Bearer t-boss',id=(u.searchParams.get('id')||'').replace('eq.','');
    if(t==='admins')return tok?j(boss?[{user_id:'boss'}]:[]):j({},401);
    if(t==='site_settings'){if(m==='GET')return j(DB.set?[{value:DB.set}]:[]);if(!boss)return j({},403);DB.set=body.value;return j([{key:'themes'}],200)}
    if(t==='public_themes'){if(m==='GET'){const want=u.searchParams.get('select').split(',');return j(DB.themes.filter(x=>!id||x.id===id).map(x=>Object.fromEntries(want.map(k=>[k,x[k]]))))}
      LOG.writes++;if(m==='POST'){if(!boss)return j({},403);DB.themes.push(body);return j([{id:body.id}],201)}const x=boss&&DB.themes.find(x=>x.id===id);if(!x)return j([]);
      if(m==='DELETE')DB.themes=DB.themes.filter(y=>y!==x);else Object.assign(x,body);return j([{id}])}
    LOG.other.push(t);return j([])});
  let p;const w=n=>p.waitForTimeout(n||200),start=async seed=>{p=await open({test:1,seed});await rules(p);await p.reload();await w(400);await p.evaluate(()=>nav.go('account'));await w()},txt=s=>p.textContent(s),ev=f=>p.evaluate(f);
  // nobody signed in, and a friend
  await start({});check('signed out, there is no admin part, and a sign-in button that says what it is for',!(await p.$('[data-pop="pubthemes"]'))&&/only opens the admin's part/.test(await txt('.ac-card'))&&!!(await p.$('.ac-g')));
  await start(me('friend','Nami'));check('a friend who signs in gets no admin part',!(await p.$('[data-pop="pubthemes"]'))&&/signed in as Nami/.test(await txt('#tv-in'))&&!/admin/.test(await txt('#tv-in')));
  // the admin, with one that was put up on this device before
  const pic=await ev(()=>{const c=document.createElement('canvas');c.width=600;c.height=900;const g=c.getContext('2d');g.fillStyle='#c33';g.fillRect(0,0,600,900);return c.toDataURL('image/jpeg')});
  const old={id:'pold',name:'from before',pub:true,bg:['#16405c','#0f2c47','#0a1c30'],glow:'#2f7f96',shade:'#06121f',accent:'#4fd1c5',panel:'dark',look:'glass',word:'casual',title:{k:'app'},hl:['#f2c14e','#3cc8b4','#e8607a','#5b9cf0','#a77cf0','#f0904a','#7ccf6a'],photo:5,tone:['#222222','#333333','#444444','#555555','#666666']};
  await start({...me('boss','Zee'),'skypiedia2.test.v1':{v:1,lists:[],tags:[],pub:{off:[],add:[old]},themes:{cur:'pold',mine:[]}},'skypiedia2.test.photo.pold':pic});await w(500);
  check('the admin sees the admin part, and it says so on the card',!!(await p.$('[data-pop="pubthemes"]'))&&/· admin/.test(await txt('#tv-in')));
  check('themes put up on this device before go online by themselves, picture and all, and stay the one in use',DB.themes.length===1&&DB.themes[0].name==='from before'&&DB.themes[0].photo===pic&&DB.themes[0].spec.thumb.length<14000&&await ev(()=>!store.get().pub&&THEME.cur().name==='from before'&&THEME.photo(THEME.cur()).length>500),JSON.stringify(DB.themes.map(x=>x.name)));
  await ev(()=>{THEME.use('sky');THEME.copy(THEME.cur(),'crew');THEME.edit({accent:'#ff0000'});nav.redraw()});
  await p.click('[data-pop="pubthemes"]');await w();await p.click('[data-pu="up"]');await p.click('[data-puup]');await w(300);
  check('putting one of yours up saves it online, and changing yours later leaves theirs alone',DB.themes.length===2&&DB.themes[1].spec.accent==='#ff0000'&&await ev(()=>{THEME.edit({accent:'#00aa00'});return PUB.added()[1].accent==='#ff0000'}));
  const crew=DB.themes[1].id,row=`[data-puid="${crew}"]`;
  await p.click(row+' [data-pu="open"]');await p.click(row+' [data-pu="name"]');await p.fill('#pu-name','crew colors');await p.press('#pu-name','Enter');await w(300);check('renaming one renames it for everyone',DB.themes[1].name==='crew colors'&&/crew colors/.test(await txt(row)));
  if(!(await p.$(row+' [data-pu="def"]')))await p.click(row+' [data-pu="open"]');await p.click(row+' [data-pu="def"]');await w(300);check('the site default is saved for everyone',DB.set.def===crew&&/site default/.test(await txt(row)));
  await p.click('[data-puid="paper"] [data-pu="open"]');await p.click('[data-puid="paper"] [data-pu="down"]');const asked=/nobody new can pick it/.test(await txt('[data-puid="paper"]'))&&!(DB.set.off||[]).length;await p.click('[data-puid="paper"] [data-pu="yes"]');await w(300);const off=DB.set.off.join();await p.click('[data-puid="paper"] [data-pu="back"]');await w(300);
  check('taking one down asks first, and it can be put back',asked&&off==='paper'&&!DB.set.off.length&&await ev(()=>THEME.pub().some(t=>t.id==='paper')));
  await p.click(row+' [data-pu="open"]');await p.click(row+' [data-pu="edit"]');await w();await p.click('[data-thopen="accent"]');await p.click('[data-thacc="#5b9cf0"]');await w(1200);
  check('"edit" opens the themes page, and a change there reaches nobody until you save it for everyone',await ev(()=>nav.cur().name==='themes')&&/save for everyone/.test(await txt('#th-save'))&&DB.themes[1].spec.accent==='#ff0000');
  await p.click('[data-sv="save"]');await w(100);const say=await txt('#pu-state');await w(1300);
  check('saving one of everyone\'s changes it online a moment later, and says so',/saving for everyone/.test(say)&&/saved for everyone/.test(await txt('#pu-state'))&&DB.themes[1].spec.accent==='#5b9cf0'&&await ev(()=>THEME.mine().length===1));
  LOG.down=true;await p.click('[data-thacc="#e8607a"]');await p.click('[data-sv="save"]');await w(1300);const fail=await txt('#pu-state');LOG.down=false;await p.click('[data-puretry]');await w(400);
  check('with no internet it says the change didn\'t save, and "try again" saves it',/didn't save for everyone/.test(fail)&&DB.themes[1].spec.accent==='#e8607a');
  LOG.down=true;await ev(()=>nav.pop('pubthemes',{id:'sunny'}));await w();await p.click('[data-puid="sunny"] [data-pu="def"]');await w(300);check('a change in the list that didn\'t reach everyone says so and changes nothing',/didn't save for everyone/.test(await txt('.pop-body'))&&await ev(()=>PUB.def())===crew);LOG.down=false;await ev(()=>nav.closeAll());await w();
  // the friend, on another device
  await start({...me('friend','Nami')});check('a friend sees the new default and every theme the admin put up',await ev(()=>THEME.cur().name==='crew colors'&&THEME.pub().length===8)&&await ev(()=>{nav.go('themes');return /from before/.test(document.getElementById('th-pub').textContent)}));
  const before=JSON.stringify(DB),w0=LOG.writes;await p.click(`[data-thuse="${DB.themes[0].id}"]`);await w(500);
  check('picking one brings its picture along, and refresh keeps it, even with no internet',await ev(()=>THEME.full(THEME.cur(),'').length)===pic.length&&await (async()=>{LOG.down=true;await p.reload();await w(400);const ok=await ev(()=>THEME.cur().name==='from before'&&THEME.full(THEME.cur(),'').length>500);LOG.down=false;return ok})());
  await ev(()=>THEME.edit({accent:'#123456'}));await w(1200);check('a friend changing it gets their own copy, and everyone\'s stays as it is',await ev(()=>THEME.mine().length===1&&THEME.cur().accent==='#123456'&&!THEME.cur().net&&THEME.full(THEME.cur(),'').length>500)&&JSON.stringify(DB)===before&&LOG.writes===w0);
  await ev(()=>{PUB.c().admin='friend'});const cheat=await ev(()=>PUB.setDef('sky'));check('even a friend\'s browser pretending to be the admin can\'t change anything',cheat===false&&JSON.stringify(DB)===before);
  await ev(()=>{PUB.c().admin='';THEME.remove(THEME.cur().id)});await ev(id=>0);await p.evaluate(id=>THEME.use(id),crew);DB.themes=DB.themes.filter(x=>x.id!==crew);DB.set={def:'sunny',off:[]};await ev(()=>PUB.load());await w();
  check('when the one you use is taken down, you keep it as your own copy',await ev(()=>THEME.cur().name==='crew colors'&&!THEME.cur().net&&THEME.mine().length===1&&PUB.def()==='sunny'));
  DB.themes.push({id:'pbad',name:'x"><img src=x>',spec:{bg:['red;}','#000000','#000000'],accent:'#ffffff'}},{id:'podd',name:'odd',spec:{bg:['#111111','#222222','#333333'],accent:'#ffffff',thumb:'javascript:1',px:'5%;x',look:'zzz'}});await ev(()=>PUB.load());await w();
  check('a theme with something odd in it is left out or cleaned up, never shown as it came',await ev(()=>!THEME.byId('pbad')&&(t=>t.look==='glass'&&t.px===0&&!t.thumb)(THEME.byId('podd'))));
  check('none of this ever touches anyone\'s decks, lists or photos online',!LOG.other.length,LOG.other.join());
  await start(me('boss','Zee'));const hard=await ev(()=>{const out=[];for(const t of THEME.READY)for(const word of ['casual','formal']){store.get().themes={cur:t.id,mine:[]};t.word=word;THEME.apply();for(const q of [{id:'sky'},{id:'sky',ask:1},{msg:'puFail'}]){nav.show({name:'account',params:{},pops:[{name:'pubthemes',params:q}]});out.push(...READABLE().map(x=>t.name+x));if([...document.querySelectorAll('.pop-sheet')].some(x=>x.scrollWidth>x.clientWidth))out.push('spills '+word)}nav.show({name:'account',params:{},pops:[]});out.push(...READABLE().map(x=>t.name+x));if(document.documentElement.scrollWidth>innerWidth)out.push('page spills');t.word='casual'}return out.slice(0,5).join(' | ')});
  check('the admin\'s part is easy to read in every ready-made theme, casual and formal',hard==='',hard);
};
