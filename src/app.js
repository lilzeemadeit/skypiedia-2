/* Skypiedia 2 — screens. Empty for now: each screen is added here once Z approves its mockup. */
const E=makeEngine(window.DATA);
document.getElementById('app').innerHTML=`<div class="wip"><h1>Skypiedia 2</h1><p>Being rebuilt, one screen at a time.</p>
<span class="ok" id="enginecheck">Engine: ${E.CARDS.length.toLocaleString()} cards · ${E.CARDS.reduce((a,c)=>a+c.ver.length,0).toLocaleString()} versions · ${E.runSearch(E.newS()).length.toLocaleString()} legal</span></div>`;
