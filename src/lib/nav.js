/* Moving between screens and pop-ups.
   Every screen and every pop-up is a browser history entry, so back, swipe-back and refresh all work:
   - back closes the top pop-up first, then goes to the screen you came from (or home if there is none),
   - refresh shows the same screen with the same pop-ups open (the browser keeps history.state; sessionStorage is a backup),
   - × on a pop-up (or a tap beside it, lib/outside.js) closes only that pop-up; nothing closes a pop-up you didn't ask to close.
   Links: data-go="screen" opens a screen; data-back goes back; data-pop="name" (+ data-id, or data-params='{…}') opens a pop-up;
   data-close closes the top pop-up; data-closeall closes every pop-up. #card=ID in the address opens that card. */
const HOME={name:'home',params:{},pops:[],depth:0};
const nav={
  state(){const s=history.state;return s&&s.name?s:null},
  cur(){return this.state()||HOME},
  /* remember how far down the page and each pop-up you were, so back and refresh bring you to the same spot */
  mark(){const c=this.state();if(!c)return;history.replaceState({...c,y:Math.round(scrollY),ys:[...document.querySelectorAll('#app .pop-sheet')].map(x=>Math.round(x.scrollTop))},'')},
  push(st){history.pushState(st,'');this.show(st)},
  replace(st){history.replaceState(st,'');this.show(st)},
  go(name,params){const c=this.cur();if(name!==c.name&&this.hold({go:[name,params]}))return;this.mark();this.push({name,params:params||{},pops:[],depth:(c.depth||0)+1});
    /* e.g. search puts the cursor in its bar when you open it (not on back or refresh) */
    const d=SCREENS[name];if(d&&d.opened)d.opened()},
  pop(name,params){this.mark();const c=this.cur();this.push({...c,pops:[...(c.pops||[]),{name,params:params||{}}],depth:(c.depth||0)+1});
    const d=SCREENS[name];if(d&&d.opened)d.opened()},
  /* change the top pop-up's (or the screen's) details without a new history entry */
  update(params){const c=this.cur(),pops=[...(c.pops||[])];
    if(pops.length){const t=pops[pops.length-1];pops[pops.length-1]={...t,params:{...t.params,...params}};this.replace({...c,pops})}
    else{const y=scrollY;this.replace({...c,params:{...c.params,...params},y,ys:[]})}},
  close(){const c=this.cur();if(!(c.pops||[]).length)return this.back();
    if(c.depth>0)history.back();else this.replace({...c,pops:c.pops.slice(0,-1)})},
  closeAll(){const c=this.cur(),n=(c.pops||[]).length;if(!n)return;
    if(c.depth>=n)history.go(-n);else this.replace({...c,pops:[]})},
  back(){const c=this.state();if(c&&!(c.pops||[]).length&&this.hold(c.depth>0?{back:1}:{go:['home',{}]}))return;
    if(c&&c.depth>0)history.back();
    else this.replace({...HOME})},
  /* leaving the themes page with unsaved changes asks first (screens/themesave.js). true = it's asking */
  hold(next){if(this.cur().name!=='themes'||!THEME.dirty())return false;this.pop('themesave',{next});return true},
  /* the browser's own back (or a swipe) has already moved by the time we hear of it: go back to where you were, then ask */
  moved(st){const was=this._at,ask=this._ask;
    if(ask){this._ask=null;if(st.name==='themes'){this.show(this._applyCarry(st));return this.hold(ask)}}
    if(was&&was.name==='themes'&&st.name!=='themes'&&THEME.dirty()){const d=(was.depth||0)-(st.depth||0);if(d){this._ask=d>0?{back:d}:{go:[st.name,st.params]};return history.go(d)}}
    this.show(this._applyCarry(st))},
  redraw(){this.show(this.cur(),true)},
  /* remember a change in the top pop-up's (or screen's) details without redrawing, e.g. what you're typing,
     so refresh keeps it but the keyboard stays up */
  quiet(params){const c=this.cur(),pops=[...(c.pops||[])];let st;
    if(pops.length){const t=pops[pops.length-1];pops[pops.length-1]={...t,params:{...t.params,...params}};st={...c,pops}}else st={...c,params:{...c.params,...params}};
    history.replaceState(st,'');try{sessionStorage.setItem(CONFIG.keys.nav,JSON.stringify(st))}catch(e){}},
  /* change a pop-up underneath the top one (e.g. moving to another card in the big picture moves the card window
     under it too). Browsers can't edit an earlier history entry, so the change waits and is applied when back
     reaches it, until the pop-up named in `until` is closed. Kept in sessionStorage so a refresh in between doesn't
     lose it. patch = {popName: params} */
  carry(patch,until){this._carry={patch,until};try{sessionStorage.setItem(CONFIG.keys.carry,JSON.stringify(this._carry))}catch(e){}},
  /* a pop-up that changes what's under it as you tap (more filters): params for the page or pop-up below, own for itself.
     What's below is redrawn right away, and carried so × and back land on it too. */
  under(params,own){const c=this.cur(),pops=[...(c.pops||[])],t=pops.pop(),b=pops[pops.length-1],p={...(b||c).params,...params};
    const top={...t,params:{...t.params,...own}};if(b)pops[pops.length-1]={...b,params:p};
    this.carry({[b?b.name:'screen:'+c.name]:p},t.name);
    const st={...c,...(b?{}:{params:p}),pops:[...pops,top]};history.replaceState(st,'');this.show(st,true)},
  _applyCarry(st){let c=this._carry;if(!c){try{c=JSON.parse(sessionStorage.getItem(CONFIG.keys.carry))}catch(e){}}
    if(!c||!c.patch)return st;
    /* only the nearest one: another card window can sit further down */
    const ps=st.pops||[],last=n=>ps.map(p=>p.name).lastIndexOf(n);
    const out={...st,params:c.patch['screen:'+st.name]||st.params,pops:ps.map((p,i)=>c.patch[p.name]&&i===last(p.name)?{...p,params:c.patch[p.name]}:p)};
    history.replaceState(out,'');
    if(!(st.pops||[]).some(p=>p.name===c.until)){this._carry=null;try{sessionStorage.removeItem(CONFIG.keys.carry)}catch(e){}}
    return out},
  show(st,keepScroll){
    st={...HOME,...st,pops:st.pops||[]};
    /* a theme you're still changing shows on the themes page only, until you save it */
    if(THEME.draft()&&(!this._at||this._at.name!==st.name))THEME.apply();this._at=st;
    try{sessionStorage.setItem(CONFIG.keys.nav,JSON.stringify(st))}catch(e){}
    const app=document.getElementById('app');
    const keep=keepScroll?[...app.querySelectorAll('.pop-sheet')].map(x=>x.scrollTop):st.ys||[];
    const y=keepScroll?scrollY:st.y||0;
    const draw=SCREENS[st.name]&&!SCREENS[st.name].popup?SCREENS[st.name]:SCREENS.soon;
    app.dataset.screen=draw===SCREENS.soon?'soon':st.name;
    app.dataset.pops=st.pops.map(p=>p.name).join(' ');
    app.innerHTML=draw(st.params||{},st.name)+st.pops.map((p,i)=>{const d=SCREENS[p.name];
      return `<div class="pop-layer" data-pop-name="${esc(p.name)}" style="z-index:${20+i}"><div class="pop-sheet sheet">${d?d(p.params||{}):''}</div></div>`}).join('');
    document.body.classList.toggle('has-pop',st.pops.length>0);
    document.body.classList.toggle('at-home',st.name==='home');
    app.querySelectorAll('.pop-sheet').forEach((x,i)=>{if(keep[i])x.scrollTop=keep[i]});
    window.scrollTo(0,y);
    /* a screen or pop-up that has to draw on itself once it's on the page (e.g. the color dropper's picture) */
    [draw,...st.pops.map(p=>SCREENS[p.name])].forEach(d=>d&&d.ready&&d.ready());
  },
  start(){
    let st=this.state();
    if(!st){try{st=JSON.parse(sessionStorage.getItem(CONFIG.keys.nav))}catch(e){}}
    if(!st||!st.name)st={...HOME};
    const fromHash=()=>{const m=decodeURIComponent(location.hash||'').match(/^#card=([\w-]+)/);
      history.replaceState(this.state(),'',location.pathname+location.search);
      if(m&&E.BY[m[1].toUpperCase()])this.pop('card',{id:m[1].toUpperCase()})};
    history.replaceState(st,'');this.show(st);fromHash();
    if('scrollRestoration' in history)history.scrollRestoration='manual';
    addEventListener('pagehide',()=>this.mark());
    addEventListener('hashchange',fromHash);
    addEventListener('popstate',e=>this.moved(e.state&&e.state.name?e.state:{...HOME}));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&(this.cur().pops||[]).length)this.close()});
    document.addEventListener('click',e=>{
      const t=e.target.closest('[data-go],[data-back],[data-pop],[data-close],[data-closeall]');if(!t)return;
      if(t.tagName==='A'&&t.target==='_blank')return;
      e.preventDefault();
      if(t.dataset.go)this.go(t.dataset.go,t.dataset.params?JSON.parse(t.dataset.params):undefined);
      else if(t.dataset.pop)this.pop(t.dataset.pop,t.dataset.params?JSON.parse(t.dataset.params):t.dataset.id?{id:t.dataset.id}:{});
      else if('closeall' in t.dataset)this.closeAll();
      else if('close' in t.dataset)this.close();
      else this.back();
    });
  },
};
