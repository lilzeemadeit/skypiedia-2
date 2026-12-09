/* Saved data (decks, lists, settings) under CONFIG.keys.state.
   Reading never writes: opening the app leaves storage untouched until you change something. */
const store={
  _s:null,
  get(){
    if(!this._s){try{this._s=JSON.parse(localStorage.getItem(CONFIG.keys.state))||{}}catch(e){this._s={}}}
    return this._s;
  },
  save(){localStorage.setItem(CONFIG.keys.state,JSON.stringify(this._s||{}))},
};
