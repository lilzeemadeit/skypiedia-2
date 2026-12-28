/* Add cards: pops up over a list (or deck) page. Signed-off mockup "add cards pop-up (quick search, like v1)".
   Quick search is Skypiedia 1's: search bar (name, card number or effect), colors, cost 0-10, legal / all,
   1 art / all arts, sort + direction. Each result has −/+ for this list or deck; "all arts" lets you add an exact art.
   A deck only shows cards its leader can hold, and stops at 4 copies / 50 cards.
   The same bar and filters (QS.controls) sit on the search page (search.js).
   Full search adds power, counter and the search page's tags (and / or / not); from decks, from lists and paste / import
   are in src/lib/addfrom.js. */
const QS={
  target(p){return LIB.byId(p.id)},
  cols(p,t){return p.cols||(t&&t.type==='deck'?E.BY[t.leader].col.split(''):[])},
  run(p,t){
    /* tags in the bar, and typing that reads as tags ("rush or blocker"), belong to the search page (terms.js) */
    const full=!t||p.tab==='full',tags=this.terms(p,t),typed=full&&tags.length>(p.terms||[]).length;
    const q=typed?'':(p.q||'').trim(),nq=E.norm(q),pq=E.pn(q).trim(),ql=q.toLowerCase(),cols=this.cols(p,t),cost=p.cost||[];
    if(!(nq||pq||cols.length&&p.cols||cost.length||tags.length))return null;
    const ok=c=>(!t||c.cat!=='Leader')&&(p.all||E.legal(c))&&(!cols.length||this.colorOk(c,cols,p.cmode))&&(!cost.length||c.cat!=='Leader'&&cost.includes(Math.min(10,c.cost??-1)))&&(!tags.length||TERMS.pass(tags,c))&&(!t||t.type!=='deck'||LIB.fits(t.leader,c.id));
    let res=E.CARDS.filter(c=>ok(c)&&(!(nq||pq)||c.n.includes(nq)||c.an.some(a=>a.includes(nq))||c.id.toLowerCase().includes(ql)||nq.length>2&&c.types.some(x=>E.norm(x).includes(nq))));
    if(res.length<15&&pq.length>2){const seen=new Set(res);res=res.concat(E.CARDS.filter(c=>!seen.has(c)&&ok(c)&&(c.pe+c.pt).includes(' '+pq)).slice(0,full?1e9:30))}
    const s=E.LQSORTS[p.sort]||E.LQSORTS.cost,dir=p.dir===-1?-1:1;
    return res.sort((a,b)=>dir*s[2](a,b));
  },
  /* a card with any of the colors; or, from more filters: all of them, or only those */
  colorOk(c,cols,mode){return mode?cols.every(k=>c.col.includes(k))&&(mode!=='only'||c.col.length===cols.length):c.col.split('').some(k=>cols.includes(k))},
  /* the printings to show: with a set or rarity picked, only those (all of them if none fit) */
  vers(ts,c){const a=TERMS.vers(ts,c);return a.length?a:c.ver},
  terms(p,t){const own=p.terms||[];return t&&p.tab!=='full'?[]:[...own,...(TERMS.typed(p.q||'',own.length>0)||this.loose(p,own))]},
  /* "red nami", "blocker 4 cost": words that find nothing as one phrase but are each something it knows */
  loose(p,own){const q=(p.q||'').trim();if(!/\s/.test(q)||E.CARDS.some(c=>TERMS.words(q,c)||TERMS.inText(q,c)))return [];return TERMS.read(q,own.length>0)||[]},
  /* the search bar, colors, cost, legal / all, 1 art / all arts and sort: the same on this pop-up and on the search page */
  ctl(p){const seg=(k,a,b)=>`<span class="qs-seg"><button class="${p[k]?'':'on'}" data-qsset='${esc(JSON.stringify({[k]:0}))}'>${esc(W(a))}</button><button class="${p[k]?'on':''}" data-qsset='${esc(JSON.stringify({[k]:1}))}'>${esc(W(b))}</button></span>`;
    return `<div class="qs-ctl">${seg('all','legal','allCards')}${seg('arts','oneArt','allArts')}
      <select id="qs-sort" aria-label="${esc(W('sortBy'))}">${[['cost','sCost'],['color','sColor'],['name','sName'],['newest','sNewest']].map(([k,w])=>`<option value="${k}"${(p.sort||'cost')===k?' selected':''}>${esc(W(w))}</option>`).join('')}</select>
      <button class="qs-dir dark" data-qsset='${esc(JSON.stringify({dir:p.dir===-1?1:-1}))}' aria-label="${esc(E.lqDirLabel(p.sort||'cost',p.dir===-1?-1:1))}">${p.dir===-1?'↓':'↑'}</button></div>`},
  controls(p,cols,ph,bar){const cost=p.cost||[],inp=`<input class="lib-input" id="qs-q" value="${esc(p.q||'')}" placeholder="${esc(W(ph))}" autocomplete="off" autocapitalize="off" enterkeyhint="search">`;
    return `${bar?bar(inp):inp}
    <div class="qs-dots">${'RYGBPK'.split('').map(k=>`<button class="qs-dot${cols.includes(k)?' on':''}" style="--c:${E.HEX[k]}" data-qscol="${k}" aria-label="${esc(E.CNAME[k])}" aria-pressed="${cols.includes(k)}">${cols.includes(k)?'✓':''}</button>`).join('')}</div>
    <div class="qs-cost">${[0,1,2,3,4,5,6,7,8,9,10].map(n=>`<button class="${cost.includes(n)?'on':''}" data-qscost="${n}" aria-pressed="${cost.includes(n)}">${n}</button>`).join('')}</div>
    ${this.ctl(p)}`},
  /* full search: power and counter; picking one puts its tag in the bar */
  nums(p){const of=f=>(p.terms||[]).find(x=>x.k==='num'&&x.f===f&&x.op!=='not'),val=x=>x?(x.m||'')+x.v+(x.v2?'-'+x.v2:''):'';
    const sel=(f,w,opts)=>{const v=val(of(f));if(v&&!opts.some(o=>o[0]===v))opts=[...opts,[v,TERMS.label(of(f))]];return `<select class="qs-num" data-qsnum="${f}" aria-label="${esc(W(w))}"><option value="">${esc(W(w))}</option>${opts.map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${esc(l)}</option>`).join('')}</select>`};
    return `<div class="qs-ctl">${sel('power','power',[['le2000',W('orLess',2000)],...[3,4,5,6,7,8,9].map(n=>[n+'000',n+'000']),['ge10000',W('orMore',10000)]])}${sel('counter','counter',[['0',W('noCounter')],['1000','1000'],['2000','2000']])}${SC.moreLink()}</div>`},
  full(p,t){const res=this.run(p,t);return `${this.controls(p,this.cols(p,t),'scPh',SC.bar(p))}${this.nums(p)}
    <div class="lb-cnt" id="sc-n" aria-live="polite">${this.found(p,res)}</div><div id="qs-res" class="qs-res">${this.results(p,t)}</div>`},
  found(p,res){return res?SC.count({...p,arts:0},res.map(c=>[c])):''},
  step(t,cid,art){return `<span class="lib-step"><button class="dark" data-qsstep="${esc(cid)}" data-qsart="${esc(art)}" data-d="-1" ${LIB.count(t,cid)?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b>${LIB.count(t,cid)}</b><button class="accent" data-qsstep="${esc(cid)}" data-qsart="${esc(art)}" data-d="1" ${t.type!=='deck'||LIB.room(t,cid)?'':'disabled'} aria-label="${esc(W('oneMore'))}">+</button></span>`},
  results(p,t){
    const res=this.run(p,t);if(!res)return `<p class="sub lib-empty">${esc(W('qsStart'))}</p>`;
    if(!res.length)return `<p class="sub lib-empty">${esc(W('qsNone'))}</p>`;
    const tags=this.terms(p,t),vs=c=>this.vers(tags,c),shown=res.slice(0,60),sub=c=>`${c.id}${c.cost!=null?' · '+W('costN',c.cost):''}`;
    const one=c=>`<div class="qs-row"><button class="ph qs-pic" data-qscard="${esc(c.id)}" aria-label="${esc(c.name)}"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(vs(c)[0][0])}" alt="" onerror="${NOIMG}"></button><div class="lib-mid"><b>${esc(c.name)}</b><span class="sub">${esc(sub(c))}</span></div>${this.step(t,c.id,(t.type==='deck'&&t.vers&&t.vers[c.id])||vs(c)[0][0])}</div>`;
    const arts=c=>`<div class="qs-arts"><div class="qs-ah"><b>${esc(c.name)}</b> <span class="sub">${esc(sub(c))} · ${esc(W('arts',vs(c).length))}</span></div><div class="qs-strip">${vs(c).map(v=>{const k=v[0],n=t.type==='deck'?((t.vers&&t.vers[c.id])===k||(!t.vers?.[c.id]&&k===c.ver[0][0])?LIB.count(t,c.id):0):(t.cards[k]||0);
      return `<div class="qs-a${n?' on':''}"><button class="ph" data-qsstep="${esc(c.id)}" data-qsart="${esc(k)}" data-d="1" ${t.type!=='deck'||LIB.room(t,c.id)?'':'disabled'} aria-label="${esc(W('oneMore')+' · '+(E.artLabel(k)||W('regular')))}"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}"><span class="qs-n">${n||'+'}</span></button><small>${esc((E.artLabel(k)||W('regular')).toLowerCase())}</small></div>`}).join('')}</div></div>`;
    return shown.map(c=>p.arts?arts(c):one(c)).join('')+(res.length>60?`<p class="sub">${esc(W('qsMore',res.length,60))}</p>`:'');
  },
  count(t){return t.type==='deck'?W('nInDeck',LIB.size(t)):W('nInList',LIB.size(t))},
};
SCREENS.addcards=p=>{
  const t=QS.target(p);if(!t)return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('listGone'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>`;
  const tab=p.tab||'quick';
  const tabs=[['quick','quickSearch'],['full','fullSearch'],['decks','fromDecks'],['lists','fromLists'],['paste','pasteImport']].filter(x=>t.id!=='bounty'||x[0]!=='decks'&&x[0]!=='lists');
  const quick=`${QS.controls(p,QS.cols(p,t),'qsPh')}
    <div id="qs-res" class="qs-res">${QS.results(p,t)}</div><p class="sub">${esc(W('qsHint'))}</p>`;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('addCardsTo',t.name))}</div><div class="sub" id="qs-count">${esc(QS.count(t))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="qs-tabs">${tabs.map(([k,w])=>`<button class="chip${tab===k?' on':''}" data-qsset='${esc(JSON.stringify({tab:k}))}'>${esc(W(w))}</button>`).join('')}</div>
  <div class="pop-body">${t.type==='deck'?LHEAD.html(t,'add'):''}${tab==='quick'?quick:tab==='full'?QS.full(p,t):tab==='paste'?FROM.paste(p,t):FROM.html(p,t,tab)}</div>
  <div class="lib-foot"><button class="btn accent" data-close>${esc(W('done'))}</button></div>`;
};
SCREENS.addcards.popup=true;

(()=>{
  const top=()=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];if(t)return t.name==='addcards'?t.params:t.name==='found'?SC.fp(t.params):null;return s.name==='search'?SC.p(s.params):null};
  const paint=p=>{if(!p.id)return SC.paint(p);const t=QS.target(p);if(p.tab==='full'){document.getElementById('sc-sug').innerHTML=SC.sug(p);document.getElementById('sc-n').innerHTML=QS.found(p,QS.run(p,t))}
    if(p.tab==='decks'||p.tab==='lists')return nav.redraw();const r=document.getElementById('qs-res'),n=document.getElementById('qs-count');if(t&&r)r.innerHTML=QS.results(p,t);if(t&&n)n.textContent=QS.count(t)};
  const toggle=(a,v)=>a.includes(v)?a.filter(x=>x!==v):[...a,v];
  document.addEventListener('click',e=>{
    const p=top();if(!p)return;
    const b=e.target.closest('[data-qsset],[data-qscol],[data-qscost],[data-qsstep],[data-qscard]');if(!b)return;e.preventDefault();
    const t=QS.target(p);
    if(b.dataset.qsset)return nav.update(JSON.parse(b.dataset.qsset));
    if(b.dataset.qscol)return nav.update({cols:toggle(QS.cols(p,t),b.dataset.qscol),n:0});
    if(b.dataset.qscost)return nav.update({cost:toggle(p.cost||[],+b.dataset.qscost),n:0});
    if(b.dataset.qsstep){if(t&&LIB.step(t,b.dataset.qsstep,b.dataset.qsart,+b.dataset.d))paint(p);return}
    if(b.dataset.qsfrom){const s=LIB.byId(p.src);CARDSEQ.set([...new Set(FROM.rows(s).map(x=>x[0].id))]);return nav.pop('card',artParams(b.dataset.qsfrom))}
    if(b.dataset.qscard){const res=QS.run(p,t)||[];CARDSEQ.set(res.slice(0,60).map(c=>c.id));nav.pop('card',{id:b.dataset.qscard})}
  });
  document.addEventListener('input',e=>{if(e.target.id!=='qs-q')return;const p=top();if(!p)return;nav.quiet({q:e.target.value,n:0});paint({...p,q:e.target.value,n:0})});
  document.addEventListener('change',e=>{const p=top();if(!p)return;if(e.target.id==='qs-sort')return nav.update({sort:e.target.value});
    const f=e.target.dataset&&e.target.dataset.qsnum;if(!f)return;
    const m=e.target.value.match(/^(le|ge)?(\d+)$/),own=p.terms||[],i=own.findIndex(x=>x.k==='num'&&x.f===f&&x.op!=='not'),t=m&&{k:'num',f,v:+m[2],...(m[1]?{m:m[1]}:{}),op:'and'};
    nav.update({terms:t?(i<0?[...own,t]:own.map((x,j)=>j===i?{...t,op:x.op}:x)):own.filter((x,j)=>j!==i),n:0})});
})();
