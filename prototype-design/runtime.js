// 使用同组的两个本地账号演示访问范围。仅测试入口生成样本，不改动现有账号。
const isRuntime=()=>d.example?.kind==='runtime'
function runtimeAccount(account){
 const pair=uid(),number=db.all.filter(x=>x.example?.kind==='runtime'&&x.example.role==='甲').length+1
 const other=seed(true)
 for(const [user,role] of [[account,'甲'],[other,'乙']]){
  user.example={kind:'runtime',pair,role,date:sampleDate(14)}
  user.name=(role==='甲'?'林枫':'陈晓')+' · 示例'+role+(number===1?'':' '+number)
  user.onboarded=true
 }
 account.bio='负责支付服务的后端工程师，正在准备英文面试。'
 account.level='中高级'
 other.bio='准备在旅行中用英语办理酒店入住。'
 other.level='中级'
 other.voice='英式英语'
 other.minutes=10
 const saved={sample:true,reason:'自然结束',goal:true}
 const travel={...temporaryBrief('酒店入住','提前寄存行李',2),...saved,id:uid(),date:sampleDate(12)}
 turnsOf(travel)
 other.records.push(travel)
 // 一份可正常访问的报告，一份只缺报告、已有完整总结对话的专题。
 for(const [index,start,end] of [[1,1,7],[0,8,14]]){
  const goal=goals[index]
  const t={id:pair+(index?'-report':'-pending'),name:index?'英文面试 · 讲述项目经历':'英文面试 · 自我介绍',
   state:'已完成',start:sampleDate(start),end:sampleDate(end),minutes:20,bio:account.bio,
   goals:[goal],base:[goal],focus:index?'说清项目难点和结果':'介绍经历与当前职责',report:!!index,
   runtimeReportPending:!index}
  account.topics.push(t)
  const common={...saved,topic:t.id,title:goal,planSnapshot:topicConfig(t)}
  const base={...common,key:'base',kind:'口语基线',id:uid(),scene:situations[index],date:t.start,mins:8}
  const endCall={...common,key:'transfer',kind:'总结评估',id:index?pair+'-session':uid(),date:t.end,mins:10,
   final:true,scene:index?situations[4]:transferCases[0][1],targets:[],evidence:[]}
  turnsOf(base)
  turnsOf(endCall)
  if(index){
   endCall.comparison={outcome:'有进步',baselineTurn:1,turn:3,dimensions:[
    '这次说明处置过程时没有明显停顿。','交代了困难、解决方式和结果。','两次都用过去时描述项目。','能自然说明一次配置问题。','新增了描述发现的表达。','解释了自己的处理方式及其结果。']}
   const w=newWord(samples[1])
   Object.assign(w,{added:sampleDate(7),source:'项目经历 · 我的发言',origin:endCall.id,sourceTurn:1,sourceSentence:1,original:'We ran into a configuration issue.'})
   account.words.push(w)
  }else{
   endCall.comparison={outcome:'有进步',baselineTurn:1,turn:1,dimensions:[
    '两次都能直接开始介绍。','把入行时间和当前工作连在一起。','时间表达准确。','交流方式适合初次见面。','使用了更多具体工作动词。','补充了当前的职责。']}
  }
  account.records.push(base,endCall)
 }
 db.all.push(account,other)
 handlers.switchUser(db.all.length-2)
 go('runtime')
}

