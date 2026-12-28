/* The odds (Lvl5.5): the chance of having card X, or card X and card Y together, in your first 5 cards or by a turn.
   X and Y can each be one card or a group (blockers, +2000 counters…). In a deck of N cards: a = only X, b = only Y, c = counts as both.
   "Together" needs two cards, so with the same card twice it means two copies.
   Just drawing is exact math. Searchers and card draw are counted by dealing practice games, the same ones every time,
   so the number doesn't wobble when you come back. */
const ODDS={
  TURNS:7, GAMES:20000,
  /* chance that none of k special cards is among h cards from N */
  none(N,k,h){let p=1;for(let i=0;i<h;i++)p*=Math.max(0,N-k-i)/(N-i);return p},
  /* chance h cards hold what you want */
  has(N,{a,b,c},h,two){h=Math.min(h,N);if(h<=0)return 0;const T=a+b+c,no=k=>ODDS.none(N,k,h);if(!two)return 1-no(T);
    /* exactly one card that counts as both, and nothing else you want: not enough yet */
    let one=c?h*c/N:0;for(let i=0;i<h-1&&one;i++)one*=Math.max(0,N-T-i)/(N-1-i);
    return Math.max(0,1-no(a+c)-no(b+c)+no(T)-one)},
  /* cards you've drawn by your turn t (0 = the first 5); going first you don't draw on turn 1 */
  seen(t,first){return 5+(t?t-(first?1:0):0)},
  /* with one redraw: only a first hand with none of them goes back */
  plain(N,w,t,o){const h=ODDS.seen(t,o.first),p=ODDS.has(N,w,h,o.two);if(!o.mull)return p;const q=ODDS.none(N,w.a+w.b+w.c,5);
    return p-q*ODDS.has(N-5,w,h-5,o.two)+q*p},
  don(t,first){return Math.min(10,first?2*t-1:2*t)},
  rng(){let s=20261209;return n=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)%n}},
  /* deal practice games. cards = [{n, x, y, cost, acts:[{every,don,look,take,fit:[bool per card],draw}]}], lead = the leader's own acts.
     A new stage replaces the one you had. Each turn you draw, then play what's switched on as soon as you can pay for it, cheapest first, until you have what you want.
     Returns the chance for the first hand and each turn, how often you got to use one, and how many more cards you saw. */
  deal(cards,lead,o){
    const R=ODDS.rng(),all=[];cards.forEach((c,i)=>{for(let k=0;k<c.n;k++)all.push(i)});const N=all.length,G=o.games||ODDS.GAMES,T=ODDS.TURNS,want=cards.map(c=>c.x||c.y),order=cards.map((c,i)=>i).filter(i=>cards[i].acts.length).sort((p,q)=>cards[p].cost-cards[q].cost);
    const by=Array(T+1).fill(0),used=Array(T+1).fill(0),more=Array(T+1).fill(0),deck=Int16Array.from(all),hand=new Int16Array(cards.length);
    for(let g=0;g<G;g++){
      let at=0,a=0,b=0,c=0,extra=0,use=0,on=[];hand.fill(0);
      const next=()=>{if(at>=N)return -1;const j=at+R(N-at),v=deck[j];deck[j]=deck[at];deck[at++]=v;return v};
      const get=v=>{if(v<0)return;hand[v]++;const k=cards[v];if(k.x&&k.y)c++;else if(k.x)a++;else if(k.y)b++};
      const done=()=>o.two?c>1||c&&a+b>0||a&&b:a+b+c>0;
      /* does this card get you closer? */
      const helps=k=>k.x&&k.y?1:k.x?!a:k.y?!b:0;
      for(let i=0;i<5;i++)get(next());
      if(o.mull&&!(a+b+c)){at=0;hand.fill(0);for(let i=0;i<5;i++)get(next())}
      const act=x=>{use=1;if(x.draw){for(let i=0;i<x.draw;i++)get(next());extra+=x.draw;return}
        const seen=[];for(let i=0;i<x.look;i++){const v=next();if(v>=0)seen.push(v)}extra+=seen.length;
        for(let k=0;k<x.take&&!done();k++){let i=seen.findIndex(v=>x.fit[v]&&want[v]&&helps(cards[v]));if(i<0)i=seen.findIndex(v=>x.fit[v]&&cards[v].acts.length);if(i<0)break;get(seen.splice(i,1)[0])}};
      let t=0,ok=done();
      for(;;){if(ok){for(let k=t;k<=T;k++)by[k]++}used[t]+=use;more[t]+=extra;if(ok){for(let k=t+1;k<=T;k++){used[k]+=use;more[k]+=extra}break}if(++t>T)break;
        if(!(o.first&&t===1))get(next());let d=ODDS.don(t,o.first);
        const run=xs=>{for(const x of xs)if(!done()&&x.don<=d){d-=x.don;act(x)}};
        run(lead);run(on);
        for(let go=1;go&&!done();){go=0;for(const i of order)if(hand[i]&&cards[i].cost<=d){hand[i]--;d-=cards[i].cost;const k=cards[i];if(k.stage)on=on.filter(x=>!x.stage);run(k.acts);k.acts.forEach(x=>{if(x.every)on.push(x)});go=1;break}}
        ok=done()}
    }
    return {by:by.map(x=>x/G),used:used.map(x=>x/G),more:more.map(x=>x/G)}},
};
