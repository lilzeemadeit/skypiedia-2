/* Stand-in for screens not rebuilt yet, so every button on finished screens goes somewhere with a way back. */
SCREENS.soon=()=>`<div class="page">${topBar(W('appTitle'))}
  <div class="card dark soon-note">${esc(W('soon'))}</div></div>`;
