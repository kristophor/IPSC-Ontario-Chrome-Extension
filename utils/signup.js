/* Rearranges native controls; never creates a registration request. */
function initializeModernSignup() {
  const nativeForm = document.querySelector('form#competitors');
  const table = nativeForm?.querySelector('table.squad') || document.querySelector('table.squad');
  if (!table || document.querySelector('#ipsc-signup')) return false;
  // The same register URL may return a roster-only page without any form.
  const readOnly = !nativeForm;
  const form = nativeForm || table.parentElement;
  const clean = node => {
    if (!node) return '';
    const copy = node.cloneNode(true);
    copy.querySelectorAll('script,style,input,[style*="display:none"],[style*="display: none"]').forEach(n => n.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag); if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text; return n;
  };
  const button = (label, handler, cls = '') => {
    const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', handler); return b;
  };
  const info = {};
  document.querySelectorAll('td').forEach(td => {
    const key = clean(td);
    if (['Start Date:', 'End Date:', 'Match Fee:', 'Stage Count:', 'Round Count:'].includes(key)) info[key] = clean(td.nextElementSibling);
  });
  // Read labelled metadata and the official Division count column, never prose or category sums.
  const statsTable=[...document.querySelectorAll('table')].find(t=>clean(t.rows[0]?.cells[0])==='Division'&&clean(t.rows[0]?.cells[2])==='GM');
  const statsRows=statsTable?[...statsTable.rows].slice(1).map(r=>({name:clean(r.cells[0]),count:clean(r.cells[1])})).filter(r=>/^\d+$/.test(r.count)):[];
  const divisions=statsRows.filter(r=>r.name&&!/^(total|合计)$/i.test(r.name));
  const totalRow=statsRows.find(r=>!r.name||/^(total|合计)$/i.test(r.name));
  const officialTotal=totalRow?Number(totalRow.count):divisions.length?divisions.reduce((n,r)=>n+Number(r.count),0):null;
  const memberId = form.querySelector('[name="member_id"]')?.value || '';
  const dateLabel=day=>{
    const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],zh=['周日','周一','周二','周三','周四','周五','周六'];
    const weekday=weekdays.indexOf(day),start=info['Start Date:']?.match(/\d{4}-\d{2}-\d{2}/)?.[0],end=info['End Date:']?.match(/\d{4}-\d{2}-\d{2}/)?.[0]||start;
    if(weekday<0||!start||!end)return day;
    const first=Date.parse(start+'T12:00:00Z'),last=Date.parse(end+'T12:00:00Z'),found=[];
    if(last-first>7*86400000||last<first)return day;
    for(let t=first;t<=last;t+=86400000)if(new Date(t).getUTCDay()===weekday)found.push(new Date(t).toISOString().slice(0,10));
    return found.length===1?found[0]+' · '+zh[weekday]:day;
  };
  const roster = (cell, kind) => cell ? Array.from(cell.children).filter(n => n.tagName === 'SPAN').map(n => ({
    name: clean(n), kind, mine: n.classList.contains((kind === 'registered' ? 'c' : 'w') + memberId)
  })).filter(p => p.name) : [];
  const readSquads = () => Array.from(table.querySelectorAll('tr[id^="tr"]')).map((row, index) => {
    const id = row.id.slice(2), cells = row.children, radio = row.querySelector('[name="match_squad_id"]');
    const time = clean(cells[0]), name = clean(cells[1]) || 'Squad ' + (index + 1);
    const day = dateLabel(time.replace(/\b\d{1,2}:\d{2}.*$/, '').trim()) || '日期待公布';
    const clock = time.match(/\b(\d{1,2}):(\d{2})/);
    return {id, name, time, day, index, minutes: clock ? Number(clock[1]) * 60 + Number(clock[2]) : 9999,
      available: Number(clean(cells[2])), capacity: Number(row.querySelector('[id^="fsz_"]')?.textContent || 0), radio,
      people: [...roster(document.getElementById('compList' + id), 'registered'), ...roster(document.getElementById('waitList' + id), 'waitlisted')]};
  });
  let squads = readSquads();
  if (!squads.length) return false;
  const root = el('section', 'ipsc-signup'+(readOnly?' is-readonly':'')); root.id = 'ipsc-signup';
  root.innerHTML = `<div class="is-header"><div><div class="is-kicker">MATCH REGISTRATION</div><h2>选择时段，和队友一起参赛。</h2><p class="is-meta"></p></div><button type="button" class="is-original">切换原版表单</button></div>
    <div class="is-layout"><section class="is-browser"><div class="is-toolbar"><label class="is-search">找分组或队友<input type="search" placeholder="输入姓名、Squad 或时间…" aria-label="搜索分组或队友"></label><label>日期 / 星期<select aria-label="筛选日期"></select></label><label class="is-check"><input type="checkbox"> 仅看有空位</label></div>
    <p class="is-count" role="status"></p><div class="is-results"></div></section>
    <aside class="is-panel"><div class="is-kicker">YOUR REGISTRATION</div><h3>报名资料</h3><p class="is-member"></p><div class="is-selection" aria-live="polite"></div><div class="is-fields"></div><div class="is-submit"></div><details class="is-wait"><summary>候补选项</summary><div class="is-wait-fields"></div><div class="is-wait-actions"></div></details><details class="is-withdraw"><summary>撤回报名 / 候补</summary><div class="is-withdraw-actions"></div></details><p class="is-note">名额以本次官网页面为准。提交结果由官网显示。</p><button type="button" class="is-refresh">重新加载官网名额</button></aside></div>`;
  const legacy = el('div', 'is-legacy');
  while (form.firstChild) legacy.append(form.firstChild);
  form.append(root, legacy);
  const overview=el('section','is-overview');overview.setAttribute('aria-label','赛事概况');
  const facts=el('div','is-facts');
  for(const [label,value] of [['Stage 数',info['Stage Count:']],['Round Count',info['Round Count:']],['官网报名人数',officialTotal===null?'未提供':String(officialTotal)]]){const fact=el('div','is-fact');fact.append(el('span','',label),el('strong','',value||'未提供'));facts.append(fact);}
  overview.append(facts,el('p','is-note','Stage 与弹数读取官网字段；0 表示官网填写为 0。报名人数来自官网 Division 统计，不代表实际到场人数。'));
  if(divisions.length){const breakdown=el('div','is-division-counts');for(const r of divisions)breakdown.append(el('span','',r.name+' · '+r.count));overview.append(breakdown);}
  if(statsTable){const details=el('details','is-statistics'),summary=el('summary','','查看 Class / Category 人数统计'),scroll=el('div','is-stats-scroll'),copy=el('table');
    for(const [index,row] of [...statsTable.rows].entries()){const tr=el('tr');[...row.cells].forEach((cell,i)=>tr.append(el(index===0?'th':'td','',index===0&&i===1?'人数':index>0&&i===0&&!clean(cell)?'合计':clean(cell))));copy.append(tr);}scroll.append(copy);details.append(summary,el('p','is-note','Class 和 Category 可能交叉，不能相加作为总人数。'),scroll);overview.append(details);}
  root.querySelector('.is-header').after(overview);
  const docks = [];
  function dock(node, target, label) {
    if (!node) return;
    const placeholder = document.createComment('original control'); node.before(placeholder);
    const container = label ? el('label', '', label) : el('div');
    target.append(container); container.append(node); docks.push({node, placeholder, container});
  }
  const fields = root.querySelector('.is-fields');
  for (const [name, label] of [['discipline','枪种 / Discipline'],['division','Division'],['power_factor','Power Factor'],['category','Category']]) {
    const control = form.querySelector('select[name="' + name + '"]');
    if (control) dock(control, fields, label);
    else if (name === 'discipline') fields.append(el('p', 'is-note', 'Discipline: ' + (form.querySelector('[name="discipline"]')?.value || '以官网为准')));
  }
  dock(form.querySelector('#competitorAddAction'), root.querySelector('.is-submit'));
  dock(form.querySelector('#waitlistCut'), root.querySelector('.is-wait-fields'), '候补转正截止');
  dock(form.querySelector('#waitlistAddAction'), root.querySelector('.is-wait-actions'));
  for (const id of ['competitorRemoveAction','waitlistRemoveAction']) dock(form.querySelector('#' + id), root.querySelector('.is-withdraw-actions'));
  // All moved nodes remain inside their original form, with native handlers intact.
  let modern = true;
  const toggle = root.querySelector('.is-original');
  if(readOnly)toggle.textContent='查看原始页面';
  const matchId=location.pathname.match(/\/(?:register|matchView)\/(\d+)/)?.[1];
  if(matchId){const resultLink=el('a','is-results-link','查看比赛成绩');resultLink.href='/registration/OverallResults.jsp?matchId='+matchId;root.querySelector('.is-header').append(resultLink);}
  const squadStorage=typeof chrome!=='undefined'&&chrome.storage?.local;
  const squadKey='squadPreference:'+matchId;
  let squadPreset=null,squadTouched=false,squadBusy=false;
  const presetBar=el('div','is-squad-preset'),presetStatus=el('p');presetStatus.setAttribute('role','status');
  presetStatus.textContent='可提前预选 Squad；进入报名页后核对并套用，仍需手动点击 Register。';
  const clearSquad=button('清除预选',async()=>{if(!squadStorage)return;squadTouched=true;clearSquad.disabled=true;try{await squadStorage.remove(squadKey);squadPreset=null;presetStatus.textContent='已清除分组预选，当前表单保持不变。';render();}catch{presetStatus.textContent='分组预选保存失败，请重试。';}finally{clearSquad.disabled=false;}});
  presetBar.append(presetStatus,clearSquad);if(matchId)root.querySelector('.is-header').after(presetBar);
  async function saveSquad(s){
    if(!squadStorage||squadBusy)return;squadBusy=true;squadTouched=true;render();
    try{squadPreset={matchId,squadId:s.id,name:s.name,time:s.time};await squadStorage.set({[squadKey]:squadPreset});presetStatus.textContent='已预选：'+s.name+' · '+s.time+'。进入报名页后核对并套用，仍需手动点击 Register。';}
    catch{squadPreset=null;presetStatus.textContent='分组预选保存失败，请重试。';}
    finally{squadBusy=false;render();}
  }
  toggle.onclick = () => {
    modern = !modern;
    docks.forEach(({node,placeholder,container}) => modern ? container.append(node) : placeholder.after(node));
    root.querySelector('.is-layout').hidden = !modern;
    legacy.hidden = modern;
    toggle.textContent = modern ? (readOnly?'查看原始页面':'切换原版表单') : '返回新版界面';
  };
  legacy.hidden = true;
  const title = clean(document.querySelector('h4'));
  root.querySelector('.is-meta').textContent = [title, info['Start Date:'], info['End Date:'] !== info['Start Date:'] ? info['End Date:'] : '', info['Match Fee:']].filter(Boolean).join(' · ');
  // Keep all official announcements, contact links and statistics available,
  // but do not make users scroll through them to reach the squads.
  const heading=document.querySelector('h4');
  const wrapper=readOnly?form:form.parentElement;
  if(heading && wrapper.parentElement===heading.parentElement){
    const originalInfo=el('details','is-official-info');originalInfo.append(el('summary','','官网赛事说明、联系人和统计'));
    const nodes=[];let next=heading;
    while(next && next!==wrapper){nodes.push(next);next=next.nextSibling;}
    if(next===wrapper){nodes.forEach(n=>originalInfo.append(n));root.querySelector('.is-header').after(originalInfo);}
  }
  root.querySelector('.is-member').textContent = form.querySelector('[name="competitorName"]')?.value || '当前登录会员';
  if(readOnly){
    root.querySelector('h2').textContent='浏览分组，找到你的队友。';
    root.querySelector('.is-panel').hidden=true;
    const notice=el('div','is-readonly-notice','官网当前未提供可提交的报名表。你仍可查看分组、名额和名单，或搜索队友。');
    notice.append(button('重新加载官网页面',()=>location.reload(),'is-refresh'));
    root.querySelector('.is-header').after(notice);
  }
  root.querySelector('.is-refresh').onclick = () => location.reload();
  const search = root.querySelector('input[type="search"]'), daySelect = root.querySelector('.is-toolbar select'), onlyFree = root.querySelector('.is-check input');
  // Names are visible by default, including for the browser's native Find.
  let defaultOpen=true;const rosterOpen=new Map();
  root.classList.add('is-compact-rosters');
  const rosterTools=el('div','is-roster-tools');
  rosterTools.append(button('全部展开',()=>{defaultOpen=true;rosterOpen.clear();render();}),button('全部收起',()=>{defaultOpen=false;rosterOpen.clear();render();}),button('显示全部名单 · Ctrl+F',()=>{search.value='';daySelect.value='';onlyFree.checked=false;defaultOpen=true;rosterOpen.clear();render();}));
  const compact=button('紧凑名单：开',()=>{const enabled=root.classList.toggle('is-compact-rosters');compact.textContent='紧凑名单：'+(enabled?'开':'关');compact.setAttribute('aria-pressed',String(enabled));});compact.setAttribute('aria-pressed','true');rosterTools.append(compact);
  rosterTools.append(el('span','is-roster-help','名单默认展开，可直接 Ctrl+F。日期、空位或姓名筛选会缩小查找范围；“显示全部名单”可清除筛选。'));
  root.querySelector('.is-toolbar').after(rosterTools);
  search.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault();});
  daySelect.append(new Option('全部日期 / 星期', ''));
  const days = [...new Set(squads.map(s => s.day))].sort((a,b)=>/^\d{4}-\d{2}-\d{2}/.test(a)&&/^\d{4}-\d{2}-\d{2}/.test(b)?a.localeCompare(b):0); days.forEach(day => daySelect.append(new Option(day, day)));
  // Preserve the official day order; sort times within a day numerically.
  squads.sort((a,b) => days.indexOf(a.day)-days.indexOf(b.day) || a.minutes-b.minutes || a.index-b.index);
  function selectedSummary() {
    const s = readOnly ? null : squads.find(s => s.radio?.checked), box = root.querySelector('.is-selection');
    box.replaceChildren(el('small', '', '当前选择'), el('strong', '', s ? s.name + ' · ' + s.time : '请选择一个 Squad'), el('span', '', s ? (s.available > 0 ? '剩余 ' + s.available + ' 个名额' : '已满 · 可查看候补选项') : '点击左侧卡片选择时段'));
    root.querySelectorAll('[data-squad]').forEach(n => {const selected=n.dataset.squad===s?.id;n.classList.toggle('is-selected',selected);n.querySelector('.is-pick')?.setAttribute('aria-pressed',String(selected));});
  }
  function render() {
    const terms = search.value.trim().toLocaleLowerCase().split(/[,，\s]+/).filter(Boolean);
    const matches = text => terms.every(term => text.toLocaleLowerCase().includes(term));
    const rows = squads.filter(s => (!daySelect.value || s.day===daySelect.value) && (!onlyFree.checked || s.available>0) && (!terms.length || matches(s.name+' '+s.time) || s.people.some(p=>matches(p.name))));
    root.querySelector('.is-count').textContent = `显示 ${rows.length} / ${squads.length} 个分组${terms.length?' · 队友匹配已高亮':''}`;
    const results=root.querySelector('.is-results');results.replaceChildren();let lastDay='';
    for(const s of rows){
      if(s.day!==lastDay){results.append(el('h3','is-day',s.day));lastDay=s.day;}
      const card=el('article','is-card');card.dataset.squad=s.id;
      const head=el('div','is-card-head'), names=el('div');names.append(el('h4','',s.name),el('p','is-time',s.time));
      const status=el('span',s.available>0?'is-available':'is-full',s.available>0?`${s.available} 个空位${s.capacity?' / '+s.capacity:''}`:'已满 · 候补');head.append(names,status);card.append(head);
      const mine=s.people.find(p=>p.mine);if(mine)card.append(el('p','is-mine',mine.kind==='registered'?'你已在这个 Squad 报名':'你在这个 Squad 的候补名单'));
      const matched=s.people.filter(p=>terms.length&&matches(p.name));
      if(matched.length){const found=el('div','is-found');matched.forEach(p=>found.append(el('p','',p.name+' · '+(p.kind==='registered'?'已报名':'候补'))));card.append(found);}
      const details=el('details','is-roster');details.open=!!matched.length||(rosterOpen.get(s.id)??defaultOpen);
      details.addEventListener('toggle',()=>{if(details.isConnected&&!matched.length)rosterOpen.set(s.id,details.open);});
      details.append(el('summary','',`参赛者 ${s.people.filter(p=>p.kind==='registered').length} · 候补 ${s.people.filter(p=>p.kind==='waitlisted').length}`));
      const list=el('ul');s.people.forEach(p=>{const item=el('li',terms.length&&matches(p.name)?'is-hit':'',p.name);if(p.kind==='waitlisted')item.append(el('span','is-person-kind','候补'));if(p.mine)item.append(el('span','is-person-kind','我'));list.append(item);});
      if(!s.people.length)list.append(el('li','is-note','暂无名单'));details.append(list);card.append(details);
      if(!readOnly){const pick=button('选择这个时段',()=>{squadTouched=true;s.radio.click();s.radio.dispatchEvent(new Event('change',{bubbles:true}));selectedSummary();},'is-pick');pick.disabled=!s.radio||s.radio.disabled;card.append(pick);}
      if(readOnly&&matchId){const chosen=squadPreset?.squadId===s.id;const preselect=button(chosen?'已预选这个 Squad':'预选这个 Squad',()=>saveSquad(s),'is-preselect');preselect.disabled=!squadStorage||squadBusy;preselect.setAttribute('aria-pressed',String(chosen));card.append(preselect);card.classList.toggle('is-preselected',chosen);}results.append(card);
    }
    if(!rows.length)results.append(el('div','is-empty','没有匹配分组。试试姓氏或名字，或取消“仅看有空位”。'));
    selectedSummary();
  }
  [search,daySelect,onlyFree].forEach(control=>control.addEventListener('input',render));
  form.addEventListener('change',e=>{if(e.target.name==='match_squad_id'){squadTouched=true;selectedSummary();}});
  // Official iframe callbacks may update roster cells without reloading the page.
  let refreshTimer;
  new MutationObserver(()=>{clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>{squads=readSquads().sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)||a.minutes-b.minutes||a.index-b.index);render();},100);}).observe(table,{childList:true,subtree:true,characterData:true});
  render();
  if(!readOnly&&typeof installSignupPresets==='function')installSignupPresets(root,form,memberId);
  if(matchId&&squadStorage)(async()=>{
    try{const value=(await squadStorage.get(squadKey))[squadKey];if(squadTouched||!value||value.matchId!==matchId)return;squadPreset=value;
      if(readOnly){presetStatus.textContent='已预选：'+value.name+' · '+value.time+'。进入报名页后核对并套用，仍需手动点击 Register。';render();return;}
      const apply=()=>{if(squadTouched)return;const s=readSquads().find(s=>s.id===value.squadId);
        if(!s||!s.radio||s.radio.disabled||s.radio.closest('fieldset[disabled]')||!(s.available>0)){presetStatus.textContent='预选分组已满、已移除或不可选，请重新选择 Squad；未自动提交。';return;}
        s.radio.click();s.radio.dispatchEvent(new Event('change',{bubbles:true}));selectedSummary();presetStatus.textContent='已套用预选分组：'+s.name+' · '+s.time+'。请核对资料后手动点击 Register。';
      };
      if(document.readyState==='complete')apply();else window.addEventListener('load',apply,{once:true});
    }catch{presetStatus.textContent='无法读取分组预选，请手动选择 Squad。';}
  })();
  return true;
}

