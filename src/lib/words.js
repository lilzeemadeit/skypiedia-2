/* Every word the app shows, in two styles: [casual, formal].
   Casual is Z's wording (lower case, cute). Formal is short and plain.
   The wording switch will live in the theme settings; until then casual is used.
   Add new words here as each screen is built. A word can be a function when it needs numbers. */
const plural=(n,one,many)=>`${n} ${n===1?one:many}`;
const WORDS={
  appTitle:   ['skypiedia','Skypiedia'],
  signIn:     ['sign in','Sign in'],
  search:     ['search cards','Search cards'],
  searchSub:  ['type here :)','Search by name, type or effect'],
  createNew:  ['create new','Create new'],
  createSub:  ['deck or list','Deck or list'],
  library:    ['your library','Your Library'],
  libCount:   [(d,l)=>`${plural(d,'deck','decks')} · ${plural(l,'list','lists')}`,(d,l)=>`${plural(d,'deck','decks')} · ${plural(l,'list','lists')}`],
  account:    ['your account','Your account'],
  back:       ['back','Back'],
  soon:       ['this part is being rebuilt. back soon!','This screen is being rebuilt.'],
};
function W(key,...args){
  const style=((store.get().settings||{}).wording==='formal')?1:0;
  const v=(WORDS[key]||[key,key])[style];
  return typeof v==='function'?v(...args):v;
}
