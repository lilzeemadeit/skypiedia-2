// Browser checks for pieces that live in their own files: every tests/pieces/*.cjs, on a phone-sized screen.
// Run with: node tests/pieces.cjs [name]. Each file is:  module.exports=async({page,open,check,shot})=>{…}
//   open({test:1, seed:{…}})  a fresh page (the test version when test is set), with seed saved as localStorage first
//   check('a plain sentence', true or false, 'a note')
const path=require('path'),fs=require('fs'),http=require('http');
let pw;try{pw=require(process.env.PLAYWRIGHT_PATH||'playwright')}catch(e){pw=require('/opt/node22/lib/node_modules/playwright')}
const ROOT=path.join(__dirname,'..'),TYPES={'.html':'text/html','.json':'application/json'};
const server=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,u);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const results=[],check=(name,ok,note)=>results.push({name,ok:!!ok,note});
(async()=>{const b=await pw.chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'}),dir=path.join(__dirname,'pieces');
  for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.cjs')&&(!process.argv[2]||f===process.argv[2]+'.cjs'))){
    const errs=[];let ctx;
    const open=async({test,seed,scale}={})=>{if(ctx)await ctx.close();ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:scale||1});const p=await ctx.newPage();p.setDefaultTimeout(6000);
      p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/fonts\.googleapis|ERR_|Failed to load/.test(m.text()))errs.push(m.text())});
      const base=`http://127.0.0.1:${server.address().port}/`;await p.route('**/favicon.ico',r=>r.fulfill({status:204}));
      if(seed){await p.goto(base+'version.json');await p.evaluate(s=>{for(const k in s)localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k]))},seed)}
      await p.addInitScript(fs.readFileSync(path.join(__dirname,'readable.js'),'utf8'));
      await p.goto(base+(test?'test/':''));await p.waitForTimeout(350);return p};
    try{await require(path.join(dir,f))({open,check,ROOT})}catch(e){check(f+' ran to the end',false,String(e&&e.stack||e).slice(0,600))}
    check(`${f}: no errors on the page`,!errs.length,[...new Set(errs)].slice(0,4).join(' | '))}
  for(const r of results)console.log((r.ok?'✓ ':'✗ ')+r.name+(r.note&&!r.ok?'  ('+r.note+')':''));
  const bad=results.filter(r=>!r.ok).length;console.log(`${results.length-bad} of ${results.length} piece checks pass`);await b.close();server.close();process.exit(bad?1:0)})();
