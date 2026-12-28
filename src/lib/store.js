/* Saved data (decks, lists, settings) under CONFIG.keys.state.
   Reading never writes: opening the app leaves storage untouched until you change something. */
const store={
  _s:null,
  get(){
    if(!this._s){try{this._s=JSON.parse(localStorage.getItem(CONFIG.keys.state))||{}}catch(e){this._s={}}}
    return this._s;
  },
  save(){this.write();SYNC.soon()},
  /* just this device (get(), so a save right after another tab's change can never write an empty box over your decks) */
  write(){localStorage.setItem(CONFIG.keys.state,JSON.stringify(this.get()))},
};
/* another tab (or window) saved: read it again, so saving here never overwrites what you did there */
addEventListener('storage',e=>{if(e.key===CONFIG.keys.state||e.key===null){store._s=null;if(typeof THEME!=='undefined')THEME.apply();if(typeof nav!=='undefined')nav.redraw()}});
