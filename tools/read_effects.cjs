/* Reads every sentence on every card: what it does, to whose cards, and in the effect or the trigger. Our own tags ("plays from trash",
   "k.o.s a character"…) get their cards from here, so a card is found however it's worded.
     node tools/read_effects.cjs          writes src/lib/does_data.js and tools/needs-a-look.json
   tools/update_cards.py runs it whenever cards are added or changed. A sentence it can't place, or a card whose words suggest something
   search doesn't find it by, goes in needs-a-look.json, and the daily card job then ends red so a person hears about it.
   Looked at one and it's fine? Put "what: card" in tools/looked-at.json (or a new word in its "words").
   The reader was written in the thread "Choose what advanced search can find" (2027-01-01); it is not part of the page itself. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..'),src=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const KW='Blocker|Rush|Rush: Character|Banish|Double Attack|Unblockable|Trigger|Counter|On K\\.O\\.|On Play|When Attacking|Main|Activate: Main|Once Per Turn|End of Your Turn|On Your Opponent\'s Attack|On Block|Opponent\'s Turn|Your Turn|DON!! x\\d';
const isKW=new RegExp('^\\[(?:'+KW+')\\]$');
function mask(s){return (s||'').replace(/[−–－](?=\s*\d)/g,'-').replace(/’/g,"'").replace(/＜/g,'<').replace(/＞/g,'>')
  .replace(/\[[^\[\]]*\]/g,m=>isKW.test(m)?m:'N').replace(/\{[^}]*\}/g,'T').replace(/["“][^"”]*["”]/g,'Q').replace(/<[^<>]*>/g,'A')
  .replace(/\([^()]*\)/g,' ').replace(/K\.O\.'d/g,'KOd').replace(/(?<!On )K\.O\.(?!\])/g,'KO').replace(/\[(?:Once Per Turn|DON!! x\d)\]/g,' ').replace(/\s+/g,' ').trim()}
const WHEN=/(?:^|(?<=[.)\]\/•]\s?|- ))\[(On Play|Main|Activate: Main|When Attacking|On K\.O\.|Counter|Trigger|End of Your Turn|On Your Opponent's Attack|On Block|Opponent's Turn|Your Turn)\]/g;
function parts(t){ // → [{when, s, cost}]
  const m=mask(t),cuts=[...m.matchAll(WHEN)],out=[];const segs=[];let at=0,w=[];
  cuts.forEach((c,i)=>{const pre=m.slice(at,c.index);if(pre.trim()&&!/^[\/\s]*$/.test(pre)){segs.push([w,pre]);w=[c[1]]}else w=[...w,c[1]];at=c.index+c[0].length});segs.push([w,m.slice(at)]);
  segs.forEach(([w,s])=>s.split(/(?<=\.)\s+|•/).forEach(x=>{x=x.trim();if(!x)return;const i=x.indexOf(':');
    const ci=x.replace(/Activate: Main|Rush: Character/g,m=>m.replace(':','_')).indexOf(':');
    if(ci>0){out.push({w,s:x.slice(0,ci),cost:true},{w,s:x.slice(ci+1).trim()})}else out.push({w,s:x})}));
  return out}
const VB=/\b(?:KOd|KO's|KO|trash(?:es|ed)?|rest(?:s|ed)?|return(?:s|ed)?|place[sd]?|draw(?:s|n|ing)?|look|reveal(?:s|ed)?|add(?:s|ed)?|play(?:s|ed|ing)?|give[ns]?|gains?|set|cannot|deals?|negate[sd]?|chooses?|choosing|select(?:ed)?|activate[sd]?|takes?|swap|becomes?|change|shuffles?|win|reduced|removed|lose|losing|reorganize|turn(?= (?:up|all|\d+) )|can also|can attack|will not|make)\b/g;
/* A piece is cut again into steps: one step = one action word and what follows it up to the next action word.
   Each step gets its effect from the action word + its object + whose it is. Anything that gets no effect is reported. */
const SPLIT=new RegExp(VB.source,'gi');
const NOUNVERB=(s,i,w)=>{ // action words that are really nouns/adjectives here
  const b=s.slice(0,i),a=s.slice(i+w.length);if(w==='play'&&/On $/.test(b))return true;
  if(w==='trash')return !/^\s*$/.test(b)&& /(?:your|their|the|opponent's|owner's|hand or|deck or|or) $/i.test(b)&&!/(?:may|each|cards or) $/.test(b)&&!/^ (?:\d|this|up to|the rest|all|any)/.test(a);
  if(w==='rest')return /\bthe $/.test(b);
  if(w==='rested')return !/(?:is|are|becomes?|be|was) $/.test(b)||/becomes? $/.test(b);
  if(w==='revealed'||w==='selected')return /^ (?:card|Char)/.test(a);
  if(w==='place')return false;
  return false};
function steps(s){const v=[...s.matchAll(SPLIT)].filter(m=>!NOUNVERB(s,m.index,m[0].toLowerCase()));
  return v.map((m,i)=>({v:/^KO/.test(m[0])?m[0]:m[0].toLowerCase(),b:s.slice(i?v[i-1].index+v[i-1][0].length:0,m.index),o:s.slice(m.index+m[0].length,i+1<v.length?v[i+1].index:s.length),full:s,at:m.index}))}
