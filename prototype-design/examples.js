// 示例使用独立的本地账号和日历。只在用户选择样本时创建，不改写已有训练。
const exampleTypes={
 ...practiceExamples(),
 runtime:['账号与运行状态','用两个本地账号查看访问权限、失败恢复和回放。'],
 longterm:['跨专题学习进展','对照两段训练，回查语块升级、反复遇到的困难和新增追问。'],
 interview:['14 天英文面试','从第 7 天迁移开始，复习后查看第 14 天报告。'],
 changes:['调整训练计划','修改第 6 天的面试专题，检查新增目标、基线和重排。'],
 recovery:['漏练后恢复','恢复暂停的专题，10 分钟内先补迁移，再分批复习。'],
 difficulty:['两个目标的难度调整','对比项目介绍和临时追问，核对日常练习与迁移要求。'],
 support:['听不懂或说不出','查看简化提问和加强表达的不同依据。'],
 corrected:['第 2 天 · 转写纠错','打开一条已保存的复习，核对示例原声并重评。'],
 budget:['第 7 天 · 10 分钟预算','完成迁移后查看剩余待办和实际抵扣。'],
 mixed:['第 7 天 · 四项不同表现','同场核对到期、未到期及跨专题语块。'],
 shown:['第 7 天 · 示范与机会','在说明卡的其他示例中选择不同的回答。'],
 repeat:['第 7 天 · 重复与名单外使用','查看同一句中的多次表达及未入选项。'],
 transcript:['长对话回顾 · 22 轮','逐句回顾项目面试，收藏原话，核对第 11 轮转写。']
}
const sampleDate=n=>iso(n-1,dateAt('2026-12-01'))
function exampleDialog(){
 const section=(title,ids)=>'<h3 class="exampleGroup">'+title+'</h3>'+ids.map(id=>{
  const [name,desc]=exampleTypes[id]
  return line('openExample:'+id,id==='interview'?'calendar':'layers',id==='interview'?'':'blue',name,desc)
 }).join('')
 const previous=Object.keys(exampleTypes).filter(id=>!practiceExamples()[id]&&!['interview','runtime','longterm'].includes(id))
 const rows='<h3 class="exampleGroup">训练接续与复习</h3>'+
  line('resumeExamples','repeat','','今日训练 · 恢复与续练','重试分析、补练中断的对话，或查看剩余复习。')+
  line('openExample:recall','layers','blue',...exampleTypes.recall)+
  line('openExample:reviewDates','calendar','blue',...exampleTypes.reviewDates)+
  section('训练旅程',['interview','runtime','longterm'])+
  section('收藏与强化',['collection','foundation','retrying','handover'])+
  section('无提示复习与辅助回忆',['recallFirst','bounds','negative','rebound','early','contrasts'])+
  section('专题、对话与迁移',previous)
 modal('体验示例',`<p class="small">每次选择都会创建独立的本地示例账号。可在「切换账号」继续之前的进度。示例使用预设录音文本与判定，日期按训练日推进。</p>${rows}`)
}
handlers.resumeExamples=()=>{
 const rows=['analysisRetry','callRetry','reviewMore','budgetEnd'].map((id,i)=>
  line('openExample:'+id,['repeat','mic','layers','clock'][i],i<2?'amber':'blue',...exampleTypes[id]))
 modal('今日训练 · 恢复与续练',`<p class="small">选择一个起点，体验保留作答后如何继续。每次选择都会打开独立的示例账号。</p>
  ${rows.join('')}<div class="actions">${B('examples',I('back')+'全部示例','quiet')}</div>`)
}
function transcriptExample(){
 const pairs=[
  [situations[1][4],
   'I worked on the checkout service for an online marketplace. I was responsible for reducing the time it took to confirm a payment.'],
  ['What did the problem look like to a customer?',
   'They would tap Pay and watch a spinner for several seconds. Some people gave up and tried again.'],
  ['Did that mean they got charged twice?',
   'No, we already had a way to recognize a repeat request. The trouble was that customers had no way of knowing whether the first payment had gone through.'],
  ['How did you find out this was happening?',
   'Our support team sent me a handful of order numbers. I used them to trace the slow requests through our services.'],
  ['Was every payment slow?',
   'Most were fine. At peak times, though, about one in twenty took more than three seconds.'],
  ['Where was that time going?',
   'I expected the delay to be at the bank, but the longest wait came before we even contacted it. We were looking up the payment options for each store.'],
  ['Why would that lookup take so long?',
   'The query itself was quick. The service was waiting for a free database connection.'],
  ['Did you consider adding more connections?',
   'We tried that in a load test. It bought us a little time, but the database soon hit its limit.'],
  ['What did you try next?',
   'I compared the number of lookups with the number of checkouts. We were reading the same store settings over and over again.'],
  ['Were those settings supposed to be cached?',
   'Yes, and the cache was working on some servers. The ones we had just added were going straight to the database.'],
  ['What was different about those servers?',
   'I compared the two deployment files. It turned that the new servers had the cache disabled.',
   'I compared the two deployment files. It turned out that the new servers had the cache disabled.'],
  ['How did that setting get missed?',
   'We had moved to a new deployment template. If the cache setting was missing, the application quietly switched it off.'],
  ['So could you just switch it back on?',
   'I wanted to check one thing first. If a store stopped accepting a payment method, we had to stop offering it at checkout.'],
  ['How did you test that?',
   'I set up a test store and changed its payment options while a colleague placed orders. We checked what appeared at checkout after each change.'],
  ['And what happened?',
   'The first order showed the new options, but a later one showed the old list again. That told us the servers disagreed.'],
  ['What was causing the disagreement?',
   'One server had missed the update because it was still starting up. I changed the startup sequence so it would listen for updates before taking requests.'],
  ['How did you know the change worked?',
   'We repeated the test while restarting servers one at a time. Every checkout showed the right options, even during a restart.'],
  ['How did you roll that out to customers?',
   'We started with a small share of traffic and kept the previous version ready. I watched payment times and checked for errors before expanding the rollout.'],
  ['What would have made you roll back?',
   'A single confirmed case of an outdated payment option would have been enough. Faster checkout wouldn’t have been worth that risk.'],
  ['What did the numbers look like after the rollout?',
   'The slowest five percent of requests used to take at least three seconds. That threshold dropped to just under a second at the same traffic level.'],
  ['Did customers notice the difference?',
   'Support saw fewer questions about pending payments the following week. We also saw fewer people pressing Pay twice.'],
  ['Looking back, what was your biggest contribution?',
   'I traced the delay to a missing cache setting and fixed it without interrupting payments. I also added a deployment check so we’d catch the same mistake before it reached customers.']
 ]
 const turns=pairs.flatMap(([question,text,spoken])=>[
  {mine:false,text:question},{mine:true,text,...(spoken?{spoken}:{})}
 ])
 return {id:uid(),date:sampleDate(1),topic:null,kind:'临时对话',title:goals[1],
  scene:situations[1],role:'Backend engineer',time:[8,12],mins:8,
  sample:true,reason:'自然结束',goal:true,turns}
}
function openTranscriptExample(){
 handlers.feedback(d.example.record)
 handlers.openPlayback()
}
function newExample(kind){
 const name=exampleTypes[kind][0]
 const count=db.all.filter(u=>u.example?.kind===kind).length
 const account=seed(true)
 if(kind==='runtime')return runtimeAccount(account)
 const day=kind==='corrected'?2:['changes','difficulty','support'].includes(kind)?6:7
 const label='示例 · '+name+(count?' ('+(count+1)+')':'')
 const bio='五年 Java 后端开发经验，负责高并发支付系统。'
 if(kind==='transcript'){
  const r=transcriptExample()
  Object.assign(account,{name:label,bio,level:'中高级',example:{kind,date:r.date,record:r.id}})
  account.records.push(r)
  db.all.push(account)
  handlers.switchUser(db.all.length-1)
  return openTranscriptExample()
 }
 const t={id:'interview',name:templates[0][0],bio,focus:templates[0][2],state:'进行中',guided:true,
  start:sampleDate(1),end:sampleDate(14),minutes:kind==='budget'?10:20,goals:[...goals],base:[]}
 Object.assign(account,{name:label,bio,level:'中高级',topics:[t],example:{kind,date:sampleDate(day)}})
 if(kind==='longterm')return longtermAccount(account)
 if(practiceExamples()[kind])return practiceAccount(kind,account,t)
 if(['changes','recovery','difficulty','support'].includes(kind))return planningAccount(kind,account,t)
 if(kind==='interview')t.assessmentGoals=[goals[1],goals[3],goals[2]]
 const log=account.records
 function practiceRecord(w,day,mode,n=0,grade=0,misheard=false){
  const text=n?w.ex2:w.ex
  const turn={mine:true,text}
  if(misheard)Object.assign(turn,{spoken:text,text:'We ran a configuration issue during deployment.'})
  const r={id:uid(),topic:t.id,date:sampleDate(day),mins:2,sample:true,mode,n,grade,words:[w.id],
   answer:turn.text,turns:[turn],question:n?w.q2:w.q,reference:text,
   title:mode==='review'?'到期语块复习':'新语块强化',kind:mode==='review'?'无提示复习':'造句练习'}
  if(mode==='review'){r.result=results[grade];r.key='due'+w.id}
  applyPractice(w,r)
  log.push(r)
  return r
 }
 for(const [index,i] of [1,0,2,3].entries()){
  if(index+1>=day)break
  t.base.push(goals[i])
  const r={id:'base'+i,date:sampleDate(index+1),topic:t.id,title:goals[i],kind:'口语基线',key:'base',
   mins:8,sample:true,reason:'自然结束',goal:true,scene:situations[i]}
  turnsOf(r)
  log.push(r)
 }
 const words=account.words=samples.slice(0,4).map((a,i)=>{
  const w=newWord(a,'w'+i)
  Object.assign(w,{added:sampleDate(1),origin:'base1',source:'描述项目经历 · 对话反馈',
   type:['常用搭配','短语动词','句型框架','句型框架'][i]})
  const first=[1,1,3,6][i]
  if(first<day)for(let n=0;n<2;n++)practiceRecord(w,first,'learn',n)
  if(day===7){
   if(i===0||i===1)for(const n of [2,5])practiceRecord(w,n,'review')
   if(i===2)practiceRecord(w,4,'review')
  }
  return w
 })
 if(kind==='budget'){
  const w=newWord(samples[4],'w4')
  Object.assign(w,{added:sampleDate(6),origin:'challenge',source:'描述项目经历 · 日常对话'})
  words.push(w)
  practiceRecord(w,6,'learn')
 }
 if(kind==='corrected'){
  const r=practiceRecord(words[1],2,'review',0,2,true)
  account.example.record=r.id
 }
 if(day===7)log.push({id:'challenge',date:sampleDate(6),topic:t.id,title:goals[1],key:'talk',
  kind:'情境对话',mins:8,sample:true,goal:true,reason:'自然结束',challenge:'在项目介绍后补充回答一轮临时追问',
  turns:[...turnsOf({title:goals[1]}),{text:'What if the cache goes down again?'},{mine:true,text:'I would switch to a replica and monitor response times.'}]})
 if(kind==='mixed'||kind==='repeat'){
  // 独立边界场次的 7 天档来自更早的正式复习，不沿用面试主线中的第 5 天记录。
  const w=words[kind==='mixed'?0:1]
  account.records=log.filter(r=>!r.words?.includes(w.id))
  Object.assign(w,{history:[],added:iso(-9,dateAt(t.start)),stage:2,level:3,gap:2,due:sampleDate(7),
   source:'跨专题收藏 · 项目周会',origin:null})
  logWord(w,{date:sampleDate(0)},'流畅使用',2,true,'前一专题的复习 · 7 天档')
 }
 if(kind==='shown'){
  const w=words[2]
  for(const n of [5,6]){
   const r={id:uid(),topic:t.id,date:sampleDate(n),title:goals[1],kind:'迁移评估',mins:4,
    goal:true,sample:true,reason:'自然结束',targets:[w.id],turns:[
     {text:'What was most difficult?'},{mine:true,text:'The hardest part was keeping the service available. We avoided downtime.'}]}
   const note=reviewWord(w,r,results[4])
   r.evidence=[{id:w.id,result:results[4],turnIndex:1,turns:[1],count:0,formal:false,note}]
   log.push(r)
  }
 }
 account.records.sort((a,b)=>a.date.localeCompare(b.date))
 db.all.push(account)
 handlers.switchUser(db.all.length-1)
}
function addInterviewExamples(){
 const t=topic('interview')
 const test={id:uid(),topic:t.id,key:'transfer',kind:'迁移评估',sample:true,reason:'自然结束',mins:8}
 d.records.push({...test,date:sampleDate(8),title:goals[3],goal:true,
  turns:[{text:'If traffic suddenly tripled, what would you change first?'},{mine:true,text:'I would add more application servers.'},
   {text:'What metric would you look at?'},{mine:true,text:'I would check the response time.'}],
  comparison:{outcome:'未改善',turn:1,baselineTurn:1,dimensions:['两次都能直接回答。','仍只有做法，缺少选择依据。','条件句回答保持准确。','两次均用常见口语句式。','仍以 I would 开头，变化较少。','提出了做法，但没有解释如何判断是否有效。']}})
 d.records.push({...test,id:uid(),date:sampleDate(9),title:goals[2],goal:false,pending:true,
  turns:[{text:'How would you handle a spike in writes?'},{mine:true,text:'I would buffer writes in a queue.'},
   {text:'What is the main trade-off?'},{mine:true,text:'',missing:true}]})
}
function exampleStage(){
 const kind=d.example?.kind
 if(practiceExamples()[kind])return practiceExampleStage(kind)
 if(kind==='mixed'&&today===sampleDate(7)&&d.records.some(r=>r.variant==='mixed'&&!r.incomplete))
  return {action:'exampleDay',label:'前往第 8 天',next:8}
 if(['changes','recovery','difficulty','support','budget'].includes(kind)){
  const t=topic('interview')
  return planningStage(kind,t,dayOf(t))
 }
 if(kind!=='interview')return {}
 const t=topic('interview'),day=dayOf(t)
 // 改动主线后逐日推进，避免预设场次覆盖调整后的日期或已移除的目标。
 if(t.changes?.length)return planningStage(kind,t,day)
 if(t.report)return {action:'report:'+t.id,label:'查看专题报告'}
 if(t!==current())return {}
 const verified=i=>word('w'+i).history.some(h=>h.date===today&&h.formal)
 if(day===7&&d.records.some(r=>r.topic===t.id&&r.key==='transfer'&&!r.incomplete))
  return {action:'exampleDay',label:'前往第 10 天',next:10}
 if(day===10&&verified(3))return {action:'exampleDay',label:'前往第 12 天',next:12}
 if(day===12&&verified(1))return {action:'exampleDay',label:'前往第 14 天',next:14}
 return {}
}
function changeExampleDay(confirmed){
 const {next}=exampleStage()
 if(!next)return
 const preset=d.example.kind==='interview'&&next===10&&today===sampleDate(7)&&!topic('interview').changes?.length
 if(preset&&!confirmed)return modal('继续面试示例',`<div class="stack tight">
  <p>保留第 7 天的实际记录，跳到第 10 天复习。</p>
  <p class="summary">一起载入两场预设示例，便于在报告里对照不同目标。第 8 天练习临时追问，第 9 天解释技术方案时缺少一段录音。</p>
  <p class="small">跳过的复习不会代答，逾期项仍在计划中。</p></div>
  <div class="actions">${B('close','留在今天')}${B('exampleDay:confirm','前往第 10 天','primary')}</div>`)
 if(preset)addInterviewExamples()
 d.example.date=sampleDate(next)
 setTrainingDate()
 save()
 go('today','',true)
}
function exampleNext(r){
 const {next}=exampleStage()
 return next&&r.topic==='interview'&&r.date===today?`<p class="small">本场已保存。回到「今日训练」可继续第 ${next} 天的面试示例。</p>`:''
}
function exampleBar(){
 if(!d.example)return ''
 const {kind,record:id}=d.example
 if(kind==='runtime')return runtimeBar()
 if(practiceExamples()[kind])return practiceExampleBar(kind)
 const day=kind==='transcript'?null:dayOf(topic('interview'))
 let {action,label}=exampleStage()
 if(kind==='corrected'){action='feedback:'+id;label='核对转写'}
 if(kind==='transcript'){action='openTranscriptExample';label='打开完整回顾'}
 if(!action){action='examples';label='切换示例'}
 const labelByKind={interview:'面试',changes:'调整',recovery:'漏练',difficulty:'难度',support:'难点',budget:'分批'}
 const title=labelByKind[kind]?labelByKind[kind]+'示例 · 第 '+day+' 天':kind==='mixed'&&day===8?'第 8 天 · 错误后复习':exampleTypes[kind][0]
 return `<div class="exampleBar spread"><b>${esc(title)}</b>${B(action,label+I('right'),'link')}</div>`
}
Object.assign(handlers,{examples:exampleDialog,openExample:newExample,exampleDay:changeExampleDay,openTranscriptExample})

