const libraryHost=document.querySelector('#importer'),reportHost=document.querySelector('#report');
let currentReport=null;
const library=document.createElement('div');library.className='ir-import';
const saved=document.createElement('select');saved.setAttribute('aria-label','已保存比赛');
const save=document.createElement('button');save.type='button';save.textContent='保存当前报表到本机';save.disabled=true;
const message=document.createElement('span');message.setAttribute('role','status');
library.append('本机成绩库 ',saved,save,message);libraryHost.append(library);
const storage=typeof chrome!=='undefined'&&chrome.storage?.local;
const key='ipscResultsLibraryV1';
async function refreshLibrary(){
 saved.replaceChildren(new Option('选择已保存的比赛',''));
 if(!storage){message.textContent='安装扩展后可保存报表；离线预览仍可打开文件。';return;}
 try{const data=(await storage.get(key))[key]||[];for(const item of data)saved.append(new Option(item.name+' · '+new Date(item.savedAt).toLocaleDateString(),item.id));}
 catch(e){message.textContent='读取本机成绩库失败：'+e.message;}
}
function show(model){currentReport=model;renderResultsExplorer(reportHost,model);save.disabled=!storage;}
addPscImporter(libraryHost,show);
save.onclick=async()=>{if(!storage||!currentReport)return;save.disabled=true;try{
 const data=(await storage.get(key))[key]||[];const item={...currentReport,id:currentReport.id||crypto.randomUUID(),savedAt:new Date().toISOString()};
 const index=data.findIndex(x=>x.id===item.id);if(index>=0)data[index]=item;else data.push(item);
 await storage.set({[key]:data});currentReport=item;await refreshLibrary();saved.value=item.id;message.textContent='已保存到此扩展的本机存储；未上传 Google 或官网。';
 }catch(e){message.textContent='保存失败：'+e.message;}finally{save.disabled=false;}};
saved.onchange=async()=>{if(!saved.value||!storage)return;try{const item=((await storage.get(key))[key]||[]).find(x=>x.id===saved.value);if(item)show(item);}catch(e){message.textContent='打开失败：'+e.message;}};
refreshLibrary();
