// 今日任务和专题日历共用同一个目标顺序。只读已保存的练习，浏览计划不会产生结果。
// 同一天也可移除、再加入同名目标。按确认时已有的记录数区分两段训练，旧反馈按当时的记录回看。
function goalStart(t,g,at){
 const end=at?d.records.indexOf(at):d.records.length
 return t.changes?.findLast(c=>c.recordCount<=end&&!c.before.goals.includes(g)&&c.after.goals.includes(g))?.recordCount||0
}
function goalRecords(t,g,at){
 const end=at?d.records.indexOf(at)+1:d.records.length
 return d.records.slice(goalStart(t,g,at),end).filter(r=>r.topic===t.id&&!r.words&&
   (r.title===g||r.otherGoals?.some(x=>x.title===g)))
}
function isGoalBase(r){
 return r.establishedBase||r.key==='base'||r.kind==='口语基线'
}
function priorityGoal(t){
 const valid=g=>t.goals.includes(g)
 if(valid(t.priority))return t.priority
 const explicit=t.goals.find(g=>t.focus.includes(g))
 if(explicit)return explicit
 const byFocus=[[/追问|临场|应变/,3],[/自我介绍|个人介绍/,0],[/选型|架构|技术方案/,2],[/项目|难点/,1]]
 const match=byFocus.find(([re,i])=>re.test(t.focus)&&valid(goals[i]))
 if(match&&t.changes?.length)return goals[match[1]]
 const practice=t.goals.find(g=>['rotate','organize','simplify'].includes(nextDifficulty(t,g).action))
 return practice||(match?goals[match[1]]:'')
}
function goalOrder(t){
 const first=t.goals.includes(goals[1])?goals[1]:t.goals[0]
 return [first,...t.goals.filter(g=>g!==first)]
}
function dailyGoal(t,n){
 const group=goalOrder(t)
 const priority=priorityGoal(t)
 const since=t.changes?.at(-1)?.date||t.start
 const step=Math.max(0,n-1-delta(since,t.start))
 if(!priority||group.length===1)return group[step%group.length]
 const rest=group.filter(g=>g!==priority)
 // 每轮穿插其他目标；调整重点后第一场优先练新重点。
 const order=rest.flatMap(g=>[priority,g])
 if(group.length===2)order.unshift(priority)
 return order[step%order.length]
}
function planDate(t,n){return iso(n-1,dateAt(t.start))}
function targetOf(t){
 const ordered=goalOrder(t)
 return ordered.find(g=>t.base.includes(g))||ordered[0]
}
// 一天安排一场迁移。可在同一场覆盖多个目标，只有全部有记录时这一批才结束。
function cyclePlan(t,number=dayOf(t)){
 const final=number>=duration(t)
 const cycle=Math.floor(number/7)
 if(!cycle&&!final)return null
 const start=final?t.end:planDate(t,7*cycle)
 const end=final?t.end:[planDate(t,7*cycle+6),iso(-1,dateAt(t.end))].sort()[0]
 const tests=d.records.filter(r=>r.topic===t.id&&r.key==='transfer'&&
  !!r.final===final&&r.date>=start&&(final||r.date<=end))
 const base=targetOf(t)
 const scope=t.assessmentGoals&&!t.changes?.length?t.assessmentGoals:t.goals
 const names=final?[base]:[...new Set([base,...scope.filter(g=>t.goals.includes(g)&&t.base.includes(g))])]
 const rows=names.map(title=>{
  const startIndex=goalStart(t,title)
  const result=tests.findLast(r=>(r.title===title||r.otherGoals?.some(x=>x.title===title))&&
   (!startIndex||d.records.indexOf(r)>=startIndex))
  return {title,result,done:!!result&&!result.incomplete}
 })
 const doneToday=tests.some(r=>r.date===today&&!r.incomplete)
 let next=final?start:[start,iso(+doneToday)].sort().at(-1)
 for(const row of rows){
  if(row.done)continue
  if(next<=end||final)row.date=next
  next=iso(1,dateAt(next))
 }
 return {cycle,final,start,end,rows,tests,doneToday}
}
function assessmentFor(t,number){
 const batch=cyclePlan(t,number)
 if(!batch)return
 const date=number>=duration(t)?t.end:planDate(t,number)
 const target=batch.rows.find(x=>x.date===date&&!x.done)
 if(!target)return
 return {title:target.title,cycle:batch.cycle,final:batch.final,makeup:!batch.final&&
   !batch.tests.some(r=>!r.incomplete)&&date>batch.start&&date===today,scheduled:batch.start}
}
function guidedSchedule(t,add){
 const number=dayOf(t),test=assessmentFor(t,number)
 if(test){
  add('transfer',test.title,test.final?'总结评估':test.makeup?'补排迁移评估':'迁移评估',10,test)
  return
 }
 const missing=goalOrder(t).find(g=>!t.base.includes(g))
 if(missing)add('base',missing,'口语基线',8)
}
function guidedConversation(t,add,tasks){
 if(tasks.some(x=>x.key==='transfer'))return
 // 可以先做当日第二场。新反馈改变优先级时，已练目标不挤掉另一场。
 const remaining=()=>t.goals.filter(g=>!tasks.some(x=>x.title===g&&['base','talk','follow'].includes(x.key)))
 const primary=dailyGoal(t,dayOf(t))
 const candidates=remaining()
 const adjacent=t.goals[(t.goals.indexOf(primary)+1)%t.goals.length]
 const goal=candidates.includes(primary)?primary:candidates.includes(adjacent)?adjacent:candidates[0]
 if(goal||t.goals.length===1)add('talk',goal||primary,'情境对话',8)
 const other=remaining()
 const next=other.includes(goals[3])?goals[3]:other[0]
 if(next&&t.minutes>=16)add('follow',next,'快速问答',4)
}
function outline(t){
 const total=duration(t),n=dayOf(t),week=Math.floor((Math.min(total,n)-1)/7)
 const last=Math.ceil(total/7)-1
 const closed=['已归档','已完成'].includes(t.state)
 const dates=new Map()
 for(const r of d.records.filter(r=>r.topic===t.id)){
  if(!dates.has(r.date))dates.set(r.date,[])
  dates.get(r.date).push(r)
 }
 const early=goalOrder(t).filter(g=>!t.base.includes(g))
 const weeks=last<12?Array.from({length:last+1},(_,i)=>i):
  [...new Set([0,week-1,week,week+1,week+2,last])].filter(i=>i>=0&&i<=last).sort((a,b)=>a-b)
 const rows=weeks.map((w,k)=>{
  const first=w*7+1,end=Math.min(first+6,total)
  const body=[]
  for(let i=first;i<=end;i++){
   const date=planDate(t,i),all=dates.get(date)||[],past=i<n||closed
   const actual=all.find(x=>!x.words)||all[0]
   const test=!past&&assessmentFor(t,i)
   const base=!past&&!test&&!actual&&early.shift()
   let goal=actual?.title||test?.title||base||dailyGoal(t,i)
   let label=actual?actual.kind+(all.length>1?' · 共 '+all.length+' 条记录':''):
    test?.final?'总结评估':test?.makeup?'补排迁移评估':test?'迁移评估':base?'建立口语基线':'情境对话'
   if(past&&!actual){goal='无训练记录';label='未计入训练'}
   const tag=actual?`button type="button" data-do="feedback:${esc(actual.id)}"`:'div'
   body.push(`<${tag} class="daySummary ${test||actual?.key==='transfer'?'highlight':''}">
    <span>第 ${i} 天</span><div class="od-fill"><b>${esc(goal)}</b><small>${esc(label)}</small></div>
    <small>${date===today?'今天':md(date)}</small>${actual?I('right'):''}</${actual?'button':'div'}>`)
  }
  const gap=weeks[k-1]!=null&&weeks[k-1]<w-1?'<p class="small">中间周次已省略</p>':''
  return gap+`<details class="guideWeek" ${w===week?'open':''}>
   <summary>第 ${w+1} 周 · ${md(planDate(t,first))} 至 ${md(planDate(t,end))}</summary>${body.join('')}</details>`
 }).join('')
 const priority=priorityGoal(t)
 const info=closed?'已结束的专题仅显示原有训练记录。':
  (priority?'日常优先练习「'+esc(priority)+'」。':'')+'未来显示每日主要任务，实际顺序会随复习到期和训练结果调整。'
 return '<p class="small">'+info+'</p>'+rows
}
function assessmentQueue(t){
 if(!t||t.state!=='进行中')return ''
 const batch=cyclePlan(t)
 if(!batch||batch.final||batch.rows.length<2)return ''
 const done=batch.rows.filter(x=>x.done).length
 if(done===batch.rows.length&&!batch.doneToday)return ''
 const plan=batch.rows.map(({title,date,result,done})=>{
  const state=done?goalReport(t,title,result).status:result?'待补练':'尚未评估'
  const time=done?md(result.date):date===today?'今天':date?md(date):'本周待排'
  const name=`<span class="od-fill">${esc(title)}</span>`
  const item=`<small>${time}</small>${name}${chip(state,done?'':'gray')}`
  return result?B('feedback:'+result.id,item+I('right'),'queueRow'):`<div class="queueRow">${item}</div>`
 }).join('')
 return `<details class="assessmentQueue">
  <summary>本轮迁移安排 <span>已完成 ${done} / ${batch.rows.length}</span></summary>
  <p class="small">每天优先安排一场，按目标分别查看证据。${d.words.some(w=>w.stage===1&&w.status==='正常')?'未完成的强化进度已保留。':''}</p>
  ${plan}</details>`
}
function reviewUrgency(w){
 const history=w.history.filter(isFormalReview).slice(-2)
 const negatives=history.filter(h=>results.slice(1,4).includes(h.result)).length
 return Number(w.due<today)*100+negatives*10+Number(w.stage===1)*3+(w.bad||0)
}
function reviewOrder(a,b){
 return reviewUrgency(b)-reviewUrgency(a)||a.due.localeCompare(b.due)||a.level-b.level
}
function planContext(t,tasks){
 if(!t||t.state!=='进行中')return ''
 const next=tasks.find(x=>!x.done)
 const overdue=d.words.filter(w=>w.status==='正常'&&w.due&&w.due<today)
 const parts=[]
 if(next?.makeup)parts.push(md(next.scheduled)+' 的迁移还未完成，今天先补练。')
 else if(next?.key==='transfer'&&!next.retryOf){
  if(next.final)parts.push('最后一次迁移也是总结评估，完成这一场即可查看报告。')
  else if(tasks.some(x=>!x.done&&x.words))parts.push('先在新情境中自由表达，再复习。已抵扣的语块不用重复练。')
 }
 if(overdue.length>3){
  const weak=overdue.filter(w=>reviewUrgency(w)>=110).length
  parts.push(`${overdue.length} 条逾期复习将分批安排${weak?'，优先练习近期表现吃力的 '+weak+' 条':''}。`)
 }
 if(next?.key==='base'&&t.changes?.length)parts.push('为新增目标建立独立的口语基线。')
 if(!parts.length&&!next?.words&&next&&!next.retryOf&&next.key!=='transfer'&&t.changes?.length){
  const g=priorityGoal(t)
  if(g)parts.push('日常练习将增加「'+esc(g)+'」的比重。')
 }
 return parts.length?`<div class="planReason"><span>${parts.join('')}</span>${B('detail:'+t.id,'查看计划'+I('right'),'link')}</div>`:''
}
