// Runs inside the page: finds words that are hard to read against what's behind them (contrast under 4.5 to 1,
// or 3 to 1 for big titles). Works from what the browser really paints: every see-through layer between the words and
// the background, on the background's darkest and lightest parts. Words over card pictures aren't measured.
window.READABLE=()=>{
  const T={...THEME.colors(THEME.cur()),look:THEME.cur().look},home=document.body.classList.contains('at-home'),bad=[],seen=new Set();
  const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const parse=c=>{cv.clearRect(0,0,1,1);const m=c.match(/^rgba?\(([^)]+)\)$/);if(m){const v=m[1].split(/[ ,/]+/).map(Number);return [v[0],v[1],v[2],v[3]===undefined?1:v[3]]}
    const s=c.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/);if(s)return [s[1]*255,s[2]*255,s[3]*255,s[4]===undefined?1:+s[4]];return [0,0,0,0]};
  const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
  const over=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3]));
  const hex=h=>{const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
  const tops=[...document.querySelectorAll('#app .pop-layer')],top=tops[tops.length-1]||document.getElementById('app');
  const w=document.createTreeWalker(top,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){const s=w.currentNode.textContent.trim(),el=w.currentNode.parentElement;if(!s||!el.checkVisibility({opacityProperty:true}))continue;
    if(!el.getBoundingClientRect().width||el.closest('.ph,select,option,.dk-text,svg'))continue;
    const cs=getComputedStyle(el);let op=1,layers=[],img=false,off=false,onPhoto=false;
    for(let e=el;e&&e!==document.body;e=e.parentElement){const c=getComputedStyle(e),b=parse(c.backgroundColor);
      if(e.disabled)off=true;
      if(b[3]>0){layers.push({b,at:op})}
      if(+c.opacity<1){op*=+c.opacity}
      if(e.matches('.pop-sheet,.pop-look')&&T.look==='photo'){layers.push({b:parse(T.vars['--sheet'].replace('/',' ')),at:op});onPhoto=true;break}
      /* the example page in the theme editor paints the background again, so nothing under it shows through */
      if(e.id==='th-ex')break;
      /* a menu with the pop-up picture faintly behind it */
      if(T.look==='photo'&&e.matches('.lib-menu,.ls-menu,.ls-pop,.lb-bar,.qs-kmenu,.sb-drop')){layers.push({b:parse(T.vars[e.closest('.pop-sheet')?'--q-menu-k':'--menu-k'].replace('/',' ')),at:op});onPhoto=true;break}
      if(c.backgroundImage!=='none')img=true;
      if(b[3]>=1&&op===1)break}
    if(off||img)continue;
    const base=onPhoto?T.popTones:(home&&!tops.length?(el.closest('.home-top')?T.page:T.tones):T.page);let low=99;
    for(const x of base){let bg=hex(x);for(const l of [...layers].reverse())bg=over(l.b,bg);
      const c=parse(cs.color);c[3]*=op;const fg=over(c,bg),a=lum(fg),b=lum(bg);low=Math.min(low,(Math.max(a,b)+.05)/(Math.min(a,b)+.05))}
    const px=parseFloat(cs.fontSize),big=px>=24||(px>=18.6&&+cs.fontWeight>=700);
    if(low<(big?3:4.45)){const k=(el.className||el.tagName)+'|'+cs.color+layers.length;if(!seen.has(k)){seen.add(k);bad.push(`${s.slice(0,24)} [${el.className||el.tagName}<${el.parentElement.className}] ${low.toFixed(2)}`)}}}
  return bad};
