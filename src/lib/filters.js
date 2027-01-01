/* More filters (advanced search): what each group holds and what a tap does. The pop-up itself is src/screens/filters.js.
   Every filter is a tag in the search bar (terms.js), so regular and advanced search are one search: what you pick here shows up
   in the bar, and a tag you typed is lit up here.
   Moving, renaming or removing a group is one line in GROUPS: [name, its words, which tags it lights up for]. */
const FL={
  GROUPS:[
    ['words','flWords',t=>t.k==='text'],
    ['has','flHas',t=>(t.k==='has'||t.k==='mention')&&t.v!=='Trigger'],
    ['does','flDoes',t=>t.k==='our'],
    ['numbers','flNumbers',t=>t.k==='num'],
    ['colors','flColors',t=>t.k==='color'||t.k==='ncol'],
    ['kind','flKind',t=>t.k==='ctype'||t.k==='attr'||t.k==='has'&&t.v==='Trigger'],
    ['rarity','flRarity',t=>t.k==='rar'],
    ['sets','flSets',t=>t.k==='set'],
    ['block','flBlock',t=>t.k==='block'],
    ['status','flStatus',t=>t.k==='status'],
    ['mine','flMine',t=>t.k==='mine'],
    ['typing','flTyping',()=>false],
  ],
  of(id){return FL.GROUPS.find(g=>g[0]===id)[2]},
  /* the search under this pop-up: the search page, or full search in the add cards pop-up (then t is that deck or list) */
  below(){const s=nav.cur(),ps=s.pops||[],u=ps[ps.length-2];return u?{p:u.params,t:QS.target(u.params)}:{p:SC.p(s.params),t:null}},
  /* two picks of the same kind mean either one (red or blue rarity, slash or strike); abilities add up */
  kin(a,b){return a.k===b.k&&(/^(ctype|attr|rar|set|block|status|ncol|mine)$/.test(a.k)||a.k==='num'&&a.f===b.f)},
  /* 1 = included, -1 = left out, 0 = not picked */
  on(ts,t){const i=ts.findIndex(x=>TERMS.same(x,t));return i<0?0:TERMS.isNot(ts,i)?-1:1},
  /* one tap includes it, the next leaves it out, the next takes it off */
  tap(ts,t){const i=ts.findIndex(x=>TERMS.same(x,t)),s=FL.on(ts,t);
    if(s)return s<0?TERMS.off(ts,i):[...TERMS.off(ts,i),{...t,op:'not'}];
    let j=-1;ts.forEach((x,n)=>{if(FL.kin(x,t)&&!TERMS.isNot(ts,n))j=n});
    return j<0?[...ts,{...t,op:'and'}]:[...ts.slice(0,j+1),{...t,op:'or'},...ts.slice(j+1)]},
  /* banned and rotated out cards only show with "all", so picking one of these turns that on */
  needsAll(t){return t.k==='status'&&t.v!=='pair ban'||t.k==='block'&&E.BLOCKSOUT.includes(t.v)},
  /* where a group looks: what its tags say, else what you picked last */
  where(ts,id,own){const t=ts.find(FL.of(id));return t?t.w||'':own[id+'W']||''},
  /* an ability, or something a card does, looked for anywhere, in the effect or in the trigger */
  term(id,v,w,at){return id==='has'?(w?{k:'mention',v,w}:{k:'has',v}):{k:'our',v,...(w?{w}:{}),...(at?{at}:{})}},
  /* whose turn "what it does" has to work on, the same way */
  turn(ts,own){const t=ts.find(FL.of('does'));return t?t.at||'':own.doesT||''},
  moveTurn(ts,at){return ts.map(t=>FL.of('does')(t)?{...FL.term('does',t.v,t.w,at),op:t.op}:t)},
  move(ts,id,w){return ts.map(t=>FL.of(id)(t)?{...FL.term(id,t.v,w,t.at),op:t.op}:t)},
  /* power from … to …: one number twice means exactly that */
  range(ts,f){const t=ts.find((x,i)=>x.k==='num'&&x.f===f&&!TERMS.isNot(ts,i));return t?[t.m==='le'?'':t.v,t.m==='ge'?'':t.m==='bt'?t.v2:t.v]:['','']},
  setRange(ts,f,a,b){const i=ts.findIndex((x,n)=>x.k==='num'&&x.f===f&&!TERMS.isNot(ts,n));if(a!==''&&b!==''&&a>b)[a,b]=[b,a];
    if(a===''&&b==='')return i<0?ts:TERMS.off(ts,i);
    const t={k:'num',f,...(a===''?{v:b,m:'le'}:b===''?{v:a,m:'ge'}:a===b?{v:a}:{v:a,m:'bt',v2:b})};
    return i<0?[...ts,{...t,op:'and'}]:ts.map((x,n)=>n===i?{...t,op:x.op}:x)},
  /* what's picked in a group, shown on its folded line */
  picked(id,p){const ts=p.terms||[],out=[];
    if(id==='numbers'&&(p.cost||[]).length)out.push(W('costN',[...p.cost].sort((a,b)=>a-b).map(n=>n===10?'10+':n).join(', ')));
    if(id==='colors')out.push(...SC.colors(p));
    ts.forEach((t,i)=>{if(FL.of(id)(t))out.push(TERMS.isNot(ts,i)?W('trNo',TERMS.label(t,1)):TERMS.label(t,1))});
    return out.join(', ')},
  SETROWS:[['setMain',/^OP/],['setExtra',/^(EB|PRB|PEB)/],['setStarter',/^ST/],['setOther',/^(?!OP|EB|PRB|PEB|ST)/]],
  TRY:['effect: k.o.','trigger: draw 1 card','name: nami','type: navy','cost 3 to 5','power 6000+','set: op-05','block 3','rarity: sr','red not blocker'],
};
