/* The one search bar, used everywhere cards are searched: the search page, add cards (quick and full), more filters, pick a leader.
   Your words are tags inside one rounded bar, and a drop-down under it finishes what you're typing, in groups, each with how many
   cards you'd get. How typing is read and what matches is in brain.js; this file only draws the bar and handles taps in it.
   A place that wants the bar puts SB.html(p) on its page and has one line in SB.WHERE that says:
     p     its details ({terms, q, …})              set(x)  saves changes and redraws
     keep  which cards may come up (its filters)    paint() redraws only the results while you type
     only  which kinds of suggestions (default all) link    whether and / or / not always show between tags */
const SB={
  isOpen:false,shown:null,
  /* whose turn the effects in the drop-down have to work on: '' any, 'y' yours, 'o' your opponent's. Starts over with every new search */
  turn:'',
  /* the search rules, made once; the app adds block numbers, rarities, "effect: …" typing and your own card tags */
  _b:null,
  get b(){return SB._b||(SB._b=makeBrain(E,OURTAGS,{
    items:()=>[...TERMS.cat().filter(x=>x[0].k==='block'||x[0].k==='rar'||x[0].k==='set'&&/^(PRB|PEB|Promo|Other)/.test(x[0].v)).map(([t,ws])=>({t,ws,g:{block:'block',rar:'rarity',set:'set'}[t.k]})),...TERMS.mine().map(([t,ws])=>({t,ws,g:'your tag'}))],
    known:s=>{const t=TERMS.place(s)||TERMS.known(s,true);return t||null},
    test:(t,c)=>TERMS.test(t,c),label:t=>TERMS.label(t,1),head:k=>W(SB.HEADS[k])}))},
  HEADS:{type:'shType',name:'shName',ability:'shAbility','what it does':'shDoes',opp:'shDoesOpp',you:'shDoesYou',any:'shDoesAny',color:'shColor','kind of card':'shKind',number:'shNumber',id:'shId',set:'shSet',attribute:'shAttr',rarity:'shRar',block:'shBlock','legal or not':'shLegal','your tag':'shMine',text:'shText'},
  LEADERS:['name','type','id','set'],
  /* what the typing stands for, as tags */
  read(q){return q&&q.trim()?SB.b.read(q).map(x=>x.t):[]},
  terms(p){return [...(p.terms||[]),...SB.read(p.q)]},

  WHERE:{
    search:()=>{const p=SC.p(nav.cur().params);return {p,keep:QS.keep(p,null),paint:()=>SC.paint(SC.p(nav.cur().params)),link:1}},
    /* no bar in the pop-up from card text, but its "show all colors" and "show all cards" buttons work the same way */
    found:x=>{const p=SC.fp(x);return {p,keep:QS.keep(p,null),paint:()=>nav.redraw()}},
    addcards:p=>{const t=QS.target(p);const tab=t&&QS.tab(p,t);return tab==='quick'||tab==='full'?{p,keep:QS.keep(p,t),paint:()=>QS.paint(),link:tab==='full'}:null},
    pickleader:()=>{const p=nav.cur().params;return {p,keep:PL.keep(p),only:SB.LEADERS,leaders:1,paint:()=>PL.paint(nav.cur().params)}},
    /* more filters works on the search under it; only what you're typing here is its own */
    filters:o=>{const {p,t}=FL.below();return {p:{...p,q:o.bq||''},keep:QS.keep(p,t),paint:()=>{},link:1,quiet:q=>nav.quiet({bq:q}),set:x=>nav.under({...x,n:0,...('q' in x?{q:''}:{})},{bq:x.q||''})}},
  },
  /* the bar on top right now, or null */
  at(){const s=nav.cur(),t=(s.pops||[]).slice(-1)[0],f=SB.WHERE[t?t.name:s.name],w=f&&f(t?t.params:null);
    return w?{quiet:q=>nav.quiet({q,n:0}),set:x=>nav.update({...x,n:0}),...w}:null},

  html(p,o={}){const ts=p.terms||[];
    return `<div class="sb"><div class="sc-bar" data-sbfocus>${ICON.search}${SC.tags(ts,'data-scop','data-scoff',o.link)}<input id="qs-q" value="${esc(p.q||'')}" placeholder="${esc(W(ts.length?'sbMore':o.ph||'sbPh'))}" aria-label="${esc(W('search'))}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><button class="sb-x" data-sbclear aria-label="${esc(W('sbClear'))}"${ts.length||p.q?'':' hidden'}>${ICON.x}</button></div><div class="sb-drop" id="sc-sug" hidden></div></div>`},
  TURNS:[['','trnAny'],['y','trnYours'],['o','trnTheirs']],
  lit(s,q){q=q.replace(/\bko(?=$|[^a-z])/gi,'k.o.');const i=s.toLowerCase().indexOf(q.toLowerCase());if(i<0){const ws=q.toLowerCase().split(/[^a-z0-9.]+/).filter(w=>w.length>2).map(w=>w.length>5?w.replace(/(?:ing|es|s)$/,''):w);return ws.length?s.split(/(\s+)/).map(x=>{const w=ws.find(w=>x.toLowerCase().startsWith(w));return w?`<mark>${esc(x.slice(0,w.length))}</mark>${esc(x.slice(w.length))}`:esc(x)}).join(''):esc(s)}return `${esc(s.slice(0,i))}<mark>${esc(s.slice(i,i+q.length))}</mark>${esc(s.slice(i+q.length))}`},
  drop(w){const sg=SB.shown=SB.b.suggest(w.p.terms,w.p.q||'',w.keep,w.only||null,SB.turn);if(!sg)return '';
    const last=SB.b.tail(w.p.q).s,n=w.leaders?'sbLeads':'sbCards';
    return (sg.does?`<div class="sb-turn" role="group" aria-label="${esc(W('sbTurn'))}"><span class="qs-seg">${SB.TURNS.map(([v,w])=>`<button data-sbturn="${v}" class="${sg.at===v?'on':''}" aria-pressed="${sg.at===v}">${esc(W(w))}</button>`).join('')}</span></div>`:'')
      +(sg.meant?`<button data-sbmeant><span>${esc(W('sbMeant'))} <mark>${esc(sg.meant.word)}</mark>?</span></button>`:'')
      +sg.groups.map((g,a)=>`<div class="sb-h">${esc(g.head)}</div>${g.items.map((x,b)=>`<button data-sbpick="${a},${b}"><span>${SB.lit(TERMS.label(x.t.at?{...x.t,at:''}:x.t,1),last)}</span>${SB.parts(x.t)}<i>${esc(W(n,x.n))}</i></button>`).join('')}`).join('')
      ||`<p class="sub">${esc(W('sbNothing',last,!w.p.all||(w.p.cols||[]).length||(w.p.cost||[]).length))}</p>`},
  /* an effect that covers several names each of them, small, under its own name */
  parts(t){const o=t.k==='our'&&OURTAGS.find(o=>o.id===t.v);return o&&o.parts?`<small>${esc(o.parts)}</small>`:''},
  /* the drop-down and the × follow what's typed; the rest of the bar stays as it is, so the keyboard stays up */
  paint(){const all=document.querySelectorAll('.sb'),el=all[all.length-1],w=el&&SB.at();if(!w)return;
    const d=el.querySelector('.sb-drop'),h=SB.isOpen?SB.drop(w):'';d.innerHTML=h;d.hidden=!h;d.scrollTop=0;el.classList.toggle('open',!!h);
    el.querySelector('.sb-x').hidden=!((w.p.terms||[]).length||w.p.q)},
  focus(){const a=document.querySelectorAll('#qs-q'),i=a[a.length-1];if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}},
  close(){if(!SB.isOpen)return;SB.isOpen=false;SB.turn='';SB.paint()},

  /* nothing found: say why, and offer the way to see them */
  none(p,t){
    const ts=SB.terms(p),n=x=>(QS.run(x,t)||[]).length,out=[],fix=(w,x)=>`<button class="btn accent" data-sbfix='${esc(JSON.stringify(x))}'>${esc(W(w))}</button>`;
    const sg=ts.length&&p.q?SB.b.suggest(p.terms,p.q,null):null;
    if(sg&&sg.meant)out.push(`<button class="btn accent" data-sbfix='${esc(JSON.stringify({q:sg.meant.q}))}'>${esc(W('sbInstead',sg.meant.word))}</button>`);
    else{
      const legal=p.all?0:n({...p,all:1}),color=(p.cols||[]).length?n({...p,cols:t&&t.type==='deck'?null:[]}):0,cost=(p.cost||[]).length?n({...p,cost:[]}):0;
      if(legal)out.push(`<p>${esc(W('whyLegal',legal))}</p>${fix('fixLegal',{all:1})}`);
      const kind=(p.hide||[]).length?n({...p,hide:null}):0;if(kind)out.push(`<p>${esc(W('whyKind',kind))}</p>${fix('fixKind',{hide:null})}`);
      const fit=p.fit?n({...p,fit:0}):0;if(fit)out.push(`<p>${esc(W('whyFit',fit))}</p>${fix('fixFit',{fit:0})}`);
      if(color)out.push(`<p>${esc(W('whyColor',color))}</p>${fix('fixColor',{cols:null,cmode:null})}`);
      if(cost)out.push(`<p>${esc(W('whyCost',cost))}</p>${fix('fixCost',{cost:[]})}`);
      if(!out.length&&t){const all=E.CARDS.filter(c=>TERMS.pass(ts,c)),lead=all.filter(c=>c.cat==='Leader').length;
        if(all.length)out.push(`<p>${esc(all.length===lead?W('whyLeader',lead):t.type==='deck'?W('whyFits',all.length-lead):'')}</p>`)}
      if(!out.length&&ts.length>1)out.push(`<p>${esc(W('whyAlone'))}</p>${ts.map(x=>`<p><b>${esc(TERMS.label(x,1))}</b> · ${esc(W('sbCards',E.CARDS.filter(c=>TERMS.pass([{...x,op:'and'}],c)).length))}</p>`).join('')}`)}
    return `<div class="sb-none"><p>${esc(W('qsNone'))}</p>${out.join('')}</div>`},
};
(()=>{
  const inBar=e=>e.target.closest&&e.target.closest('.sb');
  document.addEventListener('input',e=>{if(e.target.id!=='qs-q')return;const w=SB.at();if(!w)return;if(!e.target.value)SB.turn='';w.quiet(e.target.value);SB.isOpen=true;w.paint();SB.paint()});
  document.addEventListener('focusin',e=>{if(e.target.id==='qs-q'&&!SB.isOpen&&e.target.value){SB.isOpen=true;SB.paint()}});
  /* a tap anywhere else puts the drop-down away and leaves what you typed */
  document.addEventListener('pointerdown',e=>{if(SB.isOpen&&!inBar(e))SB.close()});
  document.addEventListener('mousedown',e=>{if(inBar(e)&&e.target.id!=='qs-q')e.preventDefault()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&SB.isOpen){e.preventDefault();e.stopImmediatePropagation();return SB.close()}
    if(e.target.id!=='qs-q')return;const w=SB.at();if(!w)return;const own=w.p.terms||[];
    if(e.key==='Backspace'&&!e.target.value&&own.length){e.preventDefault();w.set({terms:own.slice(0,-1)});return SB.focus()}
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();SB.isOpen=false;const r=SB.b.read(e.target.value);
      if(w.link&&r.length&&!r.some(x=>x.lost)){w.set({terms:[...own,...r.map(x=>x.t)],q:''});return SB.focus()}
      if(!w.link)e.target.blur();SB.paint()}},true);
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-sbturn],[data-sbpick],[data-sbmeant],[data-sbclear],[data-scclear],[data-sbfix],[data-scop],[data-scoff],[data-sbfocus]');if(!b)return;
    const w=SB.at();if(!w)return;const d=b.dataset,own=w.p.terms||[];
    if('sbfocus' in d){if(e.target.id!=='qs-q')SB.focus();return}
    e.preventDefault();
    if('sbturn' in d){const t=SB.b.suggest(own,w.p.q||'',w.keep,w.only||null).at;SB.turn=d.sbturn;
      /* the typing itself says whose turn: the button takes those words out, so there's one answer */
      if(t){w.quiet(SB.b.unturn(w.p.q));const i=[...document.querySelectorAll('#qs-q')].pop();i.value=SB.b.unturn(w.p.q);w.paint()}
      SB.paint();return SB.focus()}
    if(d.sbpick){const [g,i]=d.sbpick.split(',').map(Number),x=SB.shown.groups[g].items[i];SB.isOpen=false;SB.turn='';w.set({terms:[...own,...(x.whole?[]:SB.shown.pre),x.t],q:''});return SB.focus()}
    if('sbmeant' in d){SB.isOpen=false;w.set({q:SB.shown.meant.q});return SB.focus()}
    if('sbclear' in d||'scclear' in d){SB.isOpen=false;SB.turn='';w.set('scclear' in d?SC.NONE:{terms:null,q:''});return SB.focus()}
    if(d.sbfix)return w.set(JSON.parse(d.sbfix));
    if(d.scop)return w.set({terms:SC.turn(own,+d.scop)});
    if(d.scoff)w.set({terms:TERMS.off(own,+d.scoff)});
  });
})();
