function logs(list,withPlan=false){
 const lines=[...list].sort((a,b)=>b.date.localeCompare(a.date)||d.records.indexOf(b)-d.records.indexOf(a)).map(r=>{
   const info=[r.date,r.kind,r.mins+' 分钟']
   if(withPlan)info.push(reportContext(r))
   return line('feedback:'+r.id,r.words?'book':'wave',r.words?'blue':'',r.title,info.filter(Boolean).join(' · '))
 })
 return '<div>'+(lines.join('')||empty('还没有相关记录，完成训练后可在这里回顾。'))+'</div>'
}
function reportContext(r,g=r.title){
 const snapshot=r.planSnapshot
 const difficulty=r.title===g?r.difficulty:r.otherGoals?.find(x=>x.title===g)?.difficulty
 return [difficulty?.summary||(r.title===g?r.challenge:''),r.rate,snapshot?.minutes&&'当时每天 '+snapshot.minutes+' 分钟',snapshot?.focus].filter(Boolean).join(' · ')
}
// 进展与专题报告共用掌握程度行，只有存在记录的等级可以展开。
function levelRow(label,count,total,action){
 const body=`<span>${label}</span><span class="bar"><i style="width:${count/total*100}%"></i></span><b>${count}</b>${count?I('right'):''}`
 return count?B(action,body,'progress-level',label+' '+count+' 条，查看语块'):
  '<div class="progress-level zero">'+body+'</div>'
}
function distribution(all,reportId){
 if(!all.length)return empty('还没有收藏的语块。')
 return '<div>'+levels.map((label,i)=>levelRow(label,all.filter(w=>w.level===i).length,all.length,'reportMetric:'+reportId+':level:'+i)).join('')+'</div>'
}
// 返回原话后恢复当前展开的目标与语块，让历史页的滚动位置仍然对应同一条证据。
function reportFold(id,summary,body,expanded=false){
 const key='fold-'+view+'-'+id
 return `<details class="report-fold" data-fold="${esc(key)}" ${(filters[key]??expanded)?'open':''}><summary>${summary}${I('right')}</summary><div class="stack tight report-body">${body}</div></details>`
}
document.addEventListener('toggle',e=>{
 const key=e.target.dataset?.fold
 if(key&&e.target.isConnected)filters[key]=e.target.open
},true)

function reportDate(t,r){
 return '第 '+(delta(r.date,t.start)+1)+' 天 · '+md(r.date)
}
function reportTurns(r){
 return r?.turns || (r?.sample&&r.kind==='口语基线'?turnsOf({...r}):[])
}
function reportCitation(r,index,title){
 const turns=reportTurns(r),turn=turns[index]
 if(!turn?.mine)return B('feedback:'+r.id,'查看记录'+I('right'),'link')
 const play=!turn.missing&&(turn.clip||turn.text&&r.sample)
   ? B('play:'+r.id+':'+index,I('play')+(turn.clip?'回听录音':'朗读示例'),'link',title+(turn.clip?' · 回听录音':' · 朗读示例'))
   : '<small>录音不可用</small>'
 const n=turns.slice(0,index+1).filter(x=>x.mine).length
 const label='第 '+n+(turn.missing||!turn.text?' 轮缺项':' 轮原话')
 return `<div class="tags">${play}${B('locateTurn:'+r.id+':'+index,label+I('right'),'link',title+' · 查看'+label)}</div>`
}
function reportClip(r,preferred){
 const turns=reportTurns(r)
 const missing=turns.findIndex(x=>x.mine&&(x.missing||!x.text))
 // 旧示例的基线默认引用第 1 轮，按情境原话还原对应回合。
 let index=preferred??turns.findIndex(x=>x.mine)
 if(missing>=0&&(r.pending||r.incomplete||preferred==null))index=missing
 else if(r?.sample&&r.turns&&(preferred==null||preferred===1&&isGoalBase(r))){
  index=feedbackAnswers(r)[0]?.i??-1
 }
 const turn=turns[index]
 const usable=!!(turn?.mine&&!turn.missing&&turn.text&&(turn.clip||r.sample))
 return {r,index,turn,usable}
}
function missingEvidence({r,index,turn},title){
 if(!r)return '缺少这一目标的有效口语基线。'
 if(!turn?.mine)return title+'没有保留可核对的回答。'
 const n=reportTurns(r).slice(0,index+1).filter(x=>x.mine).length
 return title+'的第 '+n+' 轮'+(turn.missing||(!turn.clip&&!r.sample)?'缺少录音。':'缺少转写。')
}

