// 语块分布取期末状态，投入和等级变化只看所选时段。统计和明细复用同一批记录。
function progressOutputs(r){
 const turns=reportTurns(r)
 if(!turns.length&&r.words&&r.answer)return 1
 return turns.filter(t=>t.mine&&!t.missing&&!!(t.clip||t.text?.trim()||t.spoken?.trim())).length
}
function progressSums(rows){
 return {
  days:new Set(rows.map(r=>r.date)).size,
  minutes:rows.reduce((n,r)=>n+r.mins,0),
  outputs:rows.reduce((n,r)=>n+progressOutputs(r),0)
 }
}
function progressPeriod(){
 const period=filters.period||(d.example?.kind==='longterm'?'近 30 天':'近 7 天')
 const days=period==='近 7 天'?7:30,start=iso(1-days)
 const included=date=>date>=start&&date<=today
 const log=d.records.filter(r=>included(r.date)).sort((a,b)=>a.date.localeCompare(b.date))
 const groups=new Map()
 for(const r of log){
  const id=r.topic||''
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(r)
 }
 const words=d.words.filter(w=>!w.added||w.added<=today)
 const added=words.filter(w=>included(w.added))
 const moves=[]
 for(const w of words){
  let before
  for(const h of w.history){
   const from=h.before??before
   if(included(h.date)&&from!=null&&h.level!=null&&from!==h.level)
    moves.push({w,h,from,to:h.level})
   before=h.level
  }
 }
 moves.reverse().sort((a,b)=>b.h.date.localeCompare(a.h.date))
 const sums=progressSums(log)
 const metrics={
  days:['训练天数',sums.days,log],minutes:['时长（分）',sums.minutes,log],
  outputs:['口语输出',sums.outputs,log.filter(r=>progressOutputs(r))],
  talks:['对话场次',log.filter(r=>!r.words).length,log.filter(r=>!r.words)],
  added:['新增语块',added.length,added],total:['语块总量',words.length,words]
 }
 return {period,days,start,log,groups,words,moves,metrics}
}
function progressGroup(id){
 const t=topic(id)
 return t?t.name+(t.state==='已归档'?' · 已归档':''):'专题外练习'
}
function progressLog(rows){
 const dates=[...new Set(rows.map(r=>r.date))].reverse()
 return dates.map(date=>{
  const day=rows.filter(r=>r.date===date)
  const {minutes,outputs}=progressSums(day)
  return `<section class="progress-day"><h3>${date}</h3>
   <small>${minutes} 分钟 · 口语输出 ${outputs} 次</small>
   ${day.map(r=>line('feedback:'+r.id,r.words?'book':'wave',r.words?'blue':'',r.title,
    progressGroup(r.topic)+' · '+r.kind+' · '+r.mins+' 分钟 · 输出 '+progressOutputs(r)+' 次')).join('')}
   </section>`
 }).join('')||empty('这段时间还没有训练记录。')
}
function progressWordList(rows){
 return rows.map(w=>line('word:'+w.id,'book','blue',w.en,
   [w.added&&md(w.added)+' 收藏',levels[w.level],w.status==='正常'?'':w.status].filter(Boolean).join(' · '))).join('')||empty('还没有相关语块。')
}
function progressDetail(key,value){
 const x=progressPeriod()
 if(key==='level'){
  const entries=x.words.filter(w=>w.level===+value)
  return modal(levels[+value]+' · '+entries.length+' 条',progressWordList(entries))
 }
 if(key==='topic'){
  const entries=x.groups.get(value)
  return modal(progressGroup(value),progressLog(entries))
 }
 if(key==='time'){
  const end=iso(x.days===7?0:4,dateAt(value))
  return modal(md(value)+(end===value?'':' 至 '+md(end)),progressLog(x.log.filter(r=>r.date>=value&&r.date<=end)))
 }
 const [name,n,rows]=x.metrics[key]
 const title=name+' · '+n
 if(key==='added'||key==='total')return modal(title,progressWordList(rows))
 const note=key==='outputs'?'你的每轮对话发言、每次练习口答各计 1 次。空白和缺失的回答不计。':
   key==='days'?'同一天练习多个专题，只计 1 天。':''
 modal(title,(note?'<p class="small">'+note+'</p>':'')+progressLog(rows))
}
handlers.progressDetail=progressDetail

