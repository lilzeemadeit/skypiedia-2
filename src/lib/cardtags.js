/* Card → leader tags (Z, 2026-12-09: a light version of v1's "Tag to a Leader", deliberately brought back).
   From any card window, a small "+ tag" under the name tags the card to a leader or a color. Tagged cards show on that
   leader's page, cards tab (a color tag shows on every leader of that color). Kept in store: ctags = {cardId:[tagId]},
   with tag ids 'L:<leader id>' or 'C:<color>'. Taking a card off one leader that only has it through a color keeps the
   color tag and remembers the leader in cnot = {leaderId:[cardId]}. */
const CTAGS={
  all(){const s=store.get();return s.ctags||(s.ctags={})},
  of(cid){return (this.all()[cid]||[]).filter(id=>LIB.tag(id))},
  add(cid,id){const a=this.all();a[cid]=[...new Set([...(a[cid]||[]),id])];const s=store.get();if(id.startsWith('L:')&&s.cnot&&s.cnot[id.slice(2)])s.cnot[id.slice(2)]=s.cnot[id.slice(2)].filter(x=>x!==cid);store.save()},
  remove(cid,id){const a=this.all();a[cid]=(a[cid]||[]).filter(x=>x!==id);if(!a[cid].length)delete a[cid];store.save()},
  /* cards on a leader's page: tagged to it, or to one of its colors (unless taken off this leader) */
  forLeader(lid){const L=E.BY[lid],cols=L.col.split(''),not=(store.get().cnot||{})[lid]||[];
    return Object.entries(this.all()).filter(([cid,ids])=>E.BY[cid]&&(ids.includes('L:'+lid)||(!not.includes(cid)&&ids.some(id=>id.startsWith('C:')&&cols.includes(id.slice(2)))))).map(([cid])=>cid)},
  /* take a card off this leader only */
  offLeader(cid,lid){const ids=this.all()[cid]||[];if(ids.includes('L:'+lid))this.remove(cid,'L:'+lid);
    if(this.forLeader(lid).includes(cid)){const s=store.get();s.cnot=s.cnot||{};s.cnot[lid]=[...new Set([...(s.cnot[lid]||[]),cid])];store.save()}},
  /* type-ahead: leaders and colors only */
  sugg(cid,q){const nq=E.norm(q),has=this.of(cid),out=[];
    Object.keys(E.CNAME).forEach(k=>{if(!has.includes('C:'+k)&&(!nq||E.norm(E.CNAME[k]).startsWith(nq)))out.push(['C:'+k,E.CNAME[k].toLowerCase(),W('tagColor'),E.HEX[k]])});
    if(nq)E.CARDS.filter(c=>c.cat==='Leader'&&!has.includes('L:'+c.id)&&(c.n.includes(nq)||c.id.toLowerCase().includes(q.toLowerCase()))).slice(0,8).forEach(c=>out.push(['L:'+c.id,c.name,W('tagLeader',c.id),E.HEX[c.col[0]]]));
    return out.slice(0,12).map(([id,n,sub,col])=>`<button class="ls-sug" data-ctagadd="${esc(id)}"><i style="background:${col}"></i><b>${esc(n)}</b><span class="sub">${esc(sub)}</span></button>`).join('')||`<p class="sub">${esc(W('noMatch'))}</p>`},
};
