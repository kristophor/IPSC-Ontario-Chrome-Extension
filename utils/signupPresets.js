function installSignupPresets(root, form, memberId) {
  const panel = document.createElement('div');panel.className='is-presets';
  panel.innerHTML='<div class="is-preset-actions"><button type="button" data-preset="save">保存为报名偏好</button><button type="button" data-preset="apply">套用偏好</button><button type="button" data-preset="clear">清除</button></div><p role="status">偏好仅保存在本机，按会员区分；不包含比赛或 Squad。</p>';
  root.querySelector('.is-fields').after(panel);
  const status=panel.querySelector('p'), buttons=panel.querySelectorAll('button');
  if(!/^\d+$/.test(memberId)||typeof chrome==='undefined'||!chrome.storage?.local){
    buttons.forEach(b=>b.disabled=true);status.textContent='加载 Chrome 扩展后可保存报名偏好。';return;
  }
  const key='signupPreference:'+memberId;
  const names=['discipline','division','power_factor','category'];
  const control=name=>form.querySelector('[name="'+name+'"]');
  let saved=null, touched=false, applying=false;
  form.addEventListener('change',()=>{if(!applying)touched=true;});
  const read=()=>Object.fromEntries(names.filter(name=>control(name)).map(name=>[name,control(name).value]));
  function set(name,value){
    const node=control(name);if(!node)return false;
    if(node.tagName==='SELECT'){
      const option=Array.from(node.options).find(o=>o.value===value&&!o.disabled&&!o.parentElement.disabled);
      if(!option||node.disabled)return false;
      node.value=value;node.dispatchEvent(new Event('change',{bubbles:true}));return true;
    }
    return node.value===value;
  }
  function apply(){
    if(!saved){status.textContent='还没有保存偏好。先选择组别，再保存。';return;}
    const before=read();applying=true;
    try{
      for(const name of names){if(saved[name]===undefined)continue;if(!set(name,saved[name])){
        for(const restore of names)if(before[restore]!==undefined)set(restore,before[restore]);
        status.textContent='该比赛不支持已保存的 '+name+' 选项；已保留原表单，请手动选择。';return;
      }}
      status.textContent='已套用：'+[saved.discipline,saved.division,saved.power_factor,saved.category].filter(Boolean).join(' / ');
    }finally{applying=false;}
  }
  async function busy(action){buttons.forEach(b=>b.disabled=true);try{await action()}catch{status.textContent='偏好存储未成功，请重试。'}finally{buttons.forEach(b=>b.disabled=false)}}
  panel.querySelector('[data-preset="save"]').onclick=()=>busy(async()=>{
    const values=read();if(!values.discipline||!values.division||!values.power_factor){status.textContent='请先完整选择枪种、Division 和 Power Factor。';return;}
    await chrome.storage.local.set({[key]:values});saved=values;touched=true;
    status.textContent='偏好已保存，下次打开比赛自动套用。';
  });
  panel.querySelector('[data-preset="apply"]').onclick=()=>{touched=true;apply();};
  panel.querySelector('[data-preset="clear"]').onclick=()=>busy(async()=>{await chrome.storage.local.remove(key);saved=null;touched=true;status.textContent='已清除报名偏好，当前表单保持不变。';});
  busy(async()=>{
    const preferences=await chrome.storage.local.get([key,'signupDefaultsV1']);
    saved=preferences[key]||preferences.signupDefaultsV1||null;
    if(!saved){status.textContent='设置一次，保存后下次比赛自动套用。';return;}
    // Wait for the official page's load handler to populate dependent options.
    const initial=()=>{if(!touched)apply();};
    if(document.readyState==='complete')initial();else window.addEventListener('load',initial,{once:true});
  });
}
