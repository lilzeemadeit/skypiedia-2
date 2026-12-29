/* Places where a piece can plug in from its own file, without editing the page it shows up on.
   HOME_PARTS: something extra on home.        HOME_PARTS.push({id:'gallery', order:1, on:()=>true, draw:()=>'<div>…</div>'})
   THEME_ROWS: a line in the theme editor.     THEME_ROWS.push({k:'gallery', order:1, label:'word key', val:t=>'on', draw:(t,p)=>'…'})
     A line saves its choice on the theme with THEME.edit({myChoice:…}) and then nav.update({msg:''}).
   Files load in the order lib/ then screens/, so both lists exist before any screen file runs. */
const HOME_PARTS=[],THEME_ROWS=[];
const plugged=list=>[...list].filter(x=>!x.on||x.on()).sort((a,b)=>(a.order||0)-(b.order||0));