function runtimeBar(){
 return `<div class="exampleBar spread"><b>示例${d.example.role} · ${d.example.quota?'生成已暂停':'已登录'}</b>
  ${B('runtimeHub','账号与运行状态'+I('right'),'link')}</div>`
}
function runtimeSwap(){
 const index=db.all.findIndex(x=>x.example?.pair===d.example.pair&&x!==d)
 if(index<0)return toast('找不到配对账号，请重新进入示例。')
 handlers.switchUser(index)
 go('runtime')
}
const runtimeIcons={
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 offline:'M3 3l18 18M2 8a16 16 0 0 1 4-2M10 5a16 16 0 0 1 12 3M5 12a11 11 0 0 1 5-2M15 10a11 11 0 0 1 4 2M8 16a6 6 0 0 1 8 0M12 20h.01',
 profile:'M8 7a4 4 0 1 1 8 0a4 4 0 1 1-8 0M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2z',
 headphones:'M3 16v-4a9 9 0 0 1 18 0v4M3 13h4v7H5a2 2 0 0 1-2-2zM21 13h-4v7h2a2 2 0 0 0 2-2z'
}
Object.assign(icons,runtimeIcons)
pages.runtime=()=>{
 const mine=d.example.role==='甲'
 const source=`<div class="run-access">
  <div class="row"><span class="avatar">${esc(d.name[0])}</span><span class="od-field od-fill"><b>${esc(d.name)}</b><small>已登录 · 本地示例${d.example.role}</small></span>
  ${B('runtimeSwap','切换到示例'+(mine?'乙':'甲'),'soft')}</div>
  <div class="summary stack tight">
   <b>示例甲的访问链接</b>
   <div class="run-links">${B('runtimeOpen:record',I('chat')+'训练记录')+B('runtimeOpen:report',I('graph')+'报告')+B('runtimeOpen:audio',I('play')+'回放')}</div>
   <small>切换账号后可再次打开同一组链接，核对访问权限。</small>
  </div></div>`
 const cases=mine?line('runtimeCase:today','calendar','','今日训练','计划加载失败，保留已完成的训练')+
  line('runtimeCard','chat','','情境说明卡','生成超时后核对场景与目标')+
  line('runtimeAnalysis','wave','','对话反馈',d.example.feedback&&!record(d.example.feedback)?.feedbackState?'已重试 · 查看这次反馈':'保留作答，仅重试分析')+
  line('runtimeReport','graph','','专题报告',topic(d.example.pair+'-pending')?.report?'已重试 · 查看生成的报告':'总结完成后，单独重试报告生成')+
  line('runtimeOpen:replay','headphones','','回放不可用','查看已保存的转写和结论'):''
 const service=mine?`<details class="run-services" ${d.example.quota?'open':''}><summary>其他服务异常</summary>
  ${line('runtimeCase:quota','pause','amber','生成额度用完',d.example.quota?'模拟服务恢复':'已有内容仍可查阅')+
    line('runtimeCase:provider','offline','amber','服务暂不可用','返回或重新生成缺失内容')+
    line('runtimeCase:blocked','lock','amber','情境内容被拦截','停止展示与播放，更换情境再练')}</details>`:''
 return `<div class="stack"><div class="pageTitle"><h1>账号与运行状态</h1>${B('examples','切换示例','link')}</div>
  <div class="two run-grid">
   ${panel('账号与访问',source+'<div>'+line('runtimeCase:login','profile','','登录示例账号','从未登录状态进入今日训练')+
    line('nav:settings','settings','','个人设置','保存背景、偏好或语音，可模拟保存失败')+'</div>')}
   ${mine?panel('失败与恢复','<div>'+cases+service+'</div>'):panel('我的训练','<p class="small">在这里可以回顾自己的训练，或切换回示例甲，继续体验失败与恢复。</p>'+logs(d.records))}
  </div><small>本地状态演示使用预设记录和浏览器朗读，不涉及真实身份验证或跨设备同步。</small></div>`
}

// 链接仅携带目标类型。先按当前空间核验归属，再取出记录或尝试播放。
function runtimeOpen(kind){
 if(!isRuntime())return
 if(d.example.role!=='甲')return go('runtimeDenied',kind)
 const id=d.example.pair+'-session'
 if(kind==='report')return handlers.report(d.example.pair+'-report')
 const r=record(id)
 if(!r)return go('runtimeDenied',kind)
 if(kind==='record')return handlers.feedback(id)
 if(kind==='replay'){
  locateTurn(id,1)
  return showPlaybackIssue(r.turns[1],true)
 }
 modal('第 1 轮 · 我的发言',`<div class="stack tight"><small>${md(r.date)} · ${esc(r.title)}</small>
   <p class="summary english" lang="en">${esc(r.turns[1].text)}</p>
   <small>本地示例使用浏览器朗读。</small></div>
   <div class="actions">${B('locateTurn:'+id+':1','查看原话')+B('play:'+id+':1',I('play')+'朗读示例','primary')}</div>`)
}
pages.runtimeDenied=()=>{
 const object={record:'这条训练记录',report:'这份专题报告',audio:'这段录音'}[param]||'此内容'
 return runtimeMessage('lock','无权查看',`${esc(d.name)} 已登录。只有内容所属的账号才可以${param==='audio'?'播放':'查看'}${object}。`,
  B('nav:today','返回我的训练','primary')+B('runtimeSwap','切换示例账号'),'',false)
}