function progressCounts(x){
 const metrics=Object.entries(x.metrics).map(([key,[name,n]])=>
  B('progressDetail:'+key,`<b>${n}</b><small>${name}${I('right')}</small>`,'od-stat report-stat',name+' '+n+'，查看明细')).join('')
 const subjects=[...x.groups.keys()].filter(id=>topic(id))
 const archived=subjects.filter(id=>topic(id).state==='已归档').length
 const note=[subjects.length+' 个专题',archived?'含 '+archived+' 个已归档':'',x.groups.has('')?'另含专题外练习':''].filter(Boolean).join(' · ')
 return `<section class="panel progress-summary stack tight">
  <div class="spread tags"><h2>${md(x.start)} 至 ${md(today)}</h2><small>${note}</small></div>
  <div class="stats divide metric-grid">${metrics}</div></section>`
}
function progressChart(x){
 if(!x.log.length)return empty('这段时间还没有训练记录。')
 const span=x.days===7?1:5
 const ticks=Array.from({length:x.days/span},(_,i)=>{
  const date=iso(i*span,dateAt(x.start)),end=iso(span-1,dateAt(date))
  const mins=progressSums(x.log.filter(r=>r.date>=date&&r.date<=end)).minutes
  return {date,end,mins}
 })
 const max=Math.max(...ticks.map(t=>t.mins),1)
 const chart=ticks.map(({date,end,mins})=>{
  const label=(end===date?md(date):md(date)+' 至 '+md(end))+'，训练 '+mins+' 分钟'
  return B('progressDetail:time:'+date,`<span class="period-plot">
    <span class="period-column" style="height:${mins/max*100}%"><b>${mins}</b></span>
   </span><small>${+date.slice(5,7)}/${+date.slice(8)}</small>`,'period-point',label)
 }).join('')
 const byTopic=[...x.groups].reverse().map(([id,rows])=>{
  const {days,minutes,outputs}=progressSums(rows)
  return line('progressDetail:topic:'+id,id?'topic':'wave',topic(id)?.state==='已归档'?'gray':'',
    progressGroup(id),days+' 天 · '+minutes+' 分钟 · 输出 '+outputs+' 次')
 }).join('')
 return `<div class="period-chart" role="group" aria-label="各时段训练分钟数">${chart}</div>
  <div class="progress-breakdown">${byTopic}</div>`
}
function progressDistribution(x){
 if(!x.words.length)return empty('还没有收藏的语块。',B('nav:book','查看语块笔记本','link'))
 const bars=levels.map((label,i)=>levelRow(label,x.words.filter(w=>w.level===i).length,x.words.length,'progressDetail:level:'+i)).join('')
 const archived=x.words.filter(w=>w.status==='已归档').length
 return `<div>${bars}${archived?'<small>总量含 '+archived+' 条已归档语块。</small>':''}</div>`
}
function progressChanges(x){
 const groups=new Map()
 for(const move of x.moves){
  if(!groups.has(move.w))groups.set(move.w,[])
  groups.get(move.w).push(move)
 }
 const rows=Array.from(groups,([w,events])=>{
  const {h,from,to}=events[0]
  const title=`<span><b class="english">${esc(w.en)}</b>
   <small>${md(h.date)} · ${levels[from]} → ${levels[to]}</small></span>${chip(events.length+' 次',to>from?'':'amber')}`
  const timeline=events.map(event=>{
   const item=event.h,r=record(item.id)
   return `<article class="progress-move">
    <small>${item.date} · ${esc(r?.kind||item.result)}</small>
    <p>${levels[event.from]} → ${levels[event.to]}</p>
    ${r?`<small>${esc(progressGroup(r.topic))} · ${esc(item.result)}</small>`:''}
    ${r?historyEvidence(w,r):''}
    ${r?B('feedback:'+r.id,'查看记录'+I('right'),'link'):''}
   </article>`
  }).join('')
  return reportFold('moves-'+x.days+'-'+w.id,title,
   '<div>'+timeline+'</div>'+B('word:'+w.id,'查看完整学习历史'+I('right'),'soft'))
 }).join('')
 return `<div class="progress-changes"><div class="spread"><h3>本期等级变化</h3>
   <small>${groups.size} 条语块</small></div>
   ${rows||'<p class="small">这段时间没有记录到等级变化。</p>'}</div>`
}

