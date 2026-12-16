const templates=[
 ['Java 后端工程师英文面试',goals,'讲清项目难点与解决方案'],
 ['海外团队周会',['汇报工作进展','说明阻碍','确认下一步'],'简明说明进度与需要的支持'],
 ['出国旅行',['办理入住','问路与换乘','处理突发情况'],'礼貌提出请求并确认细节'],
 ['客户需求沟通',['澄清需求','确认优先级','说明交付计划'],'确认需求范围与交付时间']
]
function topicButtons(t) {
  const actions = []
  if (t.state === '待开始' || (t.state === '进行中' && todayTopic() !== t)) {
    actions.push(B('viewPlan:'+t.id, '查看今日计划', 'primary'))
  }
  if (t.state === '进行中') actions.push(B('state:'+t.id+':已暂停', '暂停专题'))
  if (t.state === '已暂停') actions.push(B('state:'+t.id+':进行中', '恢复专题', 'primary'))
  if (t.report) actions.push(B('report:'+t.id, '查看专题报告', 'primary'))
  if (!['已归档', '已完成'].includes(t.state)) actions.push(B('editTopic:'+t.id, I('edit')+'修改'))
  if (t.state !== '已归档') actions.push(B('archive:'+t.id, '归档', 'quiet'))
  return actions.length?`<div class="actions topicActions">${actions.join('')}</div>`:''
}
function topicBadge(t){
 const colors={'待开始':'blue','进行中':'','已暂停':'amber','已完成':'','已归档':'gray'}
 return chip(t.state,colors[t.state])
}
function topicPeriod(t,full=false){
 const date=value=>full||t.start.slice(0,4)!==t.end.slice(0,4)?value:md(value)
 return `<div class="topicPeriod small"><span>${date(t.start)} 至 ${date(t.end)}</span><span>每天 ${t.minutes} 分钟</span></div>`
}
function topicCard(t){
 return `<section class="panel topicCard">
  <div class="spread topicHeading"><h2>${esc(t.name)}</h2>${topicBadge(t)}</div>
  <p class="muted">${esc(t.focus)}</p>
  <div class="tags">${t.goals.map(g=>chip(g,'gray')).join('')}</div>
  <div class="spread topicMeta">${topicPeriod(t)}${B('detail:'+t.id,'查看详情'+I('right'),'link')}</div>
  ${topicButtons(t)}
 </section>`
}
pages.topic=()=>{
 const f=filters.topic||'我的专题',list=d.topics.filter(t=>(t.state==='已归档')===(f==='已归档'))
 const blank=f==='已归档'?'归档后，可以在这里查看专题记录和已有报告。':'点击「新建专题」，从想练习的场景开始。'
 return `<div class="stack">
  <div class="spread toolbar topicToolbar">
   ${tabs('topic',['我的专题','已归档'],f)}
   ${B('create',I('plus')+'新建专题','primary')}
  </div>
  ${list.length?`<div class="topicList">${list.map(topicCard).join('')}</div>`:`<section class="panel">${empty(blank)}</section>`}
 </div>`
}
// 调整历史只保留当时的配置，不引用后续会变化的专题和练习记录。
function topicConfig(t){
 const {name,bio,focus,minutes,end,priority=''}=t
 return {name,bio,focus,minutes,end,priority,goals:[...t.goals]}
}
function adjustedTopic(source,proposed){
 const before=topicConfig(source),after=topicConfig(proposed)
 // 移除目标不删除历史对话。重新加入时从首次有效的无提示对话建立基线。
 const base=source.base.filter(g=>after.goals.includes(g))
 const changes=[...(source.changes||[]),{date:today,before,after,recordCount:d.records.length}]
 return {...source,...after,goals:[...after.goals],base,changes}
}
function topicDifferences(before,after){
 const changes=[]
 const add=(label,oldValue,newValue,impact)=>{
  if(oldValue!==newValue)changes.push({label,oldValue,newValue,impact})
 }
 add('每天可用时间',before.minutes+' 分钟',after.minutes+' 分钟','按新的预算安排剩余任务，已练时长照实保留。')
 add('结束日期',before.end,after.end,'重排后续练习和评估，最后一天安排总结评估。')
 const added=after.goals.filter(x=>!before.goals.includes(x))
 const removed=before.goals.filter(x=>!after.goals.includes(x))
 if(added.length)add('新增目标','',added.join('、'),'各目标在首次有充分证据的无提示对话后单独建立基线。')
 if(removed.length)add('移除目标','',removed.join('、'),'停止安排后续练习，保留已有对话和实际表现。')
 if(!added.length&&!removed.length)add('目标顺序',before.goals.join('、'),after.goals.join('、'),'后续轮换练习沿用新顺序。')
 add('训练重点',before.focus,after.focus,'后续练习围绕新重点调整各目标的练习比例。')
 add('优先练习',before.priority||'自动安排',after.priority||'自动安排',after.priority?'增加该目标的练习机会。':'结合训练重点和实际表现自动安排。')
 add('个人背景',before.bio,after.bio,'后续训练素材采用更新后的背景。')
 add('专题名称',before.name,after.name,'更新专题列表和详情中的名称。')
 return changes
}
function changeList(changes,showImpact){
 return `<div class="topicChanges">${changes.map(({label,oldValue,newValue,impact})=>
  `<div class="topicChange"><small>${label}</small>
    <div>${oldValue?`<span class="muted">${esc(oldValue)} <span aria-hidden="true">→</span></span> `:''}<b>${esc(newValue)}</b></div>
    ${showImpact?`<p class="small">${impact}</p>`:''}
  </div>`).join('')}</div>`
}
function topicChanges(t){
 if(!t.changes?.length)return ''
 const rows=[...t.changes].reverse().map(({date,before,after})=>{
  const items=topicDifferences(before,after)
  return `<details class="guideWeek"><summary>${date} · ${items.map(x=>x.label).join('、')}</summary>${changeList(items,false)}</details>`
 })
 return panel('调整历史','<div>'+rows.join('')+'</div>',chip(rows.length+' 次','gray'))
}
function priorityLabel(t){
 const goal=priorityGoal(t)
 return t.priority?'优先练习 · '+t.priority:goal?'自动安排 · 当前优先练习「'+goal+'」':'按训练重点和实际表现自动安排'
}
pages.detail=()=>{
 const t=topic(param),log=d.records.filter(r=>r.topic===t.id)
 const days=duration(t)
 const source=t.fromReport&&topic(t.fromReport)
 const overview=`<p class="green">${esc(t.focus)}</p><p>${esc(t.bio)}</p>
  ${topicPeriod(t,true)}
  ${source?.report?B('report:'+source.id,'查看上阶段报告'+I('right'),'link'):''}
  ${topicButtons(t)}`
 const goalsView=t.goals.map((g,i)=>line('goal:'+i,'mic','',g,t.base.includes(g)?'已建立基线':'首次有效的无提示对话后建立基线')).join('')
 const stagesView=`<p>${esc(priorityLabel(t))}</p>
  ${days>7?'<p class="summary">每 7 天 · 新情境迁移评估</p>':''}
  <p class="summary">${md(t.end)} · 总结评估</p>`
 return `<div class="stack">
  <div class="spread pageTitle topicHeading"><h1>${esc(t.name)}</h1>${topicBadge(t)}</div>
  <section class="panel stack tight">${overview}</section>
  <div class="grid">${panel('沟通目标','<div>'+goalsView+'</div>')}${panel('阶段安排',stagesView)}</div>
  ${panel(days+' 天训练计划','<div>'+outline(t)+'</div>',chip('每天 '+t.minutes+' 分钟'))}
  ${topicChanges(t)}${panel('专题记录',logs(log))}</div>`
}
let draft,editing
function formGoals(){
 return V('tgoals').split('\n').map(g=>g.trim()).filter(Boolean)
}
function priorityOptions(list,selected){
 const auto='<option value="">自动安排</option>'
 return auto+[...new Set(list)].map(g=>`<option value="${esc(g)}"${g===selected?' selected':''}>${esc(g)}</option>`).join('')
}
function topicForm(){
 const t=draft
 const source=t.fromReport&&topic(t.fromReport)
 const title=editing?'修改专题':source?'新建下一阶段专题':'完善专题建议'
 const hint=editing?'核对影响并确认后才会调整计划。':source?'沿用「'+source.name+'」的设置，可在创建前修改。原报告和记录会保留。':'请补充个人背景，核对时间和沟通目标。'
 modal(title,`<div class="topicEditor stack tight">
  <p class="small">${esc(hint)}标有 * 的项目必填。</p>
  ${field('tname','专题名称',t.name)}
  <section class="topicDates">
   ${field('tm','每天可用分钟数',t.minutes,'number')}
   ${field('tend','结束日期',t.end,'date')}
   ${budgetOptions(t.minutes)}
   <small>开始日期 · ${t.start}${t.state==='待开始'?'（首练时按实际开始日顺延）':''}</small>
  </section>
  ${field('tgoals','沟通目标（每行一个）',t.goals.join('\n'),'area')}
  ${field('tfocus','训练重点',t.focus)}
  <div class="topicPriority"><label>优先练习目标（选填）<select id="tpriority">${priorityOptions(t.goals,t.priority)}</select></label>
   <small id="priorityHint">不指定时，根据训练重点和实际表现自动安排。</small></div>
  ${field('tbio','个人背景',t.bio,'area')}
  ${!editing?select('tlevel','英语水平（选填）',['未自评','初级','初中级','中级','中高级','高级'],t.level||d.level):''}
 </div><div class="topicFormFoot">
  <p id="topicErrors" role="alert" class="error"></p>
  <div class="actions">${B('close','取消')+B('reviewTopic',editing?'核对调整':'核对计划','primary')}</div>
 </div>`)
}
function validateTopic(focus=false){
 const list=formGoals(),amount=V('tm'),end=V('tend')
 const errors={
  tname:V('tname')?'':'请填写专题名称',
  tm:!amount?'请填写每天可用分钟数':!Number.isInteger(+amount)||+amount<1||+amount>1440?'请填写 1 至 1440 的整数':'',
  tend:!end?'请选择结束日期':end<draft.start?'结束日期不能早于开始日期 '+draft.start:end<today?'结束日期不能早于今天 '+today:'',
  tgoals:!list.length?'请至少保留一个沟通目标':new Set(list).size!==list.length?'请合并重复的沟通目标':'',
  tfocus:V('tfocus')?'':'请填写训练重点',
  tbio:V('tbio')?'':'请填写个人背景'
 }
 let invalid=[]
 for(const [id,message] of Object.entries(errors)){
  const input=$('#'+id)
  error(input,message)
  input.nextElementSibling.id=id+'Error'
  input.setAttribute('aria-describedby',id+'Error')
  if(message)invalid.push(input)
 }
 const summary=$('#topicErrors')
 summary.dataset.checked='true'
 summary.textContent=invalid.length?'请检查 '+invalid.length+' 处填写内容。':''
 if(focus&&invalid.length){
  invalid[0].focus({preventScroll:true})
  invalid[0].closest('label').scrollIntoView({block:'center'})
 }
 return !invalid.length
}
// 新建专题与训练偏好共用时长选项。手动填写时同步高亮。
function budgetOptions(minutes){
 return `<div class="tags topicBudgets" role="group" aria-label="常用时长">
  ${[10,15,20,30].map(n=>`<button type="button" class="tab${n===minutes?' on':''}" aria-pressed="${n===minutes}" data-do="budget:${n}">${n} 分钟</button>`).join('')}
 </div>`
}
function refreshTopicForm(input){
 if(input?.id==='tm'){
  $$('.topicBudgets button').forEach(b=>{
   const on=b.dataset.do==='budget:'+input.value
   b.classList.toggle('on',on)
   b.setAttribute('aria-pressed',on)
  })
 }
 if(!input?.closest('.topicEditor'))return
 if(input.id==='tgoals'){
  const priority=$('#tpriority'),old=priority.value
  priority.innerHTML=priorityOptions(formGoals(),old)
  $('#priorityHint').textContent=old&&!priority.value?'原优先目标已移除，将改为自动安排。':'不指定时，根据训练重点和实际表现自动安排。'
 }
 if($('#topicErrors').dataset.checked)validateTopic()
}
document.addEventListener('input',e=>refreshTopicForm(e.target))
document.addEventListener('focusout',e=>{
 if(e.target.closest('.topicEditor')&&$('#topicErrors')?.dataset.checked)validateTopic()
})
function viewPlan(id) {
  d.previewTopicId = topic(id).state === '待开始' ? id : null
  save()
  go('today', '', true)
}

