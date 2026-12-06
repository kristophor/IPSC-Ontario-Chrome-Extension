/* Read-only calendar UI. Source tables stay intact for the original-view toggle. */
const IPSCCalendar = (() => {
 const months={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
 function dates(title,label){
  const simple=label.match(/([A-Z][a-z]{2})\s+(\d{1,2})/),y=label.match(/\b(\d{4})\b/);const start=(title||'').match(/\d{4}-\d{2}-\d{2}/)?.[0]||(simple&&y&&months[simple[1]]?y[1]+'-'+String(months[simple[1]]).padStart(2,'0')+'-'+simple[2].padStart(2,'0'):'');let end=start;
  const range=label.match(/([A-Z][a-z]{2})\s+(\d{1,2})\s*[-–]\s*(?:([A-Z][a-z]{2})\s+)?(\d{1,2}),?\s*(\d{4})/);
  if(range&&start){const year=Number(range[5]),month=months[range[3]||range[1]];if(month){end=year+'-'+String(month).padStart(2,'0')+'-'+range[4].padStart(2,'0');if(end<start)end=start;}}
  return {start,end};
 }
 function inScope(row,scope,today){if(!row.end)return scope==='unknown';if(scope==='past')return row.end<today;if(scope==='future')return row.end>=today;if(scope==='upcoming'){const until=new Date(today+'T12:00:00Z');until.setUTCDate(until.getUTCDate()+30);return row.end>=today&&row.start<=until.toISOString().slice(0,10);}return true;}
 const safeLink=(href,base)=>{try{const u=new URL(href,base);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}};
 function parse(doc,base){return [...doc.querySelectorAll('#matchesFuture tbody tr,#matchesPast tbody tr')].flatMap((tr,i)=>{
  const c=[...tr.children];if(c.length<5)return [];const text=n=>n?.textContent.replace(/\s+/g,' ').trim()||'';
  const links=[...tr.querySelectorAll('a[href]')].map(a=>({url:safeLink(a.getAttribute('href'),base),text:text(a)})).filter(x=>x.url);
  const nameLink=[...c[3].querySelectorAll('a[href]')].map(a=>safeLink(a.getAttribute('href'),base)).find(Boolean);
  const official=officialMatchLink(nameLink);const date=text(c[0]);const d=dates(c[0].getAttribute('title'),date);
  const psc=links.find(x=>/\.psc(?:\?|$)/i.test(x.url)&&new URL(x.url).origin===new URL(base).origin)?.url;
  const overall=links.find(x=>/\/OverallResults[^/]*\.jsp\?/i.test(x.url))?.url;
  const capacity=text(c[4].querySelector('[title^="Competitors"]'));
  const club=text(c[2]),name=text(c[3]),event=text(c[1]);
  return [{...d,date,event,club,name,url:nameLink,matchId:official?.matchId,id:official?.id||[date,event,club,name].join('|'),psc,overall,capacity,registered:tr.classList.contains('registered'),registration:text(c[4]),actions:links.filter(x=>/\/registerForWork\/\d+/.test(x.url)).slice(0,1)}];
 });}
 return {dates,inScope,parse,safeLink};
})();
if(typeof module!=='undefined')module.exports=IPSCCalendar;

async function initializeModernCalendar(){
 if(!document.querySelector('#matchesFuture,#matchesPast')||document.querySelector('#ic-shell'))return;
 captureWatchCalendarLinks();
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const base=location.href;let scope=new URL(base).searchParams.get('calendarScope')||'upcoming';if(!['future','past'].includes(scope))scope='upcoming';
 let records=IPSCCalendar.parse(document,base),watched=[],watchReady=false,busy=false,page=1,only='all';
 const loaded=new Set([scope]);
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const button=(text,fn)=>{const b=el('button',text);b.type='button';b.onclick=fn;return b;};
 const link=(text,url)=>{const a=el('a',text);a.href=url;return a;};
 const shell=el('main',undefined,'ic-shell');shell.id='ic-shell';const original=el('div');original.id='ic-original';original.hidden=true;
 const nav=document.querySelector('.navbar');
 for(const node of [...document.body.childNodes])original.append(node);
 document.body.append(shell,original);if(nav)shell.append(nav);
 const header=el('header',undefined,'ic-header'),heading=el('div');heading.append(el('small','IPSC ONTARIO · MATCH CALENDAR'),el('h1','你的赛事与成绩，一目了然。'));
 const clock=el('span');
 const originalButton=button('查看官网原始列表',()=>{original.hidden=!original.hidden;body.hidden=!original.hidden;originalButton.textContent=original.hidden?'查看官网原始列表':'返回新版赛事列表';});header.append(heading,clock,originalButton);shell.append(header);
 const body=el('div',undefined,'ic-body');shell.append(body);
 const tabs=el('nav',undefined,'ic-tabs');tabs.setAttribute('aria-label','赛事时间范围');body.append(tabs);
 const tabsByScope={};for(const [key,title] of [['upcoming','Upcoming · 未来 30 天'],['future','Future · 所有未来赛事'],['past','Past · 历史与成绩']]){const b=button(title,()=>changeScope(key));tabsByScope[key]=b;tabs.append(b);}
 const controls=el('div',undefined,'ic-controls');body.append(controls);
 const field=(label,node)=>{const wrap=el('label',label);node.setAttribute('aria-label',label);wrap.append(node);controls.append(wrap);return node;};
 const search=field('搜索比赛 / 俱乐部 / 地点',el('input'));search.type='search';search.placeholder='比赛名称、城市、Handgun…';
 const club=field('俱乐部 / 地点',el('select')),kind=field('赛事类型',el('select')),year=field('年份',el('select'));
 const filter=field('我的赛事',el('select'));[['all','所有赛事'],['watched','已关注'],['registered','官网标记已报名']].forEach(([v,t])=>filter.append(new Option(t,v)));
 const results=field('成绩文件',el('select'));[['','全部'],['psc','可打开 PSC'],['official','有官网成绩']].forEach(([v,t])=>results.append(new Option(t,v)));
 controls.append(button('清除筛选',()=>{[search,club,kind,year,results].forEach(n=>n.value='');filter.value='all';only='all';page=1;draw();}));
 const status=el('p',undefined,'ic-status');status.setAttribute('role','status');body.append(status);
 const info=el('p','仅使用官网已提供的数据；已报名以官网行标记为准。打开比赛后可核实分组。','ic-hint');body.append(info);
 const list=el('div',undefined,'ic-list'),pager=el('nav',undefined,'ic-pager');body.append(list,pager);
 const error=el('p',undefined,'ic-error');error.setAttribute('role','alert');body.append(error);
 const retry=button('重试读取当前范围',()=>{loaded.delete(scope);changeScope(scope);});retry.hidden=true;body.append(retry);
 function setOptions(select,values){const value=select.value;select.replaceChildren(new Option('全部',''));for(const v of [...new Set(values.filter(Boolean))].sort())select.append(new Option(v,v));select.value=[...select.options].some(o=>o.value===value)?value:'';}
 function options(){setOptions(club,records.map(r=>r.club));setOptions(kind,records.map(r=>r.event));setOptions(year,records.map(r=>r.start.slice(0,4)));}
 function savedFor(row){return watched.find(w=>w.id===row.id||(row.url&&resolveWatchLink(w,records)?.url===row.url)||['date','event','club','name'].every(k=>w[k]===row[k]));}
 async function toggleWatch(row,b){b.disabled=true;const before=watched;try{const latest=(await chrome.storage.sync.get('watchedMatches')).watchedMatches||[];watched=latest;const found=savedFor(row);watched=found?watched.filter(w=>w!==found):[...watched,{id:row.id,matchId:row.matchId||null,url:row.url,date:row.date,event:row.event,club:row.club,name:row.name}];await chrome.storage.sync.set({watchedMatches:watched});draw();}catch(e){watched=before;error.textContent='关注保存失败：'+e.message;b.disabled=false;}}
 function draw(){
  for(const [key,b] of Object.entries(tabsByScope)){b.setAttribute('aria-pressed',String(scope===key));b.disabled=busy;}
  const terms=search.value.toLowerCase().split(/\s+/).filter(Boolean);only=filter.value;
  let source=records;
  if(only==='watched'){const missing=watched.filter(w=>!records.some(r=>savedFor(r)===w)).map(w=>{const url=resolveWatchLink(w,records)?.url||null;return {...w,...IPSCCalendar.dates('',w.date||''),url,actions:[],registered:false,unresolved:true};});source=[...records,...missing];}
  let rows=source.filter(r=>(r.unresolved&&!r.end&&only==='watched'||IPSCCalendar.inScope(r,scope,today()))&&(!club.value||r.club===club.value)&&(!kind.value||r.event===kind.value)&&(!year.value||r.start.startsWith(year.value))&&(!results.value||(results.value==='psc'?r.psc:r.overall))&&(only!=='watched'||savedFor(r))&&(only!=='registered'||r.registered)&&terms.every(t=>(r.name+' '+r.club+' '+r.event).toLowerCase().includes(t)));
  rows.sort((a,b)=>(scope==='past'?-1:1)*a.start.localeCompare(b.start)||a.name.localeCompare(b.name));
  const pages=Math.max(1,Math.ceil(rows.length/24));page=Math.min(page,pages);status.textContent=(busy?'正在读取官网列表… · ':'')+rows.length+' 场赛事 · '+(scope==='past'?'日期从近到远':'日期从近到远')+' · 第 '+page+' / '+pages+' 页';list.replaceChildren();
  if(!rows.length)list.append(el('div',busy?'正在加载赛事…':'当前条件下没有赛事。可清除筛选或切换时间范围。','ic-empty'));
  let lastMonth='';for(const r of rows.slice((page-1)*24,page*24)){const month=r.start.slice(0,7)||'待核实日期';if(month!==lastMonth){list.append(el('h2',month,'ic-month'));lastMonth=month;}
   const card=el('article',undefined,'ic-card');const date=el('div',undefined,'ic-date');date.append(el('strong',r.start||'待核实'),el('span',r.date));
   const about=el('div',undefined,'ic-about');about.append(r.url?link(r.name,r.url):el('strong',r.name),el('p',r.event+' · '+r.club));if(r.registered)about.append(el('span','已报名','ic-badge'));if(r.unresolved)about.append(el('p','旧关注记录：未在当前官网列表匹配；日期与状态待核实。','ic-hint'));
   const actions=el('div',undefined,'ic-actions');if(scope==='past'||r.psc||r.overall){if(r.psc)actions.append(link('打开成绩',r.psc));if(r.overall)actions.append(link('官网总成绩',r.overall));if(!r.psc&&!r.overall)actions.append(el('span','当前列表未提供成绩文件','ic-hint'));}
   else if(r.capacity)actions.append(el('span','报名人数 '+r.capacity,'ic-badge'));
   if(r.url)actions.append(link(scope==='past'?'比赛资料':'查看比赛 / 分组',r.url));
   for(const a of r.actions||[])actions.append(link('工作人员',a.url));
   const watch=button(savedFor(r)?'★ 已关注':'☆ 关注',()=>toggleWatch(r,watch));watch.disabled=!watchReady;watch.setAttribute('aria-label',(savedFor(r)?'取消关注 ':'关注 ')+r.name);watch.setAttribute('aria-pressed',String(!!savedFor(r)));actions.append(watch);
   card.append(date,about,actions);list.append(card);
  }
  pager.replaceChildren();const prev=button('上一页',()=>{page--;draw();status.scrollIntoView({block:'start'});}),next=button('下一页',()=>{page++;draw();status.scrollIntoView({block:'start'});});prev.disabled=page<=1;next.disabled=page>=pages;pager.append(prev,el('span',page+' / '+pages),next);
 }
 async function changeScope(next){if(busy)return;scope=next;page=1;error.textContent='';retry.hidden=true;if(loaded.has(next)){draw();return;}busy=true;draw();try{
  const u=new URL('/registration/Calendar.jsp',base);if(next!=='upcoming')u.searchParams.set('calendarScope',next);
  const response=await fetch(u,{credentials:'same-origin',redirect:'error',signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('HTTP '+response.status);
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');if(!doc.querySelector('#matchesFuture,#matchesPast'))throw Error('未发现赛事表，请检查官网登录状态');
  const fresh=IPSCCalendar.parse(doc,u.href);const map=new Map(records.map(r=>[r.id,r]));for(const r of fresh)map.set(r.id,r);records=[...map.values()];loaded.add(next);options();
 }catch(e){error.textContent='读取失败：'+e.message+'。当前显示已读取的数据，可重试或查看官网原始列表。';retry.hidden=false;}finally{busy=false;draw();}}
 for(const n of [search,club,kind,year,filter,results])n.addEventListener(n===search?'input':'change',()=>{page=1;draw();});
 options();draw();try{watched=(await chrome.storage.sync.get('watchedMatches')).watchedMatches||[];watchReady=true;draw();}catch{error.textContent='无法读取扩展关注列表；赛事浏览仍可使用。';}
}
