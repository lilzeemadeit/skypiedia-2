/* Extra on home, off until you switch it on in themes (Z, 2026-12-29): the next few One Piece dates, small and quiet at
   the bottom. "see all" (or a date) opens a little month calendar: tap a day or a kind to narrow it, tap a date for its page.
   Dates come from comingup_data.js. */
const DATES={
  KINDS:['drop','pre','sign','event'],HUE:{drop:0,pre:5,sign:3,event:1},
  t:v=>v[THEME.cur().word==='formal'?1:0],
  end:x=>x.to||x.d,
  list(){const t=DAY.now();return COMING.DATES.filter(x=>DATES.end(x)>=t).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)},
  dot:k=>`<i class="da-dot" style="background:${HL.COLORS[DATES.HUE[k]]}"></i>`,
  /* already started: "now, until jan 10"; otherwise the day it starts */
  when(x){return x.d<DAY.now()?`<b>${esc(W('daNow'))}</b>`:`<b>${+x.d.slice(8)}</b><small>${esc(DAY.mon(x.d))}</small>`},
  sub(x){const more=x.to?(x.d<DAY.now()?W('daUntil',DAY.say(x.to)):`${DAY.say(x.d)} – ${DAY.say(x.to)}`):'';
    return `${DATES.dot(x.k)}${esc([W('da1_'+x.k),more,DATES.t(x.w)].filter(Boolean).join(' · '))}`},
  inner:x=>`<span class="da-day${x.d<DAY.now()?' now':''}">${DATES.when(x)}</span><span class="da-mid"><b>${esc(DATES.t(x.t))}</b><span class="sub">${DATES.sub(x)}</span></span>`,
  draw(){const l=DATES.list().slice(0,4),go=x=>esc(JSON.stringify({m:(x&&x.d>DAY.now()?x.d:DAY.now()).slice(0,7)}));
    return `<section class="dark da-box" aria-label="${esc(W('daTitle'))}"><div class="up-h"><b>${esc(W('daTitle'))}</b><button class="da-all" data-pop="dates" data-params="${go()}">${esc(W('daAll'))} ›</button></div>
    ${l.length?l.map(x=>`<button class="da-row" data-pop="dates" data-params="${go(x)}">${DATES.inner(x)}</button>`).join(''):`<p class="sub up-no">${esc(W('daNone'))}</p>`}</section>`},
  step(m,n){const d=new Date(+m.slice(0,4),+m.slice(5)-1+n,1);return DAY.of(d.getFullYear(),d.getMonth()+1,1).slice(0,7)},
  /* the days a date sits on in the calendar: all of a short one, only the first day of a long one */
  on(x,day){return x.to&&(new Date(x.to)-new Date(x.d))/864e5>7?x.d===day:x.d<=day&&day<=DATES.end(x)},
};
HOME_PARTS.push({id:'calendar',order:2,on:()=>!!THEME.cur().calendar,draw:DATES.draw});
SCREENS.dates=p=>{
  const now=DAY.now(),m0=now.slice(0,7),all=DATES.list(),last=all.reduce((a,x)=>x.d.slice(0,7)>a?x.d.slice(0,7):a,m0);
  let m=p.m||m0;if(m<m0)m=m0;if(m>last)m=last;
  const k=p.k||'all',ks=all.filter(x=>k==='all'||x.k===k),y=+m.slice(0,4),mo=+m.slice(5),first=new Date(y,mo-1,1).getDay(),days=new Date(y,mo,0).getDate();
  const cells=[];for(let d=1;d<=days;d++){const s=DAY.of(y,mo,d),hit=ks.filter(x=>DATES.on(x,s)),kinds=[...new Set(hit.map(x=>x.k))];
    const c=`da-c${s===now?' today':''}${p.d===s?' on':''}`,in_=`<span>${d}</span><span class="da-dots">${kinds.map(DATES.dot).join('')}</span>`;
    cells.push(kinds.length?`<button class="${c}" data-daday="${s}" aria-pressed="${p.d===s}" aria-label="${esc(DAY.say(s))}">${in_}</button>`:`<span class="${c}">${in_}</span>`)}
  const rows=ks.filter(x=>p.d?DATES.on(x,p.d):x.d.slice(0,7)<=m&&DATES.end(x).slice(0,7)>=m);
  const arrow=(n,off)=>`<button class="round dark" data-damon="${DATES.step(m,n)}" ${off?'disabled':''} aria-label="${esc(W(n<0?'daPrev':'daNext'))}">${n<0?ICON.back:ICON.back.replace('<svg','<svg style="transform:scaleX(-1)"')}</button>`;
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('daTitle'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body"><div class="da-ks">${['all',...DATES.KINDS].map(x=>`<button class="chip${x===k?' on':''}" data-dakind="${x}" aria-pressed="${x===k}">${x==='all'?'':DATES.dot(x)}${esc(W('daK_'+x))}</button>`).join('')}</div>
  <div class="dark da-cal"><div class="da-mh">${arrow(-1,m<=m0)}<b>${esc(DAY.mon(m,1))} ${y}</b>${arrow(1,m>=last)}</div>
    <div class="da-g">${[...'smtwtfs'].map(x=>`<small aria-hidden="true">${x}</small>`).join('')}${'<span></span>'.repeat(first)}${cells.join('')}</div></div>
  <div class="da-list">${rows.length?rows.map(x=>`<a class="da-row dark" href="${esc(x.u)}" target="_blank" rel="noopener">${DATES.inner(x)}<span class="sub" aria-hidden="true">↗</span></a>`).join(''):`<p class="sub up-no">${esc(k==='pre'&&!ks.length?W('daNoPre'):W('daNoneK',DAY.mon(m,1)))}</p>`}</div>
  <p class="sub da-foot">${esc(W('daChecked',DAY.say(COMING.checked)))}</p></div>`;
};
SCREENS.dates.popup=true;
document.addEventListener('click',e=>{const t=e.target.closest('[data-damon],[data-dakind],[data-daday]');if(!t)return;
  const top=(nav.cur().pops||[]).slice(-1)[0];if(!top||top.name!=='dates')return;e.preventDefault();const a=t.dataset;
  if(a.damon)nav.update({m:a.damon,d:''});else if(a.dakind)nav.update({k:a.dakind,d:''});else nav.update({d:top.params.d===a.daday?'':a.daday})});
/* the two switches, one line in the theme editor; each theme remembers its own, off to begin with */
THEME_ROWS.push({k:'extras',order:20,label:'exRow',
  val:t=>esc(W(t.gallery&&t.calendar?'exBoth':t.gallery?'exCards':t.calendar?'exDates':'exNone')),
  draw:t=>[['gallery','exCards','exCardsSub'],['calendar','exDates','exDatesSub']].map(([k,a,b])=>`<div class="ex-row"><span><b>${esc(W(a))}</b><span class="sub">${esc(W(b))}</span></span><button class="dk-switch${t[k]?' on':''}" data-exflip="${k}" role="switch" aria-checked="${!!t[k]}" aria-label="${esc(W(a))}"><i></i></button></div>`).join('')});
document.addEventListener('click',e=>{const t=e.target.closest('[data-exflip]');if(!t)return;e.preventDefault();
  const k=t.dataset.exflip,ok=THEME.edit({[k]:!THEME.cur()[k]});nav.update({msg:ok?'':'thFull'})});
