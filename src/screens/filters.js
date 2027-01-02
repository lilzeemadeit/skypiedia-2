/* More filters: every filter, as a pop-up over the search page or over full search in add cards (Z's wireframe, 2026-12-09:
   "show N cards" stays pinned at the bottom and counts as you pick). A first version of Skypiedia 1's advanced search for Z to trim.
   Folded lines, one open at a time, each showing what you picked. The search below follows every tap, so × and back keep it.
   The groups and what a tap does are in src/lib/filters.js. */
(()=>{
  const seg=(attr,cur,opts)=>`<span class="qs-seg">${opts.map(([v,w])=>`<button class="${cur===v?'on':''}" ${attr}="${v}" aria-pressed="${cur===v}">${esc(W(w))}</button>`).join('')}</span>`;
  const lab=w=>`<div class="fl-lab">${esc(W(w))}</div>`;
  const chip=(ts,t,label)=>{const s=FL.on(ts,t);return `<button class="lb-pill${s>0?' on':s<0?' fl-no':''}" data-fltap="${esc(JSON.stringify(t))}" aria-pressed="${s>0?'true':s<0?'mixed':'false'}"${s<0?` aria-label="${esc(W('trNo',label||TERMS.label(t,1)))}"`:''}>${esc(label||TERMS.label(t,1))}${t.k==='our'?SB.parts(t):''}</button>`};
  const row=(ts,list)=>`<div class="fl-row">${list.map(x=>Array.isArray(x)?chip(ts,...x):chip(ts,x)).join('')}</div>`;
  const places=[['','whAny'],['eff','whEff'],['trg','whTrg']];
  /* groups = [heading or '', [[value, name], …]] */
  const looked=(id,groups)=>(ts,o)=>{const w=FL.where(ts,id,o),at=id==='does'?FL.turn(ts,o):'';return lab('flWhere')+seg(`data-flwhere="${id}" data-v`,w,places)+(id==='does'?lab('sbTurn')+seg('data-flturn',at,SB.TURNS):'')+groups(ts).map(([h,vals])=>(h?h.startsWith('sh')?`<div class="fl-side">${esc(W(h))}</div>`:`<div class="fl-sub">${esc(W(h))}</div>`:'')+row(ts,vals.map(([v,n])=>[FL.term(id,v,w,at),n]))).join('')};
  /* the words box as a tag */
  const words=o=>({k:'text',v:(o.q||'').trim(),...(o.w?{w:o.w}:{}),...(/\s/.test((o.q||'').trim())&&o.m?{m:o.m}:{})});
  const live=(o,p)=>{const t=words(o);return t.v?`<span class="sub">${esc(W('flLive',E.CARDS.filter(c=>(p.all||E.legal(c))&&TERMS.test(t,c)).length))}</span>${/\s/.test(t.v)?seg('data-flm',o.m||'',[['','mPhrase'],['all','mAll'],['anyw','mAny']]):''}`:''};
  const BODY={
    words:(ts,o,p)=>`${lab('flWhere')}${seg('data-flw',o.w||'',[...places,['name','whName'],['type','whType']])}
      <input class="lib-input" id="fl-q" value="${esc(o.q||'')}" placeholder="${esc(W('flPh'))}" autocomplete="off" autocapitalize="off" enterkeyhint="done">
      <div class="th-in" id="fl-live" style="padding:0">${live(o,p)}</div>
      <div class="fl-words"><button class="btn accent" data-fladd="1">${esc(W('flAdd'))}</button><button class="btn dark" data-fladd="0">${esc(W('flOut'))}</button></div>`,
    has:looked('has',()=>[['',E.HAS.filter(h=>h!=='Trigger').map(h=>[h,lc(h)])]]),
    does:looked('does',ts=>[['shDoesOpp',x=>x.side==='opp'],['shDoesYou',x=>x.side==='you'],['shDoesAny',x=>x.side==='any'||ts.some(t=>t.k==='our'&&t.v===x.id)&&!x.side]].flatMap(([h,f])=>{const l=OURTAGS.filter(f);return [[h,[]],...[...new Set(l.map(x=>x.z||'r'))].map(z=>['z'+z,l.filter(x=>(x.z||'r')===z).map(x=>[x.id,x.say||x.name])])]})),
    numbers:(ts,o,p,t)=>{const r=FL.range(ts,'power'),pw=[...Array(14).keys()].map(i=>i*1000);
      const sel=(e,v)=>`<select class="qs-num" data-flpow="${e}" aria-label="${esc(W('power')+' '+W(e?'flTo':'flFrom'))}"><option value="">${esc(W('flAnyN'))}</option>${pw.map(n=>`<option value="${n}"${n===v?' selected':''}>${n}</option>`).join('')}</select>`;
      return `${lab('sCost')}<div class="qs-cost">${[...Array(11).keys()].map(n=>{const on=(p.cost||[]).includes(n);return `<button class="${on?'on':''}" data-flcost="${n}" aria-pressed="${on}">${n}</button>`}).join('')}</div>
      ${lab('power')}<div class="fl-num"><span>${esc(W('flFrom'))}</span>${sel(0,r[0])}<span>${esc(W('flTo'))}</span>${sel(1,r[1])}</div>
      ${lab('counter')}${row(ts,[0,1000,2000].map(v=>[{k:'num',f:'counter',v},v?String(v):W('none')]))}
      ${t?'':lab('flLife')+row(ts,[2,3,4,5,6].map(v=>[{k:'num',f:'life',v},String(v)]))}`},
    colors:(ts,o,p,t)=>{const cs=QS.cols(p,t);return `<div class="qs-dots">${'RYGBPK'.split('').map(k=>`<button class="qs-dot${cs.includes(k)?' on':''}" style="--c:${E.HEX[k]}" data-flcol="${k}" aria-label="${esc(E.CNAME[k])}" aria-pressed="${cs.includes(k)}">${cs.includes(k)?'✓':''}</button>`).join('')}</div>
      ${cs.length?seg('data-flcm',p.cmode||'',[['','cAny'],['all','cAll'],['only','cOnly']]):''}${row(ts,[{k:'ncol',v:1},{k:'ncol',v:2}])}`},
    kind:(ts,o,p,t)=>row(ts,[...E.CTYPES.filter(v=>!t||v!=='Leader').map(v=>({k:'ctype',v})),[{k:'has',v:'Trigger'},W('trHas','trigger')]])+lab('flAttr')+row(ts,E.ATTRS.map(v=>({k:'attr',v}))),
    rarity:ts=>row(ts,E.RARS.map(r=>({k:'rar',v:r[0]}))),
    sets:ts=>FL.SETROWS.map(([w,rx])=>lab(w)+row(ts,E.SETS.filter(s=>rx.test(s)).map(v=>({k:'set',v})))).join(''),
    block:ts=>row(ts,E.BLOCKS.map(v=>[{k:'block',v},lc(String(v))]))+`<p class="th-tip">${esc(W('flBlockWhy',E.BLOCKSOUT))}</p>`,
    status:ts=>row(ts,['banned','rotated out','pair ban'].map(v=>({k:'status',v}))),
    mine:ts=>row(ts,TERMS.mine().map(([t,ws])=>[t,ws[0]])),
    typing:()=>`<p class="th-tip">${esc(W('flTypeWhy'))}</p>${FL.TRY.map(x=>`<button class="fl-type" data-fltry="${esc(x)}">${esc(x)}</button>`).join('')}`,
  };
  SCREENS.filters=o=>{
    const {p,t}=FL.below(),ts=p.terms||[],res=QS.run(p,t);
    const groups=FL.GROUPS.filter(g=>g[0]!=='mine'||TERMS.mine().length);
    return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('advancedTitle'))}</div><div class="sub">${esc(W('flHow'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
    ${SB.html({...p,q:o.bq||''},{link:1})}
    <div class="fl-list">${groups.map(([id,w])=>{const open=o.open===id,has=FL.picked(id,p);
      return `<div class="th-row"><button class="th-h" data-flopen="${id}" aria-expanded="${open}"><span>${esc(W(w))}</span><span class="sub"><span class="th-val">${esc(has)}</span> <i class="lib-chev${open?' on':''}">›</i></span></button>${open?`<div class="th-in">${BODY[id](ts,o,p,t)}</div>`:''}</div>`}).join('')}</div>
    <div class="bb-foot fl-foot">${res?`<button class="btn dark" data-flclear>${esc(W('clear'))}</button>`:''}<button class="btn accent" data-close>${esc(res?res.length?W('flShow',res.length):W('flNo'):W('done'))}</button></div>`};
  SCREENS.filters.popup=true;

  const top=()=>{const t=(nav.cur().pops||[]).slice(-1)[0];return t&&t.name==='filters'?t.params:null};
  const tog=(a,v)=>a.includes(v)?a.filter(x=>x!==v):[...a,v];
  const box=()=>{const i=document.getElementById('fl-q');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}};
  const include=yes=>{const o=top(),t=words(o),ts=FL.below().p.terms||[];if(!t.v)return box();
    const i=ts.findIndex(x=>TERMS.same(x,t)),rest=i<0?ts:TERMS.off(ts,i);nav.under({terms:[...rest,{...t,op:yes?'and':'not'}],n:0},{q:''});box()};
  document.addEventListener('click',e=>{
    const o=top();if(!o)return;
    const b=e.target.closest('[data-flturn],[data-fltap],[data-flopen],[data-flwhere],[data-flw],[data-flm],[data-fladd],[data-flcost],[data-flcol],[data-flcm],[data-flclear],[data-fltry]');if(!b)return;e.preventDefault();
    const d=b.dataset,{p,t}=FL.below(),ts=p.terms||[],set=(x,own)=>nav.under({...x,n:0},own);
    if(d.flopen){nav.update({open:o.open===d.flopen?'':d.flopen});const h=document.querySelector(`[data-flopen="${d.flopen}"]`);return h.scrollIntoView({block:'nearest'})}
    if(d.fltap){const x=JSON.parse(d.fltap),n=FL.tap(ts,x);return set({terms:n,...(FL.needsAll(x)&&FL.on(n,x)>0?{all:1}:{})})}
    if('flturn' in d)return set({terms:FL.moveTurn(ts,d.flturn)},{doesT:d.flturn});
    if(d.flwhere)return set({terms:FL.move(ts,d.flwhere,d.v)},{[d.flwhere+'W']:d.v});
    if('flw' in d){nav.update({w:d.flw});return box()}
    if('flm' in d){nav.update({m:d.flm});return box()}
    if(d.fladd)return include(d.fladd==='1');
    if(d.flcost)return set({cost:tog(p.cost||[],+d.flcost)});
    if(d.flcol)return set({cols:tog(QS.cols(p,t),d.flcol)});
    if('flcm' in d)return set({cmode:d.flcm||null});
    if('flclear' in d)return set(SC.NONE);
    if(d.fltry)return set({terms:[...ts,...TERMS.read(d.fltry).filter(x=>!ts.some(y=>TERMS.same(x,y)))]});
  });
  /* only the count changes while you type, so the keyboard stays up */
  document.addEventListener('input',e=>{const o=top();if(!o||e.target.id!=='fl-q')return;nav.quiet({q:e.target.value});document.getElementById('fl-live').innerHTML=live({...o,q:e.target.value},FL.below().p)});
  document.addEventListener('keydown',e=>{if(e.target.id==='fl-q'&&e.key==='Enter'&&!e.isComposing&&top()){e.preventDefault();include(true)}});
  document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.flpow;if(!f||!top())return;const {p}=FL.below(),ts=p.terms||[],r=FL.range(ts,'power');
    r[+f]=e.target.value===''?'':+e.target.value;nav.under({terms:FL.setRange(ts,'power',...r),n:0})});
})();
