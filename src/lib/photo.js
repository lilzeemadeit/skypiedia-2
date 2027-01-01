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
  /* the same picture, softer: n = 1 to 100. Remembered, so moving a slider back and forth is instant */
  _soft:new Map(),
  async soft(data,n){const step=Math.ceil(n/10),k=step+data.length+data.slice(-40);if(PHOTO._soft.has(k))return PHOTO._soft.get(k);
    const im=new Image();im.src=data;await im.decode();const side=[0,150,96,64,46,34,26,20,15,11,8][step],r=side/Math.max(im.naturalWidth,im.naturalHeight);
    const c=(w,h)=>{const x=document.createElement('canvas');x.width=Math.max(2,Math.round(w));x.height=Math.max(2,Math.round(h));const g=x.getContext('2d');g.imageSmoothingQuality='high';return [x,g]};
    const [a,ag]=c(im.naturalWidth*r,im.naturalHeight*r);ag.drawImage(im,0,0,a.width,a.height);const [b,bg]=c(a.width*(400/side),a.height*(400/side));bg.drawImage(a,0,0,b.width,b.height);
    const d=b.toDataURL('image/jpeg',.8);if(PHOTO._soft.size>30)PHOTO._soft.clear();PHOTO._soft.set(k,d);return d},
  /* a small one for a theme's tile */
  async thumb(data){const im=new Image();im.src=data;await im.decode();for(const side of [240,160,100]){const r=Math.min(1,side/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*r));c.height=Math.max(1,Math.round(im.naturalHeight*r));
      const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);const d=c.toDataURL('image/jpeg',.7);if(d.length<14000)return d}},
  /* its darkest, middle and lightest areas (leaving out the odd extreme spot) */
  tone(px){const a=[];for(let i=0;i<px.length;i+=4)a.push(COLOR.hex([px[i],px[i+1],px[i+2]]));
    a.sort((x,y)=>COLOR.lum(x)-COLOR.lum(y));return [.05,.3,.5,.7,.95].map(k=>a[Math.floor(k*(a.length-1))])},
};