function runtimeMessage(icon,title,body,actions,extra='',pending=false){
 return `<section class="panel stack run-message"><span class="ico ${pending?'run-wait':'amber'}">${I(icon)}</span>
  <div role="${pending?'status':'alert'}"><h1>${title}</h1><p class="muted">${body}</p></div>
  ${extra}<div class="tags">${actions}</div></section>`
}
const runtimeCases={
 today:['正在编排今日任务','今日训练加载失败','已完成的训练都在记录里。重新加载会接着安排剩余任务。','重新加载'],
 card:['正在生成情境说明卡','未能生成情境说明卡','等待时间过长。已保留场景和目标，尚未开始对话。','重试生成'],
 provider:['正在生成情境说明卡','服务暂不可用','场景与沟通目标已保留。你可以稍后重试，已有进度不会改变。','重试生成'],
 report:['正在生成专题报告','专题报告生成失败','总结评估和训练记录已保存。只需重新生成报告，无须再做评估。','重试生成报告']
}
function runtimeCard(){
 const c=d.example.card||{}
 modal('临时对话',`<div class="stack tight">
  ${field('scene','对话场景',c.scene||'英文面试 · 介绍项目经历','area')+field('aim','沟通目标',c.aim||'说明我的职责和解决的难题')+
  select('length','预计对话时长',['2 分钟','5 分钟','8 分钟'],c.length||'5 分钟')}
  <small>首次生成将模拟超时，可在原场景重试。</small></div>
  <div class="actions">${B('close','取消')+B('runtimePrepare','查看情境','primary')}</div>`)
}
function runtimePrepare(){
 if(!valid())return
 d.example.card={scene:V('scene'),aim:V('aim'),length:V('length')}
 save()
 runtimeCase('card')
}

