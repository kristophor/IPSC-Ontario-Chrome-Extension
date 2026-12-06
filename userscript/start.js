function removeStylesheets(urls) {
  for (const url of urls) for (const link of document.querySelectorAll('link[rel="stylesheet"]')) if (link.getAttribute('href')?.includes(url)) link.remove();
}
initializeSharedShell();
initializePscLinks();
if (!initializeModernRanking() && !IPSCDirectory.init() && !initializeModernResults()) {
  if (/^\/registration\/(register|matchView)\/\d+/.test(location.pathname)) initializeModernSignup();
  else if (document.querySelector('#matchesFuture,#matchesPast')) {
    removeStylesheets(['/registration/style/menubar.css']);
    await initializeModernCalendar();
  } else initializeBasicPage();
}
// The extension toolbar's local PSC explorer becomes an on-page dialog.
const signupPanel=document.querySelector('#ipsc-signup .is-panel');
if(signupPanel?.querySelector('.is-presets')){
  const shortcut=document.createElement('button');shortcut.type='button';shortcut.id='ipsc-userscript-signup';
  shortcut.textContent='Signup / 报名预设';
  shortcut.onclick=()=>{signupPanel.scrollIntoView({block:'start',behavior:'smooth'});signupPanel.querySelector('.is-fields select,.is-fields input')?.focus({preventScroll:true});};
  document.body.append(shortcut);
}
const toolsButton = document.createElement('button');
toolsButton.type='button'; toolsButton.id='ipsc-userscript-tools'; toolsButton.textContent='PSC / Tools';
toolsButton.setAttribute('aria-label','Open local PSC scores and backup tools');
document.body.append(toolsButton);
toolsButton.onclick=()=>{
  let dialog=document.querySelector('#ipsc-userscript-dialog');
  if(!dialog){
    dialog=document.createElement('dialog');dialog.id='ipsc-userscript-dialog';
    const close=document.createElement('button');close.type='button';close.textContent='Close / 关闭';close.onclick=()=>dialog.close();
    const title=document.createElement('h2');title.textContent='Local PSC scores / 本机成绩';
    const note=document.createElement('p');note.textContent='Stored in Userscripts on this device. No cloud sync. / 数据保存在本机 Userscripts，不自动同步。';
    const importer=document.createElement('div');importer.id='importer';
    const report=document.createElement('div');report.id='report';
    const backup=document.createElement('button');backup.type='button';backup.textContent='Export settings backup / 导出设置备份';
    const restore=document.createElement('input');restore.type='file';restore.accept='.json,application/json';restore.setAttribute('aria-label','Restore settings backup / 恢复设置备份');
    const status=document.createElement('p');status.setAttribute('role','status');
    backup.onclick=async()=>{try{
      const payload={format:'ipsc-userscript-settings-v1',local:await chrome.storage.local.get(null),sync:{watchedMatches:await readCleanWatchedMatches()}};
      delete payload.local.ipscResultsLibraryV1;
      const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='ipsc-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent='Settings exported (PSC library excluded). / 已导出设置（不含成绩库）。';
    }catch(error){status.textContent=error.message;}};
    restore.onchange=async()=>{try{
      const file=restore.files[0];if(!file)return;if(file.size>1024*1024)throw Error('Backup exceeds 1 MB');
      const data=JSON.parse(await file.text());if(data.format!=='ipsc-userscript-settings-v1')throw Error('Invalid backup format');
      const local={};for(const [key,value] of Object.entries(data.local||{}))if(key==='ipscLanguage'||key==='signupDefaultsV1'||/^(signupPreference|squadPreference):\d+$/.test(key))local[key]=value;
      const sync={};if(Array.isArray(data.sync?.watchedMatches))sync.watchedMatches=sanitizeWatchedMatches(data.sync.watchedMatches);
      if(!confirm('Replace saved language, presets and watchlist from this backup? / 用备份覆盖语言、预设及关注列表？'))return;
      await chrome.storage.local.set(local);await chrome.storage.sync.set(sync);status.textContent='Restored. Reload this page. / 已恢复，请刷新页面。';
    }catch(error){status.textContent=error.message;}finally{restore.value='';}};
    dialog.append(close,title,note,backup,restore,status,importer,report);document.body.append(dialog);mountLocalLibrary();
    dialog.addEventListener('close',()=>toolsButton.focus());
  }
  dialog.showModal();
};
