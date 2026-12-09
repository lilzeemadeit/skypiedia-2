/* Home: title (set by the theme), name pill, big Search tile, Create new + Your library side by side.
   Signed-off mockup: "Phone · home" board in the mockup canvas. */
SCREENS.home=()=>{
  const s=store.get();
  const decks=(s.decks||[]).length, lists=(s.lists||[]).length;
  const who=(s.profile&&s.profile.name)||W('signIn');
  return `<div class="home">
  <div class="home-top"><h1 class="home-title">${esc(W('appTitle'))}</h1><button class="pill" data-go="account" id="namepill">${esc(who)}</button></div>
  <div class="grow1"></div>
  <a href="#" class="tile accent search-tile" data-go="search" id="go-search"><span class="ico">${ICON.search}</span>
    <span class="tt"><span class="t1">${esc(W('search'))}</span><span class="t2">${esc(W('searchSub'))}</span></span></a>
  <div class="two">
    <a href="#" class="tile dark" data-go="create" id="go-create"><span class="t1">${esc(W('createNew'))}</span><span class="t2">${esc(W('createSub'))}</span></a>
    <a href="#" class="tile dark" data-go="library" id="go-library"><span class="t1">${esc(W('library'))}</span><span class="t2">${esc(W('libCount',decks,lists))}</span></a>
  </div>
  <div class="grow2"></div>
</div>`;
};
