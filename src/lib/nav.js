/* Moving between screens and pop-ups.
   Every screen and every pop-up is a browser history entry, so back, swipe-back and refresh all work:
   - back closes the top pop-up first, then goes to the screen you came from (or home if there is none),
   - refresh shows the same screen with the same pop-ups open (the browser keeps history.state; sessionStorage is a backup),
   - × on a pop-up closes only that pop-up; nothing closes a pop-up you didn't ask to close.
   Links: data-go="screen" opens a screen; data-back goes back; data-pop="name" (+ data-id, or data-params='{…}') opens a pop-up;
   data-close closes the top pop-up; data-closeall closes every pop-up. #card=ID in the address opens that card. */
const HOME={name:'home',params:{},pops:[],depth:0};
const nav={
  state(){const s=history.state;return s&&s.name?s:null},
  cur(){return this.state()||HOME},
  push(st){history.pushState(st,'');this.show(st)},
  replace(st){history.replaceState(st,'');this.show(st)},
  go(name,params){const c=this.cur();this.push({name,params:params||{},pops:[],depth:(c.depth||0)+1})},
  pop(name,params){const c=this.cur();this.push({...c,pops:[...(c.pops||[]),{name,params:params||{}}],depth:(c.depth||0)+1})},
  /* change the top pop-up's (or the screen's) details without a new history entry */
  update(params){const c=this.cur(),pops=[...(c.pops||[])];
    if(pops.length){const t=pops[pops.length-1];pops[pops.length-1]={...t,params:{...t.params,...params}};this.replace({...c,pops})}
    else this.replace({...c,params:{...c.params,...params}})},
  close(){const c=this.cur();if(!(c.pops||[]).length)return this.back();
    if(c.depth>0)history.back();else this.replace({...c,pops:c.pops.slice(0,-1)})},
  closeAll(){const c=this.cur(),n=(c.pops||[]).length;if(!n)return;
    if(c.depth>=n)history.go(-n);else this.replace({...c,pops:[]})},
  back(){const c=this.state();
    if(c&&c.depth>0)history.back();
    else this.replace({...HOME})},
  redraw(){this.show(this.cur(),true)},
  show(st,keepScroll){
    st={...HOME,...st,pops:st.pops||[]};
    try{sessionStorage.setItem(CONFIG.keys.nav,JSON.stringify(st))}catch(e){}
    const app=document.getElementById('app');
    const keep=keepScroll?[...app.querySelectorAll('.pop-sheet')].map(x=>x.scrollTop):[];
    const y=keepScroll?scrollY:0;
    const draw=SCREENS[st.name]&&!SCREENS[st.name].popup?SCREENS[st.name]:SCREENS.soon;
    app.dataset.screen=draw===SCREENS.soon?'soon':st.name;
    app.dataset.pops=st.pops.map(p=>p.name).join(' ');
    app.innerHTML=draw(st.params||{},st.name)+st.pops.map((p,i)=>{const d=SCREENS[p.name];
      return `<div class="pop-layer" data-pop-name="${esc(p.name)}" style="z-index:${20+i}"><div class="pop-sheet sheet">${d?d(p.params||{}):''}</div></div>`}).join('');
    document.body.classList.toggle('has-pop',st.pops.length>0);
    app.querySelectorAll('.pop-sheet').forEach((x,i)=>{if(keep[i])x.scrollTop=keep[i]});
    window.scrollTo(0,y);
  },
  start(){
    let st=this.state();
    if(!st){try{st=JSON.parse(sessionStorage.getItem(CONFIG.keys.nav))}catch(e){}}
    if(!st||!st.name)st={...HOME};
    const fromHash=()=>{const m=decodeURIComponent(location.hash||'').match(/^#card=([\w-]+)/);
      history.replaceState(this.state(),'',location.pathname+location.search);
      if(m&&E.BY[m[1].toUpperCase()])this.pop('card',{id:m[1].toUpperCase()})};
    history.replaceState(st,'');this.show(st);fromHash();
    addEventListener('hashchange',fromHash);
    addEventListener('popstate',e=>this.show(e.state&&e.state.name?e.state:{...HOME}));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&(this.cur().pops||[]).length)this.close()});
    document.addEventListener('click',e=>{
      const t=e.target.closest('[data-go],[data-back],[data-pop],[data-close],[data-closeall]');if(!t)return;
      if(t.tagName==='A'&&t.target==='_blank')return;
      e.preventDefault();
      if(t.dataset.go)this.go(t.dataset.go);
      else if(t.dataset.pop)this.pop(t.dataset.pop,t.dataset.params?JSON.parse(t.dataset.params):t.dataset.id?{id:t.dataset.id}:{});
      else if('closeall' in t.dataset)this.closeAll();
      else if('close' in t.dataset)this.close();
      else this.back();
    });
  },
};
