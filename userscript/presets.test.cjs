const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {JSDOM}=require('jsdom'),createStorage=require('./storage.js');
const code=fs.readFileSync(__dirname+'/../utils/signupPresets.js','utf8');
const settle=()=>new Promise(r=>setTimeout(r,20));
function page(values,division='Production Optics',member='42'){
 const select=(name,options)=>`<select name="${name}">${options.map(o=>`<option>${o}</option>`).join('')}</select>`;
 const dom=new JSDOM(`<form><section id="ipsc-signup"><div class="is-fields">${select('discipline',['Handgun'])}${select('division',['Production',division])}${select('power_factor',['Minor','Major'])}${select('category',['','Senior'])}</div><input name="match_id" value="999"><input name="match_squad_id" value="1000"></section></form>`,{runScripts:'outside-only'});
 const w=dom.window;let submits=0;w.document.querySelector('form').addEventListener('submit',e=>{submits++;e.preventDefault();});
 w.chrome={storage:createStorage({getValue:async(k,d)=>values.has(k)?values.get(k):d,setValue:async(k,v)=>values.set(k,structuredClone(v)),deleteValue:async k=>values.delete(k),listValues:async()=>[...values.keys()]})};
 w.eval(code);w.installSignupPresets(w.document.querySelector('section'),w.document.querySelector('form'),member);
 return {w,close:()=>w.close(),submits:()=>submits};
}
test('save and auto-apply signup preset on a different page without submitting or saving match/squad',async()=>{
 const values=new Map(),first=page(values);await settle();
 first.w.document.querySelector('[name=division]').value='Production Optics';first.w.document.querySelector('[name=category]').value='Senior';
 first.w.document.querySelector('[data-preset=save]').click();await settle();
 const saved=values.get('ipsc-ontario:v1:local:signupPreference:42');assert.deepEqual(saved,{discipline:'Handgun',division:'Production Optics',power_factor:'Minor',category:'Senior'});assert.equal(first.submits(),0);first.close();
 const second=page(values);await settle();assert.equal(second.w.document.querySelector('[name=division]').value,'Production Optics');assert.equal(second.w.document.querySelector('[name=category]').value,'Senior');
 assert.equal(second.w.document.querySelector('[name=match_squad_id]').value,'1000');assert.equal(second.submits(),0);
 second.w.document.querySelector('[data-preset=clear]').click();await settle();assert.equal(values.has('ipsc-ontario:v1:local:signupPreference:42'),false);second.close();
});
test('unsupported preset preserves the form; another account does not inherit it',async()=>{
 const values=new Map([['ipsc-ontario:v1:local:signupPreference:42',{discipline:'Handgun',division:'Open',power_factor:'Major',category:'Senior'}]]);
 const p=page(values);await settle();assert.equal(p.w.document.querySelector('[name=division]').value,'Production');assert.match(p.w.document.querySelector('[role=status]').textContent,/不支持/);assert.equal(p.submits(),0);p.close();
 const other=page(values,'Open','43');await settle();assert.equal(other.w.document.querySelector('[name=division]').value,'Production');other.close();
});
test('global preset editor works without a match page, then applies to a future signup',async()=>{
 const values=new Map(),dom=new JSDOM('<div id="ipsc-utility"><select aria-label="Language"><option value="en">English</option></select></div>',{runScripts:'outside-only',url:'https://reg.ipsc-ont.org/registration/Calendar.jsp'}),w=dom.window;
 w.chrome={storage:createStorage({getValue:async(k,d)=>values.has(k)?values.get(k):d,setValue:async(k,v)=>values.set(k,structuredClone(v)),deleteValue:async k=>values.delete(k),listValues:async()=>[...values.keys()]})};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.eval(fs.readFileSync(__dirname+'/../utils/signupSettings.js','utf8'));w.installSignupSettings(w.document.querySelector('#ipsc-utility'));
 w.document.querySelector('[data-signup-settings]').click();await settle();
 assert.equal(w.document.forms.length,0);const dialog=w.document.querySelector('dialog');assert.ok(dialog.open);
 dialog.querySelector('[name=division]').value='Production Optics';dialog.querySelector('[name=power_factor]').value='Minor';
 [...dialog.querySelectorAll('button')].find(b=>b.textContent==='Save defaults').click();await settle();
 assert.deepEqual(values.get('ipsc-ontario:v1:local:signupDefaultsV1'),{discipline:'Handgun',division:'Production Optics',power_factor:'Minor',category:''});w.close();
 const future=page(values);await settle();assert.equal(future.w.document.querySelector('[name=division]').value,'Production Optics');assert.equal(future.submits(),0);future.close();
 values.set('ipsc-ontario:v1:local:signupPreference:42',{discipline:'Handgun',division:'Production',power_factor:'Major',category:''});
 const specific=page(values);await settle();assert.equal(specific.w.document.querySelector('[name=division]').value,'Production');assert.equal(specific.w.document.querySelector('[name=power_factor]').value,'Major');specific.close();
});
test('matchView links directly to the same match registration without fetching or submitting',()=>{
 for(const [route,expected] of [['matchView/5864','/registration/register/5864'],['register/5864','/registration/register/5864'],['Calendar.jsp',null],['matchView/not-an-id',null]]){
  const dom=new JSDOM('<div id="bar"><select aria-label="Language"><option value="en">English</option></select></div>',{url:'https://reg.ipsc-ont.org/registration/'+route,runScripts:'outside-only'}),w=dom.window;
  w.document.body.insertAdjacentHTML('beforeend','<table><tr><td>Registration Start Time:</td><td>2020-01-01 12:00 Wed</td></tr></table>');
  w.fetch=()=>{throw Error('Unexpected request');};w.eval(fs.readFileSync(__dirname+'/../utils/signupSettings.js','utf8'));w.installSignupSettings(w.document.querySelector('#bar'));
  const link=w.document.querySelector('[data-direct-signup]');if(expected){assert.equal(link.getAttribute('href'),expected);assert.equal(link.origin,'https://reg.ipsc-ont.org');}else assert.equal(link,null);w.close();
 }
});
test('signup gate stays disabled until Toronto opening time and enables locally without navigation',()=>{
 const dom=new JSDOM('<div id="bar"></div><table><tr><td>Registration Start Time:</td><td>2026-12-09 22:00 Wed / registrationType.OnlineWebsite</td></tr></table>',{url:'https://reg.ipsc-ont.org/registration/matchView/5864',runScripts:'outside-only'}),w=dom.window;
 let now=Date.parse('2026-12-10T02:59:59Z'),tick;w.Date.now=()=>now;w.setInterval=fn=>{tick=fn;};w.fetch=()=>{throw Error('Unexpected request');};
 w.eval(fs.readFileSync(__dirname+'/../utils/signupSettings.js','utf8'));w.installSignupSettings(w.document.querySelector('#bar'));const link=w.document.querySelector('[data-direct-signup]');
 assert.equal(link.hasAttribute('href'),false);assert.equal(link.getAttribute('aria-disabled'),'true');assert.match(link.textContent,/0:00:01/);
 assert.equal(link.dispatchEvent(new w.MouseEvent('click',{cancelable:true})),false);
 now+=1000;tick();assert.equal(link.getAttribute('href'),'/registration/register/5864');assert.equal(link.getAttribute('aria-disabled'),'false');assert.match(w.location.pathname,/matchView/);
 w.document.querySelector('td+td').textContent='Not announced';assert.equal(w.signupOpeningTime(w.document),null);
 w.document.querySelector('td+td').textContent='2026-07-01 18:00';assert.equal(w.signupOpeningTime(w.document).at,Date.parse('2026-07-01T22:00:00Z'));
 w.document.querySelector('td+td').textContent='2026-03-08 02:30';assert.equal(w.signupOpeningTime(w.document),null);
 w.close();
});