/* text in front of the action inside the same sentence that makes it a condition ("when X is K.O.'d, …") */
function inIf(s,at){const b=s.slice(0,at);const ms=[...b.matchAll(/(?<!\[)\b(?:when|whenever|if|unless|instead of|the next time|during the turn in which|on the turn in which)\b/gi)];if(!ms.length)return false;const m=ms[ms.length-1],mid=b.slice(m.index);
  return !/,/.test(mid.replace(/(?:T|N|Q|A|red|green|blue)(?:, (?:or )?(?:T|N|Q|A|red|green|blue)\b)+/g,'X').replace(/, or when/,' or when'))?m[0].toLowerCase():false}
const size=o=>{const out=[];for(const m of o.matchAll(/(base )?(?:cost (?:of )?(\d+)(?: to (\d+))?( or (?:less|more))?|(?:(\d{4,5}) (base )?power|power of (\d+))( or (?:less|more))?)/g)){
  if(m[2])out.push({k:m[1]?'basecost':'cost',n:+m[2],m:m[4]?m[4].trim():'exact'});else out.push({k:m[1]||m[6]?'basepower':'power',n:+(m[5]||m[7]),m:m[8]?m[8].trim():'exact'})}
  if(/number of .*Life|total of your and your opponent's Life/.test(o))out.push({k:'life'});if(/rested Char|rested T|rested N/.test(o))out.push({k:'rested'});return out};
const LEFT=[];
function read(c){const out=[];
 [['e',c.text],['t',c.trig]].forEach(([w,t])=>{const ps=parts(t);let prevS=null,mem=null;
  let prevP='',nowP='';
  ps.forEach(p=>{
   prevP=nowP;nowP=p.s;
   const P=p.s,base={from:w,when:p.w,cost:p.cost||false,s:P};
   const add=(id,whose,o='',more={})=>out.push({id,whose,size:size(o),...base,...more});
   if(/DON!! -\d/.test(P))add('donback','you',P,{cost:true});
   if(/^.*[➀-➉①-⑨]/.test(P))add('donrestcost','you');
   if(/Activate this card's \[([^\]]+)\] effect/.test(P))add('same','you','',{same:P.match(/\[(.*?)\]/)[1]});
   if(/the cost (?:of playing|will be)|The cost of playing/.test(P))add('cheaper','you',P);
   if(/would be (?:KOd|removed|rested)/.test(P)&&/instead/.test(P))add('save',/your opponent's (?:Char|T)[^,]* would/.test(P)?'opp':'you',P);
   if(/none of the selected Characters can attack/.test(P))add('cantattack','opp');
   if(/chooses \d+ cards? from their hand and trashes it|unless your opponent trashes \d+ cards? from their hand/.test(P))add('discard','opp');
   if(/from your hand; trash that card/.test(P))add('discard','you');
   if(/choose one/i.test(P))add('chooseone','you');
   if(/\byou cannot (?:play|add|set|attack)/i.test(P))add('selflimit','you');
   if(/all Characters with a cost of \d+ or \d+ cannot attack/.test(P))add('cantattack','either');
   if(/leave the field.*instead/.test(P))add('save','you');
   if(/(?:select|choose) (?:up to \d+ of )?your opponent's Characters? with a cost of \d+ or less instead/.test(P))add('ko','opp',P.replace(/^If[^,]*,/,''));
   if(/^Reveal up to \d+ N from your deck and add|Reveal \d+ card from the top of your deck and add/i.test(P))add('search','you');
   const all=steps(P);let prev=mem;
   all.forEach((x,i)=>{
    const f=inIf(P,x.at);if(f){prev={id:'_if',v:x.v,o:x.o};return}
    let b=x.b,o=x.o,v=x.v,full=b+v+o;
    const opp=/(?:opponent|opponent may|opponent must|owner|they)\s*$/.test(b)&&!/your opponent's\s*$/.test(b)||(prev&&prev.opp&&/^(?:,|\s)*(?:and|then)?\s*$/.test(b+'')&&!/^(?:Then)/.test(b)&&/s$/.test(v));
    const got=[];const g=(id,whose,obj=o,more={})=>{got.push(id);add(id,whose,obj,more)};
    /* what is being acted on: words after the action, or before it for "X gains / cannot / will not" */
    const obj=o, subj=b;
    const isCh=/Character|^ N|^ it\b/.test(o);
    const W=s=>{s=s.replace(/you battled with.*$/,'').replace(/,? and (?:you may|this Character|your Leader|your opponent)\s*$/,'').replace(/, and if it.*$/,'').replace(/other than (?:this (?:Character|card)|N)/g,'').replace(/(?:until|during|at) .*$/,'').replace(/\bby .*$/,'').replace(/cannot be.*$/,'').replace(/the owner's.*$/,'').replace(/your hand.*$/,'').replace(/or the bottom of their.*$/,'').replace(/(?:equal to|less than|the number of).*$/,'');
      const m=[...s.matchAll(/opponent's|\btheir\b|\b(?:your|this|you)\b|\b(?:that|selected|it)\b/gi)].pop();if(!m)return 'either';const q=m[0].toLowerCase();
      return /opponent's|their/.test(q)?'opp':/your|this|you/.test(q)?'you':prev&&prev.whose||'either'};
    const groups=s=>s.split(/(?:,| and| or)(?= up to| your opponent's| \d)/);
    switch(v){
    case 'KO':if(/, or $/.test(o))o=x.o;
      if(/^ or ?$/.test(o)){g('ko',W(all[i+1]?all[i+1].o:''),all[i+1].o);break}
      if(/^ (?:it|the opponent's Character you battled)/.test(o)){g('ko',/you battled/.test(o)?'opp':prev&&prev.whose&&prev.whose!=='?'?prev.whose:/of your opponent's/.test(t)?'opp':'?');break}
      groups(o).forEach(q=>{if(/Stage/.test(q)&&!/Character/.test(q))g('koStage',W(q),q);else if(/Character|N/.test(q))g('ko',/Characters?\b/.test(q)?W(q):W(q),q)});break;
    case "KO's":break;
    case 'KOd':if(/for every/.test(b)){got.push('ok');break}if(/^none of|none of (?:your|the)/i.test(P)&&/can be $/.test(b)){g('safe','you',o,{why:o});break}if(/would be $|cannot be $/.test(b)||/cannot be(?: removed[^.]*| rested[^.]*)? (?:or )?(?:be )?$/.test(P.slice(0,x.at)))g('safe',W(P.slice(0,x.at)),o,{why:o});break;
    case 'removed':case 'negated':if(v==='negated'&&/is |are |effects $/.test(b)){g('negate',/opponent's/.test(b)?'opp':'you');break}if(/cannot be $/.test(P.slice(0,x.at)))g('safe',W(P.slice(0,x.at)),o,{why:v+o});break;
    case 'trash':case 'trashes':case 'trashed':
      if(v==='trashed'&&/for every card|number of cards /.test(b)){got.push('ok');break}if(/^ card from your trash/.test(o)||/hand or $|deck or $/.test(b)&&/^\.?\s*$/.test(o)){got.push('ok');break}
      if(/ (?:the rest|that card|it)\b/.test(o)&&prev){g(/the rest/.test(o)?'mill':'trashThat','you');break}
      if(/Life/.test(o)){if(/your and your opponent's|each of/.test(o)){g('lifeTrash','opp');g('lifeTrash','you')}else g('lifeTrash',opp||/opponent's|their/.test(o)?'opp':'you');break}
      if(/top of your deck/.test(o)){g('mill','you');break}
      if(/hands?/.test(o)&&!/^ \d+ of your/.test(o)||/^ \d+ cards?(?: with a)?/.test(o)||/ same number|any number of/.test(o)){if(/until you each/.test(o)){g('discard','you');g('discard','opp')}else g('discard',opp||/opponent's hand|their hand/.test(o)?'opp':'you',o);break}
      if(/^ up to \d+ cards?\.?/.test(o)&&/Look/.test(P)){g('mill','you');break}if(/up to \d+ cards?/.test(o)&&prev&&/look|reveal/.test(prev.v)){g('mill','you');break}
      if(/Stage/.test(o)&&!/Char/.test(o)){g('trashStage',W(o));break}
      if(/Character|this card|N/.test(o)){g('trashChar',W(o),o);break}
      break;
    case 'rest':case 'rests':case 'rested':
      if(/^ (?:it|them)\b/.test(o)){got.push('ok');break}
      if(/DON!!/.test(o)){if(/Character/.test(o))g(W(o)==='you'?'restOwn':'rest',W(o),o);if(/^[^.]*Characters?[^.]*(?:with a DON|DON!! cards? given|that has)/.test(o)&&!/DON!! cards? or/.test(o))break;g(opp||/opponent's/.test(o)?'donlock':'restDon',opp||/opponent's/.test(o)?'opp':'you');break}
      if(/cannot be $/.test(b)||/cannot be $/.test(P.slice(0,x.at))){g(/opponent's (?:Character|rested|Leader|T)|opponent cannot/.test(P.slice(0,x.at))||/that Character|selected/.test(P.slice(0,x.at))?'cantrest':'safe',W(P.slice(0,x.at)),o,{why:'rest'});break}
      if(/opponent's/.test(o)){g('rest','opp',o);break}
      if(/\b(?:your|this)\b/.test(o)||/^ \d+ of/.test(o)){g('restOwn','you',o);break}
      if(/^ up to/.test(o)){g('rest',W(o),o);break}
      break;
    case 'return':case 'returns':case 'returned':
      if(/^ to your deck/.test(o)){got.push('ok');break}if(/DON!!/.test(o)||/total of your currently/.test(o)){if(/given/.test(all[i+1]?all[i+1].v:'')){g('donmove','you');break}g(opp?'donloss':'donback',opp?'opp':'you');break}
      if(v==='returned'&&/^ Char/.test(o)){got.push('ok');break}if(/Stage/.test(o)){g('bottomStage',W(o));break}if(/bottom of/.test(o)&&/Character/.test(o)&&!/hand/.test(o)){g('bottom',W(o),o);break}if(/hand or the bottom/.test(o))g('bottom',W(o),o);if(/trash/.test(o)){g('recycle','you');break}
      if(/^ all cards in your hand/.test(o)){g('handdeck','you');break}if(/hand to their deck/.test(o)||/all cards in their hand/.test(o)){g('handdeck','opp');break}
      if(/owner's hand/.test(o)||/Character/.test(o)){g('bounce',opp||/opponent chooses/.test(P)?'opp':/^ (?:it|to the)/.test(o)?(prev&&prev.whose||'opp'):W(o.replace(/to the owner's hand.*$/,'')),o);break}
      if(/^ them to the top or bottom/.test(o)){got.push('ok');break}
      break;
    case 'place':case 'places':case 'placed':
      if(/rest |them |^ it at the top or bottom of (?:the|your) |revealed card|back in|^ it at the top or bottom/.test(o)&&!/their deck/.test(o)){got.push('ok');break}
      if(v==='placed'){got.push('ok');break}if(/opponent's Characters.*Life cards/.test(o)){g('tolife','opp',o);break}if(/Life area at the bottom/.test(o)){g('lifeTrash','opp');break}
      if(/from (?:your|their|your opponent's) trash/.test(o)){g(opp||/opponent's|their/.test(o)?'trashdeck':'recycle',opp||/opponent's|their/.test(o)?'opp':'you');if(/this Character/.test(o))g('bottom','you');break}
      if(/hand/.test(o)){g('handdeck',opp||/their/.test(o)?'opp':'you');if(/this card/.test(o))got.push('ok');break}
      if(/Stage/.test(o)&&!/Char/.test(o)){g('bottomStage',W(o));break}
      if(/^ it at the bottom of/.test(o)){g('bottom',prev&&prev.whose||'opp');break}
      if(/Character|N/.test(o)){g('bottom',opp?'opp':/bottom of your deck/.test(o)?'you':W(o.replace(/owner's/,'')),o);break}
      if(/^ \d+ (?:card )?at the top of your deck/.test(o)){got.push('ok');break}
      
      break;
    case 'draw':case 'draws':case 'drawn':case 'drawing':g('draw',opp?'opp':'you');break;
    case 'look':if(/Life/.test(o))g('lifelook',/your or your opponent's/.test(o)?'either':/opponent's/.test(o)?'opp':'you');else g(false||/add (?:it|them|up to|this)|to your hand/.test(P.slice(x.at))?'search':all.some(y=>y.at>x.at&&y.v==='play')?'lookplay':'peek','you');break;
    case 'reveal':case 'reveals':case 'revealed':if(/opponent's deck/.test(o))g('peekopp','opp');else if(/from the top of your deck/.test(o))g('revealtop','you');else if(opp)g('handlook','opp');else if(/hand/.test(o)||p.cost)g('revealhand','you');else got.push('ok');break;
    case 'add':case 'adds':if(/cannot $/.test(P.slice(0,x.at))){got.push('ok');break}
      if(/DON!!/.test(o)){g('donadd',opp?'opp':'you');break}
      if(/Characters?\b.*Life/.test(o)&&/of your (?:opponent's )?(?:T |or |type )*Char|^ up to \d+ Character with/.test(o)&&!/from your/.test(o)){g('tolife',/of your opponent's/.test(o)?'opp':/of your/.test(o)?'you':'either',o);break}
      if(/Life (?:cards|area) to (?:your|the owner's|their) hand/.test(o)){const q=opp||/opponent's/.test(o);g('lifetake',q?'opp':'you');break}
      if(/to the top(?: or bottom)? of your Life/.test(o)||/hand or $/.test(o)&&/to the top of your Life/.test(P)){g('lifegain','you',o);break}
      if(/from your trash to your hand/.test(o)||/trash/.test(P)&&/to your hand/.test(o)&&/from your trash/.test(P.slice(0,x.at+60))){g('recover','you',o);break}
      if(/^ this (?:card|Character card) to your hand/.test(o)){g('recoverself','you');break}
      if(/to your hand/.test(o)){got.push('ok');if(!out.some(y=>/search|lifelook|reveal/.test(y.id)))g('addtohand?','you');break}
      if(/^ up to \d+ card with a/.test(o)){g(/Life/.test(P.slice(x.at))?'lifegain':'addtohand?','you');break}
      break;
    case 'added':got.push('ok');break;
    case 'play':case 'plays':case 'played':case 'playing':
      if(/opponent$|opponent $/.test(b)||opp){g('oppplays','opp');break}
      if(/cannot $/.test(P.slice(0,x.at))){got.push('ok');break}
      if(v==='played'||v==='playing'){got.push('ok');break}
      if(/^ this (?:card|Character card)/.test(o)){g('playself','you');if(/from your trash/.test(o))g('play_trash','you');break}
      if(/^ cards|^ any Char/.test(o)){got.push('ok');break}
      {const ot=o+(all.slice(i+1).map(y=>y.v+y.o).join(' '));const src=/from your (\w+)(?: or (\w+))?/.exec(o)||/from your (\w+)(?: or (\w+))?/.exec(ot);const rel=src?src.slice(1).filter(y=>/^(?:hand|trash|deck)$/.test(y||'')):[];
      const lk=prev&&/search|look|reveal/.test(prev.id)||/^ (?:that|it)\b|other card/.test(o)||out.some(y=>/search|look|revealtop|peek/.test(y.id)&&y.from===w);
      if(!rel.length&&/from your trash/.test(P.slice(0,x.at)+all.slice(0,i).map(y=>y.o).join(' ')))rel.push('trash');if(!rel.length&&/^ \d+ card and|other card rested/.test(o)&&/from your trash/.test(t))rel.push('trash');if(!rel.length&&/from your hand/.test(P.slice(0,x.at)))rel.push('hand');if(!rel.length&&/Life/.test(P+(prevP||''))&&!/your deck/.test(P+(prevP||'')))rel.push('life');if(!rel.length)rel.push(lk?'deck':'?');rel.forEach(y=>g('play_'+y,'you',o))}break;
    case 'give':case 'gives':case 'given':
      if(v==='given'){if(/ to |cannot be/.test(o+b)&&!/DON!! cards?\s*$/.test(b)){got.push('ok')}else got.push('ok');break}
      if(/-\d+ cost/.test(o)){if(/in your hand/.test(o))g('cheaper','you',o);else g('costdown',W(o.replace(/your opponent's next/,'')),o);break}
      if(/-\d+ power/.test(o)){if(/opponent's/.test(o.replace(/opponent's next/,''))||/Select up to \d+ of your opponent's/.test(P))g('powerdown','opp',o);else if(/^ up to \d+ Character/.test(o))g('powerdown','either',o);else if(/that Character|that card/.test(o))g('powerdown',prev&&prev.whose||'you');else if(/your|this/.test(o))g('powerdown','you',o);else g('powerdown','either',o);break}
      if(/currently/.test(o)){g('dongive','you');break}
      if(/\+\d+ power/.test(o)){g('powerup',/^ up to \d+ Character/.test(o)?'either':W(o.replace(/opponent's next/,'')),o);break}
      if(/\+\d+ cost/.test(o)){g('costup',W(o.replace(/opponent's next/,'')),o);break}
      if(/DON!!/.test(o)){g(/opponent's/.test(o)?'dongiveopp':'dongive',/opponent's/.test(o)?'opp':'you');break}
      break;
    case 'gain':case 'gains':{
      const sb=b.split(/ and (?=this|your|that|up to)|, (?=this|your|up to)/i).pop();
      const who2=/all of your opponent's|of your opponent's (?:Ch|Le|T)/.test(sb.replace(/\b(?:than|as) .*/,''))&&!/\b(?:this|your) (?:Ch|Le|N|T)/i.test(sb)?'opp':/^\s*up to \d+ Character\b/i.test(sb)?'either':'you';
      if(/\+\d+ power/.test(o))g('powerup',who2,b);if(/\+\d+ cost/.test(o))g('costup',who2,b);
      for(const m of o.matchAll(/\[(Rush: Character|Rush|Blocker|Double Attack|Banish|Unblockable)\]/g))g('kw_'+m[1],who2,b,{self:/this (?:Character|Leader|card)|^ and /.test(b)});
      if(/\[(?:On Play|When|On K|Trigger|Act)/.test(o)||/effect/.test(o))g('kw_other',who2);break}
    case 'set':if(/the cost of up to/.test(o)){g('costdown',W(o),o);break}if(/the power of up to/.test(o)){g('powerdown',W(o),o);break}if(/DON!! cards?/.test(o)&&/active/.test(o)){g('donready','you');if(/Character|Leader/.test(o.split(/\bas active/)[0].replace(/DON!! cards? given to.*$/,'')))g('ready','you');break}
      if(/^ (?:it|them) as active/.test(o)){if(prev&&prev.id==='donadd')got.push('ok');else g('ready',prev&&prev.whose||'you');break}
      if(/active/.test(o)){g('ready',W(o),o);break}if(/base power/.test(o)){g('basepower',W(o));break}break;
    case 'cannot':{const pb=b+'';const w3=/opponent(?:'s)?\b/.test(pb)?'opp':/your|this/i.test(pb)?'you':prev&&prev.whose||'either';
      if(/^ attack/.test(o)){g(w3==='you'?'selflimit':'cantattack',w3,b);break}
      if(/^ activate|^ $/.test(o)){got.push('ok');break}if(/^ be $/.test(o)){got.push('ok');break}
      if(/be blocked/.test(o)){g('kw_Unblockable',w3);break}
      got.push('ok');break}
    case 'activate':if(/cannot $/.test(P.slice(0,x.at))){if(/Blocker/.test(o))g('noblock','opp',o);else if(/Event/.test(o))g('noevent',/opponent/.test(P.slice(0,x.at))?'opp':'you');else got.push('ok');break}g('useeffect','you');break;
    case 'activated':case 'activates':got.push('ok');break;
    case 'negate':g('negate',W(o),o);break;
    case 'will not':if(/become active/.test(o+(all[i+1]?all[i+1].v+all[i+1].o:'')))g('freeze',/opponent/.test(b)?'opp':/this|your/.test(b)?'you':prev&&prev.whose||'opp',b);else if(/active/.test(o))g('freeze',/opponent's/.test(b)?'opp':prev&&prev.whose||'opp',b);break;
    case 'become':case 'becomes':if(/ cards\./.test(o)){got.push('ok');break}if(/^ active/.test(o)){if(/do not $/.test(b))g('freeze','either',b);else got.push('ok');break}if(/rested/.test(o)){got.push('ok');break}
      if(/base power|power/.test(P.slice(0,x.at)))g('basepower',/opponent's (?:Ch|L)/.test(b)?'opp':'you',o);else if(/cost/.test(P.slice(0,x.at)))g('basecost',/opponent's (?:Ch|L)/.test(b)?'opp':'you',o);break;
    case 'reduced':got.push('ok');break;
    case 'choose':case 'chooses':case 'select':case 'selected':case 'choosing':g('_choose',W(o),o);break;
    case 'can also':case 'can attack':g(/active/.test(o)?'hitactive':/turn/.test(o)?'kw_Rush: Character':'other','you');break;
    case 'turn':case 'turn ':g('lifeflip',/opponent/.test(o)?'opp':'you');break;
    case 'deal':case 'deals':if(/damage/.test(o))g('damage','opp');break;
    case 'take':if(/extra turn/.test(o))g('extraturn','you');else if(/damage/.test(o))g('damageself','you');break;
    case 'shuffle':case 'shuffles':got.push('ok');break;
    case 'swap':g('basepower',W(o));break;case 'win':g('win','you');break;case 'lose':g('other','you');break;case 'losing':got.push('ok');break;
    case 'change':g('redirect','you');break;case 'make':g('redirect','you');break;case 'reorganize':got.push('ok');break;
    }
    if(!got.length)LEFT.push([c.id,(p.cost?'COST ':'')+x.v+x.o,P]);
    const last=out[out.length-1];prev={id:last?last.id:'',v:x.v,o:x.o,whose:last&&last.s===P?last.whose:prev&&prev.whose,opp};mem=prev;
   })})});
 return out}

/* our tag → what the reader calls it; whose: 'o' your opponent's cards (or anyone's), 'y' yours (or anyone's), 'own' only yours (or anyone's, your pick),
   'them' only your opponent's (or anyone's, your pick), 'pick' a card on either side, you choose, 'both' both sides at once, '' all the same;
   and, for a few, one more thing that has to be true */
/* "cannot be K.O.'d…", not "cannot be removed" or "cannot be rested" */
const KOD=x=>!/^(?:removed|rest)/.test(x.why);
/* what gets rested: c a character, l your leader, s a stage; "2 of your cards" can be any of them */
const restWhat=(x,c)=>{const o=(x.s.match(/\brests? (?!instead)(.*)$/i)||['',''])[1].replace(/ and (?:place|trash|turn|return|give|add|draw|play) .*$/,'').replace(/Leader N/g,'Leader'),any=/\d (?:of your )?cards/.test(o);
  return {c:any||/Char|\bN\b/.test(o)||/this card/.test(o)&&c.cat==='Character',l:any||/Leader/.test(o),s:any||/Stage/.test(o)||/this card/.test(o)&&c.cat==='Stage'}};
const TAGS={
  draw:[['draw'],'y'],searcher:[['search'],''],lookplay:[['lookplay'],''],revealtop:[['revealtop'],''],removal:[['ko','bounce','bottom','trashChar','tolife'],'o'],ko:[['ko'],'o'],
  rest:[['rest'],'o',x=>/Char|opponent's cards/.test(x.s)],restleadopp:[['rest'],'o',x=>/opponent's (?:cards|Leader)/.test(x.s)],bounce:[['bounce'],''],costdown:[['costdown','cheaper'],''],powerup:[['powerup'],''],powerdown:[['powerdown'],''],
  ramp:[['donadd'],'y'],donminus:[['donback'],'y'],playhand:[['play_hand'],''],playtrash:[['play_trash'],''],discard:[['discard'],''],mill:[['mill'],''],
  life:[['lifeTrash','lifetake','lifegain','lifelook','lifeflip','tolife','damage'],''],noko:[['safe','save'],'y'],save:[['save'],'y'],norestown:[['safe'],'y',x=>/cannot be (?:K\.?O\.?'?d or )?rested/.test(x.s)],nokobattle:[['safe'],'y',x=>KOD(x)&&!/by [^.]*effects?\b/.test(x.why)],nokoeffect:[['safe'],'y',x=>KOD(x)&&!/in battle/.test(x.why)],noremove:[['safe'],'y',x=>/^removed/.test(x.why)],unblock:[['kw_Unblockable'],'y'],
  trashopp:[['trashChar'],'o'],trashown:[['trashChar'],'own'],koown:[['ko'],'own'],bounceopp:[['bounce'],'o'],bounceown:[['bounce'],'own'],bottomopp:[['bottom'],'o'],bottomown:[['bottom'],'own'],
  tolifeopp:[['tolife'],'o'],costdownopp:[['costdown'],'o'],cheaper:[['cheaper'],'y'],powerdownopp:[['powerdown'],'o'],powerdownown:[['powerdown'],'own'],costup:[['costup'],'y'],basepower:[['basepower'],'own'],basepoweropp:[['basepower'],'them'],
  freeze:[['freeze'],'o',x=>!/^(?!.*Char).*(?:DON|Leader)/.test(x.s)],freezelead:[['freeze'],'o',x=>/rested Leader/.test(x.s)],freezedon:[['freeze'],'o',x=>/DON!! cards? will not|or DON!! cards/.test(x.s)],noattack:[['cantattack'],'o'],norest:[['cantrest'],'o'],noblock:[['noblock'],'o'],negate:[['negate'],'o'],restown:[['restOwn'],'own',(x,c)=>restWhat(x,c).c],restleadown:[['restOwn'],'own',(x,c)=>restWhat(x,c).l],reststageown:[['restOwn'],'own',(x,c)=>restWhat(x,c).s],
  discardopp:[['discard'],'them'],discardown:[['discard'],'own'],handdeckopp:[['handdeck'],'them'],handdeckown:[['handdeck'],'own'],trashdeckopp:[['trashdeck'],'them'],drawopp:[['draw'],'them'],donaddopp:[['donadd'],'them'],playopp:[['oppplays'],'them'],selflimit:[['selflimit'],'y',x=>/this (?:Character|Leader) cannot attack/i.test(x.s)],limitplay:[['selflimit'],'y',x=>/you cannot play/.test(x.s)],limitlife:[['selflimit'],'y',x=>/cannot add Life/.test(x.s)],limitlead:[['selflimit'],'y',x=>/you cannot attack/.test(x.s)],limitdon:[['selflimit'],'y',x=>/cannot set DON/.test(x.s)],recycle:[['recycle'],'own'],lookopp:[['handlook'],'them'],lookdeckopp:[['peekopp'],'them'],
  lifetrashopp:[['lifeTrash'],'them'],lifetrashown:[['lifeTrash'],'own'],lifehandopp:[['lifetake'],'them'],lifehandown:[['lifetake'],'own'],damage:[['damage'],'them'],lifegain:[['lifegain','tolife'],'y'],tolifeown:[['tolife'],'own'],restdonown:[['restDon','donrestcost'],'own'],playlife:[['play_life'],'y'],lifelook:[['lifelook'],'own'],lifelookopp:[['lifelook'],'them'],
  donopp:[['donlock','rest'],'them',x=>x.id==='donlock'||/opponent's cards/.test(x.s)],donlossopp:[['donloss'],'them'],dongiveopp:[['dongiveopp'],'them'],donready:[['donready'],'y'],dongive:[['dongive'],'y'],
  stageopp:[['koStage'],'o',x=>!x.cost],stageown:[['trashStage'],'own'],kostageown:[['koStage'],'own'],stagedeckown:[['bottomStage'],'own',x=>/bottom/.test(x.s)],playdeck:[['play_deck'],'y'],playself:[['playself'],'y',x=>x.from==='t'||x.when.includes('Trigger')],recover:[['recover','recoverself'],'y'],useevent:[['useeffect'],'y',x=>/activate (?:up to|the \[Main\] effect of)/i.test(x.s)],win:[['win'],'y'],extraturn:[['extraturn'],'y'],lifeflip:[['lifeflip'],'own',x=>/face-up/.test(x.s)],lifedown:[['lifeflip'],'own',x=>/face-down/.test(x.s)],
  hitactive:[['hitactive'],'y'],ready:[['ready'],'y',x=>/Char|set [^.]*(?:N|type) cards/i.test(x.s)],readylead:[['ready'],'y',x=>/set [^.]*Leader|set [^.]*type cards/i.test(x.s)],readystage:[['ready'],'y',x=>/Stages? as active/.test(x.s)],peek:[['peek'],'own'],redirect:[['redirect'],'y'],
  chooseone:[['chooseone'],''],koany:[['ko'],'pick'],bounceany:[['bounce'],'pick'],bottomany:[['bottom'],'pick'],tolifeany:[['tolife'],'pick'],lifelookany:[['lifelook'],'pick'],stageany:[['koStage','bottomStage'],'pick',x=>!/bottom/.test(x.s)],stagedeckany:[['bottomStage'],'pick',x=>/bottom/.test(x.s)],powerany:[['powerup','powerdown'],'pick'],
  koall:[['ko'],'both'],restall:[['rest'],'both'],bottomall:[['bottom'],'both'],trashall:[['trashChar'],'both'],freezeall:[['freeze'],'both'],noattackall:[['cantattack'],'both'],discardall:[['discard'],'both'],lifetrashall:[['lifeTrash'],'both'],
};
/* "K.O. all Characters", "each of your and your opponent's Life cards": both sides, no choosing */
const BOTH=x=>x.whose==='either'&&/\ball (?:rested )?Characters/.test(x.s)||/your and your opponent's Life|you each|your and your opponent's Refresh/.test(x.s);
/* whose turn it works on: 'y' yours, 'o' your opponent's, 'yo' either.
   The words in front say it ([On Play] is yours, [Counter] and [Trigger] are your opponent's); [On K.O.] and effects that are always on can be either.
   Something that lasts "until the end of your opponent's next turn" works on both. */
const YOURS=/^(?:On Play|Activate: Main|Main|When Attacking|End of Your Turn|Your Turn)$/,THEIRS=/^(?:Counter|On Your Opponent's Attack|On Block|Opponent's Turn|Trigger)$/;
const LASTS=/^(?:powerup|powerdown|costup|costdown|cantattack|cantrest|safe|basepower|negate|noblock|kw_.*)$/;
function turnOf(x,c){if(x.id==='cheaper'||x.from==='e'&&/^(?:hitactive|kw_Unblockable)$/.test(x.id))return 'y';const s=x.s;let t;
  /* "This effect can be activated when your opponent attacks. Give…": the sentence before says when */
  const all=x.when.length||x.from==='t'?'':mask(c.text),i=all.indexOf(s),before=i>0?all.slice(0,i).trim().split(/(?<=\.)\s+/).pop():'',cue=(/can be activated (?:when|at)|^When/.test(before)&&/^(?:If (?:that|you)|Give|Then|This|You|Draw|Up to)/.test(s)?before+' ':'')+s;
  if(x.from==='t')t='o';
  else if(x.when.includes('Your Turn')!==x.when.includes("Opponent's Turn"))t=x.when.includes('Your Turn')?'y':'o';
  else if(x.when.length)t=[...new Set(x.when.map(w=>YOURS.test(w)?'y':THEIRS.test(w)?'o':'yo').join(''))].sort().reverse().join('');
  else t=/\b(?:on|during) your opponent's turn|when your opponent(?:'s Character)? attacks|your opponent cannot attack/i.test(cue)||/if it is your opponent's turn/.test(s)&&x.id==='powerup'?'o'
    :/\b(?:at the start of your turn|attack deals damage|when you deal damage|whenever your Leader attacks|when this (?:Leader|Character) attacks(?! or)|when your opponent activates (?:a )?\[Blocker\]|the next time you play|(?:this (?:Leader|Character)|you) cannot attack)/i.test(cue)?'y':'yo';
  return LASTS.test(x.id)&&/until the (?:end of your (?:opponent's )?next|start of your next)|during your opponent's next/.test(s)?'yo':t}
const whoseFits=(x,w)=>w===''||(w==='them'?x.whose==='opp'||x.whose==='either':w==='own'?x.whose==='you'||x.whose==='either':w==='pick'?x.whose==='either'&&!BOTH(x):w==='both'?BOTH(x):x.whose===(w==='o'?'opp':'you')||x.whose==='either'||x.whose==='?');
/* a second, much looser look at the words: a card that says this should have one of these tags (or be in looked-at.json) */
const plain=c=>(c.text+' ¦ '+c.trig).replace(/\([^()]*\)/g,' ').replace(/’/g,"'").replace(/[−–－](?=\s*\d)/g,'-').replace(/\{[^}]*\}/g,'T').replace(/\[(?!Trig|On|Bl|Ru|Un|Do|Ba|Co|Ma|Ac)[^\]]*\]/g,'N').replace(/other than N/g,'');
const NETS=[
  ['draw',/\bdraws? (?:up to |a |\d|cards?)/i,['draw']],
  ['searcher',/(?:look at|reveal) [^.]{0,40}(?:top of your deck|from your deck)/i,['searcher','lookplay','peek','revealtop']],
  ['ko',/K\.O\.(?!'[ds]|\])[^.]{0,90}Characters?\b/,['ko','removal','sac']],
  ['bounce',/returns? [^.]{0,120}owner's hand/i,['bounce']],
  ['rest',/\brests? (?:up to |all |a total of )?[^.:]{0,30}your opponent's (?!DON)[^.:]{0,60}Char/i,['rest']],
  ['costdown',/- ?\d+ cost|cost [^.]{0,60}to 0|cost [^.]{0,40}reduced/i,['costdown']],
  ['powerdown',/- ?\d{4,5} power|power [^.]{0,60}to 0/i,['powerdown']],
  ['powerup',/\+ ?\d{4,5} power/i,['powerup']],
  ['ramp',/\badd [^.]{0,40}DON!! cards? from your DON!! deck/i,['ramp']],
  ['donminus',/DON!! ?- ?\d|return [^.]{0,60}DON!! cards?[^.]{0,40}to your DON!! deck/i,['donminus']],
  ['playhand',/\bplay [^.]{0,200}(?:from your hand|hand or trash)/i,['playhand']],
  ['playtrash',/\bplay [^.]{0,200}(?:from your trash|hand or trash)/i,['playtrash']],
  ['discard',/\btrash(?:es)? [^.:]{0,120}from (?:your|their|your opponent's) hand/i,['discard']],
  ['mill',/\btrash [^.:]{0,40}from the top of your deck|trash the rest/i,['mill']],
  /* anything that trashes says what and whose: one of the choices that drop down when you type "trash" */
  ['trashes something',/(?<!from your |from their |opponent's |owner's |the |your |or )\btrash(?:es)? (?:up to |all |this |that |the |any |\d|your |cards? |it\b)/i,['trashopp','trashown','discardopp','discardown','mill','lifetrashopp','lifetrashown','stageown','kostageown']],
  ['noko',/cannot be (?:K\.O|removed)|would be (?:K\.O|removed)[^.]*(?:\.'d[^.]*)?instead/i,['noko']],
  ['life',/Life cards?\b[^.]{0,40}(?:to your hand|face-)|to the top (?:or bottom )?of (?:your|their|the owner's|your opponent's) Life/i,['life']],
];
/* an ability in [brackets] is the card's own, or one it gives; these only talk about it */
const ONLY=k=>new RegExp(`(?:activates?(?: the| a| up to \\d+| an Event or)?|without an?|without|opponent's|with an?|no|activate this card's|the|your opponent's|Your) \\[${k.replace(/[.]/g,'\\.')}\\]`,'i');
function read_all(E,brain){
  LEFT.length=0;const out={},hit={};
  const ALL=E.CARDS.map(c=>({c,fx:read(c)}));
  /* "[Trigger] Activate this card's [Main] effect" does the same as the other effect */
  ALL.forEach(({fx})=>fx.filter(x=>x.id==='same').forEach(s=>fx.filter(y=>y.from==='e'&&y.when.includes(s.same)).forEach(y=>fx.push({...y,from:'t'}))));
  for(const t in TAGS){const [ids,w,also]=TAGS[t],okc=(x,c)=>ids.includes(x.id)&&whoseFits(x,w)&&(!also||also(x,c))&&!(t==='noko'&&x.why==='rest');
    const of=f=>ALL.filter(({c,fx})=>fx.some(x=>x.from===f&&okc(x,c))).map(x=>x.c.id);out[t]={e:of('e'),t:of('t')};
    /* of the ones by effect: o = works on your opponent's turn, x = doesn't work on yours */
    const on=k=>new Set(ALL.filter(({c:x0,fx})=>fx.some(x=>x.from==='e'&&okc(x,x0)&&turnOf(x,x0).includes(k))).map(x=>x.c.id)),Y=on('y'),O=on('o');out[t].o=out[t].e.filter(i=>O.has(i));out[t].x=out[t].e.filter(i=>!Y.has(i));hit[t]=new Set([...out[t].e,...out[t].t])}
  hit.sac=new Set(ALL.filter(({fx})=>fx.some(x=>x.id==='ko'||x.id==='koStage')).map(x=>x.c.id));
  const look=[];
  LEFT.forEach(([id,what,s])=>look.push([`not read: ${id}`,`${what} … ${s}`]));
  NETS.forEach(([n,rx,ts])=>E.CARDS.forEach(c=>{if(rx.test(plain(c))&&!ts.some(t=>hit[t].has(c.id)))look.push([`${n}: ${c.id}`,plain(c).match(rx)[0]])}));
  /* abilities: every [Ability] on a card is found by typing it, unless the card only talks about it */
  E.HAS.forEach(k=>E.CARDS.forEach(c=>{const t=c.text+' '+c.trig;if(!t.includes(`[${k}]`)||brain.gets(c,k))return;
    if(t.split(`[${k}]`).slice(0,-1).some((_,i)=>!ONLY(k).test(t.split(`[${k}]`).slice(0,i+1).join(`[${k}]`).slice(-40)+`[${k}]`)))look.push([`${k}: ${c.id}`,t.slice(Math.max(0,t.indexOf(`[${k}]`)-60),t.indexOf(`[${k}]`)+k.length+2)])}));
  /* a [Bracket] with its explanation in ( ) that isn't an ability we know: a new one from Bandai */
  E.CARDS.forEach(c=>{for(const m of c.text.matchAll(/\[([A-Z][^\]]{2,30})\] ?\(/g))if(!E.HAS.includes(m[1])&&m[1]!=='Rush: Character')look.push([`new ability: ${c.id}`,m[1]])});
  /* a word no card has used before (names and types aside) may be a new kind of effect */
  const words={};E.CARDS.forEach(c=>wordsOn(c).forEach(w=>{words[w]=words[w]||c.id}));
  Object.entries(words).forEach(([w,id])=>{if(!KNOWNW.has(w))look.push([`new word "${w}": ${id}`,(c=>c.text+' '+c.trig)(E.BY[id]).slice(0,160)])});
  return {out,look,words}}
const SEEN=JSON.parse(src('tools/looked-at.json'));const KNOWNW=new Set(SEEN.words.split(' '));
const wordsOn=c=>[...new Set(mask(c.text+' '+c.trig).replace(/\[[^\]]*\]/g,' ').replace(/\b[NTQA]\b/g,' ').toLowerCase().match(/[a-z][a-z']+/g)||[])];
const data=()=>{const s=src('src/data.js');return JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1))};
function load(D){const E=new Function(src('src/engine.js')+';return makeEngine')()(D);
  return {E,brain:new Function('E','OURTAGS',src('src/lib/brain.js')+';return makeBrain(E,OURTAGS)')(E,[])}}
function make(D=data()){const {E,brain}=load(D),{out,look,words}=read_all(E,brain),seen=new Set(SEEN.fine);
  const js='/* Made by tools/read_effects.cjs from the card texts: which cards each of our tags (ourtags.js) finds. Don\'t edit by hand.\n   e = by their effect, t = by their trigger (always the opponent\'s turn); of the ones in e: o = works on the opponent\'s turn, x = not on yours */\nconst DOES={\n'+Object.entries(out).map(([t,x])=>`  ${t}:{e:'${x.e.join(' ')}',t:'${x.t.join(' ')}',o:'${x.o.join(' ')}',x:'${x.x.join(' ')}'}`).join(',\n')+'\n};\n';
  return {data:js,words,look:JSON.stringify(Object.fromEntries(look.filter(x=>!seen.has(x[0]))),null,1)+'\n'}}
module.exports={make};
if(require.main===module){const {data,look}=make();fs.writeFileSync(path.join(ROOT,'src/lib/does_data.js'),data);fs.writeFileSync(path.join(ROOT,'tools/needs-a-look.json'),look);
  const n=Object.entries(JSON.parse(look));n.forEach(([k,v])=>console.log(`::warning::Search may skip a card. ${k} (${v})`));console.log(n.length?`${n.length} to look at`:'Every card is read.')}
