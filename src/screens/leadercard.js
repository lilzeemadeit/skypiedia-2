/* A leader's card, very large, with nothing written out (Z, 2026-12-28). Two uses, same look:
   - from pick a leader (pick:1): its other arts with prices along the bottom, ‹ › to the leaders before / after in the
     list you were looking at, and "build this deck". Only that button makes a deck, with the art you picked. A leader
     that isn't legal asks "build anyway?" right there. × or back returns to the same spot in the list.
   - while building (deck:ID): tapping the leader's picture on the deck page or in add cards shows just the card, in the
     art the deck uses; tap it, ×, or back to return to where you were. */
SCREENS.leadercard=p=>{
  const c=E.BY[p.id];if(!c)return '';
  PRICES.load();
  const x=`<button class="round dark zoom-x" data-close aria-label="${esc(W('close'))}">${ICON.x}</button>`,st=cardStatus(c),pic=`<span class="ph">${bigImg(c,p,'lc-img')}${st?`<span class="stag st-${st.key}">${esc(st.tag)}</span>`:''}</span>`;
  if(!p.pick)return `${x}<button class="zoom-body" data-close aria-label="${esc(W('close'))}">${pic}</button>`;
  const ids=PL.ids(nav.cur().params),i=ids.indexOf(c.id),ask=PL.notLegal(c);
  const side=(k,id)=>id?`<button class="zoom-nav ${k}" data-lcgo="${esc(id)}" aria-label="${esc(W(k==='prev'?'prevCard':'nextCard'))}">${k==='prev'?ICON.back:ICON.back.replace('<svg','<svg style="transform:scaleX(-1)"')}</button>`:'';
  return `${x}${i<0?'':side('prev',ids[i-1])+side('next',ids[i+1])}<div class="zoom-body${ask?' ask':''}">${pic}</div>${artStrip(c,p).html}
    ${ask?`<div class="ls-menu sheet pl-ask"><b>${esc(W('notLegalAsk',c.name,st.tag))}</b><div class="lib-foot"><button class="btn dark" data-close>${esc(W('pickAnother'))}</button><button class="btn accent" data-lcbuild>${esc(W('buildAnyway'))}</button></div></div>`
      :`<div class="zoom-acts"><button class="btn accent" data-lcbuild>${esc(W('buildThis'))} ›</button></div>`}`;
};
SCREENS.leadercard.popup=true;
(()=>{
  const top=()=>{const t=(nav.cur().pops||[]).slice(-1)[0];return t&&t.name==='leadercard'&&t.params.pick?t.params:null};
  /* another leader: same pop-up, no new step for back; starts on its regular art */
  const go=(p,id)=>{if(id)nav.update({id,t:null,v:null})};
  const build=p=>{const c=E.BY[p.id],was=p.made&&LIB.byId(p.made),art=artStrip(c,p).key;
    /* came back and pressed it again: that same deck, if it's still empty, instead of a second empty one */
    const d=was&&was.leader===c.id&&!LIB.size(was)?was:LIB.mkDeck(c.id);
    d.vers=d.vers||{};if(art===c.ver[0][0])delete d.vers[c.id];else d.vers[c.id]=art;store.save();
    nav.quiet({made:d.id});nav.go('deck',{id:d.id})};
  document.addEventListener('click',e=>{const p=top(),b=p&&e.target.closest('[data-lcgo],[data-lcbuild]');if(!b)return;e.preventDefault();
    if(b.dataset.lcgo)return go(p,b.dataset.lcgo);build(p)});
  addEventListener('keydown',e=>{const p=top();if(!p||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'))return;const ids=PL.ids(nav.cur().params),i=ids.indexOf(p.id);if(i>=0)go(p,ids[i+(e.key==='ArrowLeft'?-1:1)])});
})();
