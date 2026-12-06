/* Device-wide defaults can be edited before any registration form exists. */
function signupOpeningTime(doc){
 const values=[...doc.querySelectorAll('td')].filter(td=>td.textContent.trim()==='Registration Start Time:').map(td=>td.nextElementSibling?.textContent.trim()||'');
 const dates=[...new Set(values.map(v=>v.match(/\b(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})(?::(\d{2}))?\b/)?.slice(1).map((v,i)=>i===2?(v||'00'):v).join(' ')).filter(Boolean))];
 if(dates.length!==1)return null;
 const [day,minute,second]=dates[0].split(' '),target=day+' '+minute+':'+second;
 const wall=Date.parse(day+'T'+minute+':'+second+'Z');if(!Number.isFinite(wall))return null;
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const candidates=[4,5].map(offset=>wall+offset*3600000).filter(time=>{const p=Object.fromEntries(fmt.formatToParts(time).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`===target;});
 // If the autumn clock change repeats a time, wait for the later occurrence.
 return candidates.length?{at:Math.max(...candidates),label:day+' '+minute+' Toronto'}:null;
}
function installSignupSettings(bar){
 if(bar.querySelector('[data-signup-settings]'))return;
 const button=document.createElement('button');button.type='button';button.dataset.signupSettings='1';
 const zh=()=>bar.querySelector('select[aria-label="Language"]')?.value==='zh';
 const match=location.pathname.replace(/;jsessionid=[^/;]*/gi,'').match(/^\/registration\/(matchView|register)\/(\d+)\/?$/);
 let signupLink,opening;
 if(match&&(match[1]==='matchView'||!document.querySelector('form#competitors'))){
  opening=signupOpeningTime(document);
  signupLink=document.createElement('a');signupLink.dataset.directSignup='1';
  signupLink.style.cssText='background:#fff;color:#087d80;padding:9px 12px;border-radius:8px;font-weight:700;text-decoration:none';bar.append(signupLink);
 }
 const label=()=>{button.textContent=zh()?'报名预设':'Signup presets';if(signupLink){
  const remaining=opening?Math.max(0,Math.ceil((opening.at-Date.now())/1000)):null,ready=remaining===0;
  signupLink.setAttribute('aria-disabled',String(!ready));signupLink.tabIndex=ready?0:-1;signupLink.style.opacity=ready?'1':'.55';signupLink.style.cursor=ready?'pointer':'not-allowed';
  if(ready)signupLink.href='/registration/register/'+match[2];else signupLink.removeAttribute('href');
  if(ready)signupLink.textContent=match[1]==='matchView'?(zh()?'进入报名':'Go to signup'):(zh()?'重新打开报名页':'Reload signup');
  else if(remaining===null)signupLink.textContent=zh()?'开放时间未确认':'Opening time unavailable';
  else{const hours=Math.floor(remaining/3600),minutes=Math.floor(remaining%3600/60),seconds=remaining%60;signupLink.textContent=(zh()?'距报名 ':'Opens in ')+hours+':'+String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0');}
  signupLink.title=(opening?opening.label+' · ':'')+(zh()?'以官网页面公布时间和本机时钟判断；不自动刷新或提交。':'Based on the published time and device clock. No automatic refresh or submission.');
 }};
 if(signupLink){signupLink.addEventListener('click',event=>{label();if(signupLink.getAttribute('aria-disabled')==='true')event.preventDefault();});setInterval(label,1000);document.addEventListener('visibilitychange',label);window.addEventListener('pageshow',label);}
 label();bar.querySelector('select')?.addEventListener('change',label);bar.append(button);
 button.onclick=async()=>{
  let dialog=document.querySelector('#ipsc-signup-settings');if(dialog)dialog.remove();
  const t=(en,cn)=>zh()?cn:en;dialog=document.createElement('dialog');dialog.id='ipsc-signup-settings';
  Object.assign(dialog.style,{width:'min(500px,94vw)',maxHeight:'90vh',overflow:'auto',padding:'22px',border:'1px solid #9ac4bb',borderRadius:'16px',font:'16px system-ui',color:'#183f35',background:'white'});
  const title=document.createElement('h2');title.textContent=t('Signup presets','报名预设');
  const note=document.createElement('p');note.textContent=t('Set these before registration opens. Common options are suggestions, not this match’s available choices. Defaults apply on this device; a saved member-specific preset takes priority.','报名开放前即可设置。常见选项仅供预设，不代表该比赛实际提供。本机通用预设；已有会员专属预设时优先使用专属预设。');
  const fields={};
  const choices={discipline:['Handgun','MiniRifle'],division:['Production','Production Optics','Production Optics Light','Classic','Open','Standard','Optics','Revolver'],power_factor:['Minor','Major'],category:['','Junior','Lady','Senior','SuperSenior','GrandSenior','LadySenior','SuperJunior']};
  const names={discipline:t('Discipline','枪种'),division:'Division',power_factor:'Power Factor',category:'Category'};
  dialog.append(title,note);
  for(const [key,options] of Object.entries(choices)){
   const label=document.createElement('label');label.textContent=names[key];label.style.display='block';label.style.margin='12px 0';
   const select=document.createElement('select');select.name=key;select.setAttribute('aria-label',names[key]);Object.assign(select.style,{display:'block',width:'100%',font:'inherit',padding:'10px'});
   for(const value of options)select.append(new Option(value||t('None','无'),value));fields[key]=select;label.append(select);dialog.append(label);
  }
  const status=document.createElement('p');status.setAttribute('role','status');
  const action=(en,cn,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t(en,cn);b.onclick=fn;b.style.cssText='padding:10px;margin:5px;font:inherit';dialog.append(b);return b;};
  const storage=typeof chrome!=='undefined'&&chrome.storage?.local;
  const save=action('Save defaults','保存通用预设',async()=>{save.disabled=true;try{await storage.set({signupDefaultsV1:Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.value]))});status.textContent=t('Saved. On a signup page, supported choices will be filled in. Review them and submit manually. Reload an already-open signup page to apply.','已保存。打开报名页后会套用支持的选项，请核对后手动提交。已打开的报名页需刷新。');}catch{status.textContent=t('Could not save. Please try again.','保存失败，请重试。');}finally{save.disabled=false;}});
  const clear=action('Clear defaults','清除通用预设',async()=>{clear.disabled=true;try{await storage.remove('signupDefaultsV1');status.textContent=t('Defaults cleared. Member-specific presets are unchanged.','已清除通用预设，会员专属预设保持不变。');}catch{status.textContent=t('Could not clear.','清除失败。');}finally{clear.disabled=false;}});
  action('Close','关闭',()=>dialog.close());dialog.append(status);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();button.focus();});dialog.showModal();
  save.disabled=clear.disabled=true;
  try{if(!storage)throw Error();const data=(await storage.get('signupDefaultsV1')).signupDefaultsV1;
   if(data)for(const [key,input] of Object.entries(fields)){const value=data[key];if(typeof value==='string'){if(![...input.options].some(o=>o.value===value))input.append(new Option(value,value));input.value=value;}}
   save.disabled=clear.disabled=false;
  }catch{status.textContent=t('Storage unavailable. Enable the extension or Userscripts storage permissions.','存储不可用，请启用扩展或 Userscripts 存储权限。');}
 };
}
