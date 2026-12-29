/* The change version pop-up. What it can change, and how, is in src/lib/versions.js. */
SCREENS.version=p=>{
  PRICES.load();
  const h=VERS.on[p.for],cid=E.baseOf(h.card(p)),c=E.BY[cid],pick=VERS.picked(p),L=VERS.all(cid);
  pick.filter(a=>!L.some(x=>x.art===a)).forEach(a=>L.unshift({art:a,img:cardImg(a),name:BB.label(a),set:''}));
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(c.name)}</div><div class="sub">${esc(W(h.many?'vrMany':'vrOne'))}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div>
  <div class="pop-body"><div class="vr-grid">${L.map(x=>{const on=pick.includes(x.art);return `<div class="vr-t${on?' on':''}"><button class="ls-tile" data-vr="${esc(x.art)}" role="${h.many?'checkbox':'radio'}" aria-checked="${on}" aria-label="${esc([x.name,x.set].filter(Boolean).join(' · '))}"><span class="ph"><img loading="lazy" referrerpolicy="no-referrer" src="${x.img}" alt="" onerror="${NOIMG}"></span><span class="vr-n">${on?'✓ ':''}${esc(x.name)}</span></button>${x.set?`<span class="sub">${esc(x.set.length>8?W('byPromo'):x.set.toLowerCase())}</span>`:''}${x.m!=null?px(x.pid,x.m):''}</div>`}).join('')}</div>
    ${PRICES.failed&&!PRICES.P?`<p class="sub">${esc(W('stNoPrices'))}</p>`:''}</div>
  <div class="lib-foot bb-foot"><button class="btn accent" data-vruse ${pick.length?'':'disabled'}>${esc(W('vrUse',pick.length))}</button></div>`;
};
SCREENS.version.popup=true;
document.addEventListener('click',e=>{const p=BUY.top('version');if(!p)return;const x=e.target.closest('[data-vr],[data-vruse]');if(!x)return;e.preventDefault();const h=VERS.on[p.for],now=VERS.picked(p),a=x.dataset.vr;
  if(a)return nav.update({pick:!h.many?[a]:now.includes(a)?now.filter(y=>y!==a):[...now,a]});
  h.use(p,now);nav.close()});
