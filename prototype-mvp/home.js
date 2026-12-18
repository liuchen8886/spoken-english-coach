// 预设面试日历。任务卡仅反映当前演示记录和预留用时。
function dayScene(day,t=todayTopic()){
 const scriptDay=t?.postponed&&day>=8&&day<=11?day-1:day
 const i=[1,1,0,2,2,3,1,0,2,3,1,2,3,1][scriptDay-1]??1
 const needsBaseline=day===2&&t&&d.day>=2&&!d.records.some(r=>r.topic===t.id&&r.day===1&&r.kind==='口语基线'&&!r.incomplete&&!r.failed&&r.goal!=null&&r.turns?.[3]?.text&&!r.turns.some(x=>x.missing))
 const kind=needsBaseline||[1,3,4,6].includes(+scriptDay)?'口语基线':day===14?'总结评估':scriptDay>=7&&scriptDay<=10?'迁移评估':'日常对话'
 return {title:goals[i],kind,day:+day,scriptDay}
}
const dayLog=()=>d.records.filter(r=>r.date===today&&(!current()||r.topic===current().id))
function remainingMinutes(){
 if(!current())return Infinity
 return Math.max(0,current().minutes-dayLog().reduce((n,r)=>n+(r.mins||0),0))
}
function nextWordTask(w){
 const review=w.due&&w.due<=today
 if(!review&&w.stage===2)return
 const kind=review?'无提示复习':w.due?'重新强化':'首次强化'
 const resume=!!w.tries?.length&&kind==='首次强化'
 return {key:w.id,words:[w.id],kind,mins:review||w.due||resume?2:4,resume,
 title:review?'到期语块复习':w.due?'针对性强化':resume?'继续强化':'新语块强化'}
}
function schedule(){
 const t=todayTopic()
 if(!t)return []
 if(t.state==='待开始')return [{...dayScene(1),key:'call',mins:10}]
 const rows=dayLog()
 const call=rows.findLast(r=>!r.words)
 const scene=dayScene(d.day)
 const pending=d.pendingAnswer
 const tasks=rows.filter(r=>!(r.failed||r.incomplete||r.needsRetry)).map(r=>({...r,done:r.id}))
 if(call?.failed||call?.incomplete||call?.needsRetry){
  tasks.push({key:'repair',title:call.title,kind:call.failed?'重试分析':call.needsRetry?'补做总结':'补练缺项',retry:call.id,mins:0})
  return tasks
 }
 let left=remainingMinutes()
 function add(task){
  if(task&&left>=task.mins){tasks.push(task);left-=task.mins}
 }
 const voice={...scene,key:'call',mins:10,resume:d.started}
 if(!call&&scene.kind!=='日常对话')add(voice)
 const due=d.words.filter(w=>w.due&&w.due<=today)
  .sort((a,b)=>a.due.localeCompare(b.due)||(a.id==='w1'?-1:b.id==='w1'?1:0))
 for(const w of due)add({...nextWordTask(w),analysis:pending?.id===w.id})
 for(const w of d.words.filter(w=>w.stage===1&&w.due&&w.due>today))add(nextWordTask(w))
 if(!call&&scene.kind==='日常对话')add(voice)
 const newItems=d.words.filter(w=>!w.due&&w.stage!==2).sort((a,b)=>b.stage-a.stage)
 for(const w of newItems)add(nextWordTask(w))
 return tasks
}
function practiceBlocked(w){
 if(d.pendingAnswer?.id===w.id)return ''
 const t=current()
 if(!t)return ''
 const todo=schedule().filter(task=>!task.done)
 const first=todo[0]
 if(first?.retry)return '请先回到今日训练，继续已保存的任务。'
 if(first?.key==='call'&&first.kind!=='日常对话')return '请先完成今天的'+first.kind+'。'
 const task=nextWordTask(w)
 if(!task)return '这条语块尚未到期。'
 if(!todo.some(x=>x.key===w.id)&&remainingMinutes()<task.mins+todo.filter(x=>x.key==='call').length*10)
  return '今天的剩余时间不足，已为下次保留。'
 return ''
}
handlers.train=id=>{
 const w=word(id)
 const reason=practiceBlocked(w)
 if(reason)return toast(reason)
 const task=nextWordTask(w)
 if(task)startPractice(task)
}
function firstSession(){
 const t=todayTopic()
 if(!t)return
 if(t.state==='待开始'){
  Object.assign(t,{state:'进行中',start:today,end:iso(13)})
  d.day=1
 }
 d.started=true
 save()
 go('brief',String(d.day))
}
handlers.firstSession=firstSession
handlers.task=i=>{
 const tasks=schedule(),task=tasks[i],next=tasks.find(x=>!x.done)
 if(!task)return
 if(task.done)return go(task.words?'practiceRecord':'feedback',task.id)
 if(task.retry)return record(task.retry).failed?retryFeedback(task.retry):retryBrief(task.retry)
 if(next.key==='call'&&next.kind!=='日常对话'&&task!==next)return toast('请先完成今天的'+next.kind+'。')
 if(task.words)return handlers.train(task.words[0])
 firstSession()
}
function weekly(){
 const days=Array.from({length:7},(_,i)=>iso(i-6))
 const log=d.records.filter(r=>days.includes(r.date))
 return `<section class="panel"><div class="spread"><h2>近 7 天</h2>${B('nav:graph','学习进展'+I('right'),'link')}</div>
 <div class="week">${days.map(x=>{
 const has=log.some(r=>r.date===x)
 return `<div class="od-cell"><span>${x===today?'今天':weekday(x)}</span><span class="day ${x===today?'now':has?'past':''}" aria-label="${md(x)}${has?'已训练':'未训练'}">${has&&x!==today?I('check'):+x.slice(-2)}</span></div>`
 }).join('')}</div>
 ${stats([[new Set(log.map(r=>r.date)).size,'训练天数'],[Math.round(log.reduce((a,r)=>a+r.seconds,0)/60),'时长（分）'],[d.words.filter(w=>days.includes(w.added)).length,'新增语块']])}</section>`
}
function taskRow(r,i,next,tasks){
 const review=r.kind==='无提示复习'
 const [ic,col]=r.words?(review?['repeat','blue']:['layers','amber']):['mic','']
 const w=r.words&&word(r.words[0])
 const order=tasks.slice(0,i+1).filter(x=>review?x.kind===r.kind:x.words?.[0]===w?.id&&x.kind===r.kind).length
 const title=!w?r.title:review?'到期复习 · 第 '+order+' 条':w.use+(r.done?' · 第 '+order+' 题':r.mins===4?' · 两题':'')
 const desc=r.done&&r.words?r.result||r.kind:r.kind
 const detail=r.retry?'作答已保存':r.mins+' 分钟'
 const continuation=r.analysis?'待分析':r.resume?'可继续':''
 return B('task:'+i,`<span class="ico ${col}">${I(ic)}</span><span class="od-field od-fill">
 <b>${esc(title)}</b><span class="meta">${esc(desc)} · ${detail} <span class="green">${continuation}</span></span></span>
 ${r.done?`<span class="complete">${I('check')}已完成</span>`:`<span class="circle">${I(i===next?'play':'right')}</span>`}`,'task'+(i===next?' next':''))
}
function assessmentQueue(t){
 if(!t||dayOf(t)<7)return ''
 const rows=(t.postponed?[8,9,10,11,14]:[7,8,9,10,14]).map(n=>{
  const scene=dayScene(n,t)
  const r=d.records.findLast(r=>r.topic===t.id&&!r.words&&!r.failed&&!r.incomplete&&r.day===n)
  const label=n===14?'专题总结':scene.title
  const row=`<small>第 ${n} 天</small><span class="od-fill">${label}</span>`
  return r?B(recordLink(r),row+chip(r.goal==null?'证据不足':'已评估')+I('right'),'queueRow'):`<div class="queueRow">${row}${chip('尚未评估','gray')}</div>`
 }).join('')
 return `<details class="assessmentQueue"><summary>本轮迁移安排</summary>${rows}</details>`
}
pages.today=()=>{
 const t=todayTopic(),pending=t?.state==='待开始',last=!t&&d.topics.at(-1)
 const showDemo=t?.state==='进行中'||!!last||d.example&&d.example!=='blank'
 const tasks=schedule(),idx=tasks.findIndex(x=>!x.done),next=tasks[idx]
 const done=tasks.filter(x=>x.done).length
 const due=d.words.filter(w=>w.due&&w.due<=today).length
 const mins=tasks.filter(x=>!x.done).reduce((n,x)=>n+x.mins,0)
 let state=chip('英文技术面试'),title='准备好开口了吗？',sub='从介绍自己的项目开始，用 14 天练习英文面试。',action=''
 let note='',emptyText='创建专题后，在这里查看每天的练习。'
 if(t){
  state=chip(t.state,pending?'pending':'')+`<span class="meta">${pending?'共 14 天':'第 '+d.day+' / 14 天'} · 每天 ${t.minutes} 分钟</span>`
  title=t.name
  sub='今日重点 · '+(pending?'描述项目经历':dayScene(d.day).title)
  if(next?.words&&!tasks.some(task=>!task.words&&!task.done))sub='接下来 · '+next.kind
  if(next){
   const label=next.retry?next.kind:next.analysis?'重试分析':next.kind==='总结评估'?'开始总结评估':next.kind==='迁移评估'?'开始迁移评估':next.words?(next.kind==='无提示复习'?'开始复习':next.resume?'继续强化':'开始强化'):next.resume||done?'继续训练':'开始训练'
   action=B('task:'+idx,I(next.retry?'repeat':'play')+label,'inverse')+
    (mins?`<span class="meta">${I('clock')}${done?'待办约':'计划共'} ${mins} 分钟</span>`:'')
  }else{
   sub=due?'今日训练已完成，剩余复习已为下次保留。':'今天的任务已完成。回听回答，看看哪些表达更顺口了。'
   action=B('records:'+t.id,I('wave')+'回顾训练','inverse')
  }
  if(pending)note=`<div class="planReason"><span>从首练当天起算，训练开始后计划固定。</span>${B('editPending','修改计划'+I('right'),'link')}</div>`
  else if(next?.retry)note=`<div class="resumeNote caution"><div><b>${record(next.retry).failed?'反馈生成失败':record(next.retry).incomplete?'对话技术中断':'总结尚未完成'}</b><p class="small">已保存本次作答，可从上次的记录继续。</p>${B('feedback:'+next.retry,'查看已保存记录'+I('right'),'link')}</div></div>`
  else{
   const credit=dayLog().some(x=>x.credit)
   const notes=[t.postponed&&d.day===8&&next?.key==='call'?'第 7 天未练习，今天先补项目迁移':'',credit?'迁移已抵扣 1 次正式复习':'',due?'仍待复习 '+due+' 条':'',!next&&remainingMinutes()<2?'今日预算已用完':''].filter(Boolean)
   note=notes.length?`<p class="planNote small">${notes.join(' · ')}</p>`:''
  }
 }else if(last){
  state=chip('专题已完成')
  title=last.name
  sub=d.reportFailed?'总结评估已保存，报告可以重新生成。':'回听前后两次回答，看看哪些地方有了变化。'
  action=B('report:'+last.id,'查看专题报告'+I('arrow'),'inverse')+B('create','新建专题','planReturn')
  emptyText=due?'还有 '+due+' 条语块到期，可以从笔记本继续复习。':'本轮训练已结束，语块会按原计划复习。'
 }else action=newTopicAction()
 const progress=tasks.length?`<progress class="taskProgress" aria-label="今日任务进度" max="${tasks.length}" value="${done}"></progress>`:''
 const summary=`<section class="panel tasks"><div class="spread"><h2>今日任务</h2>${tasks.length?`<span class="count">已完成 <b>${done}</b> / ${tasks.length}</span>`:''}</div>${progress}
 ${tasks.map((r,i)=>taskRow(r,i,idx,tasks)).join('')||empty(emptyText,last?B('nav:book','语块笔记本'+I('right'),'link'):'')}
 ${note}${assessmentQueue(t)}</section>`
 return `<div class="stack">
 ${showDemo?demoBar(t||last,true):''}
 <section class="hero">${art()}<div class="row">${state}</div><h2>${esc(title)}</h2><p>${sub}</p><div class="row">${action}</div></section>
 <div class="grid">${summary}<div class="rail">${weekly()}${t?`<section class="panel topicAside">${line('detail:'+t.id,'topic','','专题详情','训练安排与目标进展')}</section>`:''}</div></div>
 ${showDemo?'':demoBar(t,false)}</div>`
}
