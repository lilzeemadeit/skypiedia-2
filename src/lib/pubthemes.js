/* Themes for everyone, and the one new people see first (Z, 2026-12-09: the admin makes themes, puts them up for everyone and
   picks the site default). In the test version they're kept on this device only, so Z can try it out: store.pub =
   {def: a theme's id, off: ready-made ones taken down, add: [themes put up]}. Sharing them with other people needs a table. */
const PUB={
  _s(){const s=store.get();s.pub=s.pub||{};s.pub.off=s.pub.off||[];s.pub.add=s.pub.add||[];return s.pub},
  admin(){return TESTV.on},
  added(){return (store.get().pub||{}).add||[]},
  list(){const off=(store.get().pub||{}).off||[];return [...THEME.READY.filter(t=>!off.includes(t.id)),...PUB.added()]},
  def(){return (store.get().pub||{}).def||THEME.READY[0].id},
  setDef(id){PUB._s().def=id;store.save();THEME.apply()},
  /* a copy goes up, so changing your own theme later doesn't change everybody's. null = the photo doesn't fit */
  up(t){const c={...JSON.parse(JSON.stringify(t)),id:'p'+Date.now().toString(36)+PUB.added().length,pub:true};delete c.ready;delete c.from;
    if(!THEME.keepPics(t,c))return null;PUB._s().add.push(c);store.save();return c},
  /* nobody new can pick it; if you were using it, it becomes one of yours when there's room */
  down(id){const s=PUB._s(),t=THEME.byId(id);if(!t||PUB.list().length<2)return false;
    if(THEME.cur().id===id&&t.pub&&!THEME.copy(t,t.name))THEME._s().cur=null;
    if(s.def===id||(!s.def&&id===THEME.READY[0].id))s.def=PUB.list().find(x=>x.id!==id).id;
    if(t.pub){s.add=s.add.filter(x=>x.id!==id);THEME._drop(id)}else s.off.push(id);store.save();THEME.apply();return true},
  /* ready-made ones taken down can come back */
  back(id){const s=PUB._s();s.off=s.off.filter(x=>x!==id);store.save()},
  rename(id,name){const t=PUB.added().find(x=>x.id===id);if(t&&name){t.name=name;store.save()}},
};