// 历史只展示当时实际达成的难度。日常新增追问与相近难度下的迁移对照分别呈现。
function progressQuote(r,index){
 const answer=reportTurns(r)[index]
 if(!answer?.mine||answer.missing)return ''
 const ask=reportTurns(r)[index-1]
 return `<div class="answer">
  <small>${md(r.date)} · ${esc(progressGroup(r.topic))}</small>
  <p class="english" lang="en">${ask&&!ask.mine&&ask.text?'<span>'+esc(ask.text)+'</span>':''}${esc(answer.text)}</p>
  <div class="spread tags">${reportCitation(r,index,r.title)}${B('feedback:'+r.id,'查看反馈'+I('right'),'link')}</div>
 </div>`
}
function progressChallenges(x){
 const reactions={effort:'能选出方案，但被追问时组织理由仍有些吃力。',listening:'多次没有听懂对方的问题。',expression:'听懂了追问，仍难以说出理由。'}
 const issues=new Map(),added=[]
 for(const r of x.log){
  if(r.words||!usableDifficulty(r)||!['口语基线','情境对话','快速问答'].includes(r.kind))continue
  const answer=reportTurns(r).findLastIndex(t=>t.mine)
  if(answer<0)continue
  if(reactions[r.signal]){
   const key=r.title+'|'+r.signal
   if(!issues.has(key))issues.set(key,[])
   issues.get(key).push({r,answer})
  }
  const extra=r.difficulty?r.difficulty.action==='addFollowup':/补充回答|新增追问|增加.*追问/.test(r.challenge)
  if(extra&&r.goal&&answer>1)added.push({r,answer})
 }
 if(!issues.size&&!added.length)return ''
 const repeated=[...issues.values()].filter(rows=>rows.length>1)
 const problems=(repeated.length?repeated:[...issues.values()]).map((rows,i)=>{
  const r=rows[0].r
  const label=rows.length>1?reactions[r.signal]:reactions[r.signal].replace('多次','本次')
  return `<article><h3>${esc(r.title)}</h3>
   <p>${label}</p>
   ${reportFold('problem-'+x.days+'-'+i,'<b>查看作答</b>'+chip(rows.length+' 场','amber'),
    rows.map(({r,answer})=>progressQuote(r,answer)).join(''))}</article>`
 }).join('')
 const examples=added.reverse().map(({r,answer})=>{
  const prior=record(r.difficulty?.sources?.[0])
  const from=prior?.difficulty?.followups
  const note=from!=null&&r.difficulty.followups===from+1?
   '从 '+from+' 次追问增加到 '+r.difficulty.followups+' 次，仍能完成任务。':'完成原任务后，还回答了新增的追问。'
  const previous=prior?B('feedback:'+prior.id,md(prior.date)+' · 查看前一次练习'+I('right'),'link'):''
  return `<article><h3>${esc(r.title)}</h3>
   <p>${note}</p>${progressQuote(r,answer)}${previous}</article>`
 }).join('')
 const warning=problems?panel(repeated.length?'反复出现的困难':'本期遇到的困难',problems,chip('日常练习','amber')):''
 const success=examples?panel('已应对的新挑战',examples,chip('日常练习')):''
 return `<div class="progress-challenges ${warning&&success?'two':'stack'}">${warning}${success}</div>`
}
function progressGoals(x){
 const goalsByName=new Map()
 for(const r of x.log){
  if(r.words||!topic(r.topic))continue
  for(const title of [r.title,...(r.otherGoals||[]).map(g=>g.title)]){
   if(!goalsByName.has(title))goalsByName.set(title,[])
   goalsByName.get(title).push(r)
  }
 }
 if(!goalsByName.size)return ''
 const rows=Array.from(goalsByName,([title,entries],i)=>{
  const achieved=entries.filter(r=>r.title===title&&r.goal&&usableDifficulty(r))
  const harder=achieved.findLast(r=>r.difficulty?.action==='addFollowup')
  const chosen=harder||achieved.at(-1)
  const subtitle=chosen?[md(chosen.date),chosen.difficulty?.summary||chosen.challenge||chosen.kind].join(' · '):'尚无达成难度的完整依据'
  const body=[...new Set(entries.map(r=>topic(r.topic)))].reverse().map(t=>{
   const log=entries.filter(r=>r.topic===t.id)
   const result=goalReport(t,title,log.at(-1).key==='transfer'?log.at(-1):undefined)
   const test=result.test&&log.includes(result.test)
   const evidence=test?goalEvidence(result):''
   const moments=log.slice().reverse().map(r=>{
    const valid=usableDifficulty(r)
    const pair=r.otherGoals?.find(g=>g.title===title)
    const outcome=pair?goalReport(t,title,r).status:!valid?'待核实':r.goal?'目标达成':'未达成目标'
    return line('feedback:'+r.id,'wave','',md(r.date)+' · '+r.kind+' · '+outcome,
     pair?.difficulty?.summary||(r.title===title&&(r.difficulty?.summary||r.challenge))||r.scene?.[0]||'查看当次作答')
   }).join('')
   return `<div class="report-event">
    <div class="spread tags"><h3>${esc(progressGroup(t.id))}</h3>${reportStatus(test?result.status:'本期未评估')}</div>
    <div>${moments}</div>${evidence}</div>`
  }).join('')
  return reportFold('goal-'+x.days+'-'+i,
   `<span><b>${esc(title)}</b><small>${esc(subtitle)}</small></span>${chip(entries.length+' 场','gray')}`,'<div>'+body+'</div>')
 }).join('')
 return panel('沟通目标对照','<p class="small">展开目标，查看已应对的难度。迁移表现仅与同一专题的口语基线对照。</p><div>'+rows+'</div>')
}
function journeyProgress(){
 const x=progressPeriod()
 const subjects=d.topics.filter(t=>t.state!=='已归档'||t.report)
 const list=subjects.map(t=>line('report:'+t.id,'graph','',t.name,t.state+' · '+(t.runtimeReportPending?'查看报告生成状态':t.report?'查看专题报告':'查看阶段进展'))).join('')
 return `<div class="stack progress-page">
  <div class="toolbar spread tags">${tabs('period',['近 7 天','近 30 天'],x.period)}${B('records','全部记录'+I('right'),'link')}</div>
  ${progressCounts(x)}
  <div class="two">${panel('训练时长',progressChart(x),'<small>'+(x.days===7?'每天':'每 5 天')+' · 分钟</small>')}
  ${panel('期末掌握程度',progressDistribution(x)+(x.words.length?progressChanges(x):''),B('nav:book','语块笔记本'+I('right'),'link'))}</div>
  ${progressChallenges(x)}
  ${progressGoals(x)}
  <div class="two progress-history">${panel('专题进展与报告','<div>'+ (list||empty('创建专题后即可追踪每个沟通目标。'))+'</div>')}
  ${panel('最近练习',logs(x.log.slice(-5)),B('records','全部记录'+I('right'),'link'))}</div>
 </div>`
}

