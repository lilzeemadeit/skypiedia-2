/* The calendar: every One Piece date worth knowing, sorted into five kinds you check on or off (Z, 2026-12-31).
   - its own page ("dates"): a month you can flip through, or everything in one list; tap a day to narrow it, tap a date for its page
   - a short version on home, off until you switch it on, showing the next four of the kinds you checked
   Which kinds are on is yours, not the theme's: store.dateKinds = {event:false}. Only what's off is saved, so a new kind shows up
   by itself. Dates come from comingup_data.js. */
const DATES={
  KINDS:['set','prod','sign','pre','event'],HUE:{set:0,prod:2,sign:3,pre:5,event:1},
  t:v=>v[THEME.cur().word==='formal'?1:0],
  end:x=>x.to||x.d,
  on_:k=>(store.get().dateKinds||{})[k]!==false,
  flip(k){const s=store.get(),o={...s.dateKinds};if(o[k]===false)delete o[k];else o[k]=false;s.dateKinds=o;store.save()},
  /* everything still to come, whatever is checked */
  every(){const t=DAY.now();return COMING.DATES.filter(x=>DATES.end(x)>=t).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)},
  list:()=>DATES.every().filter(x=>DATES.on_(x.k)),
  none:()=>!DATES.KINDS.some(DATES.on_),
  dot:k=>`<i class="da-dot" style="background:${HL.COLORS[DATES.HUE[k]]}"></i>`,
  /* already started: "now, until jan 10"; otherwise the day it starts */
  when(x){return x.d<DAY.now()?`<b>${esc(W('daNow'))}</b>`:`<b>${+x.d.slice(8)}</b><small>${esc(DAY.mon(x.d))}</small>`},
  sub(x){const more=x.to?(x.d<DAY.now()?W('daUntil',DAY.say(x.to)):`${DAY.say(x.d)} – ${DAY.say(x.to)}`):'';
    return `${DATES.dot(x.k)}${esc([W('da1_'+x.k),more,DATES.t(x.w)].filter(Boolean).join(' · '))}`},
  inner:x=>`<span class="da-day${x.d<DAY.now()?' now':''}">${DATES.when(x)}</span><span class="da-mid"><b>${esc(DATES.t(x.t))}</b><span class="sub">${DATES.sub(x)}</span></span>`,
  draw(){const l=DATES.list().slice(0,4),go=x=>esc(JSON.stringify({m:(x&&x.d>DAY.now()?x.d:DAY.now()).slice(0,7)}));
    return `<section class="dark da-box" aria-label="${esc(W('daTitle'))}"><div class="up-h"><b>${esc(W('daTitle'))}</b><button class="da-all" data-go="dates" data-params="${go()}">${esc(W('daAll'))} ›</button></div>
    ${l.length?l.map(x=>`<button class="da-row" data-go="dates" data-params="${go(x)}">${DATES.inner(x)}</button>`).join(''):`<p class="sub up-no">${esc(W(DATES.none()?'daPick':'daNone'))}</p>`}</section>`},
  step(m,n){const d=new Date(+m.slice(0,4),+m.slice(5)-1+n,1);return DAY.of(d.getFullYear(),d.getMonth()+1,1).slice(0,7)},
  /* the days a date sits on in the calendar: all of a short one, only the first day of a long one */
  on(x,day){return x.to&&(new Date(x.to)-new Date(x.d))/864e5>7?x.d===day:x.d<=day&&day<=DATES.end(x)},
};
HOME_PARTS.push({id:'calendar',order:2,on:()=>!!THEME.cur().calendar,draw:DATES.draw});
SCREENS.dates=p=>{
  const now=DAY.now(),m0=now.slice(0,7),all=DATES.every(),ks=DATES.list(),last=ks.reduce((a,x)=>x.d.slice(0,7)>a?x.d.slice(0,7):a,m0);
  let m=p.m||m0;if(m<m0)m=m0;if(m>last)m=last;
  const whole=p.v==='all',row=x=>`<a class="da-row dark" href="${esc(x.u)}" target="_blank" rel="noopener">${DATES.inner(x)}<span class="sub" aria-hidden="true">↗</span></a>`;
  const empty=w=>`<p class="sub up-no">${esc(DATES.none()?W('daPick'):w)}</p>`;
  const kinds=DATES.KINDS.map(k=>{const on=DATES.on_(k),n=all.filter(x=>x.k===k).length;
    return `<button class="da-k dark${on?' on':''}" data-dakind="${k}" role="checkbox" aria-checked="${on}"><span class="da-box-i">${on?'✓':''}</span>${DATES.dot(k)}<span class="da-kn"><b>${esc(W('daK_'+k))}</b><span class="sub">${esc(W('daS_'+k))}</span></span><small class="sub">${n}</small></button>`}).join('');
  let body;
  if(whole){const by={};ks.forEach(x=>{const k=x.d<now?m0:x.d.slice(0,7);(by[k]=by[k]||[]).push(x)});
    body=Object.keys(by).sort().map(k=>`<h3 class="da-mo">${esc(DAY.mon(k,1))} ${k.slice(0,4)}</h3><div class="da-list">${by[k].map(row).join('')}</div>`).join('')||empty(W('daNone'))}
  else{
    const y=+m.slice(0,4),mo=+m.slice(5),first=new Date(y,mo-1,1).getDay(),days=new Date(y,mo,0).getDate(),cells=[];
    for(let d=1;d<=days;d++){const s=DAY.of(y,mo,d),hit=ks.filter(x=>DATES.on(x,s)),kd=[...new Set(hit.map(x=>x.k))];
      const c=`da-c${s===now?' today':''}${p.d===s?' on':''}`,in_=`<span>${d}</span><span class="da-dots">${kd.map(DATES.dot).join('')}</span>`;
      cells.push(kd.length?`<button class="${c}" data-daday="${s}" aria-pressed="${p.d===s}" aria-label="${esc(DAY.say(s))}">${in_}</button>`:`<span class="${c}">${in_}</span>`)}
    const rows=ks.filter(x=>p.d?DATES.on(x,p.d):x.d.slice(0,7)<=m&&DATES.end(x).slice(0,7)>=m);
    const arrow=(n,off)=>`<button class="round dark" data-damon="${DATES.step(m,n)}" ${off?'disabled':''} aria-label="${esc(W(n<0?'daPrev':'daNext'))}">${n<0?ICON.back:ICON.back.replace('<svg','<svg style="transform:scaleX(-1)"')}</button>`;
    body=`<div class="dark da-cal"><div class="da-mh">${arrow(-1,m<=m0)}<b>${esc(DAY.mon(m,1))} ${y}</b>${arrow(1,m>=last)}</div>
      <div class="da-g">${[...'smtwtfs'].map(x=>`<small aria-hidden="true">${x}</small>`).join('')}${'<span></span>'.repeat(first)}${cells.join('')}</div></div>
    <div class="da-list">${rows.length?rows.map(row).join(''):empty(W('daNoneK',DAY.mon(m,1)))}</div>`}
  return `<div class="page da-page">${topNav()}<div class="top"><h1>${esc(W('daTitle'))}</h1></div>
  <div class="da-ks" role="group" aria-label="${esc(W('daShow'))}">${kinds}</div>
  <div class="da-v">${['month','all'].map(v=>`<button class="chip${whole===(v==='all')?' on':''}" data-daview="${v}" aria-pressed="${whole===(v==='all')}">${esc(W('daV_'+v))}</button>`).join('')}</div>
  ${body}
  <p class="sub da-foot">${esc(W('daChecked',DAY.say(COMING.checked)))}</p></div>`;
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-damon],[data-dakind],[data-daday],[data-daview]');if(!t)return;
  const c=nav.cur();if(c.name!=='dates'||(c.pops||[]).length)return;e.preventDefault();const a=t.dataset;
  if(a.damon)nav.update({m:a.damon,d:''});else if(a.daview)nav.update({v:a.daview,d:''});
  else if(a.dakind){DATES.flip(a.dakind);nav.update({d:''})}else nav.update({d:c.params.d===a.daday?'':a.daday})});
/* the two switches, one line in the theme editor; each theme remembers its own, off to begin with */
THEME_ROWS.push({k:'extras',order:20,label:'exRow',
  val:t=>esc(W(t.gallery&&t.calendar?'exBoth':t.gallery?'exCards':t.calendar?'exDates':'exNone')),
  draw:t=>[['gallery','exCards','exCardsSub'],['calendar','exDates','exDatesSub']].map(([k,a,b])=>`<div class="ex-row"><span><b>${esc(W(a))}</b><span class="sub">${esc(W(b))}</span></span><button class="dk-switch${t[k]?' on':''}" data-exflip="${k}" role="switch" aria-checked="${!!t[k]}" aria-label="${esc(W(a))}"><i></i></button></div>`).join('')});
document.addEventListener('click',e=>{const t=e.target.closest('[data-exflip]');if(!t)return;e.preventDefault();
  const k=t.dataset.exflip,ok=THEME.edit({[k]:!THEME.cur()[k]});nav.update({msg:ok?'':'thFull'})});