function activate(t) {
  const previous = current()
  if (previous && previous !== t) previous.state = '已暂停'
  if (t.state === '待开始') {
    const days = duration(t)
    t.start = today
    t.end = iso(days - 1)
  }
  if (t.end < today) t.end = today
  t.state = '进行中'
  d.previewTopicId = null
}

function confirmSwitch(t, action) {
  const label = t.state === '待开始' ? '切换并开始' : '确认切换'
  modal('切换训练专题', `
    <p>切换到「${esc(t.name)}」后，「${esc(current().name)}」将暂停。已收藏的语块继续按期复习。</p>
    <div class="actions">${B('close', '取消')}${B(action, label, 'primary')}</div>`)
}

function planFromReport(id,encoded=''){
 const source=topic(id)
 if(!source?.report)return
 let goal
 try{goal=decodeURIComponent(encoded)}catch{goal=encoded}
 if(!source.goals.includes(goal))goal=''
 editing=false
 draft={
  ...topicConfig(source),id:uid(),fromReport:id,
  name:source.name.replace(/ · 下一阶段$/,'')+' · 下一阶段',
  priority:goal||source.priority||'',
  focus:goal?'在新情境中练习「'+goal+'」':source.focus,
  start:today,end:iso(13),state:'待开始',base:[],guided:true
 }
 topicForm()
}
function concludingTransfer(t){
 if(t.state!=='进行中'||t.end!==today)return
 return d.records.findLast(r=>r.topic===t.id&&r.date===today&&r.key==='transfer'&&!r.incomplete&&!r.feedbackState)
}
function reviewTopic(){
 if(!validateTopic(true))return
 const list=formGoals()
 const priority=V('tpriority')
 draft={...draft,name:V('tname'),bio:V('tbio'),focus:V('tfocus'),goals:list,
  priority:list.includes(priority)?priority:'',minutes:+V('tm'),end:V('tend')}
 if(!editing)draft.level=V('tlevel')||d.level
 const changes=editing?topicDifferences(topicConfig(topic(draft.id)),draft):[]
 if(editing&&!changes.length){
  $('#topicErrors').textContent='尚未修改专题。可调整上面的设置，或取消返回。'
  return
 }
 const conclude=editing&&concludingTransfer(draft)
 const status=conclude?'今天的迁移已完成，将直接用于总结。确认后专题结束并生成报告。':draft.state==='已暂停'?'恢复专题后按新计划训练。':draft.state==='待开始'?'专题仍待开始，首练时启用新计划。':'只重排剩余任务，已完成的训练不重做。'
 const note=editing?status+'历史记录保留当时的目标、难度和表现。':'创建后将返回「今日训练」，专题为「待开始」。点击「开始训练」开启首练。'
 const preview=editing?adjustedTopic(topic(draft.id),draft):draft
 const content=editing?changeList(changes,true):
  `<div class="topicContext"><small>个人背景</small><p>${esc(draft.bio)}</p></div>
   <div class="topicContext"><small>训练重点</small><p>${esc(draft.focus)}</p></div>`
 modal(editing?'核对调整影响':'确认训练安排',`
  <div class="topicReview stack tight">
   <h3>${esc(draft.name)}</h3>
   <div class="summary">
    <b>每天 ${draft.minutes} 分钟 · 共 ${duration(draft)} 天</b>
    <p>${duration(draft)>7?'每 7 天迁移评估 · ':''}${draft.end} 总结评估</p>
   </div>
   ${content}
   <div class="topicContext"><small>沟通目标</small><div class="tags">${list.map(g=>chip(g,'gray')).join('')}</div></div>
   <p class="green">${esc(priorityLabel(preview))}</p>
   <p class="small">${note}</p>
  </div>
  <div class="topicFormFoot"><div class="actions">
   ${B('close','取消','quiet')}${B('topicForm','返回修改')}
   ${B('saveTopic',conclude?'确认结束并查看报告':editing?'确认重排':'确认创建','primary')}
  </div></div>`)
 dialog.scrollTop=0
}
function saveTopic(){
 if(!draft||!dialog.open||!$('.topicReview'))return
 filters.topic='我的专题'
 if(editing){
  const t=topic(draft.id)
  Object.assign(t,adjustedTopic(t,draft))
  const conclusion=concludingTransfer(t)
  if(conclusion){
   t.report=true
   t.state='已完成'
   t.conclusion=conclusion.id
   save()
   go('report',t.id,true)
  }else{
   if(t.state==='进行中')viewPlan(t.id)
   else{save();go('topic','',true)}
   toast(t.state==='进行中'?'已重排后续训练':'已保存专题调整','success')
  }
 }else{
  d.level=draft.level
  d.topics.unshift(draft)
  viewPlan(draft.id)
  toast('专题已创建','success')
 }
 draft=null
}