// 同一画面至多一个在途操作。离开画面或切换账号后不执行旧操作的跳转。
let runtimeAttempt
function waitForRuntime(kind,next){
 const ticket=runtimeAttempt={owner:d,kind}
 render()
 const mounted=$('.run-message')
 setTimeout(()=>{
  if(runtimeAttempt!==ticket)return
  runtimeAttempt=null
  if(d===ticket.owner&&mounted?.isConnected)next()
  else if(d===ticket.owner&&$('.run-message'))render()
 },1100)
}
function runtimeCase(kind){
 if(kind==='quota'){d.example.quota=true;save()}
 if(['card','provider'].includes(kind)&&runtimePaused())return
 if(view==='runtimeStep'&&param===kind){closeDialog();render()}
 else go('runtimeStep',kind)
 if(runtimeCases[kind])waitForRuntime(kind,render)
}
function runtimePaused(){
 if(!isRuntime()||!d.example.quota)return false
 if(view!=='runtimeStep'||param!=='quota')go('runtimeStep','quota')
 return true
}
function runtimeProgress(kind){
 return runtimeAttempt?.owner===d&&runtimeAttempt.kind===kind
}
function runtimeReport(){
 const t=topic(d.example.pair+'-pending')
 if(t.runtimeReportPending&&runtimePaused())return
 handlers.report(t.id)
 if(t.runtimeReportPending)waitForRuntime('report',render)
}
function runtimeReportView(t){
 const r=d.records.find(x=>x.topic===t.id&&x.final)
 return runtimeFailure('report',line('feedback:'+r.id,'wave','',r.title,md(r.date)+' · 总结评估已完成'))
}
function runtimeFailure(kind,extra=''){
 const [loading,title,body,cta]=runtimeCases[kind]
 const pending=runtimeProgress(kind)
 const other=kind==='card'?B('runtimeCard','修改情境'):kind==='today'?B('records','查看已保存记录'):B('back','返回')
 return runtimeMessage(pending?'repeat':'offline',pending?loading:title,pending?'可以先返回，已保存的内容会保留。':body,
  pending?B('back','返回'):B('runtimeRetry:'+kind,cta,'primary')+other,extra,pending)
}
function runtimeRetry(kind){
 if(kind!=='today'&&runtimePaused())return
 const t=kind==='report'?topic(param):null
 waitForRuntime(kind,()=>{
  if(kind==='today')return go('today','',true)
  if(t){
   t.report=true
   delete t.runtimeReportPending
   save()
   render()
   scrollTo(0,0)
   return
  }
  const c=kind==='card'?d.example.card:{scene:'英文面试',aim:'介绍项目经历',length:'5 分钟'}
  // 说明卡准备好后，返回键直接回到原入口。
  back()
  startBrief(temporaryBrief(c.scene,c.aim,parseInt(c.length)))
 })
}
pages.runtimeStep=()=>{
 if(param==='login'){
  const busy=runtimeProgress('login')
  return `<div class="run-login stack"><div class="run-brand row">${logo}SpeakFlow</div>
   <div class="panel run-message stack" role="status">
    <span class="ico ${busy?'run-wait':''}">${I(busy?'repeat':'profile')}</span>
    <h1>${busy?'正在载入个人空间':'尚未登录'}</h1>
    <p class="muted">${busy?'正在读取个人设置和已保存的训练进度。':'登录后可以接着练习，查看自己的记录与专题报告。'}</p>
    <div class="stack tight">${busy?'':B('runtimeLogin','登录示例账号'+d.example.role,'primary')}
     ${B('back','退出登录演示','quiet')}</div>
    <small>使用本地示例体验登录状态，无需输入账号或密码。</small></div></div>`
 }
 if(param==='quota'){
  if(!d.example.quota)return runtimeMessage('check','服务已恢复','未完成的任务仍在原处。请回到原入口，手动重试需要的步骤。',B('back','返回','primary')+B('nav:today','今日训练'))
  return runtimeMessage('pause','新内容生成已暂停','当前服务额度已用完。已有笔记和记录可以照常查看，未完成的任务仍会保留。',
   B('nav:book','查看笔记','primary')+B('records','训练记录')+B('runtimeRestore','模拟服务恢复','link'))
 }
 if(param==='blocked')return runtimeMessage('lock','请更换情境','这次内容未通过安全检查，已停止展示和播放。此前的有效记录仍然保留。',B('runtimeNewScene','更换情境','primary')+B('back','返回'))
 const c=param==='card'?d.example.card:param==='provider'?{scene:'英文面试',aim:'介绍项目经历',length:'5 分钟'}:null
 const extra=c?`<div class="summary"><small>临时对话 · ${esc(c.length)}</small><h3>${esc(c.scene)}</h3><p>${esc(c.aim)}</p></div>`:''
 return runtimeFailure(param,extra)
}
function runtimeAnalysis(){
 if(runtimePaused())return
 const previous=record(d.example.feedback)
 if(previous)return handlers.feedback(previous.id)
 const r={...temporaryBrief('面试自我介绍','介绍我的工作经历',5),id:uid(),date:today,
  reason:'自然结束',sample:true,pending:true,goal:false,incomplete:true,feedbackState:'failed'}
 turnsOf(r)
 d.records.push(r)
 d.example.feedback=r.id
 handlers.feedback(r.id)
 runAnalysis(r,true)
}
function showPlaybackIssue(turn,sample=false){
 // 回放失败不抹去已有转写，也不把朗读冒充为原录音。
 if(dialog.open)return toast('回放不可用，当前输入已保留。请稍后再试。')
 const text=turn.text?`<div class="summary"><small>保存的转写</small><p class="english" lang="en">${esc(turn.text)}</p></div>`:''
 const message=sample?'暂时无法朗读这段示例。可查看原话，或重试浏览器朗读。':'暂时无法读取或播放本机录音。请在录音的设备和原浏览器中重试。'
 modal('回放不可用',`<div class="stack tight" role="alert"><p>${message}</p>${text}
  <small>回放失败不改变已有的评价和练习进度。</small></div>
  <div class="actions">${B('close','返回记录')+B('runtimeRetryAudio',sample?'重试朗读':'重试回放','primary')}</div>`)
 const owner=d
 dialog.querySelector('[data-do="runtimeRetryAudio"]').onclick=()=>{
  closeDialog()
  if(d===owner)playClip(turn)
 }
}
Object.assign(handlers,{
 runtimeHub:()=>go('runtime'),runtimeOpen,runtimeSwap,runtimeCase,runtimeRetry,runtimeAnalysis,
 runtimeCard,runtimePrepare,runtimeReport,
 runtimeLogin:()=>waitForRuntime('login',()=>go('today','',true)),
 runtimeRestore:()=>{delete d.example.quota;save();render()},
 runtimeNewScene:()=>{back();handlers.temp()}
})

