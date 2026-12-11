/* The tag type-ahead used on list and deck pages: your tags, any color or leader, or "+ new tag" with a color you pick.
   Taps are handled by the page that shows it (data-tagid, data-tagcolor, data-tagnew). */
const TAGPICK={
  sugg(l,q){
    const nq=E.norm(q),has=id=>(l.tags||[]).includes(id),out=[];
    LIB.tags().forEach(t=>{if(!has(t.id)&&(!nq||E.norm(t.name).includes(nq)))out.push([t.id,t.name,W('tagYours'),t.color])});
    if(nq){Object.keys(E.CNAME).forEach(k=>{if(!has('C:'+k)&&E.norm(E.CNAME[k]).startsWith(nq))out.push(['C:'+k,E.CNAME[k].toLowerCase(),W('tagColor'),E.HEX[k]])});
      E.CARDS.filter(c=>c.cat==='Leader'&&!has('L:'+c.id)&&(c.n.includes(nq)||c.id.toLowerCase().includes(q.toLowerCase()))).slice(0,8).forEach(c=>out.push(['L:'+c.id,c.name,W('tagLeader',c.id),E.HEX[c.col[0]]]))}
    const exact=LIB.tags().some(t=>E.norm(t.name)===nq);
    return out.slice(0,12).map(([id,n,sub,col])=>`<button class="ls-sug" data-tagid="${esc(id)}"><i style="background:${col}"></i><b>${esc(n)}</b><span class="sub">${esc(sub)}</span></button>`).join('')
      +(q.trim()&&!exact?`<div class="ls-newtag"><b>${esc(W('newTag',q.trim()))}</b><div class="sub">${esc(W('pickColor'))}</div>
        <div class="ls-cols">${LIB.TAGCOLORS.map((c,i)=>`<button class="ls-col${i===TAGPICK.color?' on':''}" style="background:${c}" data-tagcolor="${i}" aria-label="${esc(W('pickColor'))} ${i+1}"></button>`).join('')}</div>
        <button class="btn accent" data-tagnew>${esc(W('addTagBtn'))}</button></div>`:'')
      +`<div class="sub ls-note">${esc(W('tagCardCol'))}</div>`;
  },
  color:0,
};
