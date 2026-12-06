/* Only user-clicked, same-origin PSC downloads are read. No polling or POST. */
function initializePscLinks(){
 if(document.documentElement.dataset.ipscPscLinks)return;
 document.documentElement.dataset.ipscPscLinks='1';
 const eligible=a=>{try{const u=new URL(a.href,location.href);return u.origin===location.origin&&/\.psc$/i.test(u.pathname)&&!a.hasAttribute('data-psc-original');}catch{return false;}};
 function scan(){for(const a of document.querySelectorAll('a[href]')){if(!eligible(a)||a.dataset.pscOpen)continue;a.dataset.pscOpen='1';a.textContent=a.dataset.pscLabel||'打开成绩';a.title='直接打开 PSC 成绩报表';a.removeAttribute('download');
  const original=document.createElement('a');original.href=a.href;original.textContent=' 下载原文件';original.dataset.pscOriginal='1';original.setAttribute('download','');original.style.fontSize='0.85em';a.after(original);
 }}
 scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
 let busy=false,generation=0;
 document.addEventListener('click',async e=>{const a=e.target.closest('a[data-psc-open]');if(!a||!eligible(a)||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(busy)return;busy=true;const token=++generation,controller=new AbortController(),returnY=window.scrollY;
  let panel=document.querySelector('#ir-psc-panel');if(!panel){panel=document.createElement('section');panel.id='ir-psc-panel';document.body.prepend(panel);}
  panel.hidden=false;panel.replaceChildren();const close=document.createElement('button');close.type='button';close.textContent=/OverallResults/i.test(location.pathname)?'← 返回官网成绩':'← 返回赛事列表';const restore=()=>{generation++;controller.abort();busy=false;panel.hidden=true;document.body.classList.remove('ipsc-report-open');document.removeEventListener('keydown',escape);window.scrollTo(0,returnY);if(a.isConnected)a.focus({preventScroll:true});};const escape=e=>{if(e.key==='Escape')restore();};close.onclick=restore;document.addEventListener('keydown',escape);document.body.classList.add('ipsc-report-open');close.focus();const status=document.createElement('p');status.setAttribute('role','status');status.textContent='正在读取比赛 PSC…';const host=document.createElement('div');panel.append(close,status,host);panel.scrollIntoView({block:'start'});
  try{const response=await fetch(a.href,{credentials:'same-origin',redirect:'error',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])});if(!response.ok)throw Error('HTTP '+response.status+'；请确认官网登录状态');
   if(Number(response.headers.get('content-length'))>10485760)throw Error('文件超过 10 MB');
   const reader=response.body.getReader(),chunks=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>10485760)throw Error('文件超过 10 MB');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
   const model=await readPscFile(new Blob(chunks));if(token!==generation)return;renderResultsExplorer(host,model);status.textContent='已打开比赛成绩；未上传文件或提交报名。';
  }catch(error){if(token!==generation)return;status.textContent='打开失败：'+error.message+'。可使用旁边的“下载原文件”后手动导入。';}finally{if(token===generation)busy=false;}
 },true);
}
