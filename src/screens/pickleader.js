/* Pick a leader for a new deck. Signed-off mockup "pick a leader" (Z, 2026-12-09).
   Search by name, legal leaders / all leaders, colors, life, block number (Z, 2026-12-28), newest ↓ (or oldest, name, most / least life);
   leaders grouped by release, newest first (or by life), as pictures with name, number, color dots and life.
   Tapping one only opens its card, very large (leadercard.js); nothing is made until you press "build this deck" there
   (Z, 2026-12-28). Rotated-out or banned leaders show greyed with their tag, under the legal ones when you search; those
   ask "build anyway?" first. A pair ban only blocks one other card, so those leaders are legal and not greyed.
   Typing, filters and scroll survive refresh. */
const PL={
  notLegal(c){return !E.legal(c)||E.BANNED.has(c.id)},
  out(b){return E.BLOCKSOUT.some(x=>String(x)===String(b))},
  list(p){const gs=this.groups(p);if(p.all||!(p.q||'').trim())return gs;
    const out=this.groups({...p,all:1,sort:'name'})[0][1].filter(this.notLegal);return out.length?[...gs.filter(g=>g[1].length),['',out]]:gs},
  ids(p){return this.list(p||{}).flatMap(g=>g[1].map(c=>c.id))},
  groups(p){const q=E.norm(p.q||''),cols=p.cols||[];
    let ls=E.CARDS.filter(c=>c.cat==='Leader'&&(p.all||!PL.notLegal(c))&&(!q||c.n.includes(q)||c.id.toLowerCase().includes((p.q||'').toLowerCase()))&&(!cols.length||c.col.split('').some(k=>cols.includes(k)))&&(!p.life||c.cost===+p.life)&&(!p.blk||String(c.blk)===String(p.blk)));
    const s=p.sort||'newest';
    if(s==='name')return [['',ls.sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id))]];
    if(s==='lifeMost'||s==='lifeLeast'){const by={};ls.sort((a,b)=>E.setRank(a.ver[0][2])-E.setRank(b.ver[0][2])||a.id.localeCompare(b.id)).forEach(c=>(by[c.cost]=by[c.cost]||[]).push(c));
      const ks=Object.keys(by).sort((a,b)=>b-a);if(s==='lifeLeast')ks.reverse();return ks.map(k=>[W('lifeN',k),by[k]])}
    const g={};ls.forEach(c=>{const k=c.ver[0][2]||'';(g[k]=g[k]||[]).push(c)});
    const keys=Object.keys(g).sort((a,b)=>E.setRank(a)-E.setRank(b));if(s==='oldest')keys.reverse();
    return keys.map(k=>[k,g[k].sort((a,b)=>a.id.localeCompare(b.id))])},
  body(p){const gs=PL.list(p),first=(p.sort||'newest')==='newest';
    return gs.some(([,a])=>a.length)?gs.map(([k,a],i)=>`${k?`<div class="pl-set"><span>${esc(k.replace('-',''))}${i===0&&first?' · '+esc(W('newestWord')):''}</span><i></i></div>`:''}<div class="pl-grid">${a.map(c=>{const st=cardStatus(c);
      return `<button class="pl-tile${PL.notLegal(c)?' off':''}" data-plpick="${esc(c.id)}"><span class="ph pl-pic"><img loading="lazy" referrerpolicy="no-referrer" src="${cardImg(c.ver[0][0])}" alt="" onerror="${NOIMG}">${st?`<span class="stag st-${st.key}">${esc(st.tag)}</span>`:''}</span><b>${esc(c.name)}</b><span class="sub">${esc(c.id)}</span><span class="sub pl-life">${[...c.col].map(k=>`<i class="dk-dot" style="background:${E.HEX[k]}"></i>`).join('')}${esc(W('lifeN',c.cost))}</span></button>`}).join('')}</div>`).join('')
      :`<p class="sub lib-empty">${esc(W('noLeaders'))}</p>`},
};
SCREENS.pickleader=p=>{
  const cols=p.cols||[],lives=[...new Set(E.CARDS.filter(c=>c.cat==='Leader').map(c=>c.cost))].filter(x=>x!=null).sort((a,b)=>a-b),
    blocks=E.BLOCKS.filter(b=>E.CARDS.some(c=>c.cat==='Leader'&&c.blk===b));
  return `<div class="page pl-page">${topBar(W('pickLeaderTitle'))}
    <div class="lb-find dark">${ICON.search}<input id="pl-q" value="${esc(p.q||'')}" placeholder="${esc(W('leaderNamePh'))}" autocomplete="off"><span class="pl-legal">${esc(W(p.all?'allLeadersShort':'legalOnly'))}</span></div>
    <div class="dk-chips"><button class="chip${p.all?'':' on'}" data-plall="0">${esc(W('legalLeaders'))}</button><button class="chip${p.all?' on':''}" data-plall="1">${esc(W('allLeaders'))}</button></div>
    <div class="dk-chips">${'RGBPKY'.split('').map(k=>`<button class="chip${cols.includes(k)?' on':''}" data-plcol="${k}">${esc(E.CNAME[k].toLowerCase())}</button>`).join('')}
      <label class="lb-sort chip${p.life?' on':''}"><select id="pl-life" aria-label="${esc(W('life'))}"><option value="">${esc(W('life'))}</option>${lives.map(n=>`<option value="${n}"${String(p.life)===String(n)?' selected':''}>${esc(W('lifeN',n))}</option>`).join('')}</select> ▾</label>
      <label class="lb-sort chip${p.blk?' on':''}"><select id="pl-blk" aria-label="${esc(W('flBlock'))}"><option value="">${esc(W('blockShort'))}</option>${blocks.map(b=>`<option value="${b}"${String(p.blk)===String(b)?' selected':''}>${esc(W('blockN',lc(String(b))))}</option>`).join('')}</select> ▾</label>
      <label class="lb-sort chip"><select id="pl-sort" aria-label="${esc(W('sortBy'))}">${[['newest','sNewestDown'],['oldest','sOldest'],['lifeMost','sLifeMost'],['lifeLeast','sLifeLeast'],['name','sName']].map(([k,w])=>`<option value="${k}"${(p.sort||'newest')===k?' selected':''}>${esc(W(w))}</option>`).join('')}</select> ▾</label></div>
    <div id="pl-body">${PL.body(p)}</div>
    <p class="sub">${esc(W('plHint'))}</p></div>`;
};
(()=>{
  const cur=()=>{const s=nav.cur();return s.name==='pickleader'&&!(s.pops||[]).length?s.params:null};
  document.addEventListener('input',e=>{if(e.target.id!=='pl-q')return;const p=cur();if(!p)return;nav.quiet({q:e.target.value});document.getElementById('pl-body').innerHTML=PL.body({...p,q:e.target.value})});
  document.addEventListener('change',e=>{if(!cur())return;if(e.target.id==='pl-life')nav.update({life:e.target.value||null});
    /* leaders of a rotated-out block only show with all leaders, so picking one turns that on (and legal leaders lets go of it) */
    if(e.target.id==='pl-blk'){const v=e.target.value;nav.update({blk:v||null,...(PL.out(v)?{all:1}:{})})}
    if(e.target.id==='pl-sort')nav.update({sort:e.target.value})});
  document.addEventListener('click',e=>{const p=cur();if(!p)return;const b=e.target.closest('[data-plall],[data-plcol],[data-plpick]');if(!b)return;e.preventDefault();const a=b.dataset;
    if(a.plall)return nav.update(a.plall==='1'?{all:1}:{all:0,...(PL.out(p.blk)?{blk:null}:{})});
    if(a.plcol){const c=p.cols||[];return nav.update({cols:c.includes(a.plcol)?c.filter(x=>x!==a.plcol):[...c,a.plcol]})}
    if(a.plpick)nav.pop('leadercard',{id:a.plpick,pick:1})});
})();
