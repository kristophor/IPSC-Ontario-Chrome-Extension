/* Presentation-only translations: source forms, stored values and result models stay intact. */
const IPSCUI = (() => {
 const entries = `
可提前预选 Squad；进入报名页后核对并套用，仍需手动点击 Register。|Preselect a squad now. It will be checked on the signup page; click Register yourself.
已清除分组预选，当前表单保持不变。|Squad preference cleared. The current form is unchanged.
分组预选保存失败，请重试。|Could not save squad preference. Please retry.
进入报名页后核对并套用，仍需手动点击 Register。|It will be checked on the signup page; click Register yourself.
预选分组已满、已移除或不可选，请重新选择 Squad；未自动提交。|Preferred squad is full, removed or unavailable. Choose a squad manually. Nothing was submitted.
请核对资料后手动点击 Register。|Review your details and click Register yourself.
无法读取分组预选，请手动选择 Squad。|Could not load squad preference. Choose a squad manually.
已套用预选分组：|Preferred squad selected: 
已预选这个 Squad|Preferred squad
预选这个 Squad|Preselect this squad
已预选：|Preferred squad: 
清除预选|Clear squad preference
官方排名|Official rankings
保留官网发布的 Division 名次和积分。筛选不会重新计算排名。|Official Division ranks and points are preserved. Filters do not recalculate standings.
官网排名说明|Official ranking information
说明中的年份保留官网原文；本扩展不推断新规则，也不重新计算选拔资格。|Years in the official explanation are retained as published. This extension does not infer updated rules or recalculate selection eligibility.
搜索姓名|Search name
排名赛事|Ranking match
所有计入赛事|All qualifying matches
计入排名的比赛|Qualifying matches

个人参赛历史|Match history
会员目录|Member directory
查看官方历史成绩，按年份、俱乐部和赛事类型筛选；点击比赛进入成绩报表。|Browse official history by year, club and event type. Open a match to view results.
搜索会员并直接打开参赛历史。仅使用当前页面数据，不批量请求会员档案。|Find a member and open their match history. Uses this page only; no bulk profile requests.
查看原始列表|View original list
返回新版列表|Back to enhanced list
条官方成绩记录|official result entries
位会员|members
搜索比赛 / 俱乐部|Search match / club
搜索姓名 / Member ID|Search name / Member ID
会员状态|Membership status
地区|Region
省份|Province
排序|Sort
日期：新到旧|Date: newest first
日期：旧到新|Date: oldest first
百分比：高到低|Percentage: highest first
姓名：A–Z|Name: A–Z
参赛次数：多到少|Match count: highest first
最近参赛|Last match
百分比和名次保留官网原值；各赛事的 Division 和参赛阵容可能不同，不把不同比赛积分相加。|Percentages and places retain official values. Divisions and fields may differ between matches; points are not added across matches.
比赛日期|Match date
比赛名称|Match name
百分比|Percent
名次|Place
姓名|Name
参赛次数|Matches
到期日期|Expiration
最后更新|Last updated
俱乐部|Club
没有符合筛选条件的记录。|No matching records.
正在 Past Events 查找 PSC 文件…|Looking for a PSC file in Past Events…
Past Events 中未提供这场比赛的 PSC 文件。|No PSC file is listed for this match in Past Events.
已找到官方 PSC 文件，可查看逐 Stage 成绩和多人对比。|Official PSC file found. Explore Stage scores and compare competitors.
查看 PSC 成绩|View PSC scores
PSC 查找失败：|PSC lookup failed: 
重试查找 PSC|Retry PSC lookup
← 返回官网成绩|← Back to official results

Chrono 是测速／器材检查站，不计入 Stage 满分。PF 采用导出文件中的最终等级。|Chrono is an equipment check, not a scoring Stage. PF uses the final exported classification.
条成绩未匹配有效参赛者（可能已删除），未纳入排名。|scores had no active competitor (possibly deleted) and were excluded.
文件中有未经批准的成绩条目，请以正式发布结果为准。|Some scores are unapproved. Refer to the official published results.
本地推算 · 非官方排名|Locally calculated · Unofficial rankings
无成绩|No scores
未完整|Incomplete
含 DNF|Includes DNF
该比赛不支持已保存的 |This match does not support the saved 
 选项；已保留原表单，请手动选择。| option. Original form retained; choose manually.
文件缺少比赛定义或成绩数据|Missing match definition or score data
此版本只支持 Comstock 算分；该文件包含其他计分方式，未猜测计算。|Only Comstock is supported. This file uses another scoring method; no calculation was attempted.
无法确定 Stage 满分|Cannot determine Stage maximum points
测速站存在重复记录|Duplicate Chrono records
同一选手同一 Stage 有多条当前成绩，无法确定有效记录|Multiple current scores for one competitor and Stage; cannot determine the valid record
不支持的 Power Factor：|Unsupported Power Factor: 
命中编码与导出原始分不一致，停止推算，避免显示错误成绩|Encoded hits do not match exported raw points; calculation stopped
文件包含尚未核对的额外处罚/奖励字段，未推算总成绩|Unverified extra penalty or bonus fields; totals not calculated
程序罚分次数无效|Invalid procedural penalty count
无法识别程序处罚明细|Unrecognized procedural penalty details
程序罚分总数与明细不一致|Procedural total does not match its details
成绩时间无效|Invalid score time
导入比赛|Imported match
Overall 需要 PSC 中的逐 Stage HF，不能直接相加不同 Division 的已归一化积分。|Overall requires Stage HF data from PSC; normalized Division points cannot simply be added together.
文件超过 10 MB，请使用单场比赛导出|File exceeds 10 MB. Use a single-match export.
文件超过 10 MB|File exceeds 10 MB
不是有效的 PSC / ZIP 文件|Not a valid PSC / ZIP file
不支持此压缩包结构|Unsupported archive structure
压缩目录损坏|Damaged archive directory
文件加密、过大或结构无效|Archive is encrypted, too large or invalid
压缩数据不完整|Incomplete compressed data
解压后文件过大|Expanded file is too large
不支持此压缩算法|Unsupported compression algorithm
文件长度校验失败|File length check failed
文件校验失败|File checksum failed
缺少 PSC 比赛或成绩 JSON|Missing PSC match or score JSON
；请确认官网登录状态|; check your official-site login
。可使用旁边的“下载原文件”后手动导入。|. Use Download original file, then import it manually.
。当前显示已读取的数据，可重试或查看官网原始列表。|. Previously loaded data is retained. Retry or view the original calendar.

选择时段，和队友一起参赛。|Choose a time. Shoot with your squad.
浏览分组，找到你的队友。|Browse squads and find your teammates.
你的赛事与成绩，一目了然。|Your matches and results at a glance.
把比赛成绩读清楚。|Explore your match results.
选择 .psc 导出文件，浏览综合成绩、各 Stage、Division、Class 和 Category。|Open a .psc export to explore totals, Stages, Divisions, Classes and Categories.
全部解析在本机完成。此页面不会向官网发请求，也不会上传文件。|Files are processed locally. This page does not contact the official site or upload files.
官网当前未提供可提交的报名表。你仍可查看分组、名额和名单，或搜索队友。|Registration is not available on this page. Browse squads, spaces and rosters, or search for teammates.
Stage 与弹数读取官网字段；0 表示官网填写为 0。报名人数来自官网 Division 统计，不代表实际到场人数。|Stage and round counts use official fields; 0 is the published value. Registration totals come from the official Division table, not actual attendance.
名单默认展开，可直接 Ctrl+F。日期、空位或姓名筛选会缩小查找范围；“显示全部名单”可清除筛选。|Rosters start expanded for Ctrl+F. Filters limit the search scope; Show all names clears them.
没有匹配分组。试试姓氏或名字，或取消“仅看有空位”。|No matching squads. Try a name or turn off Available spaces only.
Class 和 Category 可能交叉，不能相加作为总人数。|Class and Category may overlap; do not add them together for a total.
名额以本次官网页面为准。提交结果由官网显示。|Spaces reflect this official page snapshot. The official site confirms submissions.
官网赛事说明、联系人和统计|Official announcements, contacts and statistics
查看 Class / Category 人数统计|View Class / Category counts
显示全部名单 · Ctrl+F|Show all names · Ctrl+F
输入姓名、Squad 或时间…|Name, squad or time…
搜索分组或队友|Search squads or teammates
找分组或队友|Find a squad or teammate
日期 / 星期|Date / weekday
全部日期 / 星期|All dates / weekdays
筛选日期|Filter by date
仅看有空位|Available spaces only
赛事概况|Match overview
Stage 数|Stage count
官网报名人数|Official registrations
人数|Count
合计|Total
枪种 / Discipline|Discipline
以官网为准|As published by the official site
候补转正截止|Waitlist promotion cutoff
查看原始页面|View original page
查看比赛成绩|View match results
切换原版表单|Show original form
返回新版界面|Back to modern view
当前登录会员|Signed-in member
重新加载官网页面|Reload official page
重新加载官网名额|Reload official availability
全部展开|Expand all
全部收起|Collapse all
紧凑名单：开|Compact rosters: On
紧凑名单：关|Compact rosters: Off
当前选择|Current selection
请选择一个 Squad|Select a squad
已满 · 可查看候补选项|Full · Check waitlist options
点击左侧卡片选择时段|Select a time using a squad card
队友匹配已高亮|Matching teammates highlighted
已满 · 候补|Full · Waitlist
你已在这个 Squad 报名|You are registered in this squad
你在这个 Squad 的候补名单|You are waitlisted for this squad
暂无名单|No roster available
选择这个时段|Select this time
报名资料|Your registration
候补选项|Waitlist options
撤回报名 / 候补|Withdraw registration / waitlist
日期待公布|Date to be announced
保存为报名偏好|Save preferences
套用偏好|Apply preferences
清除|Clear
偏好仅保存在本机，按会员区分；不包含比赛或 Squad。|Preferences are stored locally per member; match and squad are excluded.
加载 Chrome 扩展后可保存报名偏好。|Load the Chrome extension to save preferences.
还没有保存偏好。先选择组别，再保存。|No saved preferences. Choose your division, then save.
偏好存储未成功，请重试。|Could not save preferences. Please retry.
请先完整选择枪种、Division 和 Power Factor。|Select Discipline, Division and Power Factor first.
偏好已保存，下次打开比赛自动套用。|Preferences saved and will apply to the next match.
已清除报名偏好，当前表单保持不变。|Preferences cleared. Current form values are unchanged.
设置一次，保存后下次比赛自动套用。|Save your choices once to reuse them at the next match.
已套用：|Applied: 
排名以 Division 为单位|Rankings are within each Division
Class 是等级；Category 是年龄／身份类别。筛选只缩小名单，不改变原 Division 名次。百分比是相对本 Division 领先者的积分，不是命中率。|Class is classification; Category is an age or eligibility group. Filters preserve Division ranks. Percent is relative to the Division leader, not hit accuracy.
Class 是等级；Category 是年龄／身份类别。筛选不改变原 Division 名次；百分比是相对同 Division 领先者的积分。|Class is classification; Category is an age or eligibility group. Filters preserve Division ranks; percentages are relative to the Division leader.
每个 Stage 按全场最高 HF 重新归一化，再合计积分。保留选手原 Power Factor，不等同于官方 Division 排名。筛选不会重新计算名次。|Each Stage is normalized to the highest HF across the match, then summed. Original Power Factors are retained. This is not official Division ranking; filters preserve ranks.
Overall 全场综合需要 PSC 的逐 Stage 数据；请从 Calendar 的“打开成绩”进入。|Overall requires Stage data from a PSC file. Use Open results in the Calendar.
当前使用各自 Division 的积分；不同 Division 的 Stage 积分不宜直接比较，可改看 HF、时间，或在主表切换 Overall。|Points use each competitor's Division. For cross-Division comparisons, use HF or time, or switch the main report to Overall.
当前使用 Overall 重新归一化积分（非官方跨 Division 比较）。|Using recalculated Overall points (unofficial cross-Division comparison).
当前官网表仅有总成绩；逐 Stage 对比需要打开 PSC 文件。|This official table contains totals only. Open a PSC file for Stage comparisons.
Subminor：未达到最低 PF，不参与 Division 或 Overall 排名。命中分仅按申报 PF 展示，供核对记录。|Subminor: below minimum PF and excluded from Division and Overall rankings. Hit points use declared PF for record review only.
这个官网总成绩页面未提供逐 Stage 原始数据。可通过原网页的 Stage Results 链接查看，或导入 PSC 文件查看命中、时间与积分明细。|This official totals page has no raw Stage data. Use its Stage Results link or open a PSC file for hits, time and points.
HF = max(0, 原始命中分 − 扣分) ÷ 时间；Stage 积分 = 自己 HF ÷ 对应排名范围的最高 HF × Stage 满分；综合积分 = 各 Stage 积分相加。纸靶 M / NS 列不含钢靶；扣分包含钢靶 Miss。|HF = max(0, raw points − penalties) / time. Stage points = your HF / best HF in the ranking scope × Stage maximum. Total points sum the Stages. Paper M / NS excludes steel; penalties include steel misses.
官网未提供的 Class 不会猜测；导入 PSC 可查看文件中的 Class 和逐 Stage 明细。DQ 名单与官网导航保留在原页面下方。|Missing Class is not inferred. Open a PSC file for Class and Stage details. Official DQ lists and navigation remain below.
没有符合筛选条件的选手。请清除部分筛选条件。|No matching competitors. Clear some filters.
部分选手没有完整成绩；排名为当前文件快照。|Some competitors have incomplete scores; rankings reflect this file snapshot.
排名视图|Ranking view
Division 分组排名|Division rankings
Overall 全场综合 · 非官方跨 Division 比较|Overall · Unofficial cross-Division comparison
Overall 全场综合|Overall
成绩状态|Score status
搜索姓名 / Member ID / Squad|Search name / Member ID / Squad
输入姓名或队友|Competitor or teammate name
搜索选手|Search competitors
总成绩或 Stage|Totals or Stage
综合总成绩|Match totals
清除筛选|Reset filters
成绩详情与对比|Result details and comparison
成绩详情|Result details
关闭|Close
对比选手|Compare competitors
清空对比|Clear comparison
移除对比|Remove from comparison
对比 Stage|Comparison Stage
全部 Stage 总览|All Stages overview
总览指标|Overview metric
Stage 积分|Stage points
时间（秒）|Time (seconds)
净分|Net points
扣分|Penalties
上一 Stage|Previous Stage
下一 Stage|Next Stage
不排名|Unranked
指标|Metric
综合积分|Total points
Stage 状态|Stage status
缺少成绩|Missing score
已记录|Recorded
原始分|Raw points
程序处罚次数|Procedural count
多人对比|Compare competitors
无 Category|No Category
PF 未提供|PF not provided
Chrono · 测速与器材检查（不计 Stage 积分）|Chrono · Equipment checks (not scored)
程序处罚|Procedurals
警告，不扣分|Warning, no deduction
个人成绩|Personal results
Overall 名次|Overall rank
Division 名次|Division rank
选手 / Division|Competitor / Division
相对领先者百分比|Percentage of leader
相对领先者|Relative to leader
打开本地 PSC 成绩文件|Open a local PSC results file
打开 PSC 文件|Open PSC file
正在本地解析…|Processing locally…
已读取；文件不会上传，也不会保存账号或原始文件。|Loaded locally. No file upload or account/raw-file storage.
官网发布成绩 · 原始积分与名次|Official published results · Original points and ranks
官网成绩|Official results
查看原始成绩表|View original results
返回新版报表|Back to results explorer
查看官网原始列表|View original calendar
返回新版赛事列表|Back to match calendar
赛事时间范围|Match date range
Upcoming · 未来 30 天|Upcoming · Next 30 days
Future · 所有未来赛事|Future · All upcoming matches
Past · 历史与成绩|Past · History and results
搜索比赛 / 俱乐部 / 地点|Search match / club / location
比赛名称、城市、Handgun…|Match name, city, Handgun…
俱乐部 / 地点|Club / location
赛事类型|Event type
年份|Year
我的赛事|My matches
所有赛事|All matches
已关注|Watched
官网标记已报名|Registered on official calendar
成绩文件|Result files
可打开 PSC|PSC available
有官网成绩|Official results available
仅使用官网已提供的数据；已报名以官网行标记为准。打开比赛后可核实分组。|Uses official data only. Registered status follows the official row marker. Open a match to confirm squads.
重试读取当前范围|Retry this date range
正在读取官网列表…|Loading official calendar…
日期从近到远|Sorted by date
正在加载赛事…|Loading matches…
当前条件下没有赛事。可清除筛选或切换时间范围。|No matching events. Clear filters or change the date range.
待核实日期|Date unconfirmed
待核实|Unconfirmed
旧关注记录：未在当前官网列表匹配；日期与状态待核实。|Legacy watch: no match in the current calendar. Date and status are unconfirmed.
打开成绩|Open results
官网总成绩|Official totals
当前列表未提供成绩文件|No result file listed
报名人数|Registrations
比赛资料|Match details
查看比赛 / 分组|View match / squads
工作人员|Match staff
取消关注|Unwatch
关注|Watch
上一页|Previous page
下一页|Next page
未发现赛事表，请检查官网登录状态|Calendar table not found. Check your official-site login.
无法读取扩展关注列表；赛事浏览仍可使用。|Could not load watches. You can still browse matches.
直接打开 PSC 成绩报表|Open PSC results directly
下载原文件|Download original file
← 返回赛事列表|← Back to matches
正在读取比赛 PSC…|Loading match PSC…
已打开比赛成绩；未上传文件或提交报名。|Results opened. No upload or registration submitted.
已保存比赛|Saved matches
保存当前报表到本机|Save report locally
本机成绩库|Local results library
选择已保存的比赛|Choose a saved match
安装扩展后可保存报表；离线预览仍可打开文件。|Install the extension to save reports. Offline previews can still open files.
已保存到此扩展的本机存储；未上传 Google 或官网。|Saved to extension storage on this device. Nothing uploaded to Google or the official site.
读取本机成绩库失败：|Could not read local library: 
关注保存失败：|Could not save watch: 
无法读取：|Could not read: 
读取失败：|Read failed: 
保存失败：|Save failed: 
打开失败：|Could not open: 
未提供|Not provided
已报名|Registered
候补|Waitlist
全部|All
报表|Report
对比|Compare
状态|Status
积分|Points
周日|Sun
周一|Mon
周二|Tue
周三|Wed
周四|Thu
周五|Fri
周六|Sat
`;
 const pairs=entries.trim().split('\n').filter(l=>l.includes('|')).map(l=>l.split('|')).sort((a,b)=>b[0].length-a[0].length);
 let language='en';const originals=new WeakMap();
 function translate(text){if(language==='zh')return text;let result=text;for(const [zh,en] of pairs)result=result.split(zh).join(en);
 return result.replace(/显示 (\d+) \/ (\d+) 个分组/g,'Showing $1 / $2 squads').replace(/显示 (\d+) \/ (\d+) 位选手/g,'Showing $1 / $2 competitors').replace(/(\d+) 个空位/g,'$1 spaces available').replace(/剩余 (\d+) 个名额/g,'$1 spaces remaining').replace(/参赛者 (\d+)/g,'Competitors $1').replace(/(\d+) 位选手/g,'$1 competitors').replace(/(\d+) 场赛事/g,'$1 matches').replace(/第 (\d+) \/ (\d+) 页/g,'Page $1 / $2').replace(/点击姓名查看明细/g,'Click a name for details').replace(/ · 弹重 /g,' · Bullet weight ').replace(/ · 弹速 /g,' · Velocity ').replace(/ · 器材 /g,' · Equipment ').replace(/ · 最终 PF /g,' · Final PF ').replace(/(\d+) 次/g,'$1 times').replace(/^秒$/,'Seconds').replace(/^我$/,'Me').replace(/^显示 (\d+) \/ (\d+) · /,'Showing $1 / $2 · ');}
 const scope='#ipsc-ranking,#ipsc-directory,.ipsc-psc-discovery,#ipsc-signup,#ic-shell,.ir-root,#importer,#ir-official>button,#ir-psc-panel>button,#ir-psc-panel>p,a[data-psc-open],a[data-psc-original]';
 const excluded='.is-legacy,.is-official-info,.navbar,.is-fields select,.is-wait-fields select,script,style,textarea';
 function process(root){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(n.parentElement?.closest(excluded))continue;const old=originals.get(n);if(old&&n.nodeValue===old.output&&old.language===language)continue;const source=old&&n.nodeValue===old.output?old.source:n.nodeValue,output=translate(source);originals.set(n,{source,output,language});if(n.nodeValue!==output)n.nodeValue=output;}
 for(const node of [root,...root.querySelectorAll('[aria-label],[placeholder],[title]')]){if(node.closest(excluded))continue;for(const attr of ['aria-label','placeholder','title']){if(!node.hasAttribute(attr))continue;const key=attr+'Original',outKey=attr+'Output';let state=originals.get(node)||{};const value=node.getAttribute(attr),source=value===state[outKey]?state[key]:value,output=translate(source);state[key]=source;state[outKey]=output;originals.set(node,state);if(value!==output)node.setAttribute(attr,output);}}}
 function refresh(){document.querySelectorAll(scope).forEach(root=>{root.lang=language==='zh'?'zh-CN':'en';process(root);});}
 async function init(){try{language=(await chrome.storage.local.get('ipscLanguage')).ipscLanguage==='zh'?'zh':'en';}catch{}
 if(typeof readCleanWatchedMatches==='function'&&!document.querySelector('#matchesFuture,#matchesPast'))readCleanWatchedMatches().catch(error=>console.warn('Watchlist cleanup could not be saved; retry on the Calendar page.'));
 const bar=document.createElement('div');bar.id='ipsc-utility';bar.innerHTML='<time aria-label="Toronto time"></time><label>Language <select aria-label="Language"><option value="en">English</option><option value="zh">中文</option></select></label><span role="status"></span>';document.body.prepend(bar);const select=bar.querySelector('select');select.value=language;
 const style=document.createElement('style');style.textContent='#ipsc-utility{display:flex!important;position:sticky;top:0;z-index:50;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:18px;width:100%!important;padding:10px 22px;box-sizing:border-box;background:#183f35;color:white;font:14px system-ui}#ipsc-utility time{font-variant-numeric:tabular-nums}#ipsc-utility select{margin-left:8px;padding:5px;color:#173e32;background:white;border-radius:5px}#ipsc-utility label{margin:0}body.ipsc-report-open>#ipsc-utility{display:flex!important}';document.head.append(style);
 const tick=()=>{if(bar.parentElement!==document.body||document.body.firstElementChild!==bar)document.body.prepend(bar);bar.querySelector('time').textContent=new Intl.DateTimeFormat(language==='zh'?'zh-CN':'en-CA',{timeZone:'America/Toronto',year:'numeric',month:'short',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date())+' · Toronto';};tick();setInterval(tick,1000);
 select.onchange=async()=>{language=select.value;refresh();tick();try{await chrome.storage.local.set({ipscLanguage:language});bar.querySelector('span').textContent='';}catch{bar.querySelector('span').textContent=language==='zh'?'语言仅在当前页面生效':'Language applies to this page only';}};
 if(typeof installSignupSettings==='function')installSignupSettings(bar);
 let queued=false;new MutationObserver(records=>{if(records.every(r=>bar.contains(r.target)))return;if(!queued){queued=true;queueMicrotask(()=>{queued=false;refresh();});}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title']});refresh();
 }
 if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(init,0),{once:true});else setTimeout(init,0);}
 return {translate};
})();
if(typeof module!=='undefined')module.exports=IPSCUI;
