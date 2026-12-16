// 各分支都使用个人空间里的独立记录，只有点选示例才会创建。模拟日历由学习者推进。
function practiceExamples(){
 return {
  analysisRetry:['反馈生成失败','首练作答已保存，只需重新分析。'],
  callRetry:['对话技术中断','回顾已保存的片段，再重新开始对话。'],
  reviewMore:['本批复习已完成','还有 1 条到期语块，今天可以继续练。'],
  budgetEnd:['今日预算已用完','已练满 10 分钟，查看剩余的到期语块。'],
  reviewDates:['正式复习与建议加练','切换两份练习回顾，在语块详情核对日期。'],
  collection:['收藏与合并','从双方发言、纠错建议和外部句子收藏，比较许可、请求和固定表达。'],
  foundation:['四条收藏，先练两条','从第 1 天剩余 8 分钟开始，查看首次强化、留待强化和到期复习。'],
  retrying:['看参考后再试','试试两题都只在重试时用对，再到新情境独立作答。'],
  handover:['换设备接着练','手机端已复习一条。模拟电脑重新打开今日训练，继续剩余对话。'],
  recall:['三次替代后辅助回忆','已连续两次用了替代表达。复习时在「其他作答示例」中选「换种说法」，再按需查看提示。'],
  recallFirst:['首次强化尚未完成的回忆','已答完一道题。需要提示时保留原尝试，达标前不排首次复习。'],
  bounds:['间隔上下限与重新强化','核对 60 天、1 天和明确想不起的三条复习，次日接着练。'],
  negative:['首次复习与等级下限','选择吃力、用错或想不起的作答示例，查看连续表现的影响。'],
  rebound:['逾期后的等级变化','从逾期 2 天的 7 天档开始，跟随下一次复习日期观察回退与恢复。'],
  early:['先自然运用，后完成强化','先做第 7、14 天迁移，专题结束后回到笔记本接着练。'],
  contrasts:['跨级条件对照','比较不同起点以及同日、同情境的证据，查看对应原话。']
 }
}
function practiceAccount(kind,account,t){
 const {records,words}=account
 const day=({handover:5,reviewMore:5,budgetEnd:5,reviewDates:7,recall:7,recallFirst:7,negative:2,rebound:7,early:7,contrasts:14,bounds:7})[kind]||1
 const date=account.example.date=sampleDate(day)
 const withTopic=['foundation','early','handover','collection','analysisRetry','callRetry','reviewMore','budgetEnd'].includes(kind)
 if(!withTopic)account.topics=[]
 const add=(index,added=1)=>{
  const w=newWord(samples[index],'w'+index)
  Object.assign(w,{priority:index,added:sampleDate(added),type:['常用搭配','短语动词','句型框架','句型框架','固定表达','常用搭配','专业表达','句型框架'][index]})
  words.push(w)
  return w
 }
 const drill=(w,n,at,review=false)=>{
  const answer=n?w.ex2:w.ex
  const r={id:uid(),date:sampleDate(at),topic:withTopic&&at>=1?t.id:null,title:review?'到期语块复习':'新语块强化',
   kind:review?'无提示复习':'造句练习',mode:review?'review':'learn',grade:0,n,mins:2,sample:true,words:[w.id],
   question:n?w.q2:w.q,answer,turns:[{mine:true,text:answer,spoken:answer}],reference:answer}
  if(review)Object.assign(r,{result:results[0],key:'due'+w.id,practiceKey:'due'+w.id})
  applyPractice(w,r)
  records.push(r)
  return r
 }
 const initial=(index,at=1)=>{
  const w=add(index,at)
  drill(w,0,at)
  drill(w,1,at)
  return w
 }
 const regular=(index,at=1)=>{
  const w=initial(index,at)
  drill(w,0,at+1,true)
  drill(w,0,at+4,true)
  return w
 }
 const conversation=(index,key,mins,at=1)=>{
  const r={id:uid(),title:goals[index],date:sampleDate(at),key,kind:key==='base'?'口语基线':key==='talk'?'情境对话':'快速问答',topic:t.id,mins,
   sample:true,reason:'自然结束',goal:true,scene:situations[index],planSnapshot:topicConfig(t),establishedBase:true}
  turnsOf(r)
  records.push(r)
  t.base.push(r.title)
  return r
 }
 if(kind==='analysisRetry'||kind==='callRetry'){
  const failed=kind==='analysisRetry'
  const r={id:uid(),title:goals[1],kind:'口语基线',key:'base',topic:t.id,date,sample:true,
   scene:situations[1],time:[5,8],mins:failed?8:2,plannedMinutes:8,reason:failed?'自然结束':'技术中断',
   incomplete:true,pending:failed,goal:false,planSnapshot:topicConfig(t)}
  turnsOf(r)
  if(failed)r.feedbackState='failed'
  else r.turns.pop()
  records.push(r)
  account.example.resumeId=r.id
 }else if(kind==='reviewMore'||kind==='budgetEnd'){
  t.minutes=kind==='budgetEnd'?10:15
  for(const i of [1,0,2,3])conversation(i,'base',8,t.base.length+1)
  for(const i of [1,0])drill(initial(i),0,2,true)
  records.push({...records[0],id:uid(),date,key:'talk',kind:'情境对话',establishedBase:false})
  drill(words[0],0,5,true)
 }else if(kind==='reviewDates'){
  // 两个已完成的示例。选做日期只用于展示，不加入复习计划。
  account.example.reviews=[1,0].map(i=>{
   const w=initial(i)
   drill(w,0,2,true)
   const result=drill(w,0,7,true)
   result.datePreview={day:14,optional:i===1?sampleDate(8):null}
   return result.id
  })
 }else if(kind==='foundation'){
  const source=conversation(1,'base',5)
  conversation(2,'talk',5)
  conversation(3,'follow',2)
  for(const i of [0,1,2,3])Object.assign(add(i),{source:'描述项目经历 · 对话反馈',origin:source.id})
 }else if(kind==='collection'){
  regular(7,-5)
  regular(4,-5)
  const source=conversation(1,'base',8)
  account.example.record=source.id
 }else if(kind==='handover'){
  for(const i of [1,0,2,3])conversation(i,'base',8,t.base.length+1)
  const w=initial(1)
  drill(w,0,2,true)
  account.example.record=drill(w,0,5,true).id
 }else if(kind==='retrying'){
  add(1)
 }else if(kind==='early'){
  t.minutes=10
  t.goals=[goals[1]]
  const source=conversation(1,'base',8)
  const w=add(1)
  Object.assign(w,{source:'描述项目经历 · 对话反馈',origin:source.id})
  drill(w,0,1)
 }else if(kind==='recall'||kind==='recallFirst'){
  const w=add(2,3)
  drill(w,0,3)
  if(kind==='recall'){
   drill(w,1,3)
   drill(w,0,4,true)
  }
  const prompts=['What made your database project difficult?','What was the hardest part of the upgrade?','What was difficult about your last deployment?']
  const responses=['The hardest part was keeping the data consistent.','The hardest part was avoiding downtime.','The hardest part was reducing latency.']
  for(const i of kind==='recall'?[0,1]:[0,1,2]){
   const r={id:uid(),date:sampleDate(i+5),kind:'迁移评估',title:goals[1],key:'transfer',topic:null,historyOnly:true,
    mins:4,sample:true,goal:true,reason:'自然结束',targets:[w.id],scene:[['Data consistency','Service upgrade','Deployment'][i]],
    turns:[{text:prompts[i]},{mine:true,text:responses[i]}]}
   const note=reviewWord(w,r,results[4])
   r.evidence=[{id:w.id,result:results[4],turnIndex:1,turns:[1],why:'用其他说法完成了任务，原语块是否能够调取仍未知。',note,formal:false,count:0,due:w.due,level:w.level}]
   records.push(r)
  }
 }else if(kind==='bounds'){
  const high=regular(1,-108)
  for(const n of [-97,-83,-53])drill(high,0,n,true)
  initial(2,6)
  initial(3,6)
 }else if(kind==='negative'){
  initial(1)
 }else if(kind==='rebound'){
  regular(1,-6)
 }else if(kind==='contrasts'){
  const cases=[
   [1,0,'We ran into a timeout.','We ran into a routing issue.'],
   [0,1,'I was responsible for testing the checkout flow.','I was responsible for updating stock levels.'],
   [3,2,'It turned out that the cache was stale.','It turned out that the stock count was wrong.'],
   [2,0,'One of the biggest challenges was keeping checkout fast.','One of the biggest challenges was keeping stock counts accurate.'],
   [7,0,'Would you mind if I tested the checkout again?','Would you mind if I checked one more payment?']]
  for(const [i,start,first,second] of cases){
   const w=start?initial(i,start===2?6:7):add(i)
   if(start===2)drill(w,0,7,true)
   for(const pass of [0,1]){
    const retail=pass&&i!==7
    const text=pass?second:first
    const scene=retail?'Stock updates':'Payment processing'
    const q=i===7?'What would you like to do before we finish?':i===0?'What was your role?':i===2?'What was difficult about this project?':'What did you find?'
    const r={id:uid(),date:sampleDate(pass||i===2?14:7),kind:'迁移评估',title:goals[1],topic:null,key:'transfer',historyOnly:true,sample:true,goal:true,mins:2,
     reason:'自然结束',scene:[scene],targets:[w.id],turns:[{text:q},{mine:true,text}]}
    const prior=wordSnapshot(w),note=reviewWord(w,r,results[0],1)
    r.evidence=[{id:w.id,result:results[0],turnIndex:1,turns:[1],count:1,note,level:w.level,prior,formal:w.history.at(-1).formal,due:w.due,why:'独立、自然地用出了目标语块。'}]
    records.push(r)
   }
  }
 }
 records.sort((a,b)=>a.date.localeCompare(b.date))
 db.all.push(account)
 handlers.switchUser(db.all.length-1)
 if(kind==='reviewDates')handlers.feedback(account.example.reviews[0])
 if(['analysisRetry','callRetry','reviewMore','budgetEnd','recall'].includes(kind))clearToast()
 if(kind==='contrasts')handlers.showContrasts()
}
function practiceExampleStage(kind){
 const n=delta(today,sampleDate(1))+1
 const openDay=next=>({action:'exampleDay',label:'前往第 '+next+' 天',next})
 const history=d.records.filter(r=>r.date===today)
 const practiced=history.some(r=>!!r.words)
 const w=word('w1')
 if(kind==='early'){
  if(n===7&&history.some(r=>r.key==='transfer'&&!r.incomplete))return openDay(14)
  if(n===14&&topic('interview').report)return openDay(15)
  if(n===15&&w.due||n>=16&&w.due>today&&w.history.some(h=>h.date===today&&isFormalReview(h)))return openDay(n+delta(w.due))
  if(n===15||n>=17)return {action:'word:w1',label:'查看语块'}
 }
 if(kind==='collection')return {action:'feedback:'+d.example.record,label:'从对话收藏'}
 if(kind==='reviewDates')return {action:'feedback:'+d.example.reviews[0],label:'查看练习回顾'}
 if(kind==='handover')return {action:'deviceView',label:'查看接续状态'}
 if(kind==='contrasts')return {action:'showContrasts',label:'对照五条证据'}
 if(kind==='foundation'){
  if(n===1&&d.words.filter(x=>x.due).length===2)return openDay(2)
  if(n===2&&d.words.slice(0,2).every(x=>x.due>today))return openDay(5)
 }
 if(kind==='retrying'&&practiced&&!w.due)return openDay(n+1)
 if(kind==='bounds'&&n===7&&d.words.every(x=>x.due>today))return openDay(8)
 if(['rebound','negative'].includes(kind)&&practiced&&w.due>today)return openDay(n+delta(w.due))
 if(kind.startsWith('recall')&&word('w2').due>today&&history.some(x=>x.mode==='hint'))return openDay(n+1)
 if(kind.startsWith('recall'))return {action:'word:w2',label:'查看语块历史'}
 return {action:'nav:book',label:'语块笔记本'}
}
function practiceExampleBar(kind){
 if(['analysisRetry','callRetry','reviewMore','budgetEnd'].includes(kind)){
  return `<div class="exampleBar spread"><b>${kind==='callRetry'||kind==='analysisRetry'?'示例 · 首练恢复':'示例 · 复习接续'}</b>${B('resumeExamples','切换状态'+I('right'),'link')}</div>`
 }
 const {action,label}=practiceExampleStage(kind)
 const day=delta(today,sampleDate(1))+1
 const names={collection:'收藏与合并',foundation:'首次强化',retrying:'重试',early:'跨级',handover:'接续',recall:'辅助回忆',recallFirst:'首次强化',negative:'首次复习',rebound:'等级变化',bounds:'复习排期',contrasts:'跨级对照'}
 const intro=kind==='recall'&&word('w2').miss===2
 const title=intro?'第三次作答':kind==='reviewDates'?'复习安排':names[kind]
 const help=intro?'<p class="small">体验辅助回忆时，在「其他作答示例」中选「换种说法」。</p>':''
 return `<div class="exampleBar spread"><b>${title} · 第 ${day} 天</b>${B(action,label+I('right'),'link')}</div>${help}`
}
handlers.deviceView=()=>{
 const r=record(d.example.record),remaining=schedule().filter(x=>!x.done)
 modal('换设备接着练',`<div class="stack tight">
  <p class="small">同一账号的本地接续示例。用当前浏览器保存的记录模拟两端看到的内容。</p>
  <div class="summary"><b>手机 · 已完成</b>${line('feedback:'+r.id,'check','','到期语块复习','已保存 1 次 · '+md(r.date))}</div>
  <h3>电脑 · 当前还可以练</h3>
  <div>${remaining.map(x=>line('task:'+schedule().findIndex(y=>y.key===x.key),'mic','',x.title,x.kind+' · '+x.mins+' 分钟')).join('')||'今日计划已完成'}</div>
  <p class="small">重新打开今日训练时，从本机读取原记录，不再安排已完成的复习。</p></div>
  <div class="actions">${B('nav:today','返回今日训练','primary')}</div>`)
}
handlers.showContrasts=()=>{
 modal('跨级条件对照',`<p class="small">两场独立使用须发生在不同日期、不同具体情境。点击语块回到这两场原话。</p>
  ${d.words.map(w=>{
   const [a,b]=w.proof
   if(!b)return ''
   const reason=a.date===b.date?'同一天':a.scene===b.scene?'相同情境':'日期和情境均不同'
   return line('word:'+w.id,'wave','',w.en,levels[w.history.find(h=>h.id===a.id).before]+' → '+levels[w.level]+' · '+reason)
  }).join('')}`)
}

// 同组演示记录就地切换，返回时仍回到原来的今日训练。
function reviewDateExamples(r){
 const ids=d.example?.reviews
 if(!ids?.includes(r.id))return ''
 const buttons=['有加练建议','仅正式复习'].map((label,i)=>
  `<button class="tab${ids[i]===r.id?' on':''}" data-do="dateExample:${i}" aria-pressed="${ids[i]===r.id}">${label}</button>`)
 return `<div class="dateExamples" role="group" aria-label="复习安排示例"><b>示例</b>${buttons.join('')}</div>`
}
handlers.dateExample=i=>{
 const id=d.example?.reviews?.[i]
 if(!id||view!=='feedback')return
 window.stopAudio?.()
 param=id
 render()
 document.querySelector('.dateExamples [aria-pressed="true"]')?.focus({preventScroll:true})
}
