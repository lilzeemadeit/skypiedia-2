/* Placeholder shown until the home screen is built. Delete this file once home.js exists. */
SCREENS.placeholder=()=>`<div class="wip"><h1>Skypiedia 2</h1><p>Being rebuilt, one screen at a time.</p>
<span class="ok" id="enginecheck">Engine: ${E.CARDS.length.toLocaleString()} cards · ${E.CARDS.reduce((a,c)=>a+c.ver.length,0).toLocaleString()} versions · ${E.runSearch(E.newS()).length.toLocaleString()} legal</span></div>`;