Object.assign(handlers,{
 detail:id=>go('detail',id),report:id=>go('report',id),
 goal:i=>{let t=topic(param),g=t.goals[i];modal(g,logs(d.records.filter(r=>r.topic===t.id&&r.title===g)))},
 create:()=>{
  dismissTopicHint()
  modal('新建训练专题', `<div class="stack tight">
   ${field('need','描述近期的英语沟通需求','','area')}
   ${B('suggest','生成专题建议','primary')}
   <h3>或从常见场景开始</h3>
   <div>${templates.map(([name, ,focus],i)=>line('suggest:'+i,'topic','',name,focus)).join('')}</div>
  </div>`)
 },
 suggest:i=>{
 let need=V('need');if(i===undefined&&!valid())return
 let a=i!==undefined?templates[i]:/面试/.test(need)?templates[0]:/周会/.test(need)?templates[1]:/旅行/.test(need)?templates[2]:/客户/.test(need)?templates[3]:[need.slice(0,26),['描述背景','表达观点','回应追问'],need]
 editing=false;draft={id:uid(),name:i===undefined?need.slice(0,28):a[0],goals:[...a[1]],focus:a[2],minutes:d.minutes,bio:d.bio,start:today,end:iso(13),state:'待开始',guided:true,base:[]};topicForm()
 },
 editTopic:id=>{
  const t=topic(id)
  editing=true
  draft={...t,...topicConfig(t)}
  topicForm()
 },
 budget:n=>{
  const input=$('#tm')
  input.value=n
  refreshTopicForm(input)
 },
 topicForm,reviewTopic,saveTopic,viewPlan,planFromReport,
 state:(id,state)=>{
  const t = topic(id)
  if (state === '进行中') {
   if (current() && current() !== t) return confirmSwitch(t, 'switchTopic:'+id)
   activate(t)
  } else {
   t.state = state
  }
  commit(state === '进行中' ? '已恢复训练' : '专题已暂停，语块复习继续')
 },
 switchTopic:id=>{activate(topic(id));commit('已切换训练专题')},
 archive:id=>modal('归档专题',`<p>停止此专题的新练习和评估，保留历史、已有报告和语块复习计划。未完成的专题不会生成报告。</p><div class="actions">${B('close','取消')+B('doArchive:'+id,'确认归档','warn')}</div>`),
 doArchive:id=>{
  topic(id).state = '已归档'
  if (d.previewTopicId === id) d.previewTopicId = null
  filters.topic = '我的专题'
  save()
  go('topic', '', true)
  toast('已移入归档','success')
 }
})
