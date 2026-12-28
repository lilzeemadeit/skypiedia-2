/* Reading a pasted list (deck import, and the paste / import tab in add cards). The engine reads one card per line
   (4xOP01-016 · 4 OP01-016 · 4 OP01-016 Nami · 4 Nami (OP01-016) · OP01-016 x4 · 4 Nami); this turns the other shapes people
   paste into that first: several cards on one line, OPTCG Sim's JSON, spreadsheets (CSV), and deck links with the cards in the address
   (…dg=1nOP01-001a4nOP01-016a…). Anything it can't read is listed back, never dropped quietly. */
const IMPORT={
  ID:'[A-Za-z]{1,3}\\d{0,2}-\\d{3}(?:_[pr]\\d+)?',
  lines(text){
    let t=text.trim();
    try{const j=JSON.parse(t);
      if(Array.isArray(j))return j.map(x=>typeof x==='string'?x:x&&(x.id||x.cardNumber||x.card)?`${x.count||x.quantity||1}x${x.id||x.cardNumber||x.card}`:JSON.stringify(x)).filter(x=>!/^exported/i.test(x));
      if(j&&typeof j==='object')return Object.entries(j).map(([k,n])=>`${n}x${k}`)}catch(e){}
    const link=new RegExp(`(\\d+)n(${this.ID})(?=a|$|&|\\s)`,'gi');
    if(/\d+n[a-z]{1,3}\d{0,2}-\d{3}a\d+n/i.test(t))return [...t.matchAll(link)].map(m=>`${m[1]}x${m[2]}`);
    return t.split(/\r?\n/).flatMap((l,i)=>{
      /* 4 Nami (016) [OP01] */
      l=l.replace(/\((\d{3})\)\s*\[([A-Za-z]{2,3}\d{2})\]/,'($2-$1)');
      if(!i&&/,/.test(l)&&/\b(quantity|qty|count|name|number)\b/i.test(l)&&!/\d/.test(l))return [];
      const ids=l.match(new RegExp(this.ID,'gi'))||[];if(ids.length<2)return [l];
      for(const [re,n,id] of [[`(\\d+)\\s*[x×*]?\\s*(${this.ID})`,1,2],[`(${this.ID})\\s*[x×*:]?\\s*(\\d+)(?![\\d-])`,2,1]]){const m=[...l.matchAll(new RegExp('(?<![\\w-])'+re,'gi'))];if(m.length===ids.length)return m.map(x=>`${x[n]}x${x[id]}`)}
      return ids}).filter(l=>l.trim());
  },
  /* {cards:{cardId:n}, arts:{cardId:art}, leaders:{cardId:n}, bad:[lines]} */
  read(text){const out={cards:{},arts:{},leaders:{},bad:[]};
    const many=l=>Math.min(50,+((l.replace(new RegExp(this.ID,'gi'),' ').match(/\d+/)||[1])[0])||1);
    this.lines(text).forEach(l=>{
      /* promo numbers (P-001) have no set number, which the engine's reader needs */
      const pr=l.match(/(?:^|[^A-Za-z]|x)(P-\d{3})(?!\d)/i),pid=pr&&pr[1].toUpperCase();
      if(pid&&E.BY[pid]){const to=E.BY[pid].cat==='Leader'?out.leaders:out.cards;to[pid]=(to[pid]||0)+many(l);return}
      const r=E.parseDeckText(l),art=(l.match(/[A-Za-z]{1,3}\d{0,2}-\d{3}_[pr]\d+/i)||[])[0];
      out.bad.push(...r.bad);
      Object.entries(r.cards).forEach(([id,n])=>{out.cards[id]=(out.cards[id]||0)+n});
      if(r.leader)out.leaders[r.leader]=(out.leaders[r.leader]||0)+many(l);
      if(art){const k=art.toUpperCase().replace(/^X(?=[A-Z]{2})/,'').replace(/_[PR]/,x=>x.toLowerCase());if(E.VB[k])out.arts[E.VB[k]]=k}});
    return out},
  empty(r){return !Object.keys(r.cards).length&&!Object.keys(r.leaders).length},
  /* puts them in; returns what happened, for the message */
  add(l,r){let n=0,capped=0,lead=null;const bad=[...r.bad];
    if(l.type==='deck'){l.vers=l.vers||{};
      Object.entries(r.cards).forEach(([cid,k])=>{const to=(l.cards[cid]||0)+k;if(to>E.maxCopies(E.BY[cid]))capped++;l.cards[cid]=to;n+=k;if(r.arts[cid])l.vers[cid]=r.arts[cid]});
      const [first,...rest]=Object.keys(r.leaders);if(first&&first!==l.leader){l.leader=first;lead=E.BY[first].name}
      rest.forEach(id=>bad.push(W('secondLeader',E.BY[id].name,id)))}
    else Object.entries({...r.leaders,...r.cards}).forEach(([cid,k])=>{const a=r.arts[cid]||E.BY[cid].ver[0][0];l.cards[a]=(l.cards[a]||0)+k;n+=k});
    l.ts=Date.now();store.save();return {n,lead,bad,capped}},
  done(r){return `<div class="dk-legal dk-done">${esc(W('importAdded',r.n))}${r.lead?' '+esc(W('leaderSet',r.lead)):''}</div>
    ${r.bad&&r.bad.length?`<div class="dk-issues"><b>${esc(W('notRead',r.bad.length))}</b>${r.bad.slice(0,8).map(x=>`<div>${esc(x)}</div>`).join('')}${r.bad.length>8?'<div>…</div>':''}</div>`:''}
    ${r.capped?`<div class="dk-issues">${esc(W('overFour',r.capped))}</div>`:''}`},
};
