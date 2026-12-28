/* Card text, styled the same way everywhere (Z, 2026-12-12): [timing] words as small colored labels like on the cards
   ([Activate: Main] / [On Play] blue, [Once Per Turn] pink, [Trigger] yellow, [DON!! x1] dark), {Types} in bold.
   In the card window and on a leader's page the parts that matter are tappable (Z, 2026-12-11): types, card names, [timing] words,
   what the card does (ourtags.js), and whole descriptions like "{Smoke} type Character card with a cost of 5 or less".
   Tapping one opens every card it covers as a pop-up on top (found.js); × or back returns to the card. */
const CTEXT={
  kind(k){return /once per turn/i.test(k)?'turn':/trigger/i.test(k)?'trig':/don!!/i.test(k)?'don':
    /^(activate|on play|when attacking|on k\.o\.|main|counter|blocker|rush|double attack|banish|on block|your turn|opponent's turn|end of your turn|on your opponent's attack)/i.test(k)?'act':'other'},
  link(inner,terms,cls){return `<a href="#" role="button" class="tx${cls?' '+cls:''}" data-found="${esc(JSON.stringify(terms))}">${inner}</a>`},
  html(t,tap){return tap?CTEXT.linked(t||''):CTEXT.plain(t)},
  plain(t){return esc(t||'').replace(/\[([^\]]+)\]/g,(m,k)=>`<span class="kw kw-${CTEXT.kind(k)}">${k}</span>`).replace(/\{([^}]+)\}/g,'<b class="ty">$1</b>')},
  /* "red {Smoke} type Character cards other than [Smoker] with a cost of 5 or less" -> tags; null when it's too vague to be useful
     ("this Character"), so only words that really narrow it down light up */
  DESC:/(?:\b(red|green|blue|purple|black|yellow) )?(?:(\{[^}]+\}(?:(?:, or |, | or |\/)\{[^}]+\})*) type\b)?(?: ?\b(Leader or Character|Leader and Character|Leader or Stage|Character or Stage|Character|Event|Stage|Leader)s?\b(?: cards?\b)?| cards?\b)?(?: other than \[([^\]]+)\])?(?: with (?:a (?:base )?cost of (\d+)\b(?! to)( or less| or more)?|(\d{4,5})\b(?! to)(?: base)? power( or less| or more)?))?(?: and the (\{[^}]+\}) type\b)?/g,
  desc(m){const [,col,ty,noun,not,cost,cm,pow,pm,ty2]=m,types=ty||ty2;if(!(types||cost||pow||col&&noun))return null;
    const ts=[],or=(k,vs)=>vs.forEach((v,i)=>ts.push({k,v,op:i?'or':'and'})),how=x=>x?{m:/less/.test(x)?'le':'ge'}:{};
    if(col)or('color',[Object.keys(E.CNAME).find(k=>E.CNAME[k].toLowerCase()===col)]);
    if(types)or('type',[...types.matchAll(/\{([^}]+)\}/g)].map(x=>E.TYPES.find(y=>E.norm(y)===E.norm(x[1]))||x[1]));
    if(noun)or('ctype',noun.split(/ or | and /));
    if(cost)ts.push({k:'num',f:'cost',v:+cost,op:'and',...how(cm)});if(pow)ts.push({k:'num',f:'power',v:+pow,op:'and',...how(pm)});
    if(not)ts.push({k:'named',v:not,op:'not'});
    return ts},
  bracket(k){const h=E.HAS.find(x=>E.norm(x)===E.norm(k));if(h)return [{k:'has',v:h}];
    return CTEXT.kind(k)==='other'&&E.CARDS.some(c=>TERMS.test({k:'named',v:k},c))?[{k:'named',v:k}]:[{k:'text',v:k}]},
  /* a word that would find nothing (say "Characters with a cost of 0") isn't tappable */
  finds(ts){const k=JSON.stringify(ts),m=this._f||(this._f={});return k in m?m[k]:m[k]=E.CARDS.some(c=>TERMS.pass(ts,c))},
  linked(t){const hits=[],put=(i,len,ts,cls)=>{if(ts&&len&&CTEXT.finds(ts)&&!hits.some(h=>i<h.i+h.len&&h.i<i+len))hits.push({i,len,ts,cls})};
    for(const m of t.matchAll(CTEXT.DESC)){const lead=m[0].length-m[0].trimStart().length;put(m.index+lead,m[0].trim().length,m[0]?CTEXT.desc(m):null)}
    for(const m of t.matchAll(/\{([^}]+)\}/g))put(m.index,m[0].length,[{k:'type',v:E.TYPES.find(y=>E.norm(y)===E.norm(m[1]))||m[1]}]);
    for(const m of t.matchAll(/\[([^\]]+)\]/g))put(m.index,m[0].length,CTEXT.bracket(m[1]),'tx-kw');
    OURTAGS.forEach(o=>{if(o.link)for(const m of t.matchAll(o.link))put(m.index,m[0].length,[{k:'our',v:o.id}])});
    let out='',at=0;hits.sort((a,b)=>a.i-b.i).forEach(h=>{out+=CTEXT.plain(t.slice(at,h.i))+CTEXT.link(CTEXT.plain(t.slice(h.i,h.i+h.len)),h.ts,h.cls);at=h.i+h.len});
    return out+CTEXT.plain(t.slice(at))},
};