// 调整与恢复用独立账号，示例日期只在用户主动推进时变更。
function planningAccount(kind,account,t){
 const recovery=kind==='recovery',changes=kind==='changes'
 const support=kind==='support'
 const log=account.records
 if(!changes&&!recovery){
  t.goals=[goals[1],goals[3]]
  t.focus='清楚描述项目职责和难点，给出技术选型的理由'
 }
 t.base=[...t.goals]
 for(const g of t.goals){
  if([goals[1],goals[3]].includes(g)){
   const signal=g===goals[1]?(support?'listening':'smooth'):(support?'expression':'effort')
   for(let index=0;index<(recovery?1:3);index++){
    const date=sampleDate(index?index+3:g===goals[1]?1:2)
    log.push(difficultySample(t,g,signal,{date,base:index===0,index}))
   }
  }else{
   const r={id:uid(),date:sampleDate(g===goals[0]?1:3),topic:t.id,title:g,kind:'口语基线',key:'base',mins:5,
    sample:true,goal:true,reason:'自然结束',scene:situations[goals.indexOf(g)],planSnapshot:topicConfig(t)}
   turnsOf(r)
   log.push(r)
  }
 }
 if(recovery){
  account.example.date=sampleDate(9)
  t.state='已暂停'
  t.minutes=10
  t.assessmentGoals=[goals[1]]
  const previous={id:'work',state:'已归档',name:'海外团队周会',start:sampleDate(-15),end:sampleDate(0),
   minutes:20,goals:[...templates[1][1]],base:[],focus:templates[1][2],bio:t.bio}
  account.topics.push(previous)
  // 这些复习发生在暂停前。没有为漏练的日期写入作答。
  for(const i of [0,1,2,3,4,5,6]){
   const w=newWord(samples[i],'older'+i)
   const hard=i===4
   Object.assign(w,{added:sampleDate(-14),source:'海外团队周会 · 既有收藏',stage:2,level:hard?3:2,gap:hard?4:1,
    due:sampleDate(hard?5:3+i%3)})
   const review=(n,result)=>{
    const r={id:uid(),date:sampleDate(n),topic:previous.id,words:[w.id],mode:'review',
     sample:true,title:'到期语块复习',kind:'无提示复习',mins:2,result,
     question:w.q,answer:w.ex,reference:w.ex,turns:[{mine:true,text:w.ex}]}
    applyPractice(w,r)
    log.push(r)
   }
   if(hard){
    w.due=sampleDate(-14)
    review(-14,results[1])
    review(0,results[1])
   }else{
    w.due=sampleDate(-4+i%3)
    review(-4+i%3,results[0])
   }
   account.words.push(w)
  }
  const fresh=newWord(samples[7],'later')
  Object.assign(fresh,{source:'海外团队周会 · 既有收藏',added:sampleDate(0)})
  account.words.push(fresh)
 }
 log.sort((a,b)=>a.date.localeCompare(b.date))
 db.all.push(account)
 handlers.switchUser(db.all.length-1)
}
function planningStage(kind,t,day){
 if(t.report)return {action:'report:'+t.id,label:'查看专题报告'}
 if(t.state==='已暂停')return {action:'detail:'+t.id,label:'查看并恢复'}
 if(t!==current())return {}
 const completed=d.records.filter(r=>r.topic===t.id&&r.date===today&&!r.incomplete)
 if(kind==='changes'&&!t.changes?.length)return {action:'editTopic:'+t.id,label:'修改专题'}
 if(!completed.length&&day===6&&['difficulty','support'].includes(kind)&&practiceBasis(t))
  return {action:'pastPractice',label:'回顾上次表现'}
 if(!completed.length)return {action:'detail:'+t.id,label:'专题计划'}
 const next=day+1
 if(next<=duration(t))return {action:'exampleDay',label:'前往第 '+next+' 天',next}
 return {}
}
function practiceBasis(t){
 if(!t||t.state!=='进行中')return ''
 const items=t.goals.map(g=>{
  const rule=nextDifficulty(t,g)
  const r=record(rule.sources?.[0])
  if(!r||!r.difficulty||!r.signal)return ''
  const subtitle=md(r.date)+' · '+(r.rate?'上次反馈「'+r.rate+'」':'看上次表现，反馈难度')
  return line('feedback:'+r.id,'wave','',g,subtitle)
 }).filter(Boolean)
 if(!items.length)return ''
 return `<div id="previousPractice">${panel('上次表现','<div>'+items.join('')+'</div>')}</div>`
}
handlers.pastPractice=()=>{
 const section=$('#previousPractice')
 section?.scrollIntoView({block:'center'})
 section?.querySelector('button')?.focus({preventScroll:true})
}