// 复用设置表单。失败后留在原表单，只有保存成功才更新个人空间。
const settingFields={
 bio:{title:'个人背景',action:'saveBio',message:'个人背景已更新',
  form:()=>field('nickname','显示名称',d.name)+field('bio','经历与需求',d.bio,'area',false)+
   select('level','整体英语水平',['未自评','初级','初中级','中级','中高级','高级'],d.level),
  read:()=>({name:V('nickname'),bio:V('bio'),level:V('level')})},
 pref:{title:'训练偏好',action:'savePref',message:'默认时长已保存',
  form:()=>field('tm','每天可用分钟数',d.minutes,'number')+
   budgetOptions(d.minutes),
  read:()=>({minutes:+V('tm')})},
 voice:{title:'语音设置',action:'saveVoice',message:'语音设置已更新',
  form:()=>select('voice','英语口音',['美式英语','英式英语'],d.voice)+select('speed','朗读语速',['较慢','正常','较快'],d.speed),
  read:()=>({voice:V('voice'),speed:V('speed')})}
}
function editSetting(key){
 const s=settingFields[key]
 modal(s.title,`<div class="stack tight" id="settingForm">${s.form()}
  ${isRuntime()?B(s.action+':fail','模拟保存失败','quiet run-simulate'):''}
  <div id="settingNotice" aria-live="polite"></div></div>
 <div class="actions">${B('close','取消')+B(s.action,'保存','primary')}</div>`)
}
function saveSetting(key,simulation){
 const form=$('#settingForm')
 if(!form||form.ariaBusy==='true'||!valid())return
 const s=settingFields[key],owner=d,next=s.read()
 if(key==='pref'&&(!Number.isInteger(next.minutes)||next.minutes<1||next.minutes>1440))return error($('#tm'),'请填写 1 至 1440 的整数')
 const message=$('#settingNotice'),submit=$('dialog .primary')
 const lock=busy=>{
  form.ariaBusy=String(busy)
  $$('dialog input,dialog select,dialog textarea,.dialogBody button:not([data-do="close"])').forEach(b=>b.disabled=busy)
 }
 function complete(){
  if(!form.isConnected||!dialog.open||owner!==d)return
  const previous=Object.fromEntries(Object.keys(next).map(k=>[k,d[k]]))
  if(simulation!=='fail'){
   Object.assign(d,next)
   if(save()){
    closeDialog()
    render()
    return toast(s.message,'success')
   }
   Object.assign(d,previous)
  }
  lock(false)
  submit.textContent='重试保存'
  message.innerHTML=`<div class="run-error" role="alert"><b>保存失败</b>
   <p>${simulation==='fail'?'这次修改未能保存。':'浏览器无法写入本机存储，请检查存储权限和可用空间。'}已保留填写的内容，可以修改后重试。</p></div>`
  message.scrollIntoView({block:'nearest'})
  submit.focus({preventScroll:true})
 }
 if(!isRuntime())return complete()
 lock(true)
 message.innerHTML='<div class="row green small" role="status"><span class="run-wait">'+I('repeat')+'</span>正在保存…</div>'
 setTimeout(complete,950)
}
