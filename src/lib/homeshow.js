/* What shows on your home screen: new cards (gallery.js) and dates (calendar.js). Yours, not the theme's (Z, 2027-01-01), so
   changing themes never changes it. Off until you switch it on. Saved: store.homeShow = {gallery, calendar}.
   The switches sit on your account page (screens/account.js). */
const HOMESHOW={
  ROWS:[['gallery','exCards','exCardsSub'],['calendar','exDates','exDatesSub']],
  /* these used to be part of each theme: what the theme you're using had on comes along, once */
  begin(){const s=store.get(),T=s.themes||{},mine=T.mine||[],had=x=>x&&HOMESHOW.ROWS.some(([k])=>x[k]);if(!mine.some(had))return;
    const t=mine.find(x=>x.id===T.cur);if(!s.homeShow&&had(t))s.homeShow={gallery:!!t.gallery,calendar:!!t.calendar};
    for(const x of mine)for(const [k] of HOMESHOW.ROWS)delete x[k];store.save()},
  on(k){return !!(store.get().homeShow||{})[k]},
  set(k,v){const s=store.get();s.homeShow={...s.homeShow,[k]:!!v};store.save()},
  draw(){return HOMESHOW.ROWS.map(([k,a,b])=>`<div class="ex-row"><span><b>${esc(W(a))}</b><span class="sub">${esc(W(b))}</span>${k==='calendar'&&HOMESHOW.on(k)?`<button class="by-link" data-go="dates">${esc(W('acDates'))}</button>`:''}</span><button class="dk-switch${HOMESHOW.on(k)?' on':''}" data-homeshow="${k}" role="switch" aria-checked="${HOMESHOW.on(k)}" aria-label="${esc(W(a))}"><i></i></button></div>`).join('')},
};
document.addEventListener('click',e=>{const x=e.target.closest('[data-homeshow]');if(!x)return;e.preventDefault();const k=x.dataset.homeshow;HOMESHOW.set(k,!HOMESHOW.on(k));nav.redraw()});
