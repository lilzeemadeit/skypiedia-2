/* Skypiedia 2 — app core: the engine, the list of screens and start-up.
   Each screen lives in its own file in src/screens/ and registers itself in SCREENS. */
const E=makeEngine(window.DATA);
const SCREENS={};
function boot(){const first=SCREENS.home||SCREENS.placeholder;document.getElementById('app').innerHTML=first()}
