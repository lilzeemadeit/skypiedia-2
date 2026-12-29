/* Color math for themes: how readable one color is on another, and small nudges until it is.
   Colors are "#rrggbb". Readable = contrast of at least 4.5 to 1 (the WCAG AA rule for normal text). */
const COLOR={
  MIN:4.5,INK:'#1d1b22',PAPER:'#ffffff',
  rgb(h){const n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255]},
  hex(c){return '#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')},
  /* "30 28 36", for rgb(var(--x)/.5) in the styles */
  trio(h){return COLOR.rgb(h).join(' ')},
  /* brightness, remembered so the same color isn't worked out twice */
  _l:new Map(),
  lum(h){let v=COLOR._l.get(h);if(v===undefined){if(COLOR._l.size>9000)COLOR._l.clear();COLOR._l.set(h,v=COLOR._lum(h))}return v},
  _lum(h){const [r,g,b]=COLOR.rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b},
  contrast(a,b){const x=COLOR.lum(a),y=COLOR.lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)},
  /* color a laid over color b, a being this solid (0–1) */
  over(a,b,k){const x=COLOR.rgb(a),y=COLOR.rgb(b);return COLOR.hex(x.map((v,i)=>v*k+y[i]*(1-k)))},
  /* the worst contrast of a color on any of these backgrounds */
  worst(c,ons){let m=99;const x=COLOR.lum(c)+.05;for(const o of ons){const y=COLOR.lum(o)+.05,k=x>y?x/y:y/x;if(k<m)m=k}return m},
  hsl(h){const [r,g,b]=COLOR.rgb(h).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;
    if(!d)return [0,0,l];const s=d/(1-Math.abs(2*l-1)),k=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return [k*60,s,l]},
  fromHsl(h,s,l){const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))};return COLOR.hex([f(0),f(8),f(4)])},
  /* same color, made just light (or dark) enough to read on all of these */
  fit(c,ons,lighter,min=COLOR.MIN){const [h,s,l]=COLOR.hsl(c);
    for(let i=0;i<=50;i++){const x=COLOR.fromHsl(h,s,lighter?l+(1-l)*i/50:l*(1-i/50));if(COLOR.worst(x,ons)>=min)return x}
    return lighter?COLOR.PAPER:'#000000'},
  /* black or white-ish writing, whichever reads better on all of these */
  ink(ons){return COLOR.worst(COLOR.PAPER,ons)>=COLOR.worst(COLOR.INK,ons)?COLOR.PAPER:COLOR.INK},
  /* a quieter version of the writing color for small details, still readable */
  soft(ink,ons){for(let k=.28;k>0;k-=.04){const c=COLOR.over(ons[0],ink,k);if(COLOR.worst(c,ons)>=COLOR.MIN)return c}return ink},
  /* how different two colors look (0 = the same, under about 18 is easy to mix up) */
  apart(a,b){const lab=h=>{const [r,g,b]=COLOR.rgb(h).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
      const x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return [116*y-16,500*(x-y),200*(y-z)]};
    const p=lab(a),q=lab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])},
  /* a plain word for a color, a key in the words file */
  word(c){const [h,s,l]=COLOR.hsl(c);if(s>.2&&l<.36&&l>.12&&(h>=325||h<10))return 'cWine';if(l<.12)return 'cBlack';if(l>.95)return 'cWhite';if(s<.12)return 'cGray';
    return h<14?'cRed':h<38?(l<.4?'cBrown':'cOrange'):h<66?'cYellow':h<160?'cGreen':h<192?'cTeal':h<248?'cBlue':h<284?'cPurple':h<340?'cPink':'cRed'},
};
