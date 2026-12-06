const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM,VirtualConsole}=require('jsdom');
const createStorage=require('./storage.js'),fixture=path.resolve(__dirname,'../../tracker/preview/signup.html');
const wait=()=>new Promise(r=>setTimeout(r,30));
async function page(store,{readonly=false,capacity=3,disabled=false,match='5877'}={}){
 const dom=new JSDOM(fs.readFileSync(fixture,'utf8'),{url:'https://reg.ipsc-ont.org/registration/'+(readonly?'matchView/':'register/')+match,runScripts:'outside-only',virtualConsole:new VirtualConsole()}),w=dom.window,observers=[];
 await new Promise(r=>w.document.readyState==='loading'?w.document.addEventListener('DOMContentLoaded',r,{once:true}):r());
 w.document.querySelectorAll('script,link,iframe').forEach(n=>n.remove());
 const Observer=w.MutationObserver;w.MutationObserver=class extends Observer{constructor(fn){super(fn);observers.push(this);}};
 w.chrome={storage:createStorage({getValue:async(k,d)=>store.has(k)?store.get(k):d,setValue:async(k,v)=>store.set(k,structuredClone(v)),deleteValue:async k=>store.delete(k),listValues:async()=>[...store.keys()]})};
 let submissions=0;w.document.querySelectorAll('form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();submissions++;}));w.document.querySelector('#competitorAddAction')?.addEventListener('click',()=>submissions++);
 const radio=w.document.querySelector('[name=match_squad_id][value="23726"]');radio.disabled=disabled;radio.closest('tr').cells[2].textContent=String(capacity);
 if(readonly){const form=w.document.querySelector('#competitors'),div=w.document.createElement('div');while(form.firstChild)div.append(form.firstChild);form.replaceWith(div);div.querySelectorAll('input,select,button').forEach(n=>n.remove());}
 w.eval(fs.readFileSync(__dirname+'/../utils/signup.js','utf8'));w.initializeModernSignup();await wait();
 return {w,submissions:()=>submissions,close:()=>{observers.forEach(o=>o.disconnect());w.close();}};
}
test('preselect on matchView persists across pages and fills native squad without Register',async t=>{
 if(!fs.existsSync(fixture)){t.skip('Private fixture unavailable');return;}
 const store=new Map(),preview=await page(store,{readonly:true});
 preview.w.document.querySelector('[data-squad="23726"] .is-preselect').click();await wait();assert.equal(store.get('ipsc-ontario:v1:local:squadPreference:5877').squadId,'23726');assert.equal(preview.submissions(),0);preview.close();
 const signup=await page(store);assert.equal(signup.w.document.querySelector('[name=match_squad_id]:checked').value,'23726');assert.equal(signup.submissions(),0);signup.close();
 for(const options of [{capacity:0},{disabled:true},{match:'9999'}]){const p=await page(store,options);assert.equal(p.w.document.querySelector('[name=match_squad_id]:checked').value,'23725');assert.equal(p.submissions(),0);p.close();}
 const clear=await page(store,{readonly:true});[...clear.w.document.querySelectorAll('.is-squad-preset button')][0].click();await wait();assert.equal(store.has('ipsc-ontario:v1:local:squadPreference:5877'),false);clear.close();
});
