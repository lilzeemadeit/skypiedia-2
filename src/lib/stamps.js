/* Your deck stamps: ★ always, plus up to 6 more, any emoji or symbol you like (they mean whatever you want).
   Saved in store.stamps. Taking one off your row never changes decks that already wear it. */
const STAMPS={
  MAX:7,START:['★','♥','🔥','⚑','◆'],
  all(){return store.get().stamps||STAMPS.START},
  /* the row to show for a deck: yours, plus its own stamp if you took that one off the row */
  row(mark){const a=STAMPS.all();return mark&&!a.includes(mark)?[...a,mark]:a},
  /* the first whole emoji in what you typed (a family or a flag is one) */
  one(s){s=String(s||'').trim();if(!s)return '';return typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('en',{granularity:'grapheme'}).segment(s)][0].segment:[...s][0]},
  /* '' when added, or the word that says why not */
  add(s){const x=STAMPS.one(s),a=STAMPS.all();if(!x)return 'stampType';if(a.includes(x))return 'stampHave';if(a.length>=STAMPS.MAX)return 'stampFull';store.get().stamps=[...a,x];store.save();return ''},
  off(x){if(x==='★')return;store.get().stamps=STAMPS.all().filter(y=>y!==x);store.save()},
};
