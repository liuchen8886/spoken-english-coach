// 同一份面试模板供首次创建、后续新建以及首练前核对。
let draft
const goalList=()=>`<div class="tags">${goals.map(g=>chip(g,'gray')).join('')}</div>`
const topicBadge=t=>chip(t.state,t.state==='待开始'?'amber':t.state==='已完成'?'gray':'')
const topicActions=t=>`<div class="actions topicActions">${
 t.state==='已完成'?B('report:'+t.id,'查看专题报告','primary'):
 t.state==='待开始'?B('firstSession',I('play')+'开始训练','primary')+B('editPending','修改计划'):
 B('nav:today',I('today')+'今日训练','primary')
}${view!=='detail'?B('detail:'+t.id,'查看详情'+I('right'),'link'):''}</div>`
function topicCard(t){
 const n=dayOf(t)
 return `<section class="topicCard panel">
 <div class="spread topicHeading"><h2>${esc(t.name)}</h2>${topicBadge(t)}</div>
 <p class="small">${t.state==='待开始'?'首练当天开始计时':md(t.start)+' – '+md(t.end)} · 每天 ${t.minutes} 分钟 · ${t.level}</p>
 ${t.state==='进行中'?`<div><div class="spread"><b>第 ${n} / 14 天</b><small>${n<7?'第 7 天开始迁移评估':n<14?'第 14 天总结评估':'本轮总结'}</small></div><progress class="taskProgress" value="${n}" max="14" aria-label="专题日程"></progress></div>`:goalList()}
 ${topicActions(t)}</section>`
}
pages.topic=()=>{
 const t=todayTopic(),past=d.topics.filter(x=>x.state==='已完成').reverse()
 return `<div class="stack">${t?topicCard(t):
 panel('训练安排',`<p class="muted">${past.length?'上一轮已完成。可以开始下一轮面试训练。':'从英文技术面试开始，分 14 天练习四个沟通目标。'}</p><div>${B('create',I('plus')+'新建专题','primary')}</div>`)}
 ${past.length?`<h2>已完成的专题</h2><div class="topicList">${past.map(topicCard).join('')}</div>`:''}</div>`
}
pages.detail=()=>{
 const t=topic(param),list=d.records.filter(r=>r.topic===t.id&&!r.words)
 const states=goals.map((g,i)=>{
  const base=list.find(r=>r.title===g&&r.kind==='口语基线'&&!r.incomplete&&!r.failed&&r.goal!=null&&r.turns?.[3]?.text)
  const test=list.findLast(r=>r.title===g&&['迁移评估','总结评估'].includes(r.kind)&&!r.incomplete&&!r.failed)
  const text=(base?'已建立基线':'未建立基线')+' · '+(test?test.goal==null||!base?'证据不足':'已评估':'尚未评估')
  return base||test?line('goalDetail:'+i,'mic','',g,text):`<div class="line">${I('mic')}<div class="od-field"><b>${g}</b><small>${text}</small></div></div>`
 }).join('')
 const dayBlocks=[1,8].map(start=>{
  const rows=Array.from({length:7},(_,i)=>{
   const n=i+start,plan=dayScene(n,t),r=list.findLast(r=>r.day===n)
   const status=t.postponed&&n===7?'未练习 · 顺延至第 8 天':r?.kind||plan.kind
   return `<div class="daySummary ${n===d.day&&t.state==='进行中'?'highlight':''}"><span>第 ${n} 天</span><div class="od-fill"><b>${r?.title||plan.title}</b><small>${status}</small></div>${r?B(recordLink(r),'看反馈'+I('right'),'link'):`<small>${t.state==='待开始'?'':md(dateFor(n,t))}</small>`}</div>`
  }).join('')
  return `<details class="guideWeek"><summary>第 ${start===1?'1 周 · 建立基线与迁移':'2 周 · 分目标评估与总结'}</summary>${rows}</details>`
 }).join('')
 return `<div class="stack"><div class="spread pageTitle topicHeading"><h1>${esc(t.name)}</h1>${topicBadge(t)}</div>
 <section class="panel stack tight"><p class="green">每天 ${t.minutes} 分钟 · ${t.level} · ${t.state==='待开始'?'从首练起 14 天':md(t.start)+' – '+md(t.end)}</p>
 <p>${esc(t.bio)}</p>${t.project?`<p class="small">${esc(t.project)}</p>`:''}${topicActions(t)}</section>
 <div class="grid">${panel('沟通目标','<div>'+states+'</div>')}
 ${panel('阶段安排','<p class="summary">第 1–6 天 · 建立口语基线</p><p class="summary">第 7 天起 · 分目标迁移评估</p><p class="summary">第 14 天 · 总结与回顾</p>')}</div>
 ${panel('14 天训练计划','<div>'+dayBlocks+'</div>')}
 ${list.length?panel('专题记录','<div>'+list.slice(-3).reverse().map(r=>line(recordLink(r),'wave','',r.title,md(r.date)+' · '+r.kind)).join('')+'</div>',B('records:'+t.id,'查看全部'+I('right'),'link')):''}</div>`
}
handlers.goalDetail=i=>{
 const list=d.records.filter(r=>r.topic===param&&!r.words&&r.title===goals[i])
 modal(goals[i],list.map(r=>line(recordLink(r),'wave','',r.kind,md(r.date)+' · '+r.reason)).join(''))
}
handlers.create=()=>{
 if(todayTopic())return go('detail',todayTopic().id)
 dismissTopicHint()
 draft={role:d.role,bio:d.bio,project:'',minutes:20,self:'跳过自评（默认中级）'}
 modal('新建专题',`<p class="small">选择训练模板，再补充你的经历。</p>
 ${line('topicForm','mic','','英文技术面试','14 天 · 4 个沟通目标')}
 <div class="summary stack tight">${goalList()}<p class="small">先介绍自己的项目，再试着用英语解释一个难点。</p></div>
 <div class="actions">${B('close','取消','quiet')}${B('topicForm','使用面试模板'+I('arrow'),'primary')}</div>`)
}
handlers.editPending=()=>{
 const t=todayTopic()
 if(t?.state!=='待开始')return
 draft={...t}
 handlers.topicForm()
}
handlers.topicForm=()=>{
 const t=draft
 modal(t.id?'修改计划':'完善专题建议',`<div class="topicEditor stack tight">
 <div class="spread"><b>英文技术面试</b>${chip('14 天')}</div>
 ${field('role','面试岗位',t.role)}
 ${field('bio','相关经历',t.bio,'area')}
 ${field('project','项目细节（选填）',t.project,'text',false)}
 <div class="label">每天可用时间<div class="topicBudgets">${[10,15,20,30].map(n=>`<button type="button" data-do="budget:${n}" class="tab ${t.minutes===n?'on':''}" aria-pressed="${t.minutes===n}">${n} 分钟</button>`).join('')}</div></div>
 ${select('level','基础难度（选填）',['跳过自评（默认中级）','初级','中级','高级'],t.self)}
 </div><div class="topicFormFoot"><div class="actions">${B('close','取消','quiet')}${B('topicReview','核对计划','primary')}</div></div>`)
 $('#role').placeholder='例如，Java 后端工程师'
 $('#bio').placeholder='例如，5 年后端开发经验，负责支付服务'
 $('#project').placeholder='可以介绍一次上线或排查问题的经历'
 $('#role').maxLength=48
}
handlers.budget=n=>{
 draft.minutes=+n
 $$('.topicBudgets button').forEach(b=>{
  const isOn=b.dataset.do==='budget:'+n
  b.classList.toggle('on',isOn)
  b.setAttribute('aria-pressed',isOn)
 })
}
handlers.topicReview=()=>{
 if(!valid())return
 const t=Object.assign(draft,{name:V('role')+'英文面试',role:V('role'),bio:V('bio'),project:V('project'),self:V('level'),level:V('level').startsWith('跳过')?'中级':V('level')})
 modal('确认训练安排',`<div class="topicReview stack tight">
 <h3>${esc(t.name)}</h3>
 <div class="summary"><b>每天 ${t.minutes} 分钟 · 共 14 天 · ${t.level}</b><p>第 7 天开始迁移评估 · 第 14 天总结</p></div>
 <div class="od-field"><small>相关经历</small><p>${esc(t.bio)}</p>${t.project?`<p>${esc(t.project)}</p>`:''}</div>
 <div class="od-field"><small>沟通目标</small>${goalList()}</div>
 <p class="green">首练 · 描述项目经历</p>
 <p class="small">确认后返回「今日训练」。点击「开始训练」后开始计时，计划将固定。</p>
 </div><div class="actions">${B('close','取消','quiet')}${B('topicForm','返回修改')}${B('saveTopic',t.id?'确认修改':'确认创建','primary')}</div>`)
}
handlers.saveTopic=()=>{
 const edit=!!draft.id
 const t={...draft,state:'待开始',goals:[...goals],day:1,id:draft.id||uid(),start:today,end:iso(13)}
 if(edit)Object.assign(topic(t.id),t)
 else if(!todayTopic())d.topics.push(t)
 else return
 d.level=t.level
 if(!d.role)d.role=t.role
 if(!d.bio)d.bio=t.bio
 d.started=false
 d.seen=false
 d.day=1
 d.example=''
 save()
 go('today','',true)
 toast(edit?'计划已更新':'专题已创建','success')
}
