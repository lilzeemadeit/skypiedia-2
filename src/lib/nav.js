/* Moving between screens.
   Every screen is a browser history entry, so the back button, swipe-back and refresh all work:
   - back goes to the screen you came from (or home if there is none),
   - refresh shows the same screen again (the browser keeps history.state; sessionStorage is a backup).
   Links: any element with data-go="screen" opens that screen; data-back goes back. */
const nav={
  state(){return history.state&&history.state.name?history.state:null},
  go(name,params){
    const cur=this.state()||{depth:0};
    const st={name,params:params||{},depth:(cur.depth||0)+1};
    history.pushState(st,'');this.show(st);
  },
  back(){
    const cur=this.state();
    if(cur&&cur.depth>0)history.back();
    else{const st={name:'home',params:{},depth:0};history.replaceState(st,'');this.show(st)}
  },
  show(st){
    try{sessionStorage.setItem(CONFIG.keys.nav,JSON.stringify(st))}catch(e){}
    const draw=SCREENS[st.name]||SCREENS.soon;
    const app=document.getElementById('app');
    app.dataset.screen=SCREENS[st.name]?st.name:'soon';
    app.innerHTML=draw(st.params||{},st.name);
    window.scrollTo(0,0);
  },
  start(){
    let st=this.state();
    if(!st){try{st=JSON.parse(sessionStorage.getItem(CONFIG.keys.nav))}catch(e){}}
    if(!st||!st.name)st={name:'home',params:{},depth:0};
    history.replaceState(st,'');this.show(st);
    addEventListener('popstate',e=>this.show(e.state&&e.state.name?e.state:{name:'home',params:{},depth:0}));
    document.addEventListener('click',e=>{
      const g=e.target.closest('[data-go]');if(g){e.preventDefault();this.go(g.dataset.go);return}
      const b=e.target.closest('[data-back]');if(b){e.preventDefault();this.back()}
    });
  },
};
