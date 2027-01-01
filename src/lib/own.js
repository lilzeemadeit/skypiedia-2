/* How many of each card you own, one number per card whatever the art (like Skypiedia 1), saved in store.owned:
   {cardId: n}. Nothing but your own taps changes it. */
const OWN={
  all(){return store.get().owned||{}},
  of(cid){return OWN.all()[cid]||0},
  set(cid,n){const s=store.get();s.owned=s.owned||{};if(n>0)s.owned[cid]=Math.min(99,n);else delete s.owned[cid];store.save()},
  /* what a deck (its leader too) or list asks for, by card: [[cid, how many]] */
  needs(l,noLead){const m={};if(l.type==='deck'&&!noLead)m[l.leader]=1;Object.entries(l.cards).forEach(([k,n])=>{const cid=E.baseOf(k);if(E.BY[cid])m[cid]=(m[cid]||0)+n});return Object.entries(m)},
  /* {have, of}: how much of a deck (without its leader) or list you own */
  sum(l){return OWN.needs(l,1).reduce((a,[cid,n])=>({have:a.have+Math.min(n,OWN.of(cid)),of:a.of+n}),{have:0,of:0})},
  /* "i have all of these": only ever raises a number, and can be undone */
  allOf(l){OWN._was=JSON.stringify(OWN.all());const s=store.get();s.owned=s.owned||{};OWN.needs(l).forEach(([cid,n])=>{s.owned[cid]=Math.max(OWN.of(cid),n)});store.save()},
  undo(){if(OWN._was==null)return;store.get().owned=JSON.parse(OWN._was);OWN._was=null;store.save()},
  /* in the card window: one quiet line, and a small edit that opens − / + right there, so adding to a deck stands out (Z, 2027-01-01) */
  line(cid,open){return `<div class="cw-own"><span class="sub">${esc(W('owHave',OWN.of(cid)))}</span>${open?OWN.stepper(cid):''}<button class="cw-own-b" data-ownedit="${open?0:1}" aria-expanded="${!!open}">${esc(W(open?'done':'owEdit'))}</button></div>`},
  stepper(cid){const n=OWN.of(cid);return `<span class="lib-step"><button class="dark" data-own="${esc(cid)}" data-d="-1" ${n?'':'disabled'} aria-label="${esc(W('oneLess'))}">−</button><b>${n}</b><button class="dark" data-own="${esc(cid)}" data-d="1" aria-label="${esc(W('oneMore'))}">+</button></span>`},
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-own]');if(!t)return;e.preventDefault();e.stopPropagation();
  OWN.set(t.dataset.own,OWN.of(t.dataset.own)+(+t.dataset.d));nav.redraw()},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-ownedit]');if(!t)return;e.preventDefault();nav.update({own:+t.dataset.ownedit})});
