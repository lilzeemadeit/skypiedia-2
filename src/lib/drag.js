/* Drag to reorder with the ⠿ handle (touch and mouse). The page passes what to do on drop; ↑ ↓ buttons do the same
   job for anyone who'd rather tap. DRAG.on(listSelector, itemSelector, (fromIndex, toIndex, listEl) => {...}) */
const DRAG={
  on(listSel,itemSel,drop){
    let st=null;
    document.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-drag]');if(!h)return;const list=h.closest(listSel),item=h.closest(itemSel);if(!list||!item)return;
      e.preventDefault();const items=[...list.querySelectorAll(itemSel)];st={list,item,from:items.indexOf(item),to:items.indexOf(item)};item.classList.add('dragging');try{h.setPointerCapture(e.pointerId)}catch(x){}});
    document.addEventListener('pointermove',e=>{if(!st)return;const el=document.elementFromPoint(e.clientX,e.clientY),over=el&&el.closest(itemSel);
      const items=[...st.list.querySelectorAll(itemSel)];items.forEach(x=>x.classList.remove('drop-here'));if(over&&items.includes(over)){st.to=items.indexOf(over);over.classList.add('drop-here')}});
    const end=()=>{if(!st)return;const s=st;st=null;s.list.querySelectorAll(itemSel).forEach(x=>x.classList.remove('drop-here','dragging'));if(s.to!==s.from)drop(s.from,s.to,s.list)};
    document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
  },
  move(arr,from,to){const a=[...arr];const [x]=a.splice(from,1);a.splice(to,0,x);return a},
};
