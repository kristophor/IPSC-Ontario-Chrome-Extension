/* Read-only scoring model. Calculated PSC results are always labelled unofficial. */
const IPSCResults = (() => {
 const round4=n=>Math.round((n+Number.EPSILON)*10000)/10000;
 const truth=v=>v===true||v===1||v==='true';
 const categories=v=>{let values;try{values=Array.isArray(v)?v:JSON.parse(v||'[]')}catch{values=v?[String(v)]:[]}if(!Array.isArray(values))values=[String(values)];return [...new Set(values.filter(Boolean).map(String).flatMap(s=>s.startsWith('Lady ')?['Lady',s.slice(5).trim()]:[s]))];};
 function fromPSC(definition,scores){
  if(!Array.isArray(definition.match_stages)||!Array.isArray(definition.match_shooters)||!Array.isArray(scores.match_scores))throw Error('文件缺少比赛定义或成绩数据');
  const warnings=[],stages=definition.match_stages.filter(s=>s.stage_scoretype!=='Chrono').map(s=>({id:s.stage_uuid,number:Number(s.stage_number),name:s.stage_name||'Stage '+s.stage_number,
   max:(s.stage_targets||[]).reduce((n,t)=>n+Number(t.target_reqshots||0)*5,0)+Number(s.stage_poppers||0)*5,
   supported:s.stage_scoretype==='Comstock'}));
  if(stages.some(s=>!s.supported))throw Error('此版本只支持 Comstock 算分；该文件包含其他计分方式，未猜测计算。');
  if(!stages.length||stages.some(s=>!Number.isFinite(s.max)||s.max<=0))throw Error('无法确定 Stage 满分');
  const chronoStages=definition.match_stages.filter(s=>s.stage_scoretype==='Chrono');
  if(chronoStages.length)warnings.push('Chrono 是测速／器材检查站，不计入 Stage 满分。PF 采用导出文件中的最终等级。');
  const rows=definition.match_shooters.filter(s=>!truth(s.sh_del)).map(s=>({id:s.sh_uuid,aliases:[s.sh_uuid,s.sh_uid].filter(Boolean),declaredPf:s.sh_pf_decl||s.sh_pf,subminor:String(s.sh_pf).toUpperCase()==='SUBMINOR',chrono:[],memberId:String(s.sh_id||''),name:[s.sh_ln,s.sh_fn].filter(Boolean).join(', '),division:s.sh_dvp||'未提供',class:s.sh_grd||'未提供',categories:categories(s.sh_ctgs),pf:s.sh_pf||'',squad:String(s.sh_sqd||''),dq:truth(s.sh_dq),stageScores:[],points:0,percent:null,place:null}));
  for(const r of rows)for(const st of chronoStages){const entries=(scores.match_scores.find(x=>x.stage_uuid===st.stage_uuid)?.stage_stagescores||[]).filter(x=>r.aliases.includes(x.shtr));if(entries.length>1)throw Error('测速站存在重复记录');if(entries[0]){const c=entries[0];r.chrono.push({name:st.stage_name,weights:c.weights||[],velocities:c.velocities||[],gear:String(c.gear_check||'未提供'),dnf:truth(c.dnf)});}}
  const knownIds=new Set(rows.flatMap(r=>r.aliases));const orphanCount=scores.match_scores.reduce((n,st)=>n+(st.stage_stagescores||[]).filter(x=>!knownIds.has(x.shtr)).length,0);if(orphanCount)warnings.push(orphanCount+' 条成绩未匹配有效参赛者（可能已删除），未纳入排名。');
  const pfMap=new Map((definition.match_pfs||[]).map(p=>[String(p.name).toUpperCase(),p]));
  for(const stage of stages){
   const source=scores.match_scores.find(s=>s.stage_uuid===stage.id);
   for(const row of rows){
    const candidates=(source?.stage_stagescores||[]).filter(s=>row.aliases.includes(s.shtr));
    if(candidates.length>1)throw Error('同一选手同一 Stage 有多条当前成绩，无法确定有效记录');
    const s=candidates[0];if(!s)continue;const dnf=truth(s.dnf);const dnfReasons=(s.dnfs||[]).map(id=>definition.match_dnfs?.find(x=>x.uuid===id)?.name||id);
    const hits=[0,0,0,0,0,0];for(const target of s.ts||[])for(let i=0;i<6;i++)hits[i]+=(Number(target) >>> (i*4))&15;
    const pf=pfMap.get(String(row.subminor?row.declaredPf:row.pf).toUpperCase());
    if(!pf)throw Error('不支持的 Power Factor：'+row.pf);
    const raw=hits[0]*pf.A+hits[1]*pf.B+hits[2]*pf.C+hits[3]*pf.D+Number(s.poph||0)*5;
    if(!(s.rawpts==null&&(row.subminor||((dnf||row.dq)&&raw===0)))&&(!Number.isFinite(Number(s.rawpts))||raw!==Number(s.rawpts)))throw Error('命中编码与导出原始分不一致，停止推算，避免显示错误成绩');
    const unsupported=['procs','penalties','pens','pen','pe','bonus','bonuses'].filter(k=>s[k]&&JSON.stringify(s[k])!=='[]');
    if(unsupported.length)throw Error('文件包含尚未核对的额外处罚/奖励字段，未推算总成绩');
    if(s.dqs?.length||s.stagedq_details)row.dq=true;
    const procedural=Number(s.proc||0);if(!Number.isInteger(procedural)||procedural<0)throw Error('程序罚分次数无效');
    const procedureDetails=(s.proc_cnts||[]).flatMap(item=>Object.entries(item).map(([id,count])=>{const rule=definition.match_procs?.find(x=>x.uuid===id);if(!rule||!Number.isInteger(count)||count<0)throw Error('无法识别程序处罚明细');return {name:rule.name,count,warning:truth(rule.warn)};}));
    if(procedureDetails.length&&procedureDetails.filter(x=>!x.warning).reduce((n,x)=>n+x.count,0)!==procedural)throw Error('程序罚分总数与明细不一致');
    const penalty=procedural*10+hits[4]*Number(pf.M)+hits[5]*Number(pf.NS)+Number(s.popm||0)*Number(pf.M);
    const net=dnf?0:Math.max(0,raw-penalty),time=(s.str||[]).reduce((n,t)=>n+Number(t),0);
    if(!Number.isFinite(time)||time<0)throw Error('成绩时间无效');
    row.stageScores.push({stage:stage.number,name:stage.name,max:stage.max,hits,raw,penalty,procedural,procedureDetails,dnf,dnfReasons,net,time,hf:!dnf&&time>0?round4(net/time):0,points:0,percent:0,approved:s.aprv===true});
   }
  }
  const divisions=[...new Set(rows.map(r=>r.division))];
  for(const division of divisions){
   const group=rows.filter(r=>r.division===division&&!r.dq&&!r.subminor);
   for(const stage of stages){const best=Math.max(0,...group.map(r=>r.stageScores.find(s=>s.stage===stage.number)?.hf||0));
    for(const r of group){const s=r.stageScores.find(s=>s.stage===stage.number);if(s){s.percent=best?s.hf/best*100:0;s.points=round4(s.percent/100*stage.max);}}
   }
   for(const r of group)r.points=round4(r.stageScores.reduce((n,s)=>n+s.points,0));
   const ranked=group.filter(r=>r.stageScores.length).sort((a,b)=>b.points-a.points);const best=ranked[0]?.points||0;
   ranked.forEach((r,i)=>{r.place=i&&r.points===ranked[i-1].points?ranked[i-1].place:i+1;r.percent=best?r.points/best*100:0;});
  }
  rows.forEach(r=>{r.status=r.dq?'DQ':r.subminor?'Subminor · 不排名':!r.stageScores.length?'无成绩':r.stageScores.length<stages.length?'未完整':r.stageScores.some(s=>s.dnf)?'含 DNF':'已记录';if(r.dq||r.subminor){r.points=null;r.percent=null;r.place=null;}});
  if(rows.some(r=>r.status==='未完整'||r.status==='无成绩'))warnings.push('部分选手没有完整成绩；排名为当前文件快照。');
  if(rows.some(r=>r.stageScores.some(s=>!s.approved)))warnings.push('文件中有未经批准的成绩条目，请以正式发布结果为准。');
  return {name:String(definition.match_name||'导入比赛').replace(/&#39;/g,"'").replace(/&amp;/g,'&'),source:'PSC 本地推算 · 非官方排名',rows,stages,warnings};
 }
 function filtered(rows,{division='',classification='',category='',query='',status=''}={}){
  const terms=query.toLocaleLowerCase().split(/[,，\s]+/).filter(Boolean);
  return rows.filter(r=>(!division||r.division===division)&&(!classification||r.class===classification)&&(!category||r.categories.includes(category))&&(!status||r.status===status)&&terms.every(t=>(r.name+' '+r.memberId+' '+r.squad).toLocaleLowerCase().includes(t)));
 }
 function overall(model){
  if(!model.stages?.length)throw Error('Overall 需要 PSC 中的逐 Stage HF，不能直接相加不同 Division 的已归一化积分。');
  const rows=model.rows.map(r=>({...r,stageScores:r.stageScores.map(s=>({...s})),points:r.dq||r.subminor?null:0,percent:null,place:null}));
  for(const stage of model.stages){const best=Math.max(0,...rows.filter(r=>!r.dq&&!r.subminor).map(r=>r.stageScores.find(s=>s.stage===stage.number)?.hf||0));
   for(const r of rows.filter(r=>!r.dq&&!r.subminor)){const s=r.stageScores.find(s=>s.stage===stage.number);if(s){s.percent=best?s.hf/best*100:0;s.points=round4(s.percent/100*stage.max);r.points+=s.points;}}
  }
  const ranked=rows.filter(r=>!r.dq&&!r.subminor&&r.stageScores.length);ranked.forEach(r=>r.points=round4(r.points));ranked.sort((a,b)=>b.points-a.points);const best=ranked[0]?.points||0;
  ranked.forEach((r,i)=>{r.place=i&&r.points===ranked[i-1].points?ranked[i-1].place:i+1;r.percent=best?r.points/best*100:0;});return {...model,rows};
 }
 return {fromPSC,filtered,round4,overall};
})();
if(typeof module!=='undefined')module.exports=IPSCResults;
