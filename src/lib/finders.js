/* Cards that help you see more of your deck: "look at 5 cards from the top of your deck; reveal up to 1 {Straw Hat Crew} type card
   other than [Nami] and add it to your hand", "draw 2 cards". Read from the card text, for the odds tool (odds.js, Lvl5.5).
   Counted: what you can choose to do on your own turn: [On Play], [Main] and [Activate: Main]. Not counted: K.O., attack, block and
   trigger effects (you can't plan on them), and looks that only put cards back or play them straight from the deck. */
const FIND={
  CIRCLED:'➀➁➂➃➄➅➆➇➈➉',
  /* one description, "green {Navy} or {Dressrosa} type Character card with a cost of 2 or more other than [Smoker]", as a test on a card */
  part(s){ /* the card data leaves a character's power empty when it's 0 */
    const not=[...s.matchAll(/other than ((?:\[[^\]]+\](?:,? (?:or|and) |, )?)+)/g)].flatMap(m=>[...m[1].matchAll(/\[([^\]]+)\]/g)].map(x=>E.norm(x[1]))),t=s.replace(/other than (?:\[[^\]]+\](?:,? (?:or|and) |, )?)+/g,'');
    const trig=/with a \[Trigger\]/.test(t);
    const names=[...t.matchAll(/\[((?!Trigger\])[^\]]+)\]/g)].map(m=>E.norm(m[1])),types=[...t.matchAll(/\{([^}]+)\}/g)].map(m=>E.norm(m[1])),incl=[...t.matchAll(/type including ["“]([^"”]+)["”]/g)].map(m=>E.norm(m[1])),attr=[...t.matchAll(/<([^>]+)>/g)].map(m=>m[1]);
    const cats=E.CTYPES.filter(k=>new RegExp('\\b'+k+'s?\\b').test(t)),bare=t.replace(/\[[^\]]*\]|\{[^}]*\}|["“][^"”]*["”]/g,' '),cols=Object.keys(E.CNAME).filter(k=>new RegExp('\\b'+E.CNAME[k]+'\\b','i').test(bare));
    const num=(rx,v)=>{const m=t.match(rx);if(!m)return true;if(v==null)return false;const a=+m[1];return m[3]?v>=a&&v<=+m[3]:/less/.test(m[2]||'')?v<=a:/more/.test(m[2]||'')?v>=a:v===a};
    return c=>(!trig||c.has.includes('Trigger'))&&(!names.length||names.some(n=>c.n===n||c.an.includes(n)))&&!not.some(n=>c.n===n||c.an.includes(n))&&(!types.length||c.types.some(x=>types.includes(E.norm(x))))&&(!incl.length||c.types.some(x=>incl.some(i=>E.norm(x).includes(i))))
      &&(!attr.length||c.attrs.some(a=>attr.includes(a)))&&(!cats.length||cats.includes(c.cat))&&(!cols.length||[...c.col].some(k=>cols.includes(k)))
      &&num(/cost of (\d+)(?: to (\d+))?( or (?:less|more))?/.test(t)?/cost of (\d+)( or (?:less|more))?(?: to (\d+))?/:/$^/,c.cost)&&num(/(\d{4,5})(?: base)? power( or (?:less|more))?/,c.power??(c.cat==='Character'?0:null))},
  /* "[Nami] or {Navy} type card": any one of the parts. "{A} or {B} type" is one part */
  split(s){s=s.replace(/\} or \{/g,'}/{').replace(/\}, (?:or )?\{/g,'}/{').replace(/ or (less|more)/g,' or~$1').replace(/(other than \[[^\]]+\]) or (?=\[)/g,'$1 and ');
    const ps=s.split(/,? or (?:up to \d+ )?|, (?=\[)/).map(x=>x.replace(/or~/g,'or ')),last=ps.length>1?ps[ps.length-1]:'';
    /* what's said at the very end is meant for all of them: "[Sabo], [Portgas.D.Ace], or [Monkey.D.Luffy] with a cost of 5 or less",
       "{Cross Guild} type card or card with a type including "Baroque Works" other than [Mr.3(Galdino)]" */
    const but=(last.match(/ other than .+$/)||[''])[0],num=(last.match(/^\[[^\]]+\]( with a cost of \d+(?: or (?:less|more))?)/)||[])[1]||'';
    return ps.map((x,i)=>i===ps.length-1?x:x+(num&&/^\[[^\]]+\]$/.test(x.trim())?num:'')+(but&&!/other than/.test(x)?but:''))},
  fit(s){const fs=FIND.split(s).map(FIND.part);return c=>fs.some(f=>f(c))},
  /* does the deck's leader meet "If your Leader has the {X} type"? null = the text doesn't ask */
  leaderOk(s,ld){const m=s.match(/if your Leader(?:'s type includes ["“]([^"”]+)["”]| has the ((?:\{[^}]+\}(?:,? or |, )?)+) type| is (?:\[([^\]]+)\](?: or \[([^\]]+)\])?|(multicolored)))/i);if(!m||!ld)return null;
    if(m[1])return ld.types.some(x=>E.norm(x).includes(E.norm(m[1])));if(m[2])return [...m[2].matchAll(/\{([^}]+)\}/g)].some(t=>ld.types.some(x=>E.norm(x)===E.norm(t[1])));
    if(m[5])return ld.col.length>1;return [m[3],m[4]].filter(Boolean).some(n=>ld.n===E.norm(n)||ld.an.includes(E.norm(n)))},
  /* (words in brackets are reminders, but not inside a name: [Mr.3(Galdino)]) */
  /* what a card can do for you: [{every: each turn or once when played, don: extra DON!! to pay, look, take, fit} or {…, draw}].
     maybe = it asks for something this tool can't know (life, hand size…), so it starts switched off */
  of(c,ld){
    const out=[],txt=(c.text||'').replace(/\](?:\/\[[^\]]+\])+/g,']').replace(/\[[^\]]*\]|\((?:[^()]*)\)/g,m=>m[0]==='['?m:'');
    for(const seg of txt.split(/(?<!with a )(?=\[(?:On Play|Main|Activate: Main|When Attacking|On K\.O\.|Counter|Trigger|End of Your Turn|On Your Opponent's Attack|On Block|Opponent's Turn)\])/)){
      const w=(seg.match(/^\[(On Play|Main|Activate: Main)\]/)||[])[1];if(!w||c.cat==='Leader'&&w!=='Activate: Main')continue;
      const lk=seg.match(/look at (?:up to )?(\d+) cards? from the top of your deck(?:;| and)? (?:reveal|add) (?:a total of )?(?:up to )?(?:a total of )?(\d+) (.+?)(?: and add (?:it|them)| to your hand)/i),dr=seg.match(/(?<!opponent )(?:^|[^a-z])draw (?:up to )?(\d+) cards?/i),hit=lk||dr;if(!hit)continue;
      const before=seg.slice(0,seg.indexOf(hit[0])),ok=FIND.leaderOk(before,ld);if(ok===false)continue;
      const rest=+(before.match(/rest (\d+) of your DON!!/)||[0,0])[1],after=dr&&!lk?seg.slice(seg.indexOf(hit[0])+hit[0].length).split('.')[0]:'';
      const circ=[...before].map(x=>FIND.CIRCLED.indexOf(x)+1).find(x=>x>0)||rest,maybe=/^ if\b/.test(after)||/\bif\b/i.test(before.replace(/if your Leader(?:'s| has| is)[^,]*(?:,|$)/i,''))||/\bwhen\b/i.test(before)||/trash this|K\.O\. (?:up to )?1 of your|place this/i.test(before);
      out.push({every:w==='Activate: Main',don:circ,maybe,...(lk?{look:+lk[1],take:+lk[2],fit:FIND.fit(lk[3])}:{draw:+dr[1]})});
    }
    return out},
};
