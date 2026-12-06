const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {JSDOM,VirtualConsole}=require('jsdom');
const bundle=fs.readFileSync(path.join(__dirname,'dist/ipsc-ontario.user.js'),'utf8');
const preview=path.resolve(__dirname,'../../tracker/preview');
const delay=()=>new Promise(r=>setTimeout(r,80));
const fixtures=[['calendar.html','Calendar.jsp','#ic-shell'],['5864.html','matchView/5864','#ipsc-signup'],['signup.html','register/5877','#ipsc-signup'],['members.html','MemberList.jsp','#ipsc-directory'],['history.html','showMatchHistory.jsp?memberId=6125','#ipsc-directory'],['ranking.html','ranking','#ipsc-ranking'],['overall.html','OverallResults.jsp?matchId=5542','#ir-official']];
for(const [file,route,selector] of fixtures)test('bundled userscript renders '+route+' without writes or external resources',async t=>{
 if(!fs.existsSync(path.join(preview,file))){t.skip('Private saved fixture is unavailable');return;}
 const errors=[],requests=[];
 const vc=new VirtualConsole();vc.on('error',(...x)=>errors.push(x.join(' ')));vc.on('jsdomError',e=>{if(!/Could not parse CSS/.test(e.message))errors.push(e.message);});
 const dom=new JSDOM(fs.readFileSync(path.join(preview,file),'utf8'),{url:'https://reg.ipsc-ont.org/registration/'+route,runScripts:'outside-only',virtualConsole:vc});
 const w=dom.window,observers=[];
 const Observer=w.MutationObserver;w.MutationObserver=class extends Observer{constructor(fn){super(fn);observers.push(this);}};
 t.after(()=>{observers.forEach(o=>o.disconnect());dom.window.close();});
 await new Promise(resolve=>w.document.readyState==='loading'?w.document.addEventListener('DOMContentLoaded',resolve,{once:true}):resolve());
 // Sanitized DOM only: official scripts, inline handlers and network resources never execute.
 w.document.querySelectorAll('script,link,iframe').forEach(n=>n.remove());
 const values=new Map();w.GM={getValue:async(k,d)=>values.has(k)?values.get(k):d,setValue:async(k,v)=>values.set(k,structuredClone(v)),deleteValue:async k=>values.delete(k),listValues:async()=>[...values.keys()]};
 w.fetch=async(url,options={})=>{requests.push({url,options});assert.equal(options.method||'GET','GET');return {ok:true,text:async()=>'<table id="matchesPast"><tbody></tbody></table>'};};
 w.AbortSignal=AbortSignal;w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
 const forms=[...w.document.forms],controls=forms.flatMap(f=>[...f.elements]);
 w.eval(bundle);await delay();
 assert.ok(w.document.querySelector(selector),'modern view missing');assert.equal(w.document.querySelectorAll('#ipsc-utility').length,1);assert.ok(w.document.querySelector('meta[name="viewport"]'));
 assert.ok(w.document.querySelector('[data-signup-settings]'),'global presets missing');
 if(route==='matchView/5864'){const link=w.document.querySelector('[data-direct-signup]');assert.ok(link);assert.equal(link.getAttribute('href'),Date.now()>=Date.parse('2026-12-10T03:00:00Z')?'/registration/register/5864':null);}
 for(const control of controls){assert.ok(control.isConnected,'native control removed');assert.ok(forms.includes(control.form),'native form association changed');}
 const language=w.document.querySelector('#ipsc-utility select');language.value='zh';language.dispatchEvent(new w.Event('change'));await delay();assert.equal(values.get('ipsc-ontario:v1:local:ipscLanguage'),'zh');
 if(file==='calendar.html'){
   const watch=w.document.querySelector('.ic-actions button[aria-pressed]');assert.ok(watch,'watch control missing');watch.click();await delay();
   assert.equal(values.get('ipsc-ontario:v1:sync:watchedMatches').length,1);
   assert.ok(w.document.querySelector('.ic-actions button[aria-pressed="true"]'));
 }
 w.document.querySelector('#ipsc-userscript-tools').click();assert.ok(w.document.querySelector('#ipsc-userscript-dialog').open);assert.ok(w.document.querySelector('#importer input[type=file]'));
 w.document.querySelector('#ipsc-userscript-dialog button').click();assert.equal(w.document.querySelector('#ipsc-userscript-dialog').open,false);
 w.eval(bundle);await delay();assert.equal(w.document.querySelectorAll('#ipsc-utility').length,1);assert.equal(w.document.querySelectorAll('#ipsc-userscript-tools').length,1);
 assert.deepEqual(errors,[]);assert.ok(requests.every(r=>(r.options.method||'GET')==='GET'));
});
test('distribution is self-contained, domain scoped, content isolated and has no registration calls',()=>{
 assert.match(bundle,/@inject-into\s+content/);assert.match(bundle,/@noframes/);assert.match(bundle,/@match\s+https:\/\/reg\.ipsc-ont\.org\/registration\/\*/);
 assert.doesNotMatch(bundle,/@require\s|@connect\s|GM\.xmlHttpRequest|chrome\.runtime|\.requestSubmit\(|\.submit\(|method:\s*['"]POST/i);
});
