// The shared search bar, how typing is read, which search opens where, and cards locked to another leader.
module.exports=async({open,check})=>{
  const list={v:1,decks:[],lists:[{id:'l1',type:'list',name:'shopping list',cards:{},ts:1}]};
  let p=await open({test:1,seed:{'skypiedia2.v1':list}});const w=(n=130)=>p.waitForTimeout(n),q='#qs-q';
  const heads=()=>p.locator('.sb-drop .sb-h').allTextContents(),rows=()=>p.$$eval('.sb-drop button span',a=>a.map(x=>x.textContent)),tags=()=>p.$$eval('.sc-tag',a=>a.map(x=>x.firstChild.textContent.trim())),
    n=async()=>parseInt((await p.locator('#sc-n').last().textContent()).replace(/,/g,''))||0,open_=()=>p.locator('.sb-drop').last().isVisible(),foc=()=>p.evaluate(()=>document.activeElement.id),fill=async s=>{await p.locator(q).last().fill(s);await w()};

  /* ---- the rules, on every card at once ---- */
  const R=await p.evaluate(()=>{
    const cards=E.CARDS,ids=s=>cards.filter(c=>TERMS.pass(SB.read(s),c)).map(c=>c.id).sort().join(),bad=[],seed=(()=>{let x=7;return n=>(x=(x*48271)%2147483647)%n})();
    /* any order gives the same cards */
    const words=['blocker','red','4 cost','straw hat','nami','rush','navy','no trigger','2000 counter','character','7000 power','slash'];let mixed=0,order=0;
    for(let i=0;i<90;i++){const a=words[seed(words.length)],b=words[seed(words.length)],c=words[seed(words.length)];if(new Set([a,b,c]).size<3)continue;mixed++;const all=[`${a} ${b} ${c}`,`${c} ${a} ${b}`,`${b} ${c} ${a}`].map(ids);if(all[0]===all[1]&&all[1]===all[2])order++;else bad.push([a,b,c].join('+'))}
    const eq=(s,f)=>ids(s)===cards.filter(f).map(c=>c.id).sort().join(),chr=c=>c.cat!=='Leader',has=(c,k)=>SB.b.gets(c,k),sh=c=>c.types.some(t=>/^straw hat/i.test(t));
    const number=cards.filter((c,i)=>i%7===0).filter(c=>ids(c.id)!==c.id||ids(c.id.toLowerCase().replace('-',' '))!==c.id||ids(c.id.replace('-',''))!==c.id).map(c=>c.id);
    const names=[...new Set(cards.map(c=>c.name))].filter((x,i)=>i%9===0&&/[a-z]/i.test(x)&&!/["“”è]/.test(x)).filter(x=>{const got=new Set(ids(x).split(','));return !cards.filter(c=>c.name===x).every(c=>got.has(c.id))});
    /* the number beside every suggestion is what you get when you tap it */
    let told=0,wrong=[];for(const s of ['thr','straw','nam','blo','red bl','cost 4','4','op05','rush or bl','draw 2','luf','navy no tr','zo','counter','k.o']){const g=SB.b.suggest([],s,null);g.groups.forEach(x=>x.items.forEach(y=>{told++;const ts=[...(y.whole?[]:g.pre),y.t],r=QS.run({all:1,terms:ts},null).length;if(r!==y.n)wrong.push(s+' > '+TERMS.label(y.t))}))}
    return {order:order===mixed&&mixed>60,bad:bad.slice(0,5).join(' | '),cost:eq('4 cost blocker',c=>chr(c)&&c.cost===4&&has(c,'Blocker'))&&ids('4 cost blocker')===ids('blocker cost 4'),straw:eq('straw hat blocker',c=>sh(c)&&has(c,'Blocker')),
      ops:eq('rush or blocker not trigger',c=>(has(c,'Rush')||has(c,'Blocker'))&&!has(c,'Trigger')),number:number.slice(0,5).join(),names:names.slice(0,5).join(' | '),told,wrong:wrong.join(' | '),meant:[['zorro','zoro'],['lufy','luffy'],['bloker','blocker']].filter(([a,b])=>(SB.b.suggest([],a,null).meant||{}).word!==b).map(x=>x[0]).join()}});
  check('words in any order find the same cards',R.order,R.bad);check('"4 cost blocker" and "blocker cost 4" both find every 4 cost blocker and nothing else',R.cost);
  check('"straw hat blocker" finds every straw hat card with blocker',R.straw);check('"rush or blocker not trigger" finds exactly those',R.ops);
  check('a card number finds its card with a dash, a space or nothing between',!R.number,R.number);check('typing a full name finds every card with that name',!R.names,R.names);
  check(`the number beside each of ${R.told} suggestions is what tapping it gives`,R.told>40&&!R.wrong,R.wrong);check('zorro, lufy and bloker ask "did you mean"',!R.meant,R.meant);

  const B=await p.evaluate(()=>{const ids=(x,t)=>(QS.run(x,t)||[]).map(c=>c.id),d=LIB.byId(LIB.mkDeck('OP16-079').id),y=LIB.byId(LIB.mkDeck('OP09-022').id),T={k:'has',v:'Banish',op:'and'},K=['Rush','Blocker','Banish','Double Attack','Unblockable'],skip=[];
    const gy=ids({terms:[T],cols:['G','Y']}),all=ids({terms:[T],all:1});
    /* every card whose own words name the ability is found, unless it only speaks of blocking ("cannot activate", "activates", "without", "opponent's") */
    K.forEach(k=>{const f=new Set(ids({terms:[{k:'has',v:k,op:'and'}],all:1}));E.CARDS.forEach(c=>{const t=c.text+' '+c.trig,only=new RegExp('(?:activates?(?: the| a| up to 1| an Event or)?|without|opponent\'s) \\['+k);if(t.includes('['+k)&&!f.has(c.id)&&!only.test(t))skip.push(k+' '+c.id)})});
    const no=ids({terms:[{k:'has',v:'Blocker',op:'not'}],all:1}),hb=E.CARDS.filter(c=>!c.has.includes('Blocker')).length;
    return {gy:['OP06-101','OP18-023','ST28-002','OP10-030','OP18-104','OP17-024'].every(i=>gy.includes(i)),n:all.length,raw:E.CARDS.filter(c=>/\[Banish\]/.test(c.text)).length,skip:skip.join(' | '),no:no.length===hb&&no.includes('OP12-012')}});
  check('banish in green and yellow finds cards that have it and cards that give it (O-Nami, Gaimon, Izo)',B.gy);check('banish finds every card that says banish',B.n===B.raw&&B.n>30,B.n+' / '+B.raw);
  check('rush, blocker, banish, double attack and unblockable skip no card that has, gains or gives it',!B.skip,B.skip);check('"not blocker" leaves out only cards that have blocker, not ones that give it',B.no);
  const S=await p.evaluate(()=>{const ids=(x,t)=>(QS.run({all:1,...x},t)||[]).map(c=>c.id),say=(c,w)=>new RegExp(w,'i').test(c.text+' '+c.trig),d=LIB.mkDeck('OP10-099'),dk=LIB.byId(d.id),all=E.CARDS,tr=ids({q:'trash'}),sa=ids({q:'sanji'}),
      inDeck=ids({id:dk.id,tab:'full',q:'leader'},dk),o={trash:all.filter(c=>say(c,'\\btrash')).every(c=>tr.includes(c.id))&&/trash/i.test(E.BY[tr[0]].name+E.BY[tr[0]].types.join()),sanji:sa.length,
      cannot:ids({q:'cannot attack'}).length,cannotAll:ids({q:'cannot attack'}).every(i=>say(E.BY[i],'cannot attack')),num:ids({q:'060'}).every(i=>i.endsWith('-060'))&&ids({q:'060'}).length===all.filter(c=>c.id.endsWith('-060')).length&&ids({q:'060'}).length>10,
      part:ids({q:'op05-0'}).length===all.filter(c=>c.id.startsWith('OP05-0')).length,lead:inDeck.length>20&&inDeck.every(i=>E.BY[i].cat!=='Leader'&&say(E.BY[i],'leader'))};
    const few=[];for(const q of ['trash','sanji blo','enel ru','vivi dr'])SB.b.suggest([],q,null).groups.forEach(g=>g.items.forEach(y=>{const ts=[...(y.whole?[]:SB.b.suggest([],q,null).groups.pre||SB.b.suggest([],q,null).pre),y.t],r=(QS.run({all:1,terms:ts})||[]).length;if(r!==y.n)few.push(q+' > '+TERMS.label(y.t)+' '+y.n+'/'+r)}));
    const ko=ids({id:0,q:'on k.o.',cols:['P']});
    return {...o,few:few.join(' | '),ko:ko.length>25&&ko.every(i=>/\[On K\.?O\.?\]/i.test(E.BY[i].text))}});
  check('typing "trash" finds every card that says trash, the one named that first',S.trash);
  check('"cannot attack" finds the cards that say so',S.cannot>20&&S.cannotAll,S.cannot);check('"060" finds every card numbered 060, and "op05-0" every number that starts that way',S.num&&S.part);
  check('in a deck, "leader" finds cards that talk about a leader',S.lead);check('suggestion numbers still hold when only a few cards have the name',!S.few,S.few);
  check('purple cards with on k.o. all have it written on them',S.ko);

  /* ---- typing what a card does drops down every kind of it, whose card and what it is (Z, 2027-01-01) ---- */
  const D=await p.evaluate(()=>{const s=q=>SB.b.suggest([],q,null),say=q=>s(q).groups.flatMap(g=>g.items.map(x=>TERMS.label(x.t,1))),miss=(q,w)=>{const a=say(q);return w.filter(x=>!a.includes(x)).map(x=>q+' > '+x)},ids=(v,o={})=>QS.run({all:1,terms:[{k:'our',v,op:'and'}],...o},null).map(c=>c.id);
    const lost=[...miss('trash',["Trash opponent's Character",'Trash your Character',"Trash opponent's Life card",'Trash your Life card',"Trash cards from opponent's hand",'Trash cards from your hand','Trash cards from top of your deck','Play a card from trash']),
      ...miss('k.o.',["K.O. opponent's Character",'K.O. your Character',"Your Character can't be K.O.'d in battle","Your Character can't be K.O.'d by effects"]),...miss('ko',["K.O. opponent's Character",'K.O. your Character']),
      ...miss('life',["Trash opponent's Life card",'Trash your Life card','Add a card to your Life','Add your Life card to hand',"Add opponent's Life card to their hand"]),...miss('cost',["Give opponent's Character −cost",'Give cards in your hand −cost','Give your Character +cost']),...miss('trashing',["Trash opponent's Life card"])];
    const only=[['trash opponents life',"Trash opponent's Life card"],["opponent's life trash","Trash opponent's Life card"],['trash your character','Trash your Character']].filter(([q,w])=>say(q).join()!==w&&say(q)[0]!==w).map(x=>x[0]);
    /* every one of them: the number it shows is what tapping it gives, and it says whose cards it's about */
    const bad=[];let seen=0;for(const q of ['trash','ko','life','cost','power','hand','rest','don','red trash','luffy trash','straw hat ko','trash or ko']){const g=s(q);g.groups.forEach(x=>x.items.forEach(y=>{seen++;if(QS.run({all:1,terms:[...(y.whole?[]:g.pre),y.t]},null).length!==y.n)bad.push(q+' > '+TERMS.label(y.t,1))}))}
    const mixed=OURTAGS.filter(o=>o.side==='opp'&&/\byour\b/.test(o.name)||o.side==='you'&&/opponent/.test(o.name)).map(o=>o.name),empty=OURTAGS.filter(o=>!ids(o.id).length).map(o=>o.name),twice=OURTAGS.map(o=>o.name).filter((n,i,a)=>a.indexOf(n)!==i);
    /* a second look at the words, for the three Z asked for */
    const t=c=>(c.text+' '+c.trig).replace(/\([^)]*\)/g,'').replace(/’/g,"'"),by=r=>E.CARDS.filter(c=>r.test(t(c))).map(c=>c.id),gone=(v,r)=>{const g=new Set(ids(v));return by(r).filter(i=>!g.has(i)).map(i=>v+' '+i)};
    const words=[...gone('trashopp',/trash up to \d+ of your opponent's Characters/i),...gone('trashown',/trash this Character|trash \d+ of your (?:\{[^}]*\} type )?Characters/i),...gone('lifetrashopp',/trash [^.:]{0,40}opponent's Life/i),...gone('discardown',/trash \d+ cards? from your hand/i)];
    return {heads:s('trash').groups.slice(0,2).map(g=>g.head).join(' | '),lost:lost.join(' | '),only:only.join(),bad:bad.join(' | '),seen,mixed:[...mixed,...empty,...twice].join(' | '),words:words.slice(0,6).join(' | '),n:OURTAGS.length,
      same:QS.run({q:'trash',all:1},null).length===new Set([...E.CARDS.filter(c=>/\btrash/i.test(c.text+' '+c.trig+' '+c.name)).map(c=>c.id)]).size,
      op:say('op').length<8,names:s('nami').groups[0].head==='card name'&&s('red').groups[0].head==='color'&&s('block').groups[0].head==='ability'}});
  check('typing "trash", "k.o.", "life" or "cost" drops down every kind of it: your opponent\'s character, your own, life, hand, deck',!D.lost,D.lost);check('under two headings: effects on opponent\'s side, and effects on your side',D.heads==="effects on opponent's side | effects on your side",D.heads);
  check('"trash opponents life" or "trash your character" goes straight to that one, in any order',!D.only,D.only);check(`the number beside each of those ${D.seen} choices is what tapping it gives`,D.seen>90&&!D.bad,D.bad);
  check(`all ${D.n} kinds of effect find cards, none has the same name as another, and none is under the wrong heading`,!D.mixed,D.mixed);check('no card that says it trashes an opponent\'s character, its own, a life or a hand card is missing from its choice',!D.words,D.words);
  check('typing trash and leaving it there still finds every card that says trash',D.same);check('names, colors and abilities still come first when that\'s what you typed',D.names&&D.op);

  /* ---- whose cards, and whose turn (Z, 2027-01-01) ---- */
  const V=await p.evaluate(()=>{const ids=(v,x={})=>new Set(QS.run({all:1,terms:[{k:'our',v,...x,op:'and'}]},null).map(c=>c.id)),say=(q,at)=>SB.b.suggest([],q,null,null,at),names=q=>say(q).groups.flatMap(g=>g.items.map(x=>TERMS.label(x.t,1)));
    const sums=[],never=[];for(const o of OURTAGS){const a=ids(o.id),y=ids(o.id,{at:'y'}),t=ids(o.id,{at:'o'});for(const i of a)if(!y.has(i)&&!t.has(i))sums.push(o.name+' '+i);for(const i of [...y,...t])if(!a.has(i))sums.push(o.name+' extra '+i)}
    /* the older kinds that didn't say whose: every card is under one that does */
    const cover={bounce:['bounceopp','bounceown','stageany','stageopp'],costdown:['costdownopp','cheaper'],powerdown:['powerdownopp','powerdownown'],discard:['discardopp','discardown']};
    for(const k in cover){const s=new Set(cover[k].flatMap(v=>[...ids(v)]));for(const i of ids(k))if(!s.has(i))never.push(k+' '+i)}
    /* your pick of either side is in all three */
    const pick=[];for(const [a,o,y] of [['koany','ko','koown'],['bounceany','bounceopp','bounceown'],['bottomany','bottomopp','bottomown'],['tolifeany','tolifeopp',null],['lifelookany','lifelookopp','lifelook']]){const O=ids(o),Y=y&&ids(y);for(const i of ids(a))if(!O.has(i)||Y&&!Y.has(i))pick.push(a+' '+i)}
    /* cards read by hand: [kind, card, works on your turn, works on your opponent's] */
    const known=[['costdownopp','EB01-046',1,0],['cheaper','OP05-097',1,0],['cheaper','ST33-004',1,0],['costup','EB04-046',0,1],['costup','EB03-042',1,1],['powerdownopp','OP09-001',0,1],['powerup','EB01-019',0,1],['basepower','OP15-092',1,1],['basepower','OP15-071',0,1],['restown','OP11-030',1,0],['playlife','OP10-022',1,0],['searcher','OP11-040',1,0],['recover','P-071',1,1],['tolifeown','ST07-017',1,0],['noattack','OP07-051',1,1],['noattack','P-067',0,1],['noblock','OP05-016',1,0],
      ['playself','OP01-009',0,1],['lifegain','EB01-057',1,1],['discardown','OP03-001',1,1],['selflimit','OP03-058',1,0],['lifehandopp','OP16-107',1,1],['lifelookopp','EB01-052',1,0]].filter(([v,i,y,o])=>!ids(v).has(i)||ids(v,{at:'y'}).has(i)!==!!y||ids(v,{at:'o'}).has(i)!==!!o).map(x=>x.slice(0,2).join(' '));
    /* a second look at the words: cards that draw, with only one timing on them */
    const TM=/\[(On Play|When Attacking|Main|Activate: Main|Counter|On Your Opponent's Attack|On K\.O\.|Opponent's Turn|Your Turn|On Block|End of Your Turn)\]/g,bare=c=>c.text.replace(/\([^)]*\)/g,'').replace(/\[(?:DON!! x\d|Once Per Turn|Blocker|Rush)\] ?/g,'').trim(),D=ids('draw'),Dy=ids('draw',{at:'y'}),Do=ids('draw',{at:'o'});
    const first=E.CARDS.filter(c=>{const b=bare(c),m=b.match(TM)||[];return m.length===1&&!c.trig&&b.startsWith(m[0])&&D.has(c.id)}),
      off=first.filter(c=>{const k=bare(c).match(TM)[0],y=/^\[(On Play|When|Main|Act|End|Your|On K)/.test(k),o=/^\[(Counter|On Your|Opp|On B|On K)/.test(k);return Dy.has(c.id)!==y||Do.has(c.id)!==o}).map(c=>c.id);
    const wrong=[];let told=0;for(const at of ['y','o'])for(const q of ['trash','cost','power','ko','draw','return','life','red power']){const g=say(q,at);g.groups.forEach(h=>h.items.forEach(x=>{told++;if(QS.run({all:1,terms:[...(x.whole?[]:g.pre),x.t]},null).length!==x.n)wrong.push(at+' '+q+' '+TERMS.label(x.t,1))}))}
    const cr=QS.run({all:1,q:'cost reduction'},null).map(c=>c.id),un=new Set([...ids('costdownopp'),...ids('cheaper')]),tt=SB.b.read("lowers power on opponent's turn").map(x=>x.t),vague=OURTAGS.filter(o=>o.both).flatMap(o=>[o.say,o.name]);
    return {sums:sums.slice(0,5).join(),never:never.slice(0,8).join(),pick:pick.slice(0,5).join(),known:known.join(', '),first:first.length,off:off.slice(0,6).join(),told,wrong:wrong.slice(0,5).join(' | '),vague:[...OURTAGS.filter(o=>!o.side&&!o.both).map(o=>o.name),...['cost','power','returns to hand','discard','life'].flatMap(names).filter(n=>vague.includes(n))].join(),
      cost:cr.length===un.size&&cr.every(i=>un.has(i))&&names('cost reduction').join()==="Give opponent's Character −cost,Give cards in your hand −cost",typed:tt.length===1&&tt[0].k==='our'&&tt[0].at==='o'}});
  check('"cost reduction" asks which one: Give opponent\'s Character −cost, or Give cards in your hand −cost; left alone it finds both',V.cost);
  check('no effect you can pick leaves out whose cards it means',!V.vague,V.vague);
  check('every card of every effect works on your turn, on your opponent\'s, or both; none gets lost in the split',!V.sums,V.sums);
  check('every card the older, vaguer effects found is under one that says whose',!V.never,V.never);
  check('a card that lets you pick either side is under yours, your opponent\'s and "either side"',!V.pick,V.pick);check('22 cards read by hand are on the right turn',!V.known,V.known);
  check(`${V.first} cards that draw, with a single timing ([On Play], [Counter]…), are on that timing's turn`,V.first>60&&!V.off,V.first+' '+V.off);
  check(`with a turn picked, the number beside each of ${V.told} choices is still what tapping it gives`,V.told>60&&!V.wrong,V.wrong);check('"lowers power on opponent\'s turn" is understood when typed',V.typed);

  /* ---- exact game terms, one effect per line (Z, 2027-01-02) ---- */
  const G=await p.evaluate(()=>{const ids=v=>new Set(QS.run({all:1,terms:[{k:'our',v,op:'and'}]},null).map(c=>c.id)),names=q=>SB.b.suggest([],q,null).groups.flatMap(g=>g.items.filter(x=>x.t.k==='our').map(x=>TERMS.label(x.t,1))),own=OURTAGS.filter(o=>!o.both);
    const casual=own.filter(o=>/\b(?:searcher|hits|takes?|gets?|picks? up|puts?|under the deck|lowers?|raises?|costs you|stands?|cancels?|something you|right away|ready|pays?)\b/i.test(o.name)&&!/extra turn/.test(o.name)||!/^[A-Z[]/.test(o.name)||/\b(?:don(?!['’!])|k\.o\.|character|leader|stage|life)\b/.test(o.name)).map(o=>o.name);
    /* one that covers several is exactly the ones it names, added up */
    const sum=[];for(const [a,b] of [['removal',['ko','bounceopp','bottomopp','trashopp','tolifeopp']],['noko',['nokobattle','nokoeffect','noremove','save']]]){const A=ids(a),B=new Set(b.flatMap(v=>[...ids(v)]));if(A.size!==B.size||[...A].some(i=>!B.has(i)))sum.push(a+' '+A.size+'/'+B.size)}
    const old=[["lowers cost of opponent's characters",'costdownopp'],['raises your power','powerup'],['searcher','searcher'],['plays from trash','playtrash'],['k.o.s a character','ko'],['mill','mill'],['protects your own characters','noko']].filter(([q,v])=>{const r=SB.read(q);return r.length!==1||r[0].v!==v}).map(x=>x[0]);
    const spot=[['restleadown','OP04-081'],['restown','OP01-055'],['reststageown','EB02-009'],['restleadopp','OP16-039'],['donopp','OP04-021'],['donlossopp','OP02-085'],['freezedon','OP10-033'],['lifeflip','EB01-040'],['lifedown','EB01-052'],['lookplay','EB01-009'],['revealtop','OP08-049'],['nokobattle','OP03-079'],['nokoeffect','OP02-102'],['noremove','OP10-082'],['save','EB01-008'],['norestown','OP15-024'],['readylead','OP18-024'],['readystage','P-077'],['limitplay','EB05-021'],['limitlead','OP06-026'],['drawopp','OP07-090'],['playopp','OP13-119'],['stagedeckany','OP06-102'],['koall','OP01-094']].filter(([v,i])=>!ids(v).has(i)).map(x=>x.join(' '));
    const not=[['restown','OP04-081'],['nokobattle','OP02-102'],['nokoeffect','OP03-079'],['searcher','EB01-009'],['ready','OP18-024'],['selflimit','EB05-021']].filter(([v,i])=>ids(v).has(i)).map(x=>x.join(' '));
    return {casual:casual.join(' | '),sum:sum.join(),old:old.join(' | '),spot:spot.join(', '),not:not.join(', '),cost:names('cost').filter(n=>!/cost/.test(n)).join(' | '),n:own.length}});
  check(`all ${G.n} effects are named in the cards' own words, nothing casual`,!G.casual,G.casual);check('one that covers several effects is exactly the ones it names, added up',!G.sum,G.sum);
  check('typing "cost" only offers effects that say cost',!G.cost,G.cost);check('a plain word like cost, power, trash or don typed by itself is still just that word',await p.evaluate(()=>['cost','power','trash','hand','don','character','leader','stage','deck'].every(q=>SB.read(q).every(t=>t.k!=='our'))));check('the older names and short words (searcher, mill…) are still understood',!G.old,G.old);
  check('24 cards read by hand are each under their own exact effect',!G.spot,G.spot);check('and not under the one next to it (resting a Leader is not resting a Character)',!G.not,G.not);

  /* ---- the bar ---- */
  await p.evaluate(()=>nav.go('search'));await w();await fill('thrill');
  check('typing "thrill" drops down the type, the name and the card text',(await heads()).join()==='type,card name,in the card text'&&(await rows())[0]==='thriller bark pirates',(await heads()).join());
  const dark=await p.evaluate(()=>{const a=getComputedStyle(document.querySelector('.sb-drop button')).color,b=getComputedStyle(document.querySelector('.sb-drop')).backgroundColor,L=s=>{const v=s.match(/[\d.]+/g).map(Number).slice(0,3).map(x=>{if(!/color\(/.test(s))x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]},x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)});
  check('the drop-down is easy to read on a page',dark>4.5,dark.toFixed(1));
  const said=parseInt(await p.locator('.sb-drop button i').first().textContent());await p.locator('.sb-drop button').first().click();await w();
  check('tapping a suggestion makes a tag, closes the drop-down, keeps the keyboard up and finds the number it promised',(await tags()).join()==='thriller bark pirates'&&!await open_()&&(await foc())==='qs-q'&&(await n())===said,`${await n()} / ${said}`);
  await p.keyboard.press('Backspace');await w();check('backspace in the empty bar takes the last tag off',!(await tags()).length);
  await fill('straw hat blocker');await p.touchscreen.tap(380,20);await w();check('tapping anywhere else closes the drop-down and keeps your words',!await open_()&&(await p.inputValue(q))==='straw hat blocker');
  await p.click('.sb-x');await w();check('× empties the bar',(await p.inputValue(q))===''&&(await foc())==='qs-q');
  await fill('zorro');await p.click('[data-sbmeant]');await w();check('tapping "did you mean zoro" searches zoro',(await p.inputValue(q))==='zoro'&&(await n())>5);
  await p.keyboard.press('Escape');await p.reload();await w(300);check('refresh keeps what you typed',(await p.inputValue(q))==='zoro');
  await fill('');await fill('red blocker');await p.keyboard.press('Enter');await w();const before=await n();await p.click('.sb-adv');await w(250);
  check('advanced opens as a pop-up with the same tags in its bar',(await p.getAttribute('#app','data-pops'))==='filters'&&(await p.$$('.pop-layer .sc-tag')).length===2);
  await p.locator('.pop-layer '+q).fill('cost 4');await w();check('its bar has the same drop-down',await p.locator('.pop-layer .sb-drop').isVisible());await p.locator('.pop-layer .sb-drop button').first().click();await w();
  check('a tag added there joins the search under it',(await p.$$('.pop-layer .sc-tag')).length===3);await p.goBack();await w(250);check('and back keeps it',(await tags()).join()==='red,has blocker,cost 4'&&(await n())<before,(await tags()).join()+' '+await n()+' / '+before);

  /* the same choices, in every place with the bar */
  await p.evaluate(()=>nav.go('search',{}));await w();await fill('trash');const row=t=>p.locator('.sb-drop button',{hasText:t}).last(),want=parseInt(await row("Trash opponent's Life card").locator('i').textContent());
  check('typing trash on the search page shows the choices under their two headings',(await heads()).slice(0,2).join(' | ')==="effects on opponent's side | effects on your side");
  const look=await p.evaluate(()=>{const s=x=>getComputedStyle(document.querySelector('.sb-drop '+x)),h=s('.sb-h'),r=s('button[data-sbpick] span'),c=s('button[data-sbpick] i');return h.color!==r.color&&parseFloat(h.borderLeftWidth)>=3&&parseFloat(h.fontSize)>parseFloat(r.fontSize)&&+h.fontWeight>=800&&+r.fontWeight<600&&parseFloat(c.fontSize)<parseFloat(r.fontSize)});
  check('headings are bigger, in another color, with a bar beside them, and card counts are smaller than the effects',look);
  await fill('removal');check('"Remove opponent\'s Character" names every effect it covers, with commas',(await p.locator('.sb-drop small').first().textContent())==='K.O., return to hand, place at bottom of deck, trash, add to Life');await fill('trash');
  await row("Trash opponent's Life card").click();await w();check("tapping \"Trash opponent's Life card\" makes it a tag and finds the number it said",(await tags()).join()==="Trash opponent's Life card"&&(await n())===want&&want>5,`${await n()} / ${want}`);
  await p.reload();await w(300);check('refresh keeps it',(await tags()).join()==="Trash opponent's Life card");
  await p.click('.sb-adv');await w(250);await p.locator('.pop-layer '+q).fill('trash');await w();check('advanced has the same choices in its bar',(await rows()).includes('Trash cards from your hand'));await p.keyboard.press('Escape');await p.click('[data-flopen="does"]');await w();
  const adv=await p.$$eval('.pop-layer .th-in .fl-side',a=>a.map(x=>x.textContent)),subs=await p.$$eval('.pop-layer .th-in .fl-sub',a=>a.slice(0,5).map(x=>x.textContent));check('and lists them all under opponent\'s side, your side and either side',adv.join(' | ')==="effects on opponent's side | effects on your side | effects on either side, or both",adv.join(' | '));
  check('with small headings for each part of the game under those',subs.join(' | ')==='Character, Leader, Stage | Cost, power, Counter | Hand, deck, trash | Life | DON!!',subs.join(' | '));
  check('no filter in advanced runs off the side of the screen',await p.$$eval('.pop-layer .th-in .lb-pill',a=>a.length>90&&a.every(x=>x.getBoundingClientRect().right<=innerWidth-8&&x.scrollWidth<=x.clientWidth+1)));
  check('with the one you picked lit up',(await p.$$eval('.pop-layer .th-in .lb-pill.on',a=>a.map(x=>x.textContent).join()))==="Trash opponent's Life card");await p.goBack();await w(200);

  /* whose turn, by tapping */
  await p.evaluate(()=>nav.go('search',{}));await w();await fill('power');const pk=t=>p.locator('.sb-drop button[data-sbpick]',{hasText:t}).first(),rn=async t=>parseInt(await pk(t).locator('i').textContent()),any=await rn('Give your Leader or Character +power');
  await p.click('[data-sbturn="o"]');await w();const opp=await rn('Give your Leader or Character +power');
  check('tapping "opponent\'s turn" keeps the drop-down and the keyboard, and only counts effects that work then',opp>0&&opp<any&&await open_()&&(await foc())==='qs-q'&&(await p.getAttribute('[data-sbturn="o"]','aria-pressed'))==='true',`${opp} of ${any}`);
  await pk('Give your Leader or Character +power').click();await w();check('picking one says the turn on its tag and finds the number it said',(await tags()).join()==="Give your Leader or Character +power, on opponent's turn"&&(await n())===opp,`${await n()} / ${opp}`);
  await p.reload();await w(300);check('refresh keeps the turn',(await tags()).join()==="Give your Leader or Character +power, on opponent's turn");
  await fill('cost');check('the next search starts at any turn again',(await p.getAttribute('[data-sbturn=""]','aria-pressed'))==='true');
  await fill('trash on opponents turn');check('typing the turn lights up its button',(await p.getAttribute('[data-sbturn="o"]','aria-pressed'))==='true');
  await p.click('[data-sbturn="y"]');await w();check('and tapping another one takes those words out',(await p.inputValue(q))==='trash'&&(await p.getAttribute('[data-sbturn="y"]','aria-pressed'))==='true',await p.inputValue(q));
  await fill('straw hat');check('a search with no effects in it has no turn buttons',!(await p.$('[data-sbturn]')));await fill('');await p.keyboard.press('Escape');
  await p.click('.sb-adv');await w(250);await p.click('[data-flopen="does"]');await w();check('advanced shows the same turn',(await p.getAttribute('[data-flturn="o"]','aria-pressed'))==='true');
  await p.click('[data-flturn="y"]');await w();check('changing it there changes the tag',(await p.$$eval('.pop-layer .sc-tag',a=>a.map(x=>x.firstChild.textContent.trim()).join()))==='Give your Leader or Character +power, on your turn'&&(await p.$$('.pop-layer .th-in .lb-pill.on')).length===1);
  await p.goBack();await w(200);

  /* ---- which search opens where ---- */
  const opens=async(kind,id)=>{await p.evaluate(([k,i])=>{nav.go(k,{id:i});nav.pop('addcards',{id:i})},[kind,id]);await w(250);return (await p.textContent('.qs-tabs .chip.on')).trim()};
  const deck=await p.evaluate(()=>LIB.mkDeck('OP09-061').id);
  check('adding cards to a list opens on quick search, with full search one tap away',(await opens('list','l1'))==='quick search'&&!!(await p.$('[data-qsset=\'{"tab":"full"}\']'))&&!!(await p.$('.qs-tabs .sb-adv')));
  await fill('nami');await p.keyboard.press('Escape');await p.click('[data-qsset=\'{"tab":"full"}\']');await w();check('switching to full search keeps what you typed',(await p.inputValue('.pop-layer '+q))==='nami');
  check('adding cards to a deck opens on full search, with quick search one tap away',(await opens('deck',deck))==='full search'&&!!(await p.$('[data-qsset=\'{"tab":"quick"}\']')));

  /* ---- card types, sorting, sizes ---- */
  const per=()=>p.evaluate(()=>{const a=[...document.querySelectorAll('.pop-layer .gal > *')],t=a[0].getBoundingClientRect().top;return a.filter(x=>Math.abs(x.getBoundingClientRect().top-t)<2).length}),size=async g=>{await p.click(`.pop-layer [data-gal="${g}"]`);await w()};
  const all0=await n();check('adding to a deck shows every card its leader can hold right away, to browse',all0>100&&await p.evaluate(()=>{const q=history.state.pops[0].params;return QS.run(q,LIB.byId(q.id)).every(c=>LIB.fits('OP09-061',c.id)&&c.cat!=='Leader'&&E.legal(c))}));
  check('a deck opens as pictures, three across',await per()===3);await size('g2');const two=await per();await size('g4');const four=await per();check('the size buttons give two or four across',two===2&&four===4,two+' '+four);
  await size('glist');check('and a list, with every filter still there',!(await p.$('.pop-layer .qs-tile'))&&(await p.$$('.pop-layer .qs-row')).length>10&&!!(await p.$('.pop-layer .qs-dots'))&&!!(await p.$('.pop-layer [data-qsnum="power"]')));
  await size('g4');await p.reload();await w(300);check('refresh keeps the size you picked',await per()===4);await size('g3');
  await p.click('[data-qskinds]');await p.click('.qs-kmenu label:has([data-qskind="Event"])');await w();const ne=await n();
  check('unticking events leaves them out, and the menu stays open to pick more',ne>0&&ne<all0&&await p.isVisible('.qs-kmenu')&&/no events/.test(await p.textContent('[data-qskinds]'))&&await p.evaluate(()=>{const q=history.state.pops[0].params;return QS.run(q,LIB.byId(q.id)).every(c=>c.cat!=='Event')}));
  await p.locator('.pop-layer .pop-title').tap();await w();check('tapping elsewhere closes the card types menu and nothing else',!await p.isVisible('.qs-kmenu')&&(await p.getAttribute('#app','data-pops'))==='addcards');
  check('sorting is plain text above the cards, not one of the filters',await p.evaluate(()=>{const l=document.querySelector('.pop-layer .gal-line'),s=l.querySelector('#qs-sort'),f=document.querySelector('.pop-layer .qs-ctl');return !f.contains(s)&&/0, 0, 0, 0|transparent/.test(getComputedStyle(s).backgroundColor)&&l.getBoundingClientRect().top>f.getBoundingClientRect().bottom&&l.getBoundingClientRect().bottom<=document.querySelector('.pop-layer #qs-res').getBoundingClientRect().top+1}));
  await opens('list','l1');await fill('nami');await p.keyboard.press('Escape');check('adding to a list starts as a list, with the same filters and sizes on offer',(await p.$$('.pop-layer .qs-row')).length>5&&(await p.$$('.pop-layer [data-gal]')).length===4&&!!(await p.$('[data-qskinds]')));await opens('deck',deck);

  /* ---- nothing on top of the pictures ---- */
  await fill('straw hat');await p.keyboard.press('Escape');await p.click('[data-qsset=\'{"arts":1}\']');await w();
  const on=await p.evaluate(()=>[...document.querySelectorAll('.qs-tile')].slice(0,40).every(a=>{const i=a.querySelector('.ph').getBoundingClientRect(),b=a.querySelector('.lib-step').getBoundingClientRect();return b.top>=i.bottom-1}));
  check('the + sits under each picture, never on it',on&&(await p.$$('.qs-tile')).length>5);await p.click('[data-qsset=\'{"arts":0}\']');
  await p.evaluate(()=>nav.go('pickleader',{all:1,blk:1}));await w(250);
  const tg=await p.evaluate(()=>[...document.querySelectorAll('.pl-tile .stag')].slice(0,20).map(t=>{const a=t.getBoundingClientRect(),b=t.closest('.ph').getBoundingClientRect();return {top:(a.top-b.top)/b.height,bot:(a.bottom-b.top)/b.height,w:a.width/b.width,bg:getComputedStyle(t).backgroundColor}}));
  check('the rotated out tag is small, see-through and in the top part of the picture, clear of the cost, power, life and name',tg.length>3&&tg.every(t=>t.top>.1&&t.bot<.3&&t.w<.75&&/0?\.\d+\)$/.test(t.bg)),JSON.stringify(tg[0]));

  /* ---- pick a leader ---- */
  await p.evaluate(()=>nav.go('pickleader',{}));await w();await fill('luf');check('pick a leader has the same bar and only suggests leaders',(await p.locator('.sb-drop button i').allTextContents()).every(x=>/leader/.test(x))&&(await rows()).length>0);

  /* ---- cards locked to another leader ---- */
  const L=await p.evaluate(()=>{
    const ld=f=>E.CARDS.find(c=>c.cat==='Leader'&&f(c)),not=t=>ld(c=>!c.types.some(x=>x.includes(t))&&c.col.length===1),ty=t=>ld(c=>c.types.includes(t)),out=(id,l)=>LOCK.out(E.BY[id],l),part=(id,l)=>LOCK.part(E.BY[id],l),named=n=>ld(c=>c.name===n),wrong=[];
    const is=(what,id,l,o,pt)=>{if(!l||out(id,l)!==o||part(id,l)!==pt)wrong.push(id+' '+what)};
    /* everything needs that leader, "Then" included (official answer for OP04-033: "No, you cannot") */
    is('whole','OP04-033',not('Donquixote'),true,false);is('fits','OP04-033',ty('Donquixote Pirates'),false,false);is('names','EB03-060',named('Sakazuki'),true,false);is('cost before if','OP06-060',not('GERMA'),true,false);is('trigger repeats main','EB01-020',not('Supernovas'),true,false);
    is('if before the price','OP11-100',not('Merfolk'),true,false);is('choose one','ST11-003',not('FILM'),true,false);is('only its leader gains','OP17-008',not('Whitebeard'),true,false);
    /* one part does, the rest works */
    is('blocker','EB04-015',not('Fish-Man'),false,true);is('second effect','EB04-036',not('Foxy'),false,true);is('trigger works','OP02-066',not('Impel'),false,true);is('after then','OP02-013',not('Whitebeard'),false,true);is('one of two choices','OP14-069',not('Donquixote'),false,true);is('after then, main','OP16-039',not('Impel'),false,true);
    /* not locked: a character can take it, or it's about power, which changes */
    is('leader or character','EB04-050',not('SWORD'),false,false);is('power','OP15-004',not('x'),false,false);is('no text about it','OP01-016',not('x'),false,false);is('a drawback','ST15-001',not('Whitebeard'),false,true);
    const leads=E.CARDS.filter(c=>c.cat==='Leader'),orphans=[];let whole=0,missed=[];
    for(const c of E.CARDS)if(c.cat!=='Leader'){const r=LOCK.read(c);if(r.length&&r.every(e=>e.ask))whole++;for(const e of r){const a=e.ask||e.some;if(a&&!leads.some(l=>a.test(l)))orphans.push(c.id)}
      /* a second, blunter count: every "if your Leader is / has …" on a card must have been read */
      const t=(c.text+' '+c.trig).replace(/\([^)]*\)/g,'').replace(/’/g,"'"),k=(t.match(/if [^.:]*?your Leader(?:'s type includes| has the| is [\[m{])/gi)||[]).length;if(k>r.filter(e=>e.ask||e.some).length)missed.push(c.id)}
    return {wrong:wrong.join(' | '),orphans:orphans.join(),missed:missed.join(),whole}});
  check('18 known cards are read right: all of it locked, one part locked, or not locked',!L.wrong,L.wrong);check('every leader a card asks for exists',!L.orphans,L.orphans);
  check('no "if your leader…" on any card was skipped',!L.missed,L.missed);check('about 250 cards only work with certain leaders',L.whole>200&&L.whole<320,L.whole+'');
  await opens('deck',deck);await p.evaluate(()=>nav.update({q:'"if your leader"',terms:null,arts:0}));await w();const all=await n(),dead=(await p.$$('.qs-tile.locked')).length;
  const right=await p.evaluate(()=>[...document.querySelectorAll('.qs-tile')].every(r=>{const c=E.BY[r.querySelector('[data-qscard]').dataset.qscard];return r.classList.contains('locked')===LOCK.out(c,E.BY['OP09-061'])&&(!r.classList.contains('locked')||/only works with a leader/.test(r.textContent))}));
  check('in a deck, a card whose every effect needs another leader is faded and says which leader it needs',right&&dead>0,`${dead} of ${all}`);
  check('faded cards can still be added',!(await p.$eval('.qs-tile.locked [data-d="1"]',b=>b.disabled)));
  await p.keyboard.press('Escape');await p.click('.qs-fit');await w();check('"hide cards that can\'t work with your leader" takes just those out',!(await p.$('.qs-tile.locked'))&&(await n())<all&&(await p.isChecked('#qs-fit')));
  await p.reload();await w(300);check('refresh keeps it on',await p.isChecked('#qs-fit'));await p.click('.qs-fit');await w();check('tapping it again brings them back',(await n())===all);
  await opens('list','l1');check('lists have no leader, so they don\'t show it',!(await p.$('.qs-fit')));
  /* ---- leaders that limit their own deck ---- */
  for(const [L,rule,ok] of [['OP12-001','no cards that cost 5 or more',c=>c.cost<5],['OP13-079','no events that cost 2 or more',c=>c.cat!=='Event'||c.cost<2],['P-117','only East Blue cards',c=>c.types.includes('East Blue')],['ST37-001','only Alabasta cards',c=>c.types.includes('Alabasta')]]){
    const id=await p.evaluate(l=>LIB.mkDeck(l).id,L);await opens('deck',id);
    const r=await p.evaluate(([l,f])=>{const q=history.state.pops[0].params,t=LIB.byId(q.id),ok=eval(f),got=new Set(QS.run({...q,all:1},t).map(c=>c.id)),cols=E.BY[l].col,want=E.CARDS.filter(c=>c.cat!=='Leader'&&[...c.col].some(x=>cols.includes(x))&&ok(c));return {got:got.size,want:want.length,same:want.every(c=>got.has(c.id))}},[L,String(ok)]);
    check(`adding to a ${L} deck only offers what it may hold: ${rule}`,r.same&&r.got===r.want&&r.got>20,JSON.stringify(r))}
  const rd=await p.evaluate(()=>{const c=E.CARDS.find(c=>c.cat==='Character'&&c.col==='R'&&c.cost===5&&E.legal(c)),d=LIB.decks().find(d=>d.leader==='OP12-001');d.cards[c.id]=1;store.save();nav.go('deck',{id:d.id,chk:1});return c.name});await w();
  check('a deck that already holds one says so under "to fix"',(await p.textContent('.dk-issues')).includes(rd+": this Leader can't have cards with a cost of 5 or more"));
  await p.evaluate(()=>{const c=E.CARDS.find(c=>c.cat==='Character'&&c.col==='R'&&c.cost===6&&E.legal(c));nav.go('card',{id:c.id});nav.pop('addto',{id:c.id,tab:'deck'})});await w(200);
  check('"add to a deck" from a card folds that deck under "can\'t go in"',/can't go in · \d deck/.test(await p.textContent('.lib-other')),await p.textContent('.pop-layer').catch(()=>''));

  /* ---- the pop-up from tapping card text has the color dots ---- */
  await p.evaluate(()=>{nav.go('search',{});nav.pop('card',{id:'OP01-016'})});await w(250);
  const last='.pop-layer:last-child ';
  await p.locator(last+'.cw-text .tx').first().click();await w(250);
  const ft=()=>p.$$eval(last+'.sc-tile',a=>a.map(x=>E.BY[E.baseOf(x.dataset.scart)].col)),fn=async()=>parseInt((await p.textContent(last+'.lb-cnt')).replace(/,/g,''))||0,dot=k=>p.click(`${last}[data-qscol="${k}"]`);
  const fw=cols=>p.evaluate(cols=>{const q=history.state.pops.slice(-1)[0].params;return E.CARDS.filter(c=>TERMS.pass(q.terms,c)&&(!cols||[...cols].some(k=>c.col.includes(k)))).length},cols);
  const first=await p.evaluate(()=>{const l=document.querySelector('.pop-layer:last-child'),y=s=>l.querySelector(s).getBoundingClientRect().top;return y('.qs-dots')<y('.qs-ctl')&&y('.qs-ctl')<y('.sc-grid')}),n0=await fn();
  check('tapping card text opens its cards with the six color dots at the top, none picked',first&&(await p.$$(last+'.qs-dot')).length===6&&!(await p.$(last+'.qs-dot.on'))&&n0===await fw(''),n0+'');
  await dot('B');await w(200);const nb=await fn();check('tapping blue shows only the blue ones',nb>0&&nb<n0&&nb===await fw('B')&&(await ft()).every(c=>c.includes('B')),nb+' of '+n0);
  await dot('R');await w(200);check('tapping red too adds the red ones',await fn()===await fw('BR')&&await fn()>nb);
  await p.reload();await w(350);check('refresh keeps the colors you picked',(await p.$$(last+'.qs-dot.on')).length===2);
  await dot('B');await w();await dot('R');await w(200);check('tapping them again brings every card back',await fn()===n0);
  const none=await p.evaluate(()=>{const has=(t,k)=>E.CARDS.some(c=>c.types.includes(t)&&c.col.includes(k)),t=E.TYPES.find(t=>!has(t,'P')&&has(t,'R'));nav.update({terms:[{k:'type',v:t,op:'and'}]});return t});await w(200);
  const a0=await fn();await dot('P');await w(200);check('a color with no cards says so',!(await ft()).length&&!!(await p.$(last+'[data-sbfix]')),none);
  await p.click(last+'[data-sbfix]');await w(200);check('…and one tap shows all colors again',a0>0&&await fn()===a0,a0+'');
  await p.goBack();await w(250);check('back closes only that pop-up, back to the card you were reading',(await p.getAttribute('#app','data-pops'))==='card');

  /* ---- the price of the art you opened ---- */
  const pr=await p.evaluate(async()=>{await PRICES.load();const bad=[];let n=0;for(const c of E.CARDS)for(const v of c.ver){const q=PRICES.of(v[0]);if(!q||q.m==null||E.tcgPid(v[0])||!PRICES.all(c.id).some(x=>x[0]===q.pid))continue;n++;const s=artStrip(c,{id:c.id,v:v[0]});if(!s.pick||s.pick[0]!==q.pid)bad.push(v[0])}return {n,bad}});
  check('opening any art whose TCGplayer listing we know shows its own price, never a dash',pr.n>3000&&!pr.bad.length,pr.n+' looked at, wrong: '+pr.bad.slice(0,5)+' '+pr.bad.length);
  const ow=await p.evaluate(async()=>{const raw=await (await fetch(CONFIG.pricesUrl)).json(),n=Object.keys(raw.v).length,own=Object.keys(raw.v).filter(k=>PRICES.P.v[k][0]!==raw.v[k][0]),seen={},two=[];for(const k in PRICES.P.v){const q=PRICES.P.v[k][0];if(!raw.v[k]&&seen[q])two.push(k);seen[q]=k}return {more:Object.keys(PRICES.P.v).length-n,own,two}});
  check('over 400 promo arts get their price from the listing with the same picture, and none of the daily pairs change',ow.more>400&&!ow.own.length&&!ow.two.length,JSON.stringify(ow).slice(0,200));
  await p.evaluate(()=>nav.update({v:'OP01-016_p5'}));await w(250);check('Nami OP01-016 from the 2023 gift collection shows her own price',(await p.getAttribute('.cw-price a.px','href')).endsWith('/523775'));
  await p.evaluate(()=>nav.update({v:'OP01-016_p3'}));await w(250);check('an art nobody can tell apart from its look-alike keeps the dash',(await p.textContent('.cw-price .big'))==='—');
  await p.click('.cw-th[data-tcg="527619"] .ph');await w(200);await p.click('.cw-acts .btn:nth-child(2)');await w(250);const sub=await p.textContent('.pop-layer[data-pop-name=addto] .pop-head .sub');
  await p.locator('.pop-layer[data-pop-name=addto] .lib-row:not(.bb-want) [data-d="1"]').first().click();await w();check('a listing that isn\'t paired still goes into a list as exactly that printing',await p.evaluate(()=>LIB.byId('l1').cards['OP01-016~t527619'])===1&&/three captains/i.test(sub),sub);await p.goBack();await w(200);
  await p.evaluate(()=>nav.update({v:'OP01-016_p1',t:null}));await w(250);
  check('the alternate art of Nami OP01-016 has a price that opens its own listing, and is marked in the row',(await p.getAttribute('.cw-price a.px','href')).endsWith('/454536')&&(await p.$$eval('.cw-th.on',a=>a.map(x=>x.dataset.tcg).join()))==='454536'&&(await p.getAttribute('#cw-img','data-v'))==='OP01-016_p1');

  /* ---- easy to read whatever the pop-ups are made of ---- */
  const looks=[{look:'glass'},{look:'glass',clear:20},{look:'glass',tint:'#ffffff'},{look:'solid',tint:'#103e54'},{look:'photo'}],hard=[];let seen=0;
  const wear=t=>p.evaluate(t=>{const s=store.get();s.themes={cur:'tt',mine:[{...JSON.parse(JSON.stringify(THEME.READY[t.i])),ready:false,id:'tt',...t.l}]};store.save();THEME.apply()},t);
  const look_=async(what,i,l)=>{for(const x of await p.evaluate(()=>READABLE()))hard.push(`${await p.evaluate(i=>THEME.READY[i].name,i)} ${JSON.stringify(l)} ${what}: ${x}`);seen++};
  for(let i=0;i<6;i++)for(const l of looks){await wear({i,l});
    await p.evaluate(d=>{nav.go('deck',{id:d});nav.pop('addcards',{id:d,q:'"if your leader"',arts:0})},deck);await w(60);await look_('add to a deck',i,l);
    await p.click('[data-qskinds]');await w(40);await look_('card types',i,l);await p.keyboard.press('Escape');
    await p.locator(q).last().fill('');await p.locator(q).last().fill('life');await w(200);if(await open_())await look_('drop-down',i,l);else hard.push('the drop-down did not open');await p.keyboard.press('Escape');
    await p.evaluate(()=>{nav.go('list',{id:'l1'});nav.pop('addcards',{id:'l1',q:'nami'})});await w(60);await look_('add to a list',i,l);
    await p.evaluate(()=>{nav.go('search',{q:'red blocker'});nav.pop('filters',{})});await w(60);await look_('advanced',i,l);
    await p.evaluate(()=>nav.go('pickleader',{}));await w(60);await look_('pick a leader',i,l)}
  check('every word in the search pieces is easy to read in all six themes with glass, solid and picture pop-ups',seen===180&&!hard.length,seen+' looked at, '+hard.length+' hard: '+[...new Set(hard)].slice(0,12).join(' | '));
  check('nothing is wider than the screen',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
};
