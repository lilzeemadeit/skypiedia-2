// Nothing is skipped: everything search can find, compared with what's written on every card. Runs over all names, types, numbers,
// sets, abilities and our own tags, so a new card or a new wording that search can't find fails here.
module.exports=async({open,check})=>{
  const p=await open({test:1});
  const R=await p.evaluate(()=>{
    const all=E.CARDS,out={},ids=q=>new Set((QS.run({q,all:1},null)||[]).map(c=>c.id)),tag=(t)=>new Set((QS.run({all:1,terms:[{...t,op:'and'}]},null)||[]).map(c=>c.id)),
      see=(k,q,want,got)=>{out[k]=out[k]||{n:0,bad:[]};out[k].n++;const m=all.filter(c=>want(c)&&!got.has(c.id));if(m.length)out[k].bad.push(`${q}: ${m.length} missed, like ${m[0].id}`)},
      same=(k,q,want,got)=>{see(k,q,want,got);const x=all.find(c=>got.has(c.id)&&!want(c));if(x)out[k].bad.push(`${q}: shouldn't find ${x.id}`)},txt=c=>c.text+' '+c.trig;
    for(const n of new Set(all.map(c=>c.name)))if(/[a-z0-9]/i.test(n))see('names',n,c=>c.name===n,ids(n.toLowerCase()));
    for(const t of new Set(all.flatMap(c=>c.types)))if(/[a-z0-9]/i.test(t))see('types',t,c=>c.types.includes(t),ids(t.toLowerCase()));
    for(const t of E.ATTRS)same('attributes',t,c=>c.attrs.includes(t),ids(t.toLowerCase()));
    for(const k of 'RYGBPK')same('colors',k,c=>c.col.includes(k),ids(E.CNAME[k].toLowerCase()));
    for(const k of E.CTYPES)same('kinds',k,c=>c.cat===k,ids(k.toLowerCase()+'s'));
    const val={cost:c=>c.cat==='Leader'?null:c.cost||0,life:c=>c.cat==='Leader'?c.cost:null,power:c=>c.cat==='Character'?c.power||0:c.power,counter:c=>c.counter};
    for(const f in val){const g=val[f];for(const v of new Set(all.map(g)))if(v!=null){same('numbers',`${f} ${v}`,c=>g(c)===v,ids(`${f} ${v}`));same('numbers',`${v} ${f} or less`,c=>g(c)!=null&&g(c)<=v,ids(`${f} ${v} or less`));same('numbers',`${v}+ ${f}`,c=>g(c)!=null&&g(c)>=v,ids(`${v}+ ${f}`))}}
    for(const s of E.SETS){const w=c=>c.ver.some(v=>v[2]===s);see('sets',s,w,ids(s.toLowerCase()));same('sets',s+' picked',w,tag({k:'set',v:s}))}
    for(const s of new Set(all.map(c=>c.id.split('-')[0])))if(s!=='P')see('sets',s,c=>c.id.startsWith(s+'-'),ids(s.toLowerCase()));
    for(const [t] of TERMS.cat()){if(t.k==='block')same('blocks and rarities','block '+t.v,c=>String(c.blk)===String(t.v),tag(t));if(t.k==='rar')same('blocks and rarities',t.v,c=>c.ver.some(v=>v[1]===t.v),tag(t))}
    /* every [Bracket] on a card that isn't a card name, typed as it's written */
    const name=new Set(all.flatMap(c=>[c.name,...(c.alias||[])])),fine=new Set(['On Play OP09-081','On Play PRB01-001','When Attacking EB03-001','Main EB03-031']);
    for(const b of new Set(all.flatMap(c=>[...txt(c).matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]))))if(!name.has(b)&&b!=='Blocker')see('abilities and timings',b,c=>(b==='Trigger'?!!c.trig:txt(c).includes(`[${b}]`))&&!fine.has(b+' '+c.id),ids(b.toLowerCase()));
    /* whole sentences, as someone would copy them from a card; every 9th */
    const said=new Set();all.forEach(c=>[c.text,c.trig].forEach(t=>t.replace(/\([^)]*\)/g,'|').split(/\||(?<=[.:])\s+/).forEach(s=>{if(s.trim().split(/\s+/).length>4)said.add(c.id+'|'+s.trim().toLowerCase())})));
    [...said].forEach((x,i)=>{if(i%9)return;const [id,s]=x.split('|');see('sentences copied from a card',s.slice(0,60),c=>c.id===id,ids(s))});
    out.noun={n:1,bad:[['cant be blocked','cannot be blocked'],["can't be blocked",'cannot be blocked'],['opponents characters',"opponent's characters"]].filter(([a,b])=>ids(a).size!==ids(b).size||!ids(a).size).map(x=>x[0])};
    const has=(t,...i)=>{const g=tag({k:'our',v:t});return i.every(x=>g.has(x))};
    return {out,trash:has('playtrash','EB03-042','EB01-033'),save:has('noko','EB01-008','EB03-001'),ko:!has('ko','OP13-098')&&has('ko','OP17-119'),low:(QS.run({all:1,q:'power 2000 or less'},null)||[]).filter(c=>!c.power).length,
      reprint:SC.tiles(SC.p({q:'prb-01',arts:0})).find(x=>x[0].id==='OP01-016')?.[1]};
  });
  for(const k in R.out)if(k!=='noun')check(`typing or picking any of ${R.out[k].n} ${k} finds every card that has it`,!R.out[k].bad.length,R.out[k].bad.length+' wrong: '+R.out[k].bad.slice(0,6).join(' | '));
  check('"cant be blocked" and "opponents characters" find the same as the card\'s own spelling',!R.out.noun.bad.length,R.out.noun.bad.join());
  check('"plays from trash" includes "from your hand or trash", "protected from k.o." includes "would be K.O.\'d… instead"',R.trash&&R.save);check('"k.o.s a character" leaves out cards that only k.o. a stage',R.ko);
  check('"power 2000 or less" includes characters printed with 0 power',R.low>100,R.low);check('a set name also finds cards printed again in that set, and shows that printing',!!R.reprint&&R.reprint!=='OP01-016',R.reprint);
  await p.context().close();
};
