/* Add cards: pops up over a list (or deck) page. Signed-off mockup "add cards pop-up (quick search, like v1)".
   Quick search is Skypiedia 1's: search bar (name, card number or effect), colors, cost 0-10, legal / all,
   1 art / all arts, sort + direction. Each result has −/+ for this list or deck; "all arts" lets you add an exact art.
   A deck only shows cards its leader can hold, and stops at 4 copies / 50 cards.
   Full search's filters (QS.under) sit on the search page too (search.js).
   The search bar is the shared one (searchbar.js). Full search adds cost, power and counter drop-downs and shows and / or / not; from decks, from lists and paste / import
   are in src/lib/addfrom.js. */
const QS={
  target(p){return LIB.byId(p.id)},
  /* building a deck opens on full search; adding to a list, where you usually know the card, opens on quick (Z, 2026-12-29) */
  tab(p,t){return p.tab||(t.type==='deck'?'full':'quick')},
  cols(p,t){return p.cols||(t&&t.type==='deck'?E.BY[t.leader].col.split(''):[])},
  /* which cards may come up at all: the filters under the bar, and what this deck or list can hold */
  keep(p,t){const cols=this.cols(p,t),cost=p.cost||[];return c=>(!t||t.type!=='deck'||c.cat!=='Leader')&&!(p.hide||[]).includes(c.cat)&&(p.all||E.legal(c))&&(!cols.length||this.colorOk(c,cols,p.cmode))&&(!cost.length||c.cat!=='Leader'&&cost.includes(Math.min(10,c.cost??-1)))&&(!t||t.type!=='deck'||LIB.fits(t.leader,c.id)&&(!p.fit||!LOCK.out(c,E.BY[t.leader])))},
  asked(p){return !!((p.cols||[]).length||(p.cost||[]).length||this.terms(p).length)},
  run(p,t){
    const tags=this.terms(p),cols=this.cols(p,t),cost=p.cost||[],ok=this.keep(p,t);
    /* a deck shows everything its leader can hold right away, to browse */
    if(!this.asked(p)&&!(t&&t.type==='deck'))return null;
    const res=E.CARDS.filter(c=>ok(c)&&TERMS.pass(tags,c));
    const s=E.LQSORTS[p.sort]||E.LQSORTS.cost,dir=p.dir===-1?-1:1;
    return res.sort((a,b)=>dir*s[2](a,b));
  },
  /* a card with any of the colors; or, from more filters: all of them, or only those */
  colorOk(c,cols,mode){return mode?cols.every(k=>c.col.includes(k))&&(mode!=='only'||c.col.length===cols.length):c.col.split('').some(k=>cols.includes(k))},
  /* the printings to show: with a set or rarity picked, only those (all of them if none fit) */
  vers(ts,c){const a=TERMS.vers(ts,c);return a.length?a:c.ver},
  /* the tags in the bar, then what's being typed: read the same way in every search (brain.js) */
  terms(p){return SB.terms(p)},
  ctl(p){const seg=(k,a,b)=>`<span class="qs-seg"><button class="${p[k]?'':'on'}" data-qsset='${esc(JSON.stringify({[k]:0}))}'>${esc(W(a))}</button><button class="${p[k]?'on':''}" data-qsset='${esc(JSON.stringify({[k]:1}))}'>${esc(W(b))}</button></span>`;
    return `<div class="qs-ctl">${seg('all','legal','allCards')}${seg('arts','oneArt','allArts')}${this.kinds(p)}</div>`},
  /* card types to tick on and off; p.hide holds the ones taken off */
  _k:false,
  kindsOf(p){const t=p.id&&this.target(p);return t&&t.type==='deck'?['Character','Event','Stage']:['Character','Event','Stage','Leader']},
  kindsSay(p){const ks=this.kindsOf(p),off=ks.filter(k=>(p.hide||[]).includes(k)),on=ks.filter(k=>!off.includes(k));
    return !off.length?W('kinds'):off.length===1?W('kindNo',lc(W('kd'+off[0]))):on.length===1?W('kd'+on[0]):W('kindSome',on.length,ks.length)},
  kinds(p){const off=(p.hide||[]).length;
    return `<span class="qs-kinds"><button class="qs-num${off?' on':''}" data-qskinds aria-expanded="${this._k}">${esc(this.kindsSay(p))} ▾</button><span class="qs-kmenu"${this._k?'':' hidden'}>${this.kindsOf(p).map(k=>`<label><input type="checkbox" data-qskind="${k}"${(p.hide||[]).includes(k)?'':' checked'}>${esc(W('kd'+k))}</label>`).join('')}</span></span>`},
  /* the quiet line above the cards: sorting reads as text, so it's never taken for a filter; sizes on the right (gallery.js) */
  line(p,t){return GAL.line(`<select id="qs-sort" aria-label="${esc(W('sortBy'))}">${[['cost','sCost'],['color','sColor'],['name','sName'],['newest','sNewest']].map(([k,w])=>`<option value="${k}"${(p.sort||'cost')===k?' selected':''}>${esc(W(w))}</option>`).join('')}</select><button class="qs-dir" data-qsset='${esc(JSON.stringify({dir:p.dir===-1?1:-1}))}' aria-label="${esc(E.lqDirLabel(p.sort||'cost',p.dir===-1?-1:1))}">${p.dir===-1?'↓':'↑'}</button>`,GAL.place(t))},
  /* the six color buttons, the same in every search */
  dots(cols,attr='data-qscol'){return `<div class="qs-dots">${'RYGBPK'.split('').map(k=>`<button class="qs-dot${cols.includes(k)?' on':''}" style="--c:${E.HEX[k]}" ${attr}="${k}" aria-label="${esc(E.CNAME[k])}" aria-pressed="${cols.includes(k)}">${cols.includes(k)?'✓':''}</button>`).join('')}</div>`},
  /* what sits under the bar. Quick: colors, cost 0-10. Full: colors, then cost, power and counter as drop-downs. Both: legal / all, arts, sort */
  under(p,t,full){const cost=p.cost||[];
    return `${this.dots(this.cols(p,t))}${full?this.nums(p):`<div class="qs-cost">${[0,1,2,3,4,5,6,7,8,9,10].map(n=>`<button class="${cost.includes(n)?'on':''}" data-qscost="${n}" aria-pressed="${cost.includes(n)}">${n}</button>`).join('')}</div>`}${this.ctl(p)}${this.fitBox(p,t)}`},
  /* building a deck: leave out cards whose every effect needs another leader (leaderlock.js); off, they're only faded */
  fitBox(p,t){return t&&t.type==='deck'?`<label class="qs-fit"><input type="checkbox" id="qs-fit"${p.fit?' checked':''}><span>${esc(W('fitHide'))}</span></label>`:''},
  /* for one result: faded or not, and which leader the parts that don't work ask for */
  lock(t,c){const ld=t.type==='deck'&&E.BY[t.leader];if(!ld)return {cls:'',say:''};const out=LOCK.out(c,ld),part=!out&&LOCK.part(c,ld);
    return {cls:out?' locked':'',say:out||part?`<span class="qs-lock">${esc(W(out?'lockAll':'lockPart',LOCK.needs(c,ld).map(lc).join(W('lockOr'))))}</span>`:''}},
  /* cost sets the same filter as the cost buttons; power and counter put their tag in the bar */
  COSTS:[...Array(11).keys()].map(n=>[[n],n===10?W=>W('orMore',10):()=>String(n)]).concat([3,4,5].map(n=>[[...Array(n+1).keys()],W=>W('orLess',n)]),[5,7].map(n=>[[...Array(11-n).keys()].map(i=>i+n),W=>W('orMore',n)])),
  nums(p){const of=f=>(p.terms||[]).find(x=>x.k==='num'&&x.f===f&&x.op!=='not'),val=x=>x?(x.m||'')+x.v+(x.v2?'-'+x.v2:''):'';
    const pick=(f,w,v,opts)=>`<select class="qs-num${v?' on':''}" data-qsnum="${f}" aria-label="${esc(W(w))}"><option value="">${esc(W(w))} ▾</option>${opts.map(([k,l])=>`<option value="${k}"${k===v?' selected':''}>${esc(l)}</option>`).join('')}</select>`;
    const sel=(f,w,opts)=>{const v=val(of(f));if(v&&!opts.some(o=>o[0]===v))opts=[...opts,[v,TERMS.label(of(f))]];return pick(f,w,v,opts)};
    const c=[...(p.cost||[])].sort((a,b)=>a-b).join(),co=this.COSTS.map(([a,l])=>[a.join(),W('costN',l(W))]);if(c&&!co.some(o=>o[0]===c))co.push([c,W('costN',c.replace(/,/g,', '))]);
    return `<div class="sb-three">${pick('cost','sCost',c,co)}${sel('power','power',[['le2000',W('orLess',2000)],...[3,4,5,6,7,8,9].map(n=>[n+'000',n+'000']),['ge10000',W('orMore',10000)]])}${sel('counter','counter',[['0',W('noCounter')],['1000','1000'],['2000','2000']])}</div>`},
  full(p,t){const res=this.run(p,t);return `${SB.html(p,{link:1})}${this.under(p,t,1)}
    <div class="lb-cnt" id="sc-n" aria-live="polite">${this.found(p,res)}</div>${this.line(p,t)}<div id="qs-res" class="qs-res">${this.results(p,t)}</div>`},
  found(p,res){return res?SC.count({...p,arts:0},res.map(c=>[c]),!this.asked(p)):''},
  /* how many of this exact art are in */
  held(t,c,k){k=VERS.same(k,VSET.of(t,c.id).map(x=>x[0]));return t.type==='deck'?(VSET.of(t,c.id).find(x=>x[0]===k)||[0,0])[1]:(t.cards[k]||0)},
  step(t,cid,art,n=LIB.count(t,cid)){return `<span class="lib-step"><button class="dark" data-qsstep="${esc(cid)}" data-qsart="${esc(art)}" data-d="-1" ${n?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b>${n}</b><button class="accent" data-qsstep="${esc(cid)}" data-qsart="${esc(art)}" data-d="1" ${t.type!=='deck'||LIB.room(t,cid)?'':'disabled'} aria-label="${esc(W('oneMore'))}">+</button></span>`},
  results(p,t){
    const res=this.run(p,t);if(!res)return `<p class="sub lib-empty">${esc(W('qsStart'))}</p>`;
    if(!res.length)return SB.none(p,t);
    const tags=this.terms(p,t),vs=c=>this.vers(tags,c),shown=res.slice(0,SC.shown(p)),sub=c=>`${c.id}${c.cost!=null?' · '+W('costN',c.cost):''}`;
    const one=c=>{const k=this.lock(t,c);return `<div class="qs-row${k.cls}"><button class="ph qs-pic" data-qscard="${esc(c.id)}" aria-label="${esc(c.name)}"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(vs(c)[0][0])}" alt="" onerror="${NOIMG}"></button><div class="lib-mid"><b>${esc(c.name)}</b><span class="sub">${esc(sub(c))}</span>${k.say}</div>${this.step(t,c.id,(t.type==='deck'&&t.vers&&t.vers[c.id])||vs(c)[0][0])}</div>`};
    const arts=c=>`<div class="qs-arts${this.lock(t,c).cls}"><div class="qs-ah"><b>${esc(c.name)}</b> <span class="sub">${esc(sub(c))} · ${esc(W('arts',vs(c).length))}</span>${this.lock(t,c).say}</div><div class="qs-strip">${vs(c).map(v=>{const k=v[0],n=this.held(t,c,k);
      return `<button class="qs-a${n?' on':''}" data-qsstep="${esc(c.id)}" data-qsart="${esc(k)}" data-d="1" ${t.type!=='deck'||LIB.room(t,c.id)?'':'disabled'} aria-label="${esc(W('oneMore')+' · '+(E.artLabel(k)||W('regular')))}"><span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(k)}" alt="" onerror="${NOIMG}"></span><span class="qs-n">${n||'+'}</span><small>${esc((E.artLabel(k)||W('regular')).toLowerCase())}</small></button>`}).join('')}</div></div>`;
    const more=res.length>shown.length?`<div class="sc-more"><button class="btn dark" data-qsmore>${esc(W('showMore',res.length-shown.length))}</button></div>`:'';
    if(GAL.view(GAL.place(t))==='glist')return shown.map(c=>p.arts?arts(c):one(c)).join('')+more;
    /* gallery: the picture alone, then its name and − / + under it */
    const tile=(c,k,n)=>{const l=this.lock(t,c),a=p.arts?(E.artLabel(k)||W('regular')).toLowerCase():'';return `<div class="qs-tile${l.cls}"><button class="ph" data-qscard="${esc(c.id)}" data-qspic="${esc(k)}" aria-label="${esc(c.name)}">${picImg(k)}${statusTag(c)}</button><b>${esc(c.name)}</b><span class="sub">${esc(a||c.id)}</span>${l.say}${this.step(t,c.id,k,n)}</div>`};
    return `<div class="${GAL.cls(GAL.place(t))}">${shown.flatMap(c=>p.arts?vs(c).map(v=>tile(c,v[0],this.held(t,c,v[0]))):[tile(c,(t.type==='deck'&&t.vers&&t.vers[c.id])||vs(c)[0][0])]).join('')}</div>${more}`;
  },
  /* only the results change while you type or tap + */
  paint(){const s=nav.cur(),p=((s.pops||[]).slice(-1)[0]||s).params,t=QS.target(p);if(!t)return;if(p.tab==='decks'||p.tab==='lists')return nav.redraw();
    const f=document.getElementById('sc-n'),r=document.getElementById('qs-res'),n=document.getElementById('qs-count');if(f)f.innerHTML=QS.found(p,QS.run(p,t));if(r)r.innerHTML=QS.results(p,t);if(n)n.textContent=QS.count(t)},
  count(t){return t.type==='deck'?W('nInDeck',LIB.size(t)):W('nInList',LIB.size(t))},
};
SCREENS.addcards=p=>{
  const t=QS.target(p);if(!t)return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('listGone'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>`;
  const tab=QS.tab(p,t);
  const tabs=[...(t.type==='deck'?[['full','fullSearch'],['quick','quickSearch']]:[['quick','quickSearch'],['full','fullSearch']]),['decks','fromDecks'],['lists','fromLists']].filter(x=>t.id!=='bounty'||x[0]!=='decks'&&x[0]!=='lists');
  const quick=`${SB.html(p)}${QS.under(p,t)}
    <div class="lb-cnt" id="sc-n" aria-live="polite">${QS.found(p,QS.run(p,t))}</div>${QS.line(p,t)}
    <div id="qs-res" class="qs-res">${QS.results(p,t)}</div><p class="sub">${esc(W('qsHint'))}</p>`;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('addCardsTo',t.name))}</div><div class="sub" id="qs-count">${esc(QS.count(t))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="qs-tabs">${tabs.map(([k,w])=>`<button class="chip${tab===k?' on':''}" data-qsset='${esc(JSON.stringify({tab:k}))}'>${esc(W(w))}</button>`).join('')}${tab==='quick'||tab==='full'?SC.moreLink():''}</div>
  ${tab==='quick'||tab==='full'?`<button class="ic-link" data-qsset='{"tab":"paste"}'><span>${esc(W('icPaste'))}</span><i>›</i></button>`:''}
  <div class="pop-body">${t.type==='deck'?LHEAD.html(t,'add'):''}${tab==='quick'?quick:tab==='full'?QS.full(p,t):tab==='paste'?FROM.paste(p,t):FROM.html(p,t,tab)}</div>
  <div class="lib-foot"><button class="btn accent" data-close>${esc(W('done'))}</button></div>`;
};
SCREENS.addcards.popup=true;

(()=>{
  const top=()=>{const s=nav.cur(),t=(s.pops||[]).slice(-1)[0];if(t)return t.name==='addcards'?t.params:t.name==='found'?SC.fp(t.params):null;return s.name==='search'?SC.p(s.params):null};
  const paint=()=>QS.paint();
  /* the card types menu closes on a tap anywhere else, on Escape and on back */
  const shut=()=>{if(!QS._k)return;QS._k=false;document.querySelectorAll('.qs-kmenu').forEach(x=>{x.hidden=true});document.querySelectorAll('[data-qskinds]').forEach(x=>x.setAttribute('aria-expanded','false'))};
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.qs-kinds'))shut()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&QS._k){e.preventDefault();e.stopImmediatePropagation();shut()}},true);
  window.addEventListener('popstate',()=>{QS._k=false},true);
  const toggle=(a,v)=>a.includes(v)?a.filter(x=>x!==v):[...a,v];
  document.addEventListener('click',e=>{
    const p=top();if(!p)return;
    const b=e.target.closest('[data-qsset],[data-qscol],[data-qscost],[data-qsstep],[data-qscard],[data-qskinds],[data-qsmore]');if(!b)return;e.preventDefault();
    if('qskinds' in b.dataset){QS._k=!QS._k;return nav.redraw()}
    if('qsmore' in b.dataset){nav.quiet({n:SC.shown(p)+SC.STEP});return paint()}
    const t=QS.target(p);
    if(b.dataset.qsset)return nav.update(JSON.parse(b.dataset.qsset));
    if(b.dataset.qscol)return nav.update({cols:toggle(QS.cols(p,t),b.dataset.qscol),n:0});
    if(b.dataset.qscost)return nav.update({cost:toggle(p.cost||[],+b.dataset.qscost),n:0});
    if(b.dataset.qsstep){if(t&&LIB.step(t,b.dataset.qsstep,b.dataset.qsart,+b.dataset.d))paint(p);return}
    if(b.dataset.qsfrom){const s=LIB.byId(p.src);CARDSEQ.set([...new Set(FROM.rows(s).map(x=>x[0].id))]);return nav.pop('card',artParams(b.dataset.qsfrom))}
    if(b.dataset.qscard){const res=QS.run(p,t)||[];CARDSEQ.set(res.slice(0,SC.shown(p)).map(c=>c.id));nav.pop('card',p.arts&&b.dataset.qspic?artParams(b.dataset.qspic):{id:b.dataset.qscard})}
  });
  document.addEventListener('change',e=>{const p=top();if(!p)return;if(e.target.id==='qs-sort')return nav.update({sort:e.target.value});
    const kd=e.target.dataset&&e.target.dataset.qskind;if(kd){const h=toggle(p.hide||[],kd);return nav.update({hide:h.length?h:null,n:0})}
    if(e.target.id==='qs-fit')return nav.update({fit:e.target.checked?1:0,n:0});
    const f=e.target.dataset&&e.target.dataset.qsnum;if(!f)return;
    if(f==='cost')return nav.update({cost:e.target.value?e.target.value.split(',').map(Number):[],n:0});
    const m=e.target.value.match(/^(le|ge)?(\d+)$/),own=p.terms||[],i=own.findIndex(x=>x.k==='num'&&x.f===f&&x.op!=='not'),t=m&&{k:'num',f,v:+m[2],...(m[1]?{m:m[1]}:{}),op:'and'};
    nav.update({terms:t?(i<0?[...own,t]:own.map((x,j)=>j===i?{...t,op:x.op}:x)):own.filter((x,j)=>j!==i),n:0})});
})();
