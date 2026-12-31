/* "Check your cards" (Z, 2026-12-28): after pasting a list, every card with its picture, how many, and change version, before
   anything goes in. Used by a deck's import (deckio.js) and the paste part of add cards (addfrom.js); it lives in that pop-up's
   own details as chk = {rows:[[art, how many]], lead:[leader ids], bad:[lines it couldn't read], later:[lines put aside]}.
   A line it couldn't read: "find it" searches for the card (findline), "later" keeps the line with this deck or list (l.later),
   and it's offered again next time. No line is ever dropped. */
const CHK={
  from(r,l){const lead=Object.keys(r.leaders),deck=l.type==='deck';return {rows:Object.entries(deck?r.cards:{...r.leaders,...r.cards}).map(([c,n])=>[r.arts[c]||E.BY[c].ver[0][0],n]),lead:deck?lead:[],bad:[...r.bad],later:[]}},
  n(k){return k.rows.reduce((a,x)=>a+x[1],0)},
  /* back into what IMPORT.add takes; lines still unread stay with the deck or list */
  add(l,k){const r={cards:{},arts:{},leaders:Object.fromEntries(k.lead.map(i=>[i,1])),bad:[]};
    k.rows.forEach(([a,n])=>{if(!n)return;const c=E.baseOf(a);r.cards[c]=(r.cards[c]||0)+n;if(a!==E.BY[c].ver[0][0])r.arts[c]=a});
    const keep=[...k.bad,...k.later];if(keep.length)l.later=[...new Set([...(l.later||[]),...keep])].slice(0,60);
    const d=IMPORT.add(l,r);return {...d,bad:[...d.bad,...keep]}},
  lines(a,from){return a.map((x,i)=>`<div class="ic-line"><span>${esc(x)}</span><button class="by-link" data-icfind="${i}" data-icfrom="${from}">${esc(W('icFind'))}</button><button class="by-link" ${from==='chk'?`data-iclater="${i}"`:`data-icdrop="${i}"`}>${esc(W(from==='chk'?'icLater':'icDrop'))}</button></div>`).join('')},
  html(p,l){const k=p.chk,n=CHK.n(k);
    return `<div class="qs-from"><button class="dk-link" data-icback>‹ ${esc(W('icBack'))}</button></div><b class="ic-t">${esc(W('icTitle'))}</b><p class="sub">${esc(W('icHint',n))}</p>
      ${k.bad.length?`<div class="dk-issues ic-bad"><b>${esc(W('icBad',k.bad.length))}</b>${CHK.lines(k.bad,'chk')}</div>`:''}${k.later.length?`<p class="sub">${esc(W('icLaterN',k.later.length))}</p>`:''}
      ${k.lead.length?`<div class="lib-row dark lib-card"><span class="ph ls-pic">${picImg(E.BY[k.lead[0]].ver[0][0])}</span><div class="lib-mid"><b>${esc(E.BY[k.lead[0]].name)}</b><span class="sub">${esc(k.lead[0])} · ${esc(W('leader'))}</span></div></div>`:''}
      <div class="lib-col">${k.rows.map(([a,m],i)=>{const c=E.BY[E.baseOf(a)],t=BB.tcg(a);return `<div class="lib-row dark lib-card by-row${m?'':' by-zero'}"><button class="ph ls-pic" data-iccard="${esc(a)}" aria-label="${esc(c.name)}">${picImg(a)}</button><div class="lib-mid"><b>${esc(c.name)}</b><span class="sub">${esc(c.id)}</span><span class="sub by-v">${esc(BB.label(a))}${t&&t.m!=null?' · '+px(t.pid,t.m):''}</span></div>
        <span class="lib-step"><button class="dark" data-icstep="${i}" data-d="-1" ${m?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b>${m}</b><button class="accent" data-icstep="${i}" data-d="1" aria-label="${esc(W('oneMore'))}">+</button></span>
        <div class="by-acts"><button class="by-ver" data-pop="version" data-params="${esc(JSON.stringify({for:'check',i}))}">${esc(W('vrChange'))}</button></div></div>`}).join('')}</div>
      ${p.ask?`<div class="ls-menu sheet"><b>${esc(W('replaceAsk',LIB.size(l)))}</b><p class="sub">${esc(W('replaceWhy'))}</p><div class="lib-foot"><button class="btn accent" data-ic="keep">${esc(W('keepThem'))}</button><button class="btn dark ls-danger" data-ic="replace-yes">${esc(W('yesReplace'))}</button></div></div>`
        :`<div class="lib-foot bb-foot">${l.type==='deck'&&LIB.size(l)?`<button class="btn dark" data-ic="replace">${esc(W('importReplace'))}</button>`:''}<button class="btn accent" data-ic="add" ${n||k.lead.length?'':'disabled'}>${esc(W('icAdd',n))}</button></div>`}`},
  /* lines kept from last time, shown where you paste */
  kept(l){return (l.later||[]).length?`<div class="dk-issues ic-bad"><b>${esc(W('icKept',l.later.length))}</b>${CHK.lines(l.later,'kept')}</div>`:''},
  /* the pop-up on top, or the one under it: its details and its deck or list */
  at(back=1){const t=(nav.cur().pops||[]).slice(-back)[0];if(!t||t.name!=='addcards'&&t.name!=='deckimport')return null;const l=LIB.byId(t.params.id);return l?{p:t.params,l}:null},
  read(txt,l){if(!txt.trim())return nav.update({txt,err:'pasteFirst'});const r=IMPORT.read(txt);if(IMPORT.empty(r)&&!r.bad.length)return nav.update({txt,err:'cantRead'});
    PRICES.load();nav.update({txt,err:null,done:null,ask:0,chk:CHK.from(r,l)})},
};
VERS.on.check={card:p=>CHK.at(2).p.chk.rows[p.i][0],now:p=>[VERS.on.check.card(p)],use:(p,[a])=>{const k=CHK.at(2).p.chk;nav.under({chk:{...k,rows:k.rows.map((x,i)=>i===p.i?[a,x[1]]:x)}},{})}};
document.addEventListener('click',e=>{const x=e.target.closest('[data-ic],[data-icback],[data-icfind],[data-iclater],[data-icdrop],[data-icstep],[data-iccard]'),o=x&&CHK.at();if(!o)return;e.preventDefault();const d=x.dataset,{p,l}=o,k=p.chk;
  if('icback' in d)return nav.update({chk:null,ask:0});
  if(d.iccard){CARDSEQ.set([...new Set(k.rows.map(y=>E.baseOf(y[0])))]);return nav.pop('card',artParams(d.iccard))}
  if(d.icstep)return nav.update({chk:{...k,rows:k.rows.map((y,i)=>i===+d.icstep?[y[0],Math.max(0,y[1]+ +d.d)]:y)}});
  if(d.iclater)return nav.update({chk:{...k,bad:k.bad.filter((_,i)=>i!==+d.iclater),later:[...k.later,k.bad[+d.iclater]]}});
  if(d.icdrop){l.later=l.later.filter((_,i)=>i!==+d.icdrop);if(!l.later.length)delete l.later;store.save();return nav.redraw()}
  if(d.icfind)return nav.pop('findline',{i:+d.icfind,from:d.icfrom});
  if(d.ic==='keep')return nav.update({ask:0});if(d.ic==='replace')return nav.update({ask:1});
  if(d.ic==='replace-yes'){l.cards={};const v=l.vers||{};l.vers={};if(v[l.leader])l.vers[l.leader]=v[l.leader];if(l.hl)delete l.hl;delete l.alts}
  nav.update({chk:null,txt:'',ask:0,done:CHK.add(l,k)})});
/* find the card a pasted line meant: starts from the line's own words */
const FINDL={
  line(p){const o=CHK.at(2);return o&&(p.from==='chk'?o.p.chk.bad:o.l.later||[])[p.i]},
  many:s=>Math.min(50,+((String(s).match(/^\s*(\d+)\s*x?\b/i)||String(s).match(/\bx\s*(\d+)\s*$/i)||[])[1])||1),
  words:s=>String(s).replace(/^\s*\d+\s*x?\s+/i,'').replace(/\s+x\s*\d+\s*$/i,'').trim(),
  q:p=>p.q!=null?p.q:FINDL.words(FINDL.line(p)||''),
  hits(p){const o=CHK.at(2),q=FINDL.q(p),ok=c=>o.l.type!=='deck'||FROM.ok(o.l,c);if(!q.trim())return [];
    const name=E.norm(q),all=E.CARDS.filter(ok),a=all.filter(c=>c.id.toLowerCase()===q.trim().toLowerCase()||E.norm(c.name).includes(name));if(a.length)return a.slice(0,40);
    /* nothing has all of it: names with the word that looks most like one of yours, so "zorro" still finds Zoro */
    const ws=t=>String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>w.length>2&&w!=='the'),two=w=>[...w+' '].map((_,i)=>(' '+w+' ').slice(i,i+2)),Q=ws(q).map(two),like=(a,b)=>2*a.filter(x=>b.includes(x)).length/(a.length+b.length),seen={};
    const best=n=>seen[n]??(seen[n]=Math.max(0,...ws(n).map(two).flatMap(w=>Q.map(x=>like(x,w)))));
    return all.map(c=>[best(c.name),c]).filter(x=>x[0]>=.6).sort((x,y)=>y[0]-x[0]||x[1].id.localeCompare(y[1].id)).slice(0,40).map(x=>x[1])},
  list(p){const h=FINDL.hits(p);return h.length?h.map(c=>`<button class="qs-row qs-src" data-flpick="${esc(c.id)}"><span class="ph qs-pic">${picImg(c.ver[0][0])}</span><span class="lib-mid"><b>${esc(c.name)}</b><span class="sub">${esc([c.id,c.cost!=null&&c.cat!=='Leader'?W('costN',c.cost):'',c.power!=null?c.power:''].filter(x=>x!=='').join(' · '))}</span></span></button>`).join(''):`<p class="sub lib-empty">${esc(W('icNoHit'))}</p>`},
};
SCREENS.findline=p=>{const line=FINDL.line(p);return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('icFindTitle'))}</div><div class="sub">${esc(line||'')}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  ${line==null?'':`<input class="lib-input" id="ic-q" value="${esc(FINDL.q(p))}" placeholder="${esc(W('icFindPh'))}" aria-label="${esc(W('icFindPh'))}" autocomplete="off"><div class="pop-body" id="ic-hits">${FINDL.list(p)}</div>`}`};
SCREENS.findline.popup=true;
document.addEventListener('input',e=>{const p=e.target.id==='ic-q'&&BUY.top('findline');if(!p)return;nav.quiet({q:e.target.value});document.getElementById('ic-hits').innerHTML=FINDL.list({...p,q:e.target.value})});
document.addEventListener('click',e=>{const x=e.target.closest('[data-flpick]'),p=x&&BUY.top('findline');if(!p)return;e.preventDefault();const o=CHK.at(2),c=E.BY[x.dataset.flpick],n=FINDL.many(FINDL.line(p)),a=c.ver[0][0];
  if(p.from==='chk'){const k=o.p.chk,i=k.rows.findIndex(y=>E.baseOf(y[0])===c.id);nav.under({chk:{...k,bad:k.bad.filter((_,j)=>j!==p.i),rows:i<0?[...k.rows,[a,n]]:k.rows.map((y,j)=>j===i?[y[0],y[1]+n]:y)}},{});return nav.close()}
  for(let j=0;j<n;j++)if(!LIB.step(o.l,c.id,o.l.type==='deck'?DK.art(o.l,c.id):a,1))break;
  o.l.later=o.l.later.filter((_,j)=>j!==p.i);if(!o.l.later.length)delete o.l.later;store.save();nav.close()});
