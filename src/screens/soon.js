/* Stand-in for screens not rebuilt yet, so every button on finished screens goes somewhere with a way back. */
const SOON_TITLES={search:'search',create:'createNew',library:'library',account:'account'};
SCREENS.soon=(params,name)=>`<div class="page">${topBar(W(SOON_TITLES[name]||'appTitle'))}
  <div class="card dark soon-note">${esc(W('soon'))}</div></div>`;
