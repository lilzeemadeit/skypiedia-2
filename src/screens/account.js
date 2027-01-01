/* Your account, in parts (Z, 2027-01-01: it was too much in one place): who you're signed in as (lib/acme.js, and lib/testver.js in the
   test version), what shows on your home screen (lib/homeshow.js), your themes (a page of their own, screens/themes.js), and the
   admin's part, which only the admin sees. */
SCREENS.account=p=>{
  const t=THEME.cur(),v=THEME.colors(t).vars,ph=THEME.photo(t),row=(a,w,val,id='')=>`<div class="th-row"><button class="th-h" ${a}><span>${esc(W(w))}</span><span class="sub"><span class="th-val"${id}>${val}</span> ›</span></button></div>`;
  return `<div class="page">${topBar(W('account'))}
  ${ACME(p)}
  <div class="th-label">${esc(W('acHome'))}</div>
  <div class="card dark th-edit" id="ac-home">${HOMESHOW.draw()}<p class="sub th-note">${esc(W('acHomeSub'))}</p></div>
  <div class="th-label">${esc(W('thTitle'))}</div>
  <button class="card dark ac-themes" data-go="themes" id="go-themes"><i style="background:${ph?`url(${ph}) ${t.px??50}% ${t.py??50}%/cover`:v['--bg']}"><i style="background:${v['--accent']}"></i></i><span><b>${esc(THEME.name(t))}</b><span class="sub">${esc(W('acThemes'))}</span></span><span aria-hidden="true">›</span></button>
  ${FROMT.items().length?`<button class="card dark ac-themes" data-pop="fromtest" id="go-fromtest"><span><b>${esc(W('fvTitle'))}</b><span class="sub">${esc(W('fvHome',FROMT.items().length))}</span></span><span aria-hidden="true">›</span></button>`:''}
  ${PUB.admin()?`<div class="th-label">${esc(W('adTitle'))}</div><div class="card dark th-edit">
    ${row('data-pop="pubthemes"','adDef',esc(THEME.name(THEME.byId(PUB.def()))),' id="ad-def"')}
    ${row('data-pop="pubthemes"','adPub',THEME.pub().length)}
    <p class="sub th-note">${esc(W('adHere'))}${TESTV.on?' '+esc(W('tvAd')):''}</p></div>`:''}
  <p class="sub" style="margin:2px">${esc(W('acOld'))}</p></div>`;
};
