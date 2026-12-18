// 交互演示的 14 天剧本，固定台词和表现来自 MVP 场景 J01～J07。
// 每个示例新建独立的本地体验空间，日历只靠显式操作推进。
const drillsByDay={1:[0,1],3:[2],6:[3]}
const reviewsByDay={2:[1,0],4:[2],5:[0,1],8:[2],10:[3],12:[0,1]}
const nextOn={2:5,4:7,5:12,8:15,10:17,12:26}
function exampleWord(i,t,call){
 const w=newWord(samples[i],'w'+i)
 const entry=adviceForSample(call,i)
 const sourceTurn=entry.i
 const source='描述项目经历 · '+(i?'重点分析':'我的发言')+' · 第 '+((sourceTurn+1)/2)+' 轮'
 return Object.assign(w,{topic:t.id,source,origin:call.id,sourceTurn,
  original:i?call.turns[sourceTurn].text:call.turns[sourceTurn].text.split('. ')[0]+'.',scene:call.scene,
  context:{speaker:'面试官',text:call.turns[sourceTurn-1].text},suggestion:i?entry.example:'',ex:i?entry.example:w.ex,added:t.start})
}
function wordEvent(w,r,result,changes={},formal=false,note=''){
 const before=w.level
 Object.assign(w,changes)
 w.history.push({date:r.date,record:r.id,stage:w.stage,level:w.level,before,gap:w.gap,due:w.due,result,formal,note})
}
function scriptedQuestion(n,i,t,question=0){
 const w=word('w'+i)
 if(!w)return
 const training=!!drillsByDay[n]?.includes(i)
 const second=question===1
 const [prompt,reference]=training?[second?w.q2:w.q,second?w.ex2:samples[i][3]]:reviewExample(w)
 const r={id:uid(),day:n,date:dateFor(n,t),topic:t.id,words:[w.id],kind:training?'首次强化':'无提示复习',title:w.en,
  seconds:7,mins:2,question:prompt,reference,answer:second&&i===1?'A permissions issue delayed the migration.':reference,
  result:training?second&&i===1?'使用其他表达':'参考前用对':'流畅使用',formal:!training,
  note:training&&second&&i===1?'这题换了合适的表达。两道不同的题都已口答，第一题在看参考前用对，首次强化达标。':'这句回答准确传达了题意，目标表达使用自然。'}
 d.records.push(r)
 if(training){
  w.tries.push({n:question,correct:!(second&&i===1)})
  wordEvent(w,r,r.result,second?{stage:2,level:1,due:dateFor(n+1,t)}:{stage:1})
 }else{
  const gap={2:1,4:1,5:2,8:2,10:2,12:3}[n]
  wordEvent(w,r,r.result,{level:gap===1?2:3,gap,due:dateFor(nextOn[n],t)},true)
 }
 Object.assign(r,{level:w.level,gap:w.gap,due:w.due,stage:w.stage})
}
function transferSample(r,t){
 const b=word('w1'),c=word('w2'),out=word('w3')
 const n=Number(r.scriptDay||r.day)
 if(n===7&&r.variant!=='none'){
  if(out&&r.variant==='shown'){
   wordEvent(out,r,'提示后使用',{},false,'面试官先示范，原复习日期保留。')
   if(c)wordEvent(c,r,'没有合适机会')
   return
  }
  if(!r.variant){
   if(b)wordEvent(b,r,'合理变体',{uses:b.uses+1,sessions:b.sessions+1},false,'独立使用 1 次。尚未到期，保留原复习日期。')
   if(c)wordEvent(c,r,'本次未观察到',{},false,'用了恰当的替代表达完成沟通，原语块仍待复习。')
  }
  if(c&&r.variant==='partial')wordEvent(c,r,'证据不足',{},false,'结束前缺少足够的回答，原复习日期保留。')
  if(!out||record(r.redo)?.creditId===out.id)return
  const wrong=r.variant==='wrong'
  const due=out.due&&out.due<=r.date
  const changes=wrong?{}:{uses:out.uses+(r.variant==='repeated'?2:1),sessions:out.sessions+1}
  if(due){
   r.credit=1
   r.creditId=out.id
   if(wrong)changes.tries=[]
   Object.assign(changes,{level:Math.max(out.level,2),stage:wrong?1:2,gap:wrong?0:1,due:dateFor(r.day+(wrong?1:3),t)})
  }
  wordEvent(out,r,wrong?'使用错误':'流畅使用',changes,!!due,due?'本场已抵扣 1 次正式复习。':'保留原复习安排。')
 }
 if(n===14&&b&&!r.variant){
  const natural=b.sessions>0&&b.level===3
  wordEvent(b,r,'流畅使用',{uses:b.uses+4,sessions:b.sessions+1,level:natural?4:b.level},false,'本场独立用出 4 次，计 1 场。')
 }
}
function completeTopic(t){
 t.state='已完成'
 t.summaryWords=JSON.parse(JSON.stringify(d.words.filter(w=>w.topic===t.id)))
 t.recordIds=d.records.filter(r=>r.topic===t.id).map(r=>r.id)
}
function scriptedDay(n,t){
 const r=callFixture(n,t)
 if(d.example==='mixed'&&n===9){
  r.goal=null
  r.turns.findLast(turn=>turn.speaker==='me').missing=true
 }
 if(!(d.example==='mixed'&&n===8)){
  d.records.push(r)
  if(n===7||n===14)transferSample(r,t)
 }
 if(n===1)d.words=samples.map((a,i)=>exampleWord(i,t,r))
 for(const i of drillsByDay[n]||[]){scriptedQuestion(n,i,t);scriptedQuestion(n,i,t,1)}
 for(const i of reviewsByDay[n]||[])scriptedQuestion(n,i,t)
 if(n===14)completeTopic(t)
}
function openCalendar(n,t){
 d.calendar=today=dateFor(n,t)
 d.day=t.day=n
 d.seen=false
 d.started=false
 d.retryId=''
}
function demoDay(n,example='journey'){
 n=Number(n)
 const start='2026-12-01'
 const t={id:uid(),name:'Java 后端工程师英文面试',role:'Java 后端工程师',bio:'5 年后端开发经验，负责支付服务和数据迁移。',project:'负责服务上线与故障排查。',state:'进行中',goals:[...goals],
  start,end:iso(13,dateAt(start)),minutes:['budget','batch'].includes(example)?10:20,level:'中级',self:'中级',day:n}
 const item=Object.assign(seed(),{example,day:n,role:t.role,bio:t.bio,name:'林知远 · '+(db.all.length+1),level:t.level,topics:[t],onboarded:true})
 db.all.push(item)
 db.user=db.all.length-1
 d=item
 filters={}
 openCalendar(n,t)
 if(['budget','batch','bounds'].includes(example))reviewFixtures(t,example)
 else for(let day=1;day<n;day++)scriptedDay(day,t)
 return t
}
// T02、T07 用各自独立的历史快照，不进入完整的 14 天示例。
function reviewFixtures(t,key){
 const bounds=key==='bounds',missed=key==='budget'
 t.postponed=missed
 for(const n of [1,3,4,6,...(missed?[]:bounds?[7]:[7,8,9,10])])d.records.push(callFixture(n,t))
 const source=d.records[0]
 const historyWord=(w,due,gap,level)=>{
  Object.assign(w,{stage:2,level,gap,due:dateFor(due,t),added:dateFor(-65,t),topic:'',source:'历史收藏 · 工作交流'})
  const date=iso(-intervals[gap],dateAt(w.due))
  w.history.push({date,stage:2,level,gap,due:w.due,result:level===1?'首次强化达标':'上次复习',formal:level>1,note:'历史样本，保留原复习安排。'})
  return w
 }
 if(bounds){
  // 第 7 天，分别演示 60 天上限、1 天下限、已逾期及首次到期。
  d.words=[[7,5,3],[7,0,2],[5,2,3],[7,0,1]].map(([due,gap,level],i)=>
   historyWord(newWord(samples[i],'w'+i),due,gap,level))
  return
 }
 const extras=[
  ['follow up on','跟进客户的反馈','to take further action','I followed up on the customer’s feedback.','说明跟进'],
  ['roll out','逐步推出新功能','to introduce a change gradually','We rolled out the new feature in stages.','说明发布'],
  ['look into','调查延迟的原因','to investigate','I looked into the cause of the delay.','说明排查'],
  ['rule out','排除网络故障','to eliminate a possibility','We ruled out a network failure.','排除可能性'],
  ['get back to','明天回复同事','to respond later','I’ll get back to you tomorrow.','约定回复']
 ]
 d.words=extras.map((row,i)=>historyWord(newWord(row),i+3,1,2))
 d.words.push(historyWord(newWord(samples[3],'w3'),missed?7:8,0,1))
 if(missed)d.words.push(exampleWord(0,t,source))
}
function finishCall(r){
 const t=topic(r.topic)
 if(!t)return
 if(d.retryId){
  const earlier=record(d.retryId)
  if(earlier){earlier.repaired=true;r.redo=earlier.id}
  d.retryId=''
 }
 if(r.kind==='总结评估'&&r.variant==='none')r.needsRetry=true
 d.records.push(r)
 if(!r.failed){
  transferSample(r,t)
  if(r.kind==='总结评估'&&!r.incomplete&&r.variant!=='none')completeTopic(t)
 }
 d.started=false
 save()
 go('feedback',r.id,true)
}
function retryFeedback(id){
 const r=record(id)
 if(!r?.failed)return go('feedback',id)
 r.failed=false
 transferSample(r,topic(r.topic))
 if(r.kind==='总结评估')completeTopic(topic(r.topic))
 save()
 go('feedback',id,true)
 toast('分析已完成，沿用本次作答','success')
}
function retryBrief(id){
 const r=record(id)
 if(!r||r.repaired||!current())return go('today','',true)
 d.retryId=id
 d.started=true
 go('brief',String(r.day),true)
}
Object.assign(handlers,{retryFeedback,retryBrief})
const previews=[
 ['blank','全新体验','从首页开始，创建第一份训练计划','plus'],
 ['one','对话反馈与收藏','查看首练建议，选句回听、收藏和强化','wave'],
 ['two','第 2 天 · 换设备接着练','已完成一条复习，继续剩余任务','repeat'],
 ['seven','第 7 天 · 迁移评估','同场三种表现，核对一次复习抵扣','mic'],
 ['fourteen','第 14 天 · 总结评估','在新的服务恢复情境里完成面试','calendar'],
 ['report','专题训练报告','14 天 · 四条语块的历史和前后录音','graph'],
 ['mixed','四种报告结论','有进步、未改善、尚未评估、证据不足','graph'],
 ['after','专题结束后','第 15 天，从笔记本继续复习','book'],
 ['budget','漏练后 · 10 分钟预算','第 8 天补项目迁移，6 条到期，抵扣 1 条','clock'],
 ['batch','逾期复习分批安排','6 条逾期，每天 10 分钟，今天先练 5 条','repeat'],
 ['bounds','复习间隔与重新强化','从笔记本选择语块，演示吃力、用错或想不起','repeat'],
 ['interrupted','对话技术中断','回听已有片段，重新练习缺项','mic'],
 ['failed','反馈生成失败','已保存回答，重试分析','wave'],
 ['analysisFail','复习分析失败','提交本次口答后，重试分析','repeat'],
 ['saveFail','收藏保存失败','从重点建议收藏，失败后重试','book'],
 ['reportFail','报告生成失败','保留总结记录，单独重试报告','graph'],
 ['denied','账号与权限','模拟切换账号后无法访问他人的内容','settings']
]
function demoBar(t,top){
 const active=t?.state==='进行中'
 const jump=active&&d.day===7&&dayLog().some(r=>!r.words&&r.credit&&!r.incomplete&&!r.variant)&&d.example==='journey'&&
  !dayLog().some(r=>r.words)&&[0,1,2,3].every(i=>word('w'+i)?.topic===t.id&&word('w'+i).stage===2)
 const next=active&&d.day<14?B('advanceDay','下一天'+I('arrow'),'link'):
  t?.state==='已完成'&&d.day===14?B('afterTopic','进入第 15 天'+I('arrow'),'link'):''
 const label=top?previews.find(x=>x[0]===d.example)?.[1]||'14 天面试':'MVP 原型'
 return `<div class="exampleBar spread ${top?'':'demoBelow'}"><span>${top?'示例 · ':''}${esc(label)}</span><div class="tags">
 ${B('examples',top?'切换示例':'体验示例','link')}${jump?B('completeWeek','预览第 14 天','link'):''}${next}</div></div>`
}
handlers.examples=()=>{
 const rows=previews.map(([id,title,desc,icon],i)=>
  (i===8?'<h3 class="sampleDivider">预算与异常恢复</h3>':'')+line('openExample:'+id,icon,i>7?'amber':'',title,desc)).join('')
 modal('体验示例',`<p class="small">仅用于交互走查。每次选择都会新建独立的本地示例，可从「切换账号」返回之前的记录。</p><div class="demoList">${rows}</div>`)
}
handlers.openExample=key=>{
 const previewLabel=previews.find(x=>x[0]===key)?.[1]
 if(key==='blank'||key==='denied'){
  db.all.push({...seed(),example:key,previewLabel,name:(key==='blank'?'新学习者':'账号乙')+' · '+(db.all.length+1)})
  switchUser(db.all.length-1)
  if(key==='denied')go('settings','',true)
  return
 }
 const day=({one:1,two:2,seven:7,fourteen:14,report:14,after:15,mixed:14,budget:8,batch:11,bounds:7,interrupted:1,failed:1,analysisFail:2,saveFail:1,reportFail:14})[key]
 if(!day)return
 const t=demoDay(day,['seven','fourteen','two'].includes(key)?'journey':key)
 d.previewLabel=previewLabel
 let route='today',id=''
 if(key==='two')scriptedQuestion(2,1,t)
 if(['one','saveFail','failed','interrupted'].includes(key)){
  const r=callFixture(1,t)
  if(key==='interrupted'){r.incomplete=true;r.goal=null;r.turns=r.turns.slice(0,4);r.reason='技术中断';r.seconds=74}
  if(key==='failed')r.failed=true
  d.records.push(r)
  if(['one','saveFail'].includes(key)){route='feedback';id=r.id}
 }
 if(['report','mixed','reportFail'].includes(key)){
  scriptedDay(14,t)
  d.reportFailed=key==='reportFail'
  route='report';id=t.id
 }
 if(key==='after')route='book'
 if(key==='bounds')route='book'
 save()
 go('today','',true)
 if(key==='analysisFail')handlers.train('w1')
 else if(route!=='today')go(route,id)
}
handlers.advanceDay=()=>{
 const t=current()
 if(!t||d.day>=14)return
 const pending=schedule().some(x=>!x.done)
 if(pending&&!dialog.open){
  return modal('前往第 '+(d.day+1)+' 天',`<p>演示日期向前推进一天。不会自动完成待办，未完成的语块仍可继续练习。</p><div class="actions">${B('close','取消')}${B('advanceDay','前往下一天','primary')}</div>`)
 }
 if(d.day===7&&!dayLog().some(r=>r.kind==='迁移评估'&&!r.incomplete&&!r.failed))t.postponed=true
 openCalendar(d.day+1,t)
 d.example='journey'
 save()
 go('today','',true)
}
handlers.afterTopic=()=>{
 const t=d.topics.at(-1)
 if(t?.state!=='已完成'||d.day!==14)return
 d.day=15
 d.example='after'
 d.calendar=today=dateFor(15,t)
 save()
 go('today','',true)
 go('book')
}
handlers.completeWeek=()=>{
 const t=current()
 if(!t||d.day!==7)return
 if(!dialog.open)return modal('预览第 14 天',`<p>保留本场迁移结果，载入第 8 至 13 天的预设对话与复习记录。你可以从总结评估继续体验。</p><div class="actions">${B('close','取消')}${B('completeWeek','载入示例','primary')}</div>`)
 for(let n=8;n<=13;n++)scriptedDay(n,t)
 openCalendar(14,t)
 save()
 go('today','',true)
}
setTrainingDate()
go('today','',true)
function previewLink(){
 const key=location.hash.slice(1)
 if(key==='examples')handlers.examples()
 else if(previews.some(x=>x[0]===key))handlers.openExample(key)
 else return
 // 载入后清除锚点，刷新页面仍回到同一份已保存的演示记录。
 try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
}
window.addEventListener('hashchange',previewLink)
previewLink()
