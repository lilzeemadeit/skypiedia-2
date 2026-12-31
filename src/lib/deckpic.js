/* A deck or list as one real picture you can send or save (Z asked for v1's "send as a picture").
   Card pictures come through our own picture relay, because only those may be copied into a new picture; an art that only
   TCGplayer has shows as the card's regular art, and the pop-up says so. Counts and notes sit under the cards, never on them.
     DECKPIC.html(l)   the box for a pop-up (it fills itself in, and keeps the last picture so a redraw is instant)
     DECKPIC.ready()   call from the pop-up's .ready */
const DECKPIC={
  /* drawn at twice this size so it prints sharp (less for very long lists: phones can't make a picture bigger than BIG) */
  BIG:16e6,TALL:16000,W:1080,PAD:36,GAP:14,COLS:5,_c:{},
  /* what goes in: {title, sub, lead: art, items:[{art,c,n,note}]} */
  spec(l){const s=DECKPIC.what(l);return DECKPIC.on()&&PRICES.P?DECKPIC.priced(l,s):s},
  what(l){if(l.spec)return l.spec;const deck=l.type==='deck';
    return {id:l.id,title:l.name,sub:deck?`${E.BY[l.leader].name} · ${LIB.size(l)} / 50`:W('nCards',LIB.size(l)),lead:deck?DK.art(l,l.leader):null,
      items:deck?E.deckCards(l).map(({c,n})=>{const v=VSET.of(l,c.id);return {c,n,art:v[0][0],art2:(v[1]||[])[0],v,note:v[1]?VSET.words(v):''}}):VSET.groups(l).map(g=>({c:g.c,n:g.n,art:g.arts[0],art2:g.arts[1],v:g.v,note:g.note||(g.arts[1]?VSET.words(g.v):'')}))}},
  /* prices beside each count, if you want them (Z, 2026-12-31): what one costs, for the exact version you chose, and the whole
     total on top with the day the prices are from. TCGplayer's prices reach us once a day; the newest are fetched when you ask */
  on(){return !!(store.get().ui||{}).pcprice},
  flip(){const s=store.get();s.ui={...s.ui,pcprice:DECKPIC.on()?0:1};store.write();if(DECKPIC.on())PRICES.fresh()},
  priced(l,s){let sum=0,no=0;const one=a=>{const q=PRICES.of(a);return q&&q.m!=null?q.m:null},add=(a,n)=>{const m=one(a);if(m==null)no+=n;else sum+=m*n;return m};
    if(s.lead)add(s.lead,1);
    const items=s.items.map(x=>{if(!x.v){const t=BB.price({arts:x.arts||[x.art]});if(t)sum+=t.m*x.n;else no+=x.n;return {...x,price:t?money(t.m):'—'}}
      const all=x.v.map(([a,n])=>add(a,n)).filter(m=>m!=null),lo=Math.min(...all),hi=Math.max(...all);return {...x,price:all.length?money(lo)+(hi>lo?'–'+money(hi).replace('$',''):''):'—'}});
    const lm=s.lead?one(s.lead):null;return {...s,items,sub:s.sub+(lm!=null?' · '+money(lm):''),sub2:W('pcTotal',money(sum),no),sub3:W('pcEach',PRICES.P.asOf||'')}},
  /* the art to draw: Bandai's own picture of it, or the regular one when only TCGplayer has it */
  art(k){return E.tcgPid(k)?{id:E.baseOf(k),swap:true}:{id:String(k).split('@')[0]}},
  img(k){const get=id=>new Promise(ok=>{const i=new Image(),t=setTimeout(()=>ok(null),12000);i.crossOrigin='anonymous';i.onload=()=>{clearTimeout(t);ok(i)};i.onerror=()=>{clearTimeout(t);ok(null)};i.src=CONFIG.cardImg+encodeURIComponent(id)});
    const id=DECKPIC.art(k).id,b=E.baseOf(k);return get(id).then(i=>i||id===b?i:get(b))},
  fit(g,s,w){s=String(s);if(g.measureText(s).width<=w)return s;while(s&&g.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trim()+'…'},
  round(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()},
  card(g,i,x,y,w,c){const h=Math.round(w*838/600);g.save();DECKPIC.round(g,x,y,w,h,w*.045);g.clip();
    if(i)g.drawImage(i,x,y,w,h);else{g.fillStyle='#3a3742';g.fillRect(x,y,w,h);g.fillStyle='#fff';g.font='600 20px Inter,sans-serif';g.fillText(DECKPIC.fit(g,c.name,w-20),x+10,y+h/2);g.fillText(c.id,x+10,y+h/2+28)}
    g.restore();return h},
  /* a second okay version over the lower right half, split corner to corner */
  half(g,i,x,y,w,h){g.save();DECKPIC.round(g,x,y,w,h,w*.045);g.clip();g.beginPath();g.moveTo(x+w,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.clip();g.drawImage(i,x,y,w,h);g.restore();
    g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(x+w,y);g.lineTo(x,y+h);g.stroke()},
  async make(s){
    const D=DECKPIC,w=Math.floor((D.W-2*D.PAD-(D.COLS-1)*D.GAP)/D.COLS),ch=Math.round(w*838/600),note=s.items.some(x=>x.note),under=note?66:40,rows=Math.ceil(s.items.length/D.COLS),
      head=s.lead?Math.round(150*838/600)+D.PAD:s.sub2?190:110,H=D.PAD+head+rows*(ch+under+D.GAP)+D.PAD;
    const [pics,pics2]=await Promise.all([Promise.all([...(s.lead?[s.lead]:[]),...s.items.map(x=>x.art)].map(D.img)),Promise.all(s.items.map(x=>x.art2?D.img(x.art2):null))]),lead=s.lead?pics.shift():null;
    try{await document.fonts.ready}catch(e){}
    const c=document.createElement('canvas');z=Math.min(2,Math.sqrt(D.BIG/(D.W*H)),D.TALL/H);c.width=Math.floor(D.W*z);c.height=Math.floor(H*z);const g=c.getContext('2d');g.scale(z,z);g.imageSmoothingQuality='high';g.fillStyle='#1d1b22';g.fillRect(0,0,D.W,H);
    let x=D.PAD;if(s.lead){D.card(g,lead,x,D.PAD,150,E.BY[E.baseOf(s.lead)]);x+=150+28}
    const mid=D.PAD+(s.lead?96:46);g.fillStyle='#fff';g.font='800 46px Inter,sans-serif';g.fillText(D.fit(g,s.title,D.W-x-D.PAD),x,mid);g.fillStyle='#c9c3cf';g.font='500 28px Inter,sans-serif';g.fillText(D.fit(g,s.sub,D.W-x-D.PAD),x,mid+42);
    if(s.sub2){g.fillStyle='#fff';g.font='700 28px Inter,sans-serif';g.fillText(D.fit(g,s.sub2,D.W-x-D.PAD),x,mid+82);g.fillStyle='#c9c3cf';g.font='500 21px Inter,sans-serif';g.fillText(D.fit(g,s.sub3,D.W-x-D.PAD),x,mid+112)}
    s.items.forEach((it,i)=>{const X=D.PAD+(i%D.COLS)*(w+D.GAP),Y=D.PAD+head+Math.floor(i/D.COLS)*(ch+under+D.GAP);D.card(g,pics[i],X,Y,w,it.c);if(pics2[i])D.half(g,pics2[i],X,Y,w,ch);
      g.textAlign='center';g.fillStyle='#fff';g.font='800 28px Inter,sans-serif';const T=it.price?`×${it.n}  `:'×'+it.n,tw=g.measureText(T).width;let pw=0;if(it.price){g.font='600 24px Inter,sans-serif';pw=g.measureText(it.price).width}
      const k=Math.min(1,w/(tw+pw));g.save();g.translate(X+w/2,Y+ch+31);g.scale(k,k);g.textAlign='left';if(it.price){g.fillStyle='#b9e8c4';g.fillText(it.price,tw-(tw+pw)/2,0)}g.fillStyle='#fff';g.font='800 28px Inter,sans-serif';g.fillText(T,-(tw+pw)/2,0);g.restore();
      if(it.note){g.fillStyle='#c9c3cf';g.font='500 19px Inter,sans-serif';g.fillText(D.fit(g,it.note,w),X+w/2,Y+ch+57)}g.textAlign='left'});
    const blob=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/jpeg',.9));
    return {blob,url:URL.createObjectURL(blob),w:c.width,h:c.height,n:s.items.length,swap:s.items.filter(x=>D.art(x.art).swap).length+(s.lead&&D.art(s.lead).swap?1:0)}},
  key:s=>JSON.stringify([s.title,s.sub,s.sub2||0,s.sub3||0,s.lead,s.items.map(x=>[x.art,x.art2||0,x.n,x.note||0,x.price||0])]),
  got(l){const x=DECKPIC._c[l.id];return x&&x.key===DECKPIC.key(DECKPIC.spec(l))?x:null},
  inner(l){const x=DECKPIC.got(l),r=x&&x.pic;
    if(x&&x.bad)return `<p class="sub">${esc(W('pcFail'))}</p><button class="btn dark" data-pcagain>${esc(W('pcAgain'))}</button>`;
    if(!r)return `<p class="sub lib-empty" role="status">${esc(W('pcMaking'))}</p>`;
    const can=!!(navigator.canShare&&navigator.canShare({files:[DECKPIC.file(l,r)]}));
    return `<div class="lib-foot">${can?`<button class="btn accent" data-pcsend>${esc(W('pcSend'))}</button>`:''}<a class="btn ${can?'dark':'accent'}" href="${r.url}" download="${esc(DECKPIC.file(l,r).name)}">${esc(W('pcSave'))}</a>${matchMedia('(pointer:fine)').matches?`<button class="btn dark" data-pcprint>${esc(W('pcPrint'))}</button>`:''}</div>
      <img class="pc-img" src="${r.url}" width="${r.w}" height="${r.h}" alt="${esc(l.name)}">
      ${r.swap?`<p class="sub">${esc(W('pcSwap',r.swap))}</p>`:''}<p class="sub">${esc(W('pcHint'))}</p>`},
  file(l,r){return new File([r.blob],(l.name.replace(/[^\p{L}\p{N} _-]+/gu,' ').replace(/\s+/g,' ').trim()||'cards')+'.jpg',{type:'image/jpeg'})},
  /* just the picture on the paper, the whole width; shorter ones shrink to fit one page. On a phone, printing is in the send sheet */
  print(r){const o=document.getElementById('pc-print');if(o)o.remove();const f=document.createElement('iframe');f.id='pc-print';f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;right:100%;width:10px;height:10px;border:0';
    f.srcdoc=`<style>@page{margin:8mm}body{margin:0;text-align:center}img{max-width:100%;${r.h/r.w<2.2?'max-height:96vh':''}}</style><img src="${r.url}">`;
    f.onload=()=>{f.contentWindow.focus();f.contentWindow.print()};document.body.append(f)},
  html:l=>`<div class="nm-put"><span>${esc(W('pcPrices'))}<span class="sub pc-asof">${esc(PRICES.P?W('pcAsOf',PRICES.P.asOf||''):PRICES.failed?W('stNoPrices'):W('pcOnce'))}</span></span><button class="dk-switch${DECKPIC.on()?' on':''}" data-pcprice role="switch" aria-checked="${DECKPIC.on()}" aria-label="${esc(W('pcPrices'))}"><i></i></button></div><div class="pc-box" data-pcid="${esc(l.id)}">${DECKPIC.inner(l)}</div>`,
  box(){const b=document.querySelector('.pc-box'),i=b&&b.dataset.pcid,l=i&&(i.startsWith('buy|')?BB.forPic(i):LIB.byId(i));return l?[b,l]:[]},
  ready(){PRICES.load();const [b,l]=DECKPIC.box();if(!l||DECKPIC.got(l))return;const s=DECKPIC.spec(l),x=DECKPIC._c[l.id]={key:DECKPIC.key(s)};
    DECKPIC.make(s).then(r=>{x.pic=r},()=>{x.bad=1}).then(()=>{const [b2,l2]=DECKPIC.box();if(l2&&DECKPIC._c[l2.id]===x)b2.innerHTML=DECKPIC.inner(l2)})},
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-pcsend],[data-pcagain],[data-pcprint],[data-pcprice]');if(!t)return;const [b,l]=DECKPIC.box();if(!l)return;e.preventDefault();
  if('pcprice' in t.dataset){DECKPIC.flip();return nav.redraw()}
  if('pcagain' in t.dataset){delete DECKPIC._c[l.id];b.innerHTML=DECKPIC.inner(l);return DECKPIC.ready()}
  if('pcprint' in t.dataset)return DECKPIC.print(DECKPIC.got(l).pic);
  navigator.share({files:[DECKPIC.file(l,DECKPIC.got(l).pic)]}).catch(()=>{})});