// 只比较同一专题、同一目标的迁移与此前的有效基线。第 7 天回顾不可读到第 14 天的结果。
function goalReport(t,g,at){
 const rows=goalRecords(t,g,at).sort((a,b)=>a.date.localeCompare(b.date))
 const tests=rows.filter(r=>r.key==='transfer'||['迁移评估','总结评估'].includes(r.kind))
 const test=at||tests.at(-1)
 const c=test?.title===g?test.comparison:test?.otherGoals?.find(x=>x.title===g)?.comparison
 const difficulty=test?.title===g?test.difficulty:test?.otherGoals?.find(x=>x.title===g)?.difficulty
 const source=difficulty?.action==='transfer'?difficulty.sources?.[0]:null
 const bases=(test?rows.slice(0,rows.indexOf(test)):rows).filter(r=>(!source||r.id===source)&&isGoalBase(r))
 const validBase=bases.find(r=>usableDifficulty(r)&&reportClip(r,c?.baselineTurn).usable)
 const base=validBase||bases.at(-1)
 const clips=[reportClip(base,c?.baselineTurn),reportClip(test,c?.turn)]
 const changed=['followups','reasons'].some(key=>base?.difficulty?.[key]!=null&&difficulty?.[key]!=null&&base.difficulty[key]!==difficulty[key])
 let status='尚未评估',reason='还没有这项目标的迁移记录。'
 if(test){
   status='证据不足'
   if(test.feedbackState)reason='本场反馈尚未生成，暂不判断变化。'
   else if(!clips[0].usable)reason=missingEvidence(clips[0],'口语基线')
   else if(!validBase)reason='已有的口语基线尚未完成有效评估。'
   else if(!clips[1].usable)reason=missingEvidence(clips[1],'迁移回答')
   else if(test.pending||test.incomplete||test.unverifiedRevision||test.recheck)reason='这场迁移尚未完成核实，已保留可查的片段。'
   else if(changed)reason='追问次数或回答要求有变化，暂不判断进步。'
   else if(!['有进步','未改善'].includes(c?.outcome)||!dims.every((_,i)=>c.dimensions?.[i]))reason='还没有相近难度下的完整对照依据。'
   else {status=c.outcome;reason=''}
 }
 return {t,g,test,comparison:c,clips,status,reason,earlier:tests.filter(r=>r!==test&&r.date<=test.date)}
}
function reportStatus(status){
 return chip(status,status==='有进步'?'':status==='未改善'?'amber':'gray')
}
function goalEvidence({t,g,test,clips,reason,comparison:details}){
 const cards=clips.map(({r,index,turn},i)=>{
   const title=i?'迁移表现':'口语基线'
   if(!r)return ''
   const context=reportContext(r,g)
   const link=turn?.mine&&(view!=='feedback'||param!==r.id)?B('feedback:'+r.id,'查看记录'+I('right'),'link',title+' · 查看记录'):''
   return `<article class="answer"><div class="spread tags"><b>${title}</b><small>${reportDate(t,r)}</small></div>
     <small>${esc(r.scene?.[0]||r.kind)}</small>
     ${context?'<small>'+esc(context)+'</small>':''}
     <p class="english" lang="en">${esc(turn?.mine&&turn.text||'暂无可核对的转写')}</p>
     <div class="report-actions">${reportCitation(r,index,title)}${link}</div></article>`
 }).join('')
 const comparison=reason?`<p class="small">${esc(reason)}</p>`:`
   <div><p class="small">相近难度 · ${test.sample?'示例对照':'前后对照'}</p>
   ${dims.map((x,i)=>`<div class="rate"><b>${x}</b><span>${esc(details.dimensions[i])}</span></div>`).join('')}</div>`
 return `${cards?`<div class="report-pair">${cards}</div>`:''}${comparison}`
}
function transferComparison(r){
 const t=topic(r.topic)
 if(!t)return ''
 const names=[r.title,...(r.otherGoals||[]).map(x=>x.title)]
 return names.map(g=>{
  const result=goalReport(t,g,r)
  return panel((names.length>1?esc(g)+' · ':'')+'与口语基线对照',goalEvidence(result),reportStatus(result.status))
 }).join('')
}
function compare(t,g,i,result=goalReport(t,g)){
 const prior=result.earlier.map(r=>B('feedback:'+r.id,reportDate(t,r)+' · 查看迁移反馈'+I('right'),'link')).join('')
 return reportFold(t.id+'-goal-'+i,`<b>${esc(g)}</b>${reportStatus(result.status)}`,goalEvidence(result)+(prior?'<div class="tags">'+prior+'</div>':''),view==='graph'&&i===0)
}
function dailyChallenges(t,rows){
 const daily=rows.filter(r=>t.goals.includes(r.title)&&['情境对话','快速问答'].includes(r.kind)&&d.records.indexOf(r)>=goalStart(t,r.title))
 const added=daily.filter(r=>r.difficulty?r.difficulty.action==='addFollowup':/补充回答|新增追问|增加.*追问/.test(r.challenge))
 const others=daily.filter(r=>!added.includes(r))
 const challenge=added.map(r=>{
   const turns=reportTurns(r),i=turns.findLastIndex(turn=>turn.mine)
   const outcome=r.feedbackState?'待生成反馈':r.pending||r.incomplete||i<0||turns[i].missing?'证据不足':r.goal?'已应对新增挑战':'未达成目标'
   return `<article class="report-event">
     <div class="spread tags"><h3>${esc(r.title)}</h3>${chip(outcome,outcome==='已应对新增挑战'?'':'gray')}</div>
     <p class="small">${reportDate(t,r)} · ${esc(reportContext(r))}</p>
     ${turns[i]?.text?`<p class="english" lang="en">${esc(turns[i].text)}</p>`:''}
     <div class="spread tags">${i>=0?reportCitation(r,i,'日常挑战'):''}${B('feedback:'+r.id,'查看记录'+I('right'),'link')}</div>
   </article>`
 }).join('')
 const rest=others.length?reportFold(t.id+'-daily','<b>其他日常练习</b>'+chip(others.length+' 场','gray'),logs(others,true)):''
 const more=challenge?reportFold(t.id+'-challenge','<b>新增追问</b>'+chip(added.length+' 场','gray'),challenge):'<p class="small">当前目标暂无新增挑战记录。</p>'
 return '<div>'+more+rest+'</div>'
}
function formerGoals(t,log){
 const history=new Map()
 for(const r of log){
   if(r.words||!['口语基线','情境对话','快速问答','迁移评估','总结评估'].includes(r.kind))continue
   for(const name of new Set([r.title,...(r.otherGoals||[]).map(x=>x.title)])){
     if(!name||t.goals.includes(name)&&d.records.indexOf(r)>=goalStart(t,name))continue
     if(!history.has(name))history.set(name,[])
     history.get(name).push(r)
   }
 }
 if(!history.size)return ''
 const rows=[...history].map(([g,records],i)=>reportFold(t.id+'-former-'+i,'<b>'+esc(g)+(t.goals.includes(g)?' · 重新加入前':'')+'</b>'+chip(records.length+' 场','gray'),logs(records,true)))
 return panel('已移出计划的目标','<p class="small">保留当时的训练记录和用时，不计入当前目标的评估。</p><div>'+rows.join('')+'</div>')
}
pages.graph=()=>journeyProgress()
pages.records=()=>`<div class="stack records-page"><div class="pageTitle"><h1>训练记录</h1></div>${panel('全部练习',logs(d.records),chip(d.records.length+' 条','gray'))}</div>`
// 报告按专题记录还原当时的等级、次数和排期。归档后在其他专题继续复习，不改写这里的期末值。
function reportWords(t,log){
 const ids=new Set(log.map(r=>r.id))
 const words=[]
 for(const w of d.words){
   const added=ids.has(w.origin)&&w.added>=t.start&&w.added<=t.end
   const events=[]
   for(const r of log){
     const h=w.history.findLast(x=>x.id===r.id||(!x.id&&x.date===r.date&&r.words?.includes(w.id)))
     const e=r.evidence?.find(x=>x.id===w.id),p=w.proof.find(x=>x.id===r.id)
     if(!h&&!e&&!p&&!r.words?.includes(w.id))continue
     events.push({r,h,e,count:p?.count||0,formal:h?isFormalReview(h):!!e?.formal})
   }
   if(!added&&!events.length)continue
   const end=events.findLast(x=>x.h||x.e),last=end?.h||end?.e
   const level=last?.level??last?.after?.level??(added?0:null)
   const stage=last?.stage??last?.after?.stage
   const observed=events.findLast(x=>x.formal||x.count||x.h?.result===results[4])
   let next=''
   if(level===0||stage<2)next='完成强化造句，再尝试独立使用。'
   else if(observed?.h?.result===results[4])next=md(observed.r.date)+' 未观察到独立使用，换个情境再试。'
   else if(observed?.formal&&results.slice(1,4).includes(observed.h?.result))next=observed.h.result+' · 针对这次困难再练习。'
   else if(level===1||level===2)next=levels[level]+' · 在下次无提示复习中再试。'
   const levelEvent=events.findLast(x=>x.h?.level===level&&x.h.before!==level)||end
   const suggestedEvent=stage<2||level===0?end:observed||levelEvent
   words.push({w,added,events,level,next,levelEvent,suggestedEvent,formal:events.filter(x=>x.formal).length,
     uses:events.reduce((n,x)=>n+x.count,0),sessions:events.filter(x=>x.count>0).length})
 }
 return words.sort((a,b)=>b.uses-a.uses)
}
function wordActivity(t,w,{r,h,e,count,formal}){
 const usage=!r.words&&!count?'没有新增使用证据 · ':''
 const result=h?.result||e?.result||r.result||r.kind
 const used=count>0&&h
 const level=used&&h.before!==undefined&&h.before!==h.level?levels[h.before]+' → '+levels[h.level]:levels[h?.level]
 const state=used?level:h?wordChange(h):''
 const due=used&&h.due?'下次复习 '+md(h.due)+' · '+intervals[h.gap]+' 天档 · ':''
 return `<article class="report-event">
   <div class="spread tags"><b>${reportDate(t,r)} · ${esc(r.kind)}</b>${B('feedback:'+r.id,'查看记录'+I('right'),'link')}</div>
   <p>${esc(result)}${state?' · '+esc(state):''}</p>
   ${!r.words||formal?`<p class="small">${due}${usage}${+formal} 次正式复习</p>`:''}
   ${historyEvidence(w,r)}
 </article>`
}
function wordReport(t,{w,added,level,uses,sessions,formal,events}){
 const label=`<span class="report-word-title"><b class="english">${esc(w.en)}</b>
   <small>${uses} 次使用 · ${sessions} 场独立使用 · ${formal} 次正式复习</small></span>
   ${chip(levels[level]||'暂无等级',level>=3?'':'gray')}`
 const origin=added?wordSourceLink(w,md(w.added)+' · 收藏来源'+I('right')):''
 const primary=events.filter(e=>e.count)
 const others=events.filter(e=>!e.count)
 const cards=rows=>rows.map(row=>wordActivity(t,w,row)).join('')
 const detail=primary.length
   ? '<div class="report-pair report-uses">'+cards(primary)+'</div>'+
    (others.length?reportFold(t.id+'-history-'+w.id,'<b>其他训练记录</b>'+chip(others.length+' 条','gray'),'<div>'+cards(others)+'</div>'):'')
   : '<div>'+(cards(others)||'<p class="small">本专题尚无强化或复习记录。</p>')+'</div>'
 const content=`<div class="spread tags">${origin}${B('word:'+w.id,'语块详情'+I('right'),'link')}</div>${detail}`
 return reportFold(t.id+'-word-'+w.id,label,content)
}
function reportLog(t){
 return d.records.filter(r=>r.topic===t.id).sort((a,b)=>a.date.localeCompare(b.date))
}
// 每个数字与点开后的明细使用同一组记录。同场抵扣按语块计次，对话仍然只算一场。
function reportMetrics(log,words){
 const reviews=words.flatMap(({w,events})=>events.filter(x=>x.formal).map(x=>({...x,w})))
 return {
   days:{name:'训练天数',rows:log,value:new Set(log.map(r=>r.date)).size},
   minutes:{name:'时长（分）',rows:log,value:log.reduce((n,r)=>n+r.mins,0)},
   talks:{name:'对话场次',rows:log.filter(r=>!r.words)},
   drills:{name:'强化造句',rows:log.filter(r=>r.mode==='learn')},
   reviews:{name:'正式复习',rows:reviews.sort((a,b)=>b.r.date.localeCompare(a.r.date))},
   added:{name:'新增语块',rows:words.filter(x=>x.added)}
 }
}
function reportWordLinks(w,event,label){
 const r=event?.r
 const source=r?B('feedback:'+r.id,label+I('right'),'link'):wordSourceLink(w,label+I('right'))
 return `<div class="spread tags">${source}${B('word:'+w.id,'语块详情'+I('right'),'link')}</div>`
}
function showReportMetric(id,key,level){
 const t=topic(id),log=reportLog(t),words=reportWords(t,log)
 const metric=key==='level'?{name:levels[level],rows:words.filter(x=>x.level===+level)}:reportMetrics(log,words)[key]
 const {name,rows,value}=metric
 let body=''
 if(key==='added'||key==='level'){
   body=rows.map(({w,levelEvent,events})=>{
     const event=key==='level'?levelEvent:null
     const label=event?md(event.r.date)+' · 等级依据':md(w.added)+' · 收藏来源'
     const proof=key==='level'&&+level===4?events.filter(x=>x.count&&x!==event):[]
     const evidence=proof.map(({r,count})=>B('feedback:'+r.id,md(r.date)+' · 独立使用 '+count+' 次'+I('right'),'link')).join('')
     return `<article class="report-event"><b class="english">${esc(w.en)}</b>
       ${evidence?'<div class="tags">'+evidence+'</div>':''}${reportWordLinks(w,event,label)}</article>`
   }).join('')
 }else if(key==='reviews'){
   body=rows.map(({r,w,h,e})=>{
     const kind=r.words?'无提示复习':'迁移抵扣'
     return line('feedback:'+r.id,'book','blue',w.en,[md(r.date),kind,h?.result||e?.result].filter(Boolean).join(' · '))
   }).join('')
 }else if(key==='days'){
   body=[...new Set(rows.map(x=>x.date))].reverse().map(date=>{
     const day=rows.filter(x=>x.date===date)
     return `<section class="report-event"><h3>${reportDate(t,day[0])}</h3>${logs(day,true)}</section>`
   }).join('')
 }else body=logs(rows,true)
 modal(name+' · '+(value??rows.length),body||empty('本专题暂无相关记录。'))
}
// 预算按调整当天的最终确认值计算，避免把末次设置追溯到之前的训练日。
function reportBudget(t){
 const changes=(t.changes||[]).filter(c=>c.before.minutes!==c.after.minutes)
 let daily=changes[0]?.before.minutes??t.minutes,from=t.start,minutes=0
 for(const change of changes){
   if(change.date>t.end)break
   if(change.date>from){
     minutes+=delta(change.date,from)*daily
     from=change.date
   }
   daily=change.after.minutes
 }
 minutes+=(delta(t.end,from)+1)*daily
 return {minutes,changes}
}
// 正常结束使用已保存的总结评估，提前结束沿用确认时选定的记录。
function conclusionRecord(t,log){
 return t.conclusion?log.find(r=>r.id===t.conclusion):
  log.findLast(r=>r.final&&r.key==='transfer'&&!r.incomplete&&!r.feedbackState)
}
function reportPlan(t,log,words,targets){
 const final=t.report&&conclusionRecord(t,log)
 const outcomes=[...new Set(targets.map(x=>x.status))].map(status=>
   targets.filter(x=>x.status===status).length+' 项'+esc(status)).join('，')
 const overview=t.report?`<div class="reportTakeaway">
   <span>${outcomes}</span>${final?B('feedback:'+final.id,'查看总结反馈'+I('right'),'link'):''}
  </div>`:''
 const metrics=reportMetrics(log,words)
 const statsRow=keys=>'<div class="stats divide metric-grid">'+keys.map(key=>{
   const {name,value,rows}=metrics[key],n=value??rows.length
   return B('reportMetric:'+t.id+':'+key,`<b>${n}</b><small>${name}${I('right')}</small>`,'od-stat report-stat',name+' '+n+'，查看明细')
 }).join('')+'</div>'
 const formal=metrics.reviews.rows.length,credit=metrics.reviews.rows.filter(x=>!x.r.words).length
 const {minutes,changes}=reportBudget(t)
 const daily=changes.length?'调整后每天 '+t.minutes:'每天 '+t.minutes
 const history=changes.length?reportFold(t.id+'-budget','<b>每日时长调整</b>'+chip(changes.length+' 次','gray'),
   changes.map(c=>`<p class="small">${md(c.date)} · 每天 ${c.before.minutes} 分钟 → ${c.after.minutes} 分钟</p>`).join('')):''
 return panel(esc(t.name),`
   ${overview}<div class="report-dates small"><span>${esc(t.start)} 至 ${esc(t.end)}</span>
     <span>计划 ${duration(t)} 天 · ${daily} 分钟 · 共 ${minutes} 分钟</span></div>${history}
   ${statsRow(['days','minutes','talks','drills','reviews','added'])}
   <p class="small">正式复习包括 ${formal-credit} 次无提示复习和 ${credit} 次迁移抵扣。</p>`,topicBadge(t))
}
function reportSuggestions(t,targets,words){
 const priority=['未改善','证据不足','尚未评估','有进步']
 const candidates=targets.filter(x=>x.status!=='有进步')
 const goals=(candidates.length?candidates:targets).sort((a,b)=>priority.indexOf(a.status)-priority.indexOf(b.status))
 const advice=goals.map(({g,status,clips,comparison,reason},i)=>{
   const {r,index}=clips[0].r&&!clips[0].usable?clips[0]:clips[1].r?clips[1]:clips[0]
   const source=!r?'':B(index>=0?'locateTurn:'+r.id+':'+index:'feedback:'+r.id,'查看依据'+I('right'),'link',g+' · 查看依据')
   const message=status==='未改善'?comparison.dimensions[5]+'换个情境再练一次。':status==='有进步'?'换个情境，尝试保持这次的表现。':status==='尚未评估'?'安排一次新情境迁移。':reason+'补齐可比的前后回答。'
   const draft=t.report?B('planFromReport:'+t.id+':'+encodeURIComponent(g),'按建议新建专题',i?'link':'soft',g+' · 按建议新建专题'):''
   return `<article class="report-event">
     <div class="spread tags"><b>${esc(g)}</b>${reportStatus(status)}</div><p>${esc(message)}</p>
     <div class="spread tags">${source}${draft}</div></article>`
 }).join('')
 const practice=words.filter(x=>x.next).map(({w,next,suggestedEvent})=>
   `<article class="report-event"><b>${esc(w.en)}</b><p>${esc(next)}</p>${reportWordLinks(w,suggestedEvent,'查看依据')}</article>`).join('')
 return panel('下一步建议',`<div>${advice}</div>
   ${practice?'<div><h3>继续练习与观察</h3>'+practice+'</div>':''}`,B('create','自行新建专题','link'))
}
function reportDays(t,log,words){
 const dates=[...new Set(log.map(r=>r.date))].reverse()
 const reviews=words.flatMap(w=>w.events.filter(x=>x.formal))
 return dates.map(date=>{
   const day=log.filter(r=>r.date===date)
   const formal=reviews.filter(x=>x.r.date===date).length
   const label=`<span><b>${reportDate(t,day[0])}</b>
     <small>${day.filter(r=>!r.words).length} 场对话 · ${day.filter(r=>r.mode==='learn').length} 次强化 · ${formal} 次正式复习</small></span>
     ${chip(day.reduce((n,r)=>n+r.mins,0)+' 分钟','gray')}`
   return reportFold(t.id+'-day-'+date,label,logs(day,true))
 }).join('')||empty('还没有训练记录。')
}
handlers.jumpSuggestions=()=>focusSection($('#reportNext'))
pages.report=()=>{
 const t=topic(param)
 if(t.runtimeReportPending)return runtimeReportView(t)
 const log=reportLog(t)
 const words=reportWords(t,log),targets=t.goals.map(g=>goalReport(t,g))
 const assessed=targets.filter(x=>!x.reason).length
 const archive=t.state==='已完成'?B('archive:'+t.id,'归档专题','quiet'):''
 return `<div class="stack report-page">
   <div class="pageTitle spread tags"><h1>${t.report?'专题训练报告':'阶段进展'}</h1>${B('jumpSuggestions','下一步建议'+I('right'),'soft')}</div>
   ${reportPlan(t,log,words,targets)}
   ${panel('沟通目标对照','<p class="small">展开目标，对照口语基线与最近一次迁移的六项表现。</p><div>'+targets.map((x,i)=>compare(t,x.g,i,x)).join('')+'</div>',chip('已评估 '+assessed+' / '+targets.length))}
   ${panel('日常挑战','<p class="small">日常练习中的挑战单独记录，不计入前后对照。</p>'+dailyChallenges(t,log))}
   ${formerGoals(t,log)}
   ${panel('语块变化与自然使用',words.length?'<p class="small">同一场迁移中多次独立使用同一语块，只计一场。正式复习按到期情况和表现另计。</p><div>'+words.map(w=>wordReport(t,w)).join('')+'</div>':empty('本专题还没有语块记录。'),chip(words.length+' 条'))}
   <div class="two">${panel('掌握程度分布',distribution(words.filter(x=>x.level!=null),t.id))}<div id="reportNext" tabindex="-1">${reportSuggestions(t,targets,words)}</div></div>
   ${panel('训练记录','<div>'+reportDays(t,log,words)+'</div>',chip(log.length+' 条','gray'))}
   ${archive?`<div class="reportEnd"><small>归档后仍可查看报告，语块按原计划复习。</small>${archive}</div>`:''}
 </div>`
}
pages.settings=()=>{
 const edit=(action,name)=>B(action,I('edit')+'修改','link','修改'+name)
 const account=`<div class="row"><span class="avatar">${esc(d.name[0])}</span>
   <div class="od-field od-fill"><b>${esc(d.name)}</b><small>本地账号 · ${esc(d.level)}</small></div>
  </div>
  <p class="small">${persist?'练习数据仅保存在当前浏览器，不会跨设备同步。':'浏览器未开放存储权限，数据仅在本次会话中保留。'}</p>
  <div class="tags">${B('account','切换账号')+B('examples',I('layers')+'体验示例','link')}</div>`
 const voice=`<p>${d.voice} · ${d.speed}语速</p>
  <p class="small">可用声音取决于浏览器和系统语音库。</p>
  <div class="tags">${B('testVoice',I('play')+'试听语音')+B('stopVoice','停止试听','quiet')}</div>`
 return `<div class="stack">${isRuntime()?runtimeBar():''}
  <div class="two settings-grid">
   ${panel('个人账号',account)}
   ${panel('个人背景',`<p class="details">${esc(d.bio||'补充工作经历和学习需求，让训练更贴合实际场景。')}</p>`,edit('profileEdit','个人背景'))}
   ${panel('训练偏好',`<p>默认每天 ${d.minutes} 分钟</p><p class="small">用于新建专题。已有专题的训练时长可在专题详情中修改。</p>`,edit('pref','训练偏好'))}
   ${panel('语音设置',voice,edit('voicePref','语音设置'))}
  </div></div>`
}
Object.assign(handlers,{
 reportMetric:showReportMetric,
 records:()=>go('records'),
 account:()=>modal('切换本地账号',`<p class="small">每个账号独立保存示例进度，仅供本机体验。</p>${db.all.map((a,i)=>line('switchUser:'+i,'settings','',a.name,a.level,i===db.user?chip('当前'):I('right'))).join('')}<div class="actions">${B('addUser',I('plus')+'新建账号','primary')}</div>`),
 addUser:()=>modal('新建本地账号',field('username','显示名称')+`<div class="actions">${B('close','取消')+B('makeUser','创建并进入','primary')}</div>`),
 makeUser:()=>{if(!valid())return;if(db.all.some(a=>a.name===V('username')))return error($('#username'),'请换用不同的名称');db.all.push({...seed(true),name:V('username')});handlers.switchUser(db.all.length-1)},
 switchUser:i=>{endPracticeMedia();db.user=+i;d=db.all[db.user];setTrainingDate();query='';filters={};practice=null;brief=null;pendingWord=null;draft=null;save();go('today','',true);if(!needsTopicHint())toast('已切换到 '+d.name,'success')},
 profileEdit:()=>editSetting('bio'),saveBio:mode=>saveSetting('bio',mode),
 pref:()=>editSetting('pref'),savePref:mode=>saveSetting('pref',mode),
 voicePref:()=>editSetting('voice'),saveVoice:mode=>saveSetting('voice',mode),
 testVoice:()=>say('Welcome back. Are you ready for today’s speaking practice?'),stopVoice:stopAudio
})
