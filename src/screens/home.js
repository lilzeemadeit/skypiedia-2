/* Home: title (set by the theme), name pill, big Search tile, Create new + Your library side by side.
   Signed-off mockup: "Phone · home" board in the mockup canvas. */
SCREENS.home=()=>{
  const s=store.get();
  const decks=LIB.decks().length, lists=LIB.lists().length;
  const who=TESTV.on?W('tvYou'):AUTH.name()||W('signIn');
  return `<div class="home">
  <div class="home-top"><h1 class="home-title">${esc(THEME.title())}</h1><button class="pill" data-go="account" id="namepill">${esc(who)}</button></div>
  ${TESTV.on?`<button class="tv-tag dark" data-go="account">${esc(W('tvTag'))}</button>`:''}
  <div class="grow1"></div>
  <a href="#" class="tile accent search-tile" data-go="search" id="go-search"><span class="ico">${ICON.search}</span>
    <span class="tt"><span class="t1">${esc(W('search'))}</span><span class="t2">${esc(W('searchSub'))}</span></span></a>
  <div class="two">
    <a href="#" class="tile dark" data-pop="create" id="go-create"><span class="t1">${esc(W('createNew'))}</span><span class="t2">${esc(W('createSub'))}</span></a>
    <a href="#" class="tile dark" data-go="library" id="go-library"><span class="t1">${esc(W('library'))}</span><span class="t2">${esc(W('libCount',decks,lists))}</span></a>
  </div>
  ${plugged(HOME_PARTS).map(x=>`<div class="home-part" id="home-${x.id}">${x.draw()}</div>`).join('')}
  <div class="grow2"></div>
</div>`;
};
