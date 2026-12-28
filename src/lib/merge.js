/* Putting two devices' changes together, so nothing is lost: base = how it was when they last matched, mine and theirs = now.
   What only one side changed is taken from that side, down to single cards. If both changed the very same thing, the deck or
   list that was changed last wins (pick says which side wins where there is no date). Something deleted on one side but
   changed on the other is kept. */
const MERGE={
  obj(x){return !!x&&typeof x==='object'&&!Array.isArray(x)},
  same(a,b){if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    const ka=Object.keys(a).filter(k=>a[k]!==undefined),kb=Object.keys(b).filter(k=>b[k]!==undefined);return ka.length===kb.length&&ka.every(k=>MERGE.same(a[k],b[k]))},
  /* color sets always go together, never color by color */
  WHOLE:['bg','hl','tone'],
  ids(a){return Array.isArray(a)&&a.every(x=>MERGE.obj(x)&&x.id!=null)},
  three(b,m,t,pick,key){
    const S=MERGE.same;if(S(m,t))return m;if(S(b,m))return t;if(S(b,t))return m;if(m===undefined)return t;if(t===undefined)return m;
    if(MERGE.obj(m)&&MERGE.obj(t)){const p=m.ts&&t.ts&&m.ts!==t.ts?(t.ts>m.ts?'theirs':'mine'):pick,B=MERGE.obj(b)?b:{},out={};
      for(const k of new Set([...Object.keys(m),...Object.keys(t)])){const v=MERGE.three(B[k],m[k],t[k],p,k);if(v!==undefined)out[k]=v}
      return out}
    if(Array.isArray(m)&&Array.isArray(t)&&!MERGE.WHOLE.includes(key)){const B=Array.isArray(b)?b:[];
      if(MERGE.ids(m)&&MERGE.ids(t)){const of=(a,id)=>a.find(x=>x.id===id);return [...new Set([...m,...t].map(x=>x.id))].map(id=>MERGE.three(of(B,id),of(m,id),of(t,id),pick)).filter(x=>x!==undefined)}
      if([...m,...t].every(x=>typeof x!=='object'))return [...m.filter(x=>t.includes(x)||!B.includes(x)),...t.filter(x=>!m.includes(x)&&!B.includes(x))]}
    return pick==='theirs'?t:m},
  /* make dst say what src says without swapping out the decks and lists a page is holding on to */
  into(dst,src){for(const k of Object.keys(dst))if(!(k in src))delete dst[k];for(const k in src)dst[k]=MERGE.blend(dst[k],src[k]);return dst},
  blend(d,s){if(MERGE.obj(d)&&MERGE.obj(s))return MERGE.into(d,s);
    if(Array.isArray(d)&&Array.isArray(s)&&MERGE.ids(d)&&MERGE.ids(s)){const next=s.map(x=>MERGE.blend(d.find(y=>y.id===x.id),x));d.length=0;d.push(...next);return d}return s},
};
