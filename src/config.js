/* Skypiedia 2 — settings in one place.
   Storage keys all start with "skypiedia2." so this app never reads or overwrites Skypiedia 1's saved data
   (both sites live on the same web address while we build).
   No web address of the site itself appears anywhere: prices.json and extras.json are read relative to the page,
   so the app works the same at its current address or on Z's own domain later. */
const CONFIG={
  appName:'Skypiedia',
  versionUrl:'version.json',     // which version of the app is newest (read relative to the page)
  keys:{
    state:'skypiedia2.v1',        // decks, lists, collection, settings
    auth:'skypiedia2.auth',       // sign-in session
    authv:'skypiedia2.auth.v',    // the secret half of a sign-in that's on its way
    synced:'skypiedia2.synced',   // how things were when this device and your account last matched
    before:'skypiedia2.before',   // another account's decks that were put aside, never deleted
    local:'skypiedia2.local',     // decks made on this device while logged out, put aside while an account is open here
    defTheme:'skypiedia2.deftheme',
    photo:'skypiedia2.photo.',    // + a theme's id: that theme's background photo
    pub:'skypiedia2.pub',         // the last copy of the themes for everyone
    fromtest:'skypiedia2.fromtest', // what was brought over from the test version on this device
    draft:'skypiedia2.themedraft',// changes to a theme you haven't saved yet
    prices:'skypiedia2.prices',
    added:'skypiedia2.added',     // admin-approved extra arts
    extras:'skypiedia2.extras',
    extrasT:'skypiedia2.extras.t',
    nav:'skypiedia2.nav',         // sessionStorage: where you are, so refresh keeps your place
    cardseq:'skypiedia2.cardseq', // sessionStorage: the order of cards for before / after in the card window
    carry:'skypiedia2.carry',     // sessionStorage: a change to pass down to the pop-up underneath (see nav.carry)
    fresh:'skypiedia2.fresh',     // sessionStorage: the newer version we already reloaded for (so we never loop)
  },
  // Supabase project "skypiedia" (ref bqprvejfkspwboofazfh). Never the Bounty Board project.
  supabaseUrl:'https://bqprvejfkspwboofazfh.supabase.co',
  supabaseKey:'sb_publishable_enxIyUcAcw1cap32C-5yyw_rH5Gkpr7',
  // written by the daily price job into the repo root, served next to index.html
  pricesUrl:'prices.json',
  extrasUrl:'extras.json',
  artsUrl:'arts.json',           // the different-looking arts Bandai's list leaves out (tools/arts.py)
};
CONFIG.cardImg=CONFIG.supabaseUrl+'/functions/v1/card-img?id=';

/* The test version (built with --test, served from its own folder): the same app with its own saved data, so nothing you
   do there can reach your real decks. Every key goes from skypiedia2.x to skypiedia2.test.x, and prices are read from
   the real site's folder. Only the sign-in is shared, so the admin can try themes for everyone; nothing is synced there. It starts with a copy of your decks (lib/testver.js). */
const REALKEYS={...CONFIG.keys};
if(window.TESTVER){for(const k in CONFIG.keys)if(!/^authv?$/.test(k))CONFIG.keys[k]=CONFIG.keys[k].replace('skypiedia2.','skypiedia2.test.');
  CONFIG.pricesUrl='../prices.json';CONFIG.extrasUrl='../extras.json'}
