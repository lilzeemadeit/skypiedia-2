/* Stand-in for screens not rebuilt yet, so every button on finished screens goes somewhere with a way back. */
const SOON_TITLES={search:'search',create:'createNew',library:'library',account:'account'};
SCREENS.soon=(params,name)=>`<div class="page">${topBar(W(SOON_TITLES[name]||'appTitle'))}
  <div class="card dark soon-note">${esc(W('soon'))}</div>${name==='library'?soonLibrary():''}</div>`;
/* until the library is rebuilt, its stand-in still lists your lists so you can open them */
const soonLibrary=()=>{const ls=LIB.lists();return ls.length?`<div class="cw-label">${esc(W('listsTab',ls.length))}</div><div class="lib-col">${ls.map(l=>`<button class="lib-head dark" data-go="list" data-params='${esc(JSON.stringify({id:l.id}))}'><b>${esc(l.name)}</b><span class="sub">${esc(W('nCards',LIB.size(l)))}</span><span class="lib-chev">›</span></button>`).join('')}</div>`:''};
