function renderResultsExplorer(host, model) {
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 host.className='ir-root';host.replaceChildren();
 const header=el('header'),kicker=el('small','IPSC · RESULTS EXPLORER'),title=el('h1',model.name);header.append(kicker,title,el('p',model.source));host.append(header);
 const note=el('div',undefined,'ir-note');note.append(el('strong','排名以 Division 为单位'),el('p','Class 是等级；Category 是年龄／身份类别。筛选只缩小名单，不改变原 Division 名次。百分比是相对本 Division 领先者的积分，不是命中率。'));host.append(note);
 for(const warning of model.warnings||[])host.append(el('p',warning,'ir-warning'));
 let activeModel=model;
 const controls=el('div',undefined,'ir-controls'),inputs={};
 const ranking=el('select');ranking.setAttribute('aria-label','排名视图');ranking.append(new Option('Division 分组排名','division'),new Option('Overall 全场综合','overall'));ranking.options[1].disabled=!model.stages?.length;const rankingLabel=el('label','排名视图');rankingLabel.append(ranking);controls.append(rankingLabel);ranking.addEventListener('change',()=>{activeModel=ranking.value==='overall'?IPSCResults.overall(model):model;note.querySelector('strong').textContent=ranking.value==='overall'?'Overall 全场综合 · 非官方跨 Division 比较':'排名以 Division 为单位';note.querySelector('p').textContent=ranking.value==='overall'?'每个 Stage 按全场最高 HF 重新归一化，再合计积分。保留选手原 Power Factor，不等同于官方 Division 排名。筛选不会重新计算名次。':'Class 是等级；Category 是年龄／身份类别。筛选不改变原 Division 名次；百分比是相对同 Division 领先者的积分。';draw();});
 if(!model.stages?.length)note.append(el('p','Overall 全场综合需要 PSC 的逐 Stage 数据；请从 Calendar 的“打开成绩”进入。'));
 const select=(key,label,values)=>{const wrap=el('label',label),s=el('select');s.setAttribute('aria-label',label);s.append(new Option('全部',''));for(const value of [...new Set(values)].sort())s.append(new Option(value,value));wrap.append(s);controls.append(wrap);inputs[key]=s;s.addEventListener('change',draw);};
 select('division','Division',model.rows.map(r=>r.division));select('classification','Class',model.rows.map(r=>r.class));select('category','Category',model.rows.flatMap(r=>r.categories));select('status','成绩状态',model.rows.map(r=>r.status));
 const label=el('label','搜索姓名 / Member ID / Squad'),search=el('input');search.type='search';search.placeholder='输入姓名或队友';search.setAttribute('aria-label','搜索选手');label.append(search);controls.append(label);inputs.query=search;search.addEventListener('input',draw);
 const stage=el('select');stage.setAttribute('aria-label','总成绩或 Stage');stage.append(new Option('综合总成绩',''));for(const s of model.stages||[])stage.append(new Option(`Stage ${s.number} · ${s.name}`,String(s.number)));const sl=el('label','报表');sl.append(stage);controls.append(sl);stage.addEventListener('change',draw);
 const reset=el('button','清除筛选');reset.type='button';reset.onclick=()=>{Object.values(inputs).forEach(i=>i.value='');stage.value='';draw();};controls.append(reset);host.append(controls);
 const count=el('p',undefined,'ir-count'),list=el('div',undefined,'ir-list'),detail=el('section',undefined,'ir-detail');
 const dialog=el('dialog',undefined,'ir-dialog'),dialogTitle=el('h2','成绩详情'),close=el('button','关闭'),dialogBar=el('div',undefined,'ir-dialog-bar');
 dialog.setAttribute('aria-label','成绩详情与对比');close.type='button';close.onclick=()=>dialog.close();dialogBar.append(dialogTitle,close);dialog.append(dialogBar,detail);host.append(count,list,dialog);
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
 const selected=new Set(),compareBar=el('div',undefined,'ir-compare-bar'),chips=el('div'),compare=el('button','对比选手'),clearCompare=el('button','清空对比');compare.type=clearCompare.type='button';compare.onclick=showComparison;clearCompare.onclick=()=>{selected.clear();draw();};compareBar.append(chips,compare,clearCompare);controls.after(compareBar);
 function openDialog(title){dialogTitle.textContent=title;if(!dialog.open)dialog.showModal();detail.scrollTop=0;}
 function updateSelection(){chips.replaceChildren();for(const id of selected){const r=model.rows.find(r=>r.id===id),b=el('button',r.name+' ×');b.type='button';b.setAttribute('aria-label','移除对比 '+r.name);b.onclick=()=>{selected.delete(id);draw();};chips.append(b);}compare.textContent='对比选手 ('+selected.size+'/6)';compare.disabled=selected.size<2;clearCompare.disabled=!selected.size;for(const c of list.querySelectorAll('input[data-compare]')){c.checked=selected.has(c.dataset.compare);c.disabled=!c.checked&&selected.size>=6;}}
 function showComparison(){
  const rows=activeModel.rows.filter(r=>selected.has(r.id));detail.replaceChildren();if(!model.stages?.length)detail.append(el('p','当前官网表仅有总成绩；逐 Stage 对比需要打开 PSC 文件。'));
  detail.append(el('p',ranking.value==='overall'?'当前使用 Overall 重新归一化积分（非官方跨 Division 比较）。':'当前使用各自 Division 的积分；不同 Division 的 Stage 积分不宜直接比较，可改看 HF、时间，或在主表切换 Overall。'));
  const toolbar=el('div',undefined,'ir-controls'),view=el('select'),metric=el('select');view.setAttribute('aria-label','对比 Stage');view.append(new Option('全部 Stage 总览',''));for(const st of model.stages||[])view.append(new Option('Stage '+st.number+' · '+st.name,String(st.number)));
  metric.setAttribute('aria-label','总览指标');for(const [v,t] of [['points','Stage 积分'],['hf','HF'],['time','时间（秒）'],['net','净分'],['penalty','扣分']])metric.append(new Option(t,v));
  const previous=el('button','上一 Stage'),next=el('button','下一 Stage');previous.type=next.type='button';previous.onclick=()=>{view.selectedIndex=Math.max(0,view.selectedIndex-1);paint();};next.onclick=()=>{view.selectedIndex=Math.min(view.options.length-1,view.selectedIndex+1);paint();};toolbar.append(view,previous,next,metric);detail.append(toolbar);const output=el('div',undefined,'ir-table-wrap');detail.append(output);
  function value(r,sc,key){if(!sc)return '—';if(key==='points'&&(r.dq||r.subminor))return r.dq?'DQ':'不排名';return fmt(sc[key],key==='time'?2:['net','penalty','raw','procedural'].includes(key)?0:4);}
  function paint(){output.replaceChildren();metric.hidden=!!view.value;previous.disabled=view.selectedIndex===0;next.disabled=view.selectedIndex===view.options.length-1;const table=el('table'),head=el('tr');head.append(el('th',view.value?'指标':'Stage'));for(const r of rows)head.append(el('th',r.name+' · '+r.division+' · '+r.pf+' · Class '+r.class));table.append(head);
   const line=(label,values)=>{const tr=el('tr');tr.append(el('th',label));values.forEach(v=>tr.append(el('td',v)));table.append(tr);};
   line('状态',rows.map(r=>r.status));
   if(!view.value){line('综合积分',rows.map(r=>r.dq?'DQ':r.subminor?'不排名':fmt(r.points)));for(const st of model.stages||[])line('Stage '+st.number+' · '+st.name,rows.map(r=>{const sc=r.stageScores.find(s=>s.stage===st.number);return value(r,sc,metric.value)+(sc?.dnf?' · DNF':'');}));}
   else{const scores=rows.map(r=>r.stageScores.find(s=>s.stage===Number(view.value)));line('Stage 状态',scores.map(s=>!s?'缺少成绩':s.dnf?'DNF':'已记录'));line('A / B / C / D / M / NS',scores.map(s=>s?s.hits.join(' / '):'—'));for(const [key,label] of [['raw','原始分'],['penalty','扣分'],['procedural','程序处罚次数'],['net','净分'],['time','时间（秒）'],['hf','HF'],['points','Stage 积分']])line(label,rows.map((r,i)=>value(r,scores[i],key)));}
   output.append(table);
  }view.onchange=metric.onchange=paint;paint();openDialog('多人对比 · '+rows.length+' 位选手');
 }

 const fmt=(n,d=4)=>n==null?'—':Number(n).toFixed(d);
 function showDetail(r){detail.hidden=false;detail.replaceChildren(el('h2',r.name),el('p',`${r.division} · Class ${r.class} · ${r.categories.join(' / ')||'无 Category'} · ${r.pf||'PF 未提供'} · ${r.status}`));
  if(r.chrono?.length){detail.append(el('h3','Chrono · 测速与器材检查（不计 Stage 积分）'));for(const c of r.chrono)detail.append(el('p',c.name+' · 弹重 '+c.weights.join(' / ')+' gr · 弹速 '+c.velocities.join(' / ')+' fps · 器材 '+c.gear+' · 最终 PF '+r.pf));}
  if(r.subminor)detail.append(el('p','Subminor：未达到最低 PF，不参与 Division 或 Overall 排名。命中分仅按申报 PF 展示，供核对记录。'));
  if(!r.stageScores.length)detail.append(el('p','这个官网总成绩页面未提供逐 Stage 原始数据。可通过原网页的 Stage Results 链接查看，或导入 PSC 文件查看命中、时间与积分明细。'));
  else{const wrap=el('div',undefined,'ir-table-wrap'),t=el('table');const h=el('tr');['Stage','A / B / C / D / M / NS','原始分','扣分','程序处罚','状态','净分','秒','HF','Stage 积分'].forEach(v=>h.append(el('th',v)));t.append(h);for(const s of r.stageScores){const tr=el('tr');[`${s.stage} · ${s.name}`,s.hits.join(' / '),s.raw,s.penalty,String(s.procedural||0)+' 次',s.dnf?'DNF':'已记录',s.net,fmt(s.time,2),fmt(s.hf),r.dq?'DQ':r.subminor?'不排名':fmt(s.points)].forEach(v=>tr.append(el('td',String(v))));t.append(tr);}wrap.append(t);detail.append(wrap,el('p','HF = max(0, 原始命中分 − 扣分) ÷ 时间；Stage 积分 = 自己 HF ÷ 对应排名范围的最高 HF × Stage 满分；综合积分 = 各 Stage 积分相加。纸靶 M / NS 列不含钢靶；扣分包含钢靶 Miss。'));
  }
  for(const s of r.stageScores){const annotations=[...(s.procedureDetails||[]).map(p=>(p.warning?'警告，不扣分':'程序处罚')+' ×'+p.count+' · '+p.name),...(s.dnfReasons||[]).map(n=>'DNF · '+n)];if(annotations.length)detail.append(el('p','Stage '+s.stage+'：'+annotations.join('；')));}
  openDialog(r.name+' · 个人成绩');
 }
 function draw(){const options=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]));const rows=IPSCResults.filtered(activeModel.rows,options);count.textContent=`显示 ${rows.length} / ${model.rows.length} 位选手 · ${stage.value?'Stage '+stage.value:'综合总成绩'} · 点击姓名查看明细`;list.replaceChildren();
  updateSelection();if(!rows.length){list.append(el('p','没有符合筛选条件的选手。请清除部分筛选条件。'));return;}
  for(const division of (ranking.value==='overall'?['Overall 全场综合']:[...new Set(rows.map(r=>r.division))].sort())){
   const combined=ranking.value==='overall',group=combined?rows:rows.filter(r=>r.division===division),section=el('section',undefined,'ir-group');section.append(el('h2',division));const wrap=el('div',undefined,'ir-table-wrap'),table=el('table'),head=el('tr');['对比',combined?'Overall 名次':'Division 名次','选手 / Division','Class','Category','积分','相对领先者','状态'].forEach(v=>head.append(el('th',v)));table.append(head);
   const score=r=>stage.value?r.stageScores.find(s=>s.stage===Number(stage.value)):r;
   const all=activeModel.rows.filter(r=>(combined||r.division===division)&&!r.dq&&!r.subminor&&score(r)).sort((a,b)=>(score(b).points||0)-(score(a).points||0));
   group.sort((a,b)=>a.dq-b.dq||(score(b)?.points??-1)-(score(a)?.points??-1));
   for(const r of group){const s=score(r),tr=el('tr');const place=stage.value?(r.dq||r.subminor||!s?null:all.findIndex(x=>score(x).points===s.points)+1):r.place;const pick=el('td'),checkbox=el('input');checkbox.type='checkbox';checkbox.dataset.compare=r.id;checkbox.setAttribute('aria-label','对比 '+r.name);checkbox.onchange=()=>{if(checkbox.checked)selected.add(r.id);else selected.delete(r.id);updateSelection();};pick.append(checkbox);tr.append(pick);tr.append(el('td',place==null?'—':String(place)));const name=el('td'),button=el('button',r.name,'ir-name');button.type='button';button.onclick=()=>showDetail(r);name.append(button);if(combined)name.append(el('small',' · '+r.division));tr.append(name,el('td',r.class),el('td',r.categories.join(' / ')||'—'),el('td',fmt(r.dq||r.subminor?null:s?.points)));const pct=el('td');pct.append(el('span',r.dq||r.subminor||s?.percent==null?'—':fmt(s.percent,2)+'%'));if(!r.dq&&!r.subminor&&s?.percent!=null){const bar=el('progress');bar.max=100;bar.value=s.percent;bar.setAttribute('aria-label','相对领先者百分比');pct.append(bar);}tr.append(pct,el('td',r.status));table.append(tr);}wrap.append(table);section.append(wrap);list.append(section);
  }
 updateSelection();}draw();
}
function addPscImporter(container, onModel) {
 const label=document.createElement('label');label.className='ir-import';label.textContent='打开本地 PSC 成绩文件 ';const input=document.createElement('input');input.type='file';input.accept='.psc,.zip';input.setAttribute('aria-label','打开 PSC 文件');const message=document.createElement('span');message.setAttribute('role','status');label.append(input,message);container.append(label);
 input.addEventListener('change',async()=>{if(!input.files[0])return;input.disabled=true;message.textContent='正在本地解析…';try{const model=await readPscFile(input.files[0]);onModel(model);message.textContent='已读取；文件不会上传，也不会保存账号或原始文件。';}catch(e){message.textContent='无法读取：'+e.message;}finally{input.disabled=false;input.value='';}});
}
function initializeModernResults(){
 const table=document.querySelector('table#overall');if(!table||document.querySelector('#ir-official'))return false;
 let division='未提供';const rows=[];
 for(const tr of table.rows){const cells=[...tr.cells],values=cells.map(c=>c.textContent.trim());if(cells.length===1&&cells[0].tagName==='TH'){division=values[0];continue;}if(cells.length<8||!/^\d+$/.test(values[0]))continue;rows.push({id:String(rows.length),name:values[1],division,class:values[5]||'未提供',categories:values[4]?[values[4]]:[],place:Number(values[0]),percent:Number(values[2]),points:Number(values[3].replace(/,/g,'')),memberId:'',squad:'',pf:'',status:'官网成绩',stageScores:[],dq:false});}
 if(!rows.length)return false;
 const model={name:[...document.querySelectorAll('h3,h4')].find(n=>/L[1-5],|Handgun:/.test(n.textContent))?.textContent.trim()||document.title,source:'官网发布成绩 · 原始积分与名次',rows,stages:[],warnings:['官网未提供的 Class 不会猜测；导入 PSC 可查看文件中的 Class 和逐 Stage 明细。DQ 名单与官网导航保留在原页面下方。']};
 const outer=document.createElement('section'),host=document.createElement('div');outer.id='ir-official';const toggle=document.createElement('button');toggle.type='button';toggle.textContent='查看原始成绩表';outer.append(toggle);addPscImporter(outer,m=>renderResultsExplorer(host,m));outer.append(host);table.before(outer);const choices=document.querySelector('#fdivChoices');table.hidden=true;if(choices)choices.hidden=true;toggle.onclick=()=>{table.hidden=!table.hidden;host.hidden=!table.hidden;if(choices)choices.hidden=table.hidden;toggle.textContent=table.hidden?'查看原始成绩表':'返回新版报表';};renderResultsExplorer(host,model);if(typeof IPSCPscDiscovery!=='undefined')IPSCPscDiscovery.attach(outer,new URL(location.href).searchParams.get('matchId'));return true;
}