// 两段已经结束的独立示例，使用与日常练习相同的计次、等级和迁移记录。
function longtermAccount(account){
 const log=account.records
 const makeTopic=(id,name,start,end,state,focus)=>({
  id,name,state,focus,bio:account.bio,start:sampleDate(start),end:sampleDate(end),minutes:20,
  goals:[goals[1],goals[3]],base:[goals[1],goals[3]],report:true
 })
 const first=makeTopic('selection','后端技术初面',-1,5,'已归档','说清技术选择的原因')
 const last=makeTopic('interview','项目复盘面试',8,14,'已完成','描述项目难点，回应临时追问')
 account.topics=[last,first]
 account.example.date=last.end
 function talk(t,day,goal,index,signal,base=false){
  const r=difficultySample(t,goals[goal],signal,{index,date:sampleDate(day),base})
  log.push(r)
  return r
 }
 function finish(t,base,index){
  const test=talk(t,+t.end.slice(-2),goals.indexOf(base.title),index,'complete')
  Object.assign(test,{key:'transfer',kind:'总结评估',final:true,mins:8,time:[8,12],targets:[],evidence:[]})
  Object.assign(test.difficulty,{action:'transfer',sources:[base.id],why:'换到新情境，沿用口语基线的要求。'})
  return test
 }
 function collect(index,r,type,turn=1){
  const w=newWord(samples[index],'w'+index)
  const advice=voiceAdvice(r).find(a=>a.w===index)
  Object.assign(w,{type,source:r.title+' · '+(advice?'重点分析':'我的发言'),scene:r.scene[0],
   added:r.date,origin:r.id,sourceTurn:turn,original:r.turns[turn].text,
   context:{text:r.turns[turn-1].text,speaker:r.scene[1]}})
  if(advice)w.advice={intent:w.use,example:advice.example,why:advice.why}
  account.words.push(w)
  return w
 }
 function practiceEntry(w,t,day,n,mode='learn',question,answer){
  const text=answer||(n?w.ex2:w.ex)
  const review=mode==='review'
  const r={id:uid(),topic:t.id,date:sampleDate(day),mins:2,sample:true,mode,n,grade:0,words:[w.id],
   answer:text,turns:[{mine:true,text}],question:question||(n?w.q2:w.q),reference:text,
   title:review?'到期语块复习':'新语块强化',kind:review?'无提示复习':'造句练习'}
  if(review)Object.assign(r,{result:results[0],reasoning:'未看提示，独立用出合适的变体。'})
  applyPractice(w,r)
  log.push(r)
 }
 const decision=talk(first,-1,3,0,'complete',true)
 talk(first,0,3,1,'effort')
 const old=talk(first,4,1,0,'smooth',true)
 old.turns[1].text='I was responsible for checking payment requests. We ran into a problem with duplicate payments during a sale.'
 const term=collect(1,old,'短语动词')
 for(const n of [0,1])practiceEntry(term,first,4,n)
 const test=finish(first,decision,4)
 practiceEntry(term,first,5,0,'review','告诉同事，你在上线时遇到了连接问题。','We ran into a connection problem during the launch.')
 const project=talk(last,8,1,2,'smooth',true)
 practiceEntry(term,last,8,0,'review','通知运营团队，更新订单时遇到了配置问题。','We ran into a configuration issue while updating orders.')
 const responsibility=collect(0,project,'常用搭配')
 const effort=talk(last,9,3,2,'effort',true)
 collect(6,effort,'专业表达',3)
 const success=talk(last,10,3,3,'complete')
 const prior=talk(last,11,3,5,'complete')
 const extra=talk(last,12,3,1,'complete')
 Object.assign(extra.difficulty,{style:'ordinary',action:'addFollowup',sources:[prior.id,success.id],
  why:'最近两场都能直接说明选型原因。这次再回答一个临时问题。',followups:2,
  summary:'说明技术选型 · 2 次追问 · 1 个理由'})
 extra.challenge=extra.difficulty.summary
 extra.scene[0]='Holiday orders'
 extra.scene[2]='You are preparing a busy order service for a holiday sale.'
 extra.turns.push({text:'What if the queue starts to fill up?'},{mine:true,text:'I would add more workers and monitor how long each order waits.'})
 const migration=finish(last,project,4)
 migration.turns[1].text='I was responsible for issuing digital tickets. We ran into a problem when two customers booked the same seat at once.'
 migration.targets=[term.id,responsibility.id]
 for(const n of [0,1])practiceEntry(responsibility,last,13,n)
 log.sort((a,b)=>a.date.localeCompare(b.date))
 db.all.push(account)
 handlers.switchUser(db.all.length-1)
 settleTransfer(test)
 settleTransfer(migration)
 migration.comparison={outcome:'未改善',turn:1,baselineTurn:1,dimensions:[
  '两场都能流畅地说完。','都是先讲职责，再讲难点。','两次都恰当描述过去的工作。',
  '两次都使用自然的口头表达。','这次换了说明难点的说法。','均说明职责和一个难点，没有新增可比的表现。'
 ]}
 save()
 go('graph','',true)
}
