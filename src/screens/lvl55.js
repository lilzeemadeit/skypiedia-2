/* Lvl5.5, the beta lab (Z, 2026-12-09): a hidden page behind the tiny ◇ on a deck's stats, kept apart so the main app stays simple.
   A first draft for Z to react to. Three tabs:
   - odds: the chance of having card X, or card X and card Y together, in your first 5 or by a turn; counts the searchers and card
     draw you leave switched on, and shows the math (src/lib/odds.js does it, src/lib/lab.js puts it together)
   - finds: for every card that looks into your deck, its exact limits, which of your cards fit, which don't and why, and how
     often it finds one (src/lib/reach.js)
   - jobs: how many cards do each job, and how well they work together
   Back goes to the deck's stats. Nothing here changes a deck. */
SCREENS.lvl55=p=>{
  const d=LIB.byId(p.id),ok=d&&d.type==='deck'&&E.BY[d.leader];
  if(!ok)return `<div class="page">${topBar(W('deckGone'))}</div>`;
  const decks=LIB.decks().filter(x=>E.BY[x.leader]&&(!x.archived||x.id===d.id)),tab=['jobs','finds'].includes(p.tab)?p.tab:'odds',N=LIB.size(d),seg=(k,cur,a,b)=>`<span class="qs-seg"><button class="${cur?'':'on'}" data-lab='${esc(JSON.stringify({[k]:0}))}'>${esc(W(a))}</button><button class="${cur?'on':''}" data-lab='${esc(JSON.stringify({[k]:1}))}'>${esc(W(b))}</button></span>`;
  const fold=(k,w,inner)=>`<div class="th-row"><button class="th-h" data-lab='${esc(JSON.stringify({[k]:p[k]?0:1}))}' aria-expanded="${!!p[k]}"><span>${esc(W(w))}</span><i class="lib-chev${p[k]?' on':''}">›</i></button>${p[k]?`<div class="th-in od-lines">${inner()}</div>`:''}</div>`;
  const pic=c=>`<button class="ph qs-pic" data-labcard="${esc(c.id)}" aria-label="${esc(c.name)}"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(DK.art(d,c.id))}" alt="" onerror="${NOIMG}"></button>`;
  const odds=()=>{
    const r=LAB.odds(d,p),t=p.turn==null?4:p.turn,pc=LAB.pc;if(!r)return '';
    const pk=(s,x)=>`<button class="od-pick" data-pop="oddspick" data-params='${esc(JSON.stringify({id:d.id,slot:s}))}'>${esc(x?W('odCopies',x.name,x.n):W('odSecond'))}${x?' ▾':''}</button>`;
    const does=h=>h.acts.map(a=>[a.draw?W('odDraws',a.draw):W('odLook',a.look),a.every?W('odEvery'):'',a.don?W('odPays',a.don):''].filter(Boolean).join(', ')).join(' + ')+(h.finds.length?' · '+W('odFinds',h.finds.join(` ${W('odAnd')} `)):'')+(h.maybe?' · '+W('odMaybe'):'');
    return `<div class="od-ask"><span>${esc(W('odHave'))}</span>${pk('x',r.x)}${r.y?`<span>${esc(W('odAnd'))}</span>`:''}${pk('y',r.y)}</div>
      <div class="od-ans"><b id="od-big">${pc(r.by[t])}</b><span>${esc(t?W('odBy',t):W('odFirst5'))}${r.deal?', '+esc(W('odHelped')):''}${r.deal?`<small>${esc(W('odPlain',pc(r.plain[t])))}</small>`:''}</span></div>
      <div class="od-cols">${r.by.map((v,i)=>`<button class="od-col${i===t?' on':''}" data-lab='${esc(JSON.stringify({turn:i}))}' aria-pressed="${i===t}" aria-label="${esc((i?W('odBy',i):W('odFirst5'))+': '+pc(v))}"><small>${pc(v)}</small><i class="gain" style="height:${Math.round((v-r.plain[i])*90)}px"></i><i style="height:${Math.max(2,Math.round(r.plain[i]*90))}px"></i><span>${i?i:esc(W('odCol0'))}</span></button>`).join('')}</div>
      <div class="od-segs">${seg('second',p.second,'odGoFirst','odGoSecond')}${seg('keep',p.keep,'odRedraw','odNoRedraw')}</div>
      <div class="lib-label">${esc(W('odHelp'))}</div>
      ${r.help.length?r.help.map(h=>`<div class="od-help">${pic(h.c)}<div class="lib-mid"><b>${esc(h.lead?h.c.name:W('odCopies',h.c.name,h.n))}</b><span class="sub">${esc(does(h))}</span></div><button class="dk-switch${h.on?' on':''}" data-labflip="${esc(h.c.id)}" role="switch" aria-checked="${h.on}" aria-label="${esc(h.c.name)}"><i></i></button></div>`).join(''):`<p class="sub">${esc(W('odHelpNone'))}</p>`}
      <div class="fl-list">${fold('math','odHow',()=>LAB.math(r,t).map(x=>`<p>${esc(x)}</p>`).join(''))}${fold('guess','odGuess',()=>W('gList').map(x=>`<p>${esc(x)}</p>`).join(''))}</div>`};
  const finds=()=>{
    const {list,odd}=REACH.deck(d),pc=LAB.pc,strip=(a,w)=>`<div class="jb-cards rc-strip">${a.map(k=>`<span>${pic(k.c)}<small>${esc(w(k))}</small></span>`).join('')}</div>`,first=list.find(r=>r.look&&r.n);
    const does=r=>[r.look?W('odLook',r.look):W('rcWhole'),W({add:'rcAdd',play:'rcPlay',life:'rcLife',check:'rcCheck'}[r.verb],r.take)+(r.rested?', '+W('rcRested'):'')].join(', ');
    return `<p class="sub">${esc(W('rcWhat'))}</p>
      ${list.length?list.map(r=>`<div class="rc-item"><div class="od-help">${pic(r.c)}<div class="lib-mid"><b>${esc(r.lead?r.c.name:W('odCopies',r.c.name,r.copies))}</b><span class="sub">${esc([r.c.id,r.when].filter(Boolean).join(' · '))}</span></div><b class="rc-p">${r.ok?pc(r.p):'—'}</b></div>
        <p>${esc(does(r))}: ${r.specs.map(q=>REACH.say(q).map(x=>`<b>${esc(x)}</b>`).join(' · ')).join(` ${esc(W('byOr'))} `)}</p>
        ${r.ok?'':`<p class="dk-err">${esc(W('rcLeader'))}</p>`}
        <b>${esc(W(r.lead?'rcFitLead':'rcFit',r.n,r.N))}</b>${r.yes.length?strip(r.yes,k=>'×'+k.n):''}
        ${r.no.length?`<b>${esc(W('rcNo'))}</b><div class="rc-no">${strip(r.no,k=>k.why)}</div>`:''}</div>`).join(''):`<p class="sub">${esc(W('rcNone'))}</p>`}
      ${odd.length?`<div class="rc-item"><b>${esc(W('rcOdd'))}</b>${strip(odd,k=>'×'+k.n)}</div>`:''}
      ${first?`<div class="fl-list">${fold('fmath','odHow',()=>[W('rcM1',first.c.name,first.N,first.n),W('mNone',W('rcOnes'),LAB.chain(first.N,first.n,Math.min(first.N,first.look)),pc(1-first.p)),W('mSo',pc(first.p)),W('rcM2')].map(x=>`<p>${esc(x)}</p>`).join(''))}</div>`:''}`};
  const jobs=()=>{const js=LAB.jobs(d),mx=Math.max(1,...js.map(j=>j.n)),hs=LAB.hits(d),ty=LAB.types(d);
    return `<p class="sub">${esc(W('jbWhat'))}</p><div>${js.map(j=>`<button class="jb-row" data-lab='${esc(JSON.stringify({job:p.job===j.id?'':j.id}))}' aria-expanded="${p.job===j.id}"><span>${esc(j.name)}</span><i><u style="width:${Math.round(j.n/mx*100)}%"></u></i><b>${j.n}</b></button>${p.job===j.id?`<div class="jb-cards">${j.cards.map(k=>`<span>${pic(k.c)}<small>×${k.n}</small></span>`).join('')}</div>`:''}`).join('')}</div>
      <div class="lib-label">${esc(W('jbFit'))}</div>
      ${hs.length?hs.map(h=>`<div class="od-help">${pic(h.c)}<div class="lib-mid"><b>${esc(h.c.name)}</b><span class="sub">${esc(W('odLook',h.look))} · ${esc(W('jbHits',h.n,h.N,LAB.pc(h.p)))}</span></div></div>`).join(''):`<p class="sub">${esc(W('jbNoSearch'))}</p>`}
      <div class="lib-label">${esc(W('jbTypes'))}</div><div>${ty.map(([x,n])=>`<div class="jb-row"><span>${esc(lc(x))}</span><i><u style="width:${Math.round(n/N*100)}%"></u></i><b>${esc(W('jbTypeN',n,N))}</b></div>`).join('')}</div>`};
  return `<div class="page lb-page"><div class="top"><button class="round dark" data-back aria-label="${esc(W('back'))}">${ICON.back}</button><h1>Lvl5.5 ◇</h1><span class="od-beta">${esc(W('labBeta'))}</span></div>
    <div class="lb-panel od-panel"><select class="qs-num od-deck" id="lab-deck" aria-label="${esc(W('labDeck'))}">${decks.map(x=>`<option value="${esc(x.id)}"${x.id===d.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select>
    <div class="lb-tabs">${[['odds','labOdds'],['finds','labFinds'],['jobs','labJobs']].map(([k,w])=>`<button class="lb-tab${tab===k?' on':''}" data-lab='${esc(JSON.stringify({tab:k}))}'>${esc(W(w))}</button>`).join('')}</div>
    ${N<5?`<p class="sub lib-empty">${esc(W('labNeeds'))}</p>`:tab==='jobs'?jobs():tab==='finds'?finds():odds()}</div></div>`;
};
document.addEventListener('click',e=>{
  const s=nav.cur();if(s.name!=='lvl55'||(s.pops||[]).length)return;
  const b=e.target.closest('[data-lab],[data-labflip],[data-labcard]');if(!b)return;e.preventDefault();const d=LIB.byId(s.params.id),f=s.params.flip||[],k=b.dataset;
  if(k.lab)return nav.update(JSON.parse(k.lab));
  if(k.labflip)return nav.update({flip:f.includes(k.labflip)?f.filter(x=>x!==k.labflip):[...f,k.labflip]});
  if(k.labcard){CARDSEQ.set(DK.order(d));return nav.pop('card',{...artParams(DK.art(d,k.labcard))})}
});
/* another deck starts fresh; going first and the mulligan stay */
document.addEventListener('change',e=>{if(e.target.id==='lab-deck')nav.update({id:e.target.value,x:null,y:null,flip:null,job:''})});
