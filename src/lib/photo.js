/* A theme's background photo: made smaller when you pick it, and kept on this device under its own key. */
const PHOTO={
  BIG:300000,   // most letters one saved photo may take (about 220 KB)
  SPARE:300000, // room always left over, so decks and lists can still be saved
  /* saves it, or says no (false) and leaves things as they were when there isn't room */
  keep(id,data){const k=CONFIG.keys.photo+id;let old=null;
    try{old=localStorage.getItem(k);localStorage.setItem(k,data);localStorage.setItem(CONFIG.keys.photo+'room','x'.repeat(PHOTO.SPARE));localStorage.removeItem(CONFIG.keys.photo+'room');return true}
    catch(e){try{localStorage.removeItem(CONFIG.keys.photo+'room');if(old===null)localStorage.removeItem(k);else localStorage.setItem(k,old)}catch(e2){}return false}},
  /* {data, tone} from a picked file; fails if it isn't a picture this browser can open */
  async read(file){const url=URL.createObjectURL(file);
    try{const im=new Image();im.src=url;await im.decode();
      const draw=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);return c};
      let side=1600,q=.8,data;
      do{const k=Math.min(1,side/Math.max(im.naturalWidth,im.naturalHeight));data=draw(Math.max(1,Math.round(im.naturalWidth*k)),Math.max(1,Math.round(im.naturalHeight*k))).toDataURL('image/jpeg',q);
        if(q>.55)q-=.1;else side*=.8}while(data.length>PHOTO.BIG&&side>300);
      return {data,tone:PHOTO.tone(draw(48,48).getContext('2d').getImageData(0,0,48,48).data)}}
    finally{URL.revokeObjectURL(url)}},
  /* the same picture, softer: n = 1 (barely) to 100 (all glow). A real blur worked out here, dot by dot, because not every browser can
     do it, and counted in light rather than in color numbers, so bright spots glow the way they do through a soft lens.
     Every result stays between the picture's darkest and lightest, so words that read on the picture still do. Remembered per step */
  _soft:new Map(),_srcs:new Map(),
  async soft(data,n){const id=data.length+data.slice(-40)+data.slice(200,240),k=n+'.'+id;if(PHOTO._soft.has(k))return PHOTO._soft.get(k);
    let im=PHOTO._srcs.get(id);if(!im){im=new Image();im.src=data;await im.decode();PHOTO._srcs.clear();PHOTO._srcs.set(id,im)}
    /* how far the blur spreads, as a part of the picture's width; softer pictures need fewer dots, so they're quick too */
    const W0=im.naturalWidth,far=.0007+.05*Math.pow(n/100,1.5),w=Math.max(2,Math.round(Math.min(W0,1400,Math.max(260,4/far)))),h=Math.max(2,Math.round(w*im.naturalHeight/W0));
    const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
    /* halve it step by step on the way down, or fine detail turns to speckles */
    let src=im,sw=W0,sh=im.naturalHeight;while(sw>w*2){const a=document.createElement('canvas');a.width=sw=Math.ceil(sw/2);a.height=sh=Math.ceil(sh/2);const q=a.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(src,0,0,sw,sh);src=a}
    g.drawImage(src,0,0,w,h);const d=g.getImageData(0,0,w,h);PHOTO.blur(d.data,w,h,far*w);g.putImageData(d,0,0);
    const out=c.toDataURL('image/jpeg',.9);if(PHOTO._soft.size>24)PHOTO._soft.clear();PHOTO._soft.set(k,out);return out},
  /* three passes of a moving average, both ways: as smooth as the real thing. s = spread in dots, parts of a dot count too */
  blur(px,w,h,s){const r=(Math.sqrt(4*s*s+1)-1)/2,R=Math.floor(r),f=r-R,div=1/(2*r+1),N=Math.max(w,h),line=new Float32Array(N),buf=new Float32Array(w*h);
    const pass=(len,many,step,next)=>{for(let j=0;j<many;j++){const o=j*next;for(let t=0;t<3;t++){for(let i=0;i<len;i++)line[i]=buf[o+i*step];
        const at=i=>line[i<0?0:i>=len?len-1:i];let sum=0;for(let i=-R;i<=R;i++)sum+=at(i);
        for(let i=0;i<len;i++){buf[o+i*step]=(sum+f*(at(i-R-1)+at(i+R+1)))*div;sum+=at(i+R+1)-at(i-R)}}}};
    for(let c=0;c<3;c++){for(let i=0;i<w*h;i++){const v=px[i*4+c];buf[i]=v*v}pass(w,h,1,w);pass(h,w,w,1);for(let i=0;i<w*h;i++)px[i*4+c]=Math.sqrt(buf[i])+.5}},
  /* a small one for a theme's tile */
  async thumb(data){const im=new Image();im.src=data;await im.decode();for(const side of [240,160,100]){const r=Math.min(1,side/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*r));c.height=Math.max(1,Math.round(im.naturalHeight*r));
      const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.7);if(d.length<14000)return d}},
  /* its darkest, middle and lightest areas (leaving out the odd extreme spot) */
  tone(px){const a=[];for(let i=0;i<px.length;i+=4)a.push(COLOR.hex([px[i],px[i+1],px[i+2]]));
    a.sort((x,y)=>COLOR.lum(x)-COLOR.lum(y));return [.05,.3,.5,.7,.95].map(k=>a[Math.floor(k*(a.length-1))])},
};
