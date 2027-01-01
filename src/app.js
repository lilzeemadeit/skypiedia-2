/* Skypiedia 2 — app core: the engine, the list of screens and start-up.
   Each screen lives in its own file in src/screens/ and registers itself in SCREENS. */
const E=makeEngine(window.DATA);
const SCREENS={};
function boot(){TESTV.begin();HOMESHOW.begin();THEME.apply();ARTS.load();const back=AUTH.back();nav.start();Promise.resolve(back).then(()=>{FRESH.start();SYNC.start();PUB.start()})}
