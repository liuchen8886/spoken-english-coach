// MVP 交互稿。进展与报告读取同一套演示记录，已结束专题展示总结时保留的示例快照。
;(() => {
const dimensions = ['流畅性','连贯性','准确性','自然度','丰富度','沟通效果']
const time = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0')
const durationLabel = seconds => {
  const mins = Math.floor(seconds / 60), sec = seconds % 60
  return [mins ? mins+' 分' : '', sec || !mins ? sec+' 秒' : ''].filter(Boolean).join(' ')
}
const dateLabel = r => (r.day ? '第 '+r.day+' 天 · ' : '')+md(r.date)
const recordButton = (r,text='查看记录') => B(recordLink(r),text+I('right'),'link')
const testCall = r => ['迁移评估','总结评估'].includes(r.kind)
const completed = t => t?.state==='已完成'

function reportData(t) {
  const log = t.recordIds ? t.recordIds.map(id=>record(id)).filter(Boolean) : d.records.filter(r=>r.topic===t.id)
  const words = (t.summaryWords || d.words).filter(w=>w.topic===t.id || log.some(r=>r.id===w.origin))
  const talks = log.filter(r=>!r.words)
  const drills = log.filter(r=>['首次强化','重新强化'].includes(r.kind))
  const singles = log.filter(r=>r.kind==='无提示复习' && !r.failed &&
    (r.formal ?? ['流畅使用','困难使用','使用错误','未能调取'].includes(r.result)))
  const credits = talks.filter(r=>r.credit)
  const reviews = log.filter(r=>credits.includes(r)||singles.includes(r))
  const days = [...new Set(log.map(r=>r.date))]
  const seconds = log.reduce((sum,r)=>sum+(r.seconds||0),0)
  return {log,words,talks,drills,singles,credits,reviews,days,seconds}
}
function logs(rows) {
  return '<div>'+([...rows].reverse().map(r=>{
    const detail = [md(r.date),r.kind,durationLabel(r.seconds||0)]
    if(r.failed)detail.push('待生成反馈')
    else if(r.incomplete)detail.push('技术中断')
    else if(r.credit)detail.push('抵扣 1 次复习')
    else if(r.words && r.result)detail.push(r.result)
    return line(recordLink(r),r.words?'book':'wave',r.words?'blue':'',r.title,detail.join(' · '))
  }).join('')||empty('还没有相关记录，完成训练后可在这里回顾。'))+'</div>'
}
function fold(id,label,body) {
  return '<details class="report-fold" data-fold="'+esc(id)+'"><summary>'+label+I('right')+'</summary><div class="stack tight report-body">'+body+'</div></details>'
}
function metricCells(x){
  return {
    days:['训练天数',x.days.length,x.log],
    seconds:['实际时长',time(x.seconds),x.log],
    calls:['对话场次',x.talks.length,x.talks],
    drills:['强化造句',x.drills.length,x.drills],
    reviews:['正式复习',x.reviews.length,x.reviews],
    added:['新增语块',x.words.length,x.words]
  }
}
function metricSheet(id,key,index) {
  const t=topic(id)
  if(!t)return denied()
  const x=reportData(t)
  const [name,count,rows]=key==='level' ? [levels[index],undefined,x.words.filter(w=>w.level===+index)] : metricCells(x)[key]
  let body
  if(key==='level'||key==='added'){
    body=rows.map(w=>line('word:'+w.id,'book','blue',w.en,md(w.added)+' 收藏 · '+levels[w.level])).join('')
  }else if(key==='reviews'){
    body=[...rows].reverse().map(r=>{
      const w=x.words.find(item=>item.id===r.creditId)
      return line(recordLink(r),r.credit?'wave':'book',r.credit?'':'blue',w?.en||r.title,
        md(r.date)+' · '+(r.credit?'迁移抵扣':r.kind)+(r.result?' · '+r.result:''))
    }).join('')
  }else if(key==='days'){
    body=[...x.days].reverse().map(date=>{
      const entries=rows.filter(r=>r.date===date)
      return '<section class="report-event"><h3>'+dateLabel(entries[0])+'</h3>'+logs(entries)+'</section>'
    }).join('')
  }else{
    const note=key==='seconds' ? '<p class="small">共 '+durationLabel(x.seconds)+'。按对话和已提交的口答时长统计，不含回听和等待生成的时间。</p>' : ''
    body=note+logs(rows)
  }
  modal(name+' · '+(count??rows.length),body||empty('本专题暂无相关记录。'))
}
function summary(t,x,targets,report=false) {
  const metrics=Object.entries(metricCells(x)).map(([key,[name,value]])=>
    B('reportMetric:'+t.id+':'+key,'<b>'+value+'</b><small>'+name+I('right')+'</small>',
      'od-stat report-stat',name+' '+(key==='seconds'?durationLabel(x.seconds):value)+'，查看明细')
  ).join('')
  const summaryText=['有进步','未改善','尚未评估','证据不足'].map(status=>{
    const n=targets.filter(t=>t.status===status).length
    return n?n+' 项'+status:''
  }).filter(Boolean).join('，')
  const final=x.talks.findLast(r=>r.kind==='总结评估'&&!r.incomplete&&!r.needsRetry)
  const start=esc(t.start),end=esc(t.end)
  const banner=report?'<div class="reportTakeaway"><span>'+summaryText+'</span>'+(final?recordButton(final,'查看总结反馈'):'')+'</div>':''
  const action=completed(t)&&!report?B('report:'+t.id,'查看专题报告'+I('right'),'soft'):chip(t.state)
  return panel(esc(t.name),banner+
    '<div class="report-dates small"><span>'+start+' 至 '+end+'</span><span>计划 14 天 · 每天 '+t.minutes+' 分钟 · 共 '+t.minutes*14+' 分钟</span></div>'+
    '<div class="stats divide metric-grid">'+metrics+'</div>'+
    '<small>时长按分、秒显示。正式复习包括 '+x.singles.length+' 次单条复习和 '+x.credits.length+' 次迁移抵扣。</small>',action)
}

// 两段相同目标的回答并排呈现。缺少依据时仍能查看已保留的片段。
function goalPair(title,x) {
  const history=x.talks.filter(r=>r.title===title)
  const base=history.find(r=>r.kind==='口语基线'&&!r.failed&&!r.incomplete&&r.goal!=null&&!r.turns.some(t=>t.missing))
  const transfers=history.filter(testCall), test=transfers.at(-1)
  const comparison=test?voiceComparison(test):{}
  const earlier=transfers.slice(0,-1)
  const quotes=[base,test].map((r,i)=>{
    if(!r)return null
    const turns=r.turns||[]
    // 首练样本的第一轮只是一句普通问话，选用后面介绍项目的完整回答。
    const preferred=i?comparison.quote:comparison.baseQuote??3
    const index=turns[preferred]?.speaker==='me'?preferred:turns.findIndex(y=>y.speaker==='me')
    const turn=turns[index]
    return {r,index,turn,usable:!!(turn?.text&&!turn.missing)}
  })
  let status='尚未评估',message='还没有这项目标的迁移记录。'
  if(test){
    status='证据不足'
    if(!quotes[0]?.usable)message='缺少可比的口语基线，暂时无法判断变化。'
    else if(!quotes[1]?.usable)message='第 '+test.day+' 天'+(title==='解释技术方案'?'解释方案取舍':'迁移评估')+'的回答缺少录音，暂时无法判断变化。'
    else if(test.failed||test.incomplete)message='本次迁移没有完整的评价，已保留可查的片段。'
    else {status=comparison.outcome||status;message=comparison.note||''}
  }
  return {title,status,message,quotes,comparison,earlier}
}
const goalChip = status => chip(status,status==='有进步'?'':status==='未改善'?'amber':'gray')
function quotePanel(item,caption) {
  if(!item)return ''
  const {r,index,turn,usable}=item
  const n=(r.turns||[]).slice(0,index+1).filter(x=>x.speaker==='me').length
  const play=usable?B('play:'+r.id+':'+index,I('play')+'回听示例','link',caption+' · 回听示例'):'<small>录音不可用</small>'
  const locate=turn?B('locateTurn:'+r.id+':'+index,'第 '+n+' 轮原话'+I('right'),'link'):''
  return `<article class="answer">
    <div class="spread tags"><b>${caption}</b><small>${dateLabel(r)}</small></div>
    <small>${esc(r.scene||r.kind)}</small>
    <p class="english" lang="en">${esc(turn?.text||'暂无可核对的转写')}</p>
    <div class="report-actions"><div class="tags">${play}${locate}</div>${recordButton(r)}</div>
  </article>`
}
function targetDetails(t,item,i) {
  const {title,status,message,quotes,comparison,earlier}=item
  const pair=quotes.map((q,i)=>quotePanel(q,i?'迁移表现':'口语基线')).join('')
  const rows=['有进步','未改善'].includes(status)&&comparison.dimensions?
    '<div>'+dimensions.map((name,i)=>'<div class="rate"><b>'+name+'</b><span>'+esc(comparison.dimensions[i])+'</span></div>').join('')+'</div>':''
  return fold(t.id+'-goal-'+i,'<b>'+esc(title)+'</b>'+goalChip(status),
    (message?'<p class="small">'+esc(message)+'</p>':'')+
    (pair?'<div class="report-pair">'+pair+'</div>':'')+
    rows+(earlier.length?'<div class="tags">'+earlier.map(r=>recordButton(r,'第 '+r.day+' 天 · 查看迁移反馈')).join('')+'</div>':''))
}
function goalsPanel(t,targets) {
  const n=targets.filter(item=>['有进步','未改善'].includes(item.status)).length
  return panel('沟通目标对照',
    '<p class="small">展开目标，对照口语基线和最近一次迁移。回听使用示例语音。</p><div>'+
     targets.map((item,i)=>targetDetails(t,item,i)).join('')+'</div>',chip('可对照 '+n+' / '+targets.length))
}
function distribution(t,words){
  if(!words.length)return empty('从对话反馈收藏表达后，可以在这里查看掌握程度。')
  return '<div>'+levels.map((label,i)=>{
    const count=words.filter(w=>w.level===i).length
    const body=`<span>${label}</span><span class="bar"><i style="width:${count/words.length*100}%"></i></span><b>${count}</b>${count?I('right'):''}`
    return count?B('reportMetric:'+t.id+':level:'+i,body,'progress-level',label+' '+count+' 条，查看语块'):
        '<div class="progress-level zero">'+body+'</div>'
  }).join('')+'</div>'
}
function wordFold(t,w,x) {
  const rows=x.reviews.filter(r=>r.words?.includes(w.id)||r.creditId===w.id)
  const singles=rows.filter(r=>!r.credit)
  const credit=rows.length-singles.length
  const proof=x.talks.filter(r=>testCall(r)&&w.history.some(h=>h.record===r.id))
  const original=record(w.origin)
  const label=`<span class="report-word-title"><b class="english" lang="en">${esc(w.en)}</b>
    <small>${w.uses||0} 次使用 · ${w.sessions||0} 场独立使用 · ${rows.length} 次正式复习</small></span>
    ${chip(levels[w.level],w.level>=3?'':'gray')}`
  const links=proof.map(r=>{
    const event=w.history.find(h=>h.record===r.id)
    const note=event.note?.replace(/。$/,'')
    return line('reportProof:'+r.id+':'+w.id,'wave','',dateLabel(r)+' · '+r.kind,
      [event.result,event.formal?'抵扣 1 次':'未抵扣',!event.formal&&note,event.due?'当时排期 '+md(event.due):''].filter(Boolean).join(' · '))
  }).join('')
  return fold(t.id+'-word-'+w.id,label,`<div class="stack tight">
    <p class="small">${w.due?'下次复习 '+md(w.due)+' · '+intervals[w.gap]+' 天档':'完成首次强化后安排复习'} · 本专题迁移抵扣 ${credit} 次</p>
    ${singles.length?'<div class="tags"><small>单条复习</small>'+singles.map(r=>recordButton(r,'第 '+r.day+' 天')).join('')+'</div>':''}
    ${links?'<div>'+links+'</div>':''}
    <div class="spread tags">${original?recordButton(original,'查看收藏来源'):''}${B('word:'+w.id,'语块详情'+I('right'),'link')}</div>
  </div>`)
}
function suggestions(targets,words){
  const actions=[]
  for(const x of targets){
    if(x.status==='有进步')continue
    const description=x.status==='尚未评估'?'换个新情境，独立完成一次回答。':
      x.status==='证据不足'?(!x.quotes[0]?.usable?'下一轮先完成这个目标的口语基线，再做迁移评估。':
        !x.quotes[1]?.usable?'下次练习时先检查麦克风，留下一段完整回答。':'下次尝试在相同的沟通要求下完成一次新情境对话。'):
      x.title==='回答临时追问'?'说完自己的选择，再补充一条具体的理由。':'根据原话再练一次，重点说明原因和结果。'
    const source=x.quotes[1]?.r||x.quotes[0]?.r
    actions.push('<article class="report-event"><h3>'+esc(x.title)+'</h3><p>'+description+'</p>'+
      (source?recordButton(source,'查看依据'):'')+'</article>')
  }
  const weak=words.filter(w=>w.stage!==2 || w.level<3)
  const practice=weak.length?'<h3>优先强化</h3>'+weak.map(w=>line('word:'+w.id,'book','blue',w.en,stages[w.stage]+' · '+levels[w.level])).join(''):''
  return panel('下一步建议','<div>'+(actions.join('')||'<p>换一个项目，试着沿用这次清晰的讲述顺序。</p>')+practice+'</div>',
    !todayTopic()?B('create','新建专题'+I('right'),'link'):'')
}
function dayFolds(t,x){
  return [...x.days].reverse().map(date=>{
    const rows=x.log.filter(r=>r.date===date)
    const calls=x.talks.filter(r=>r.date===date).length
    const drills=x.drills.filter(r=>r.date===date).length
    const reviews=x.reviews.filter(r=>r.date===date).length
    const label=`<span><b>${dateLabel(rows[0])}</b><small>${calls} 场对话 · ${drills} 次强化 · ${reviews} 次正式复习</small></span>
      ${chip(durationLabel(rows.reduce((s,r)=>s+(r.seconds||0),0)),'gray')}`
    return fold(t.id+'-'+date,label,logs(rows))
  }).join('')||empty('还没有训练记录。')
}
function reportFailure(t,x){
  const final=x.talks.findLast(r=>r.kind==='总结评估'&&!r.incomplete&&!r.needsRetry)
  return `<section class="panel stack run-message">
    <span class="ico amber">${I('repeat')}</span>
    <div role="alert"><h1>专题报告生成失败</h1><p class="muted">总结评估和训练记录已保存。请重新生成报告，无需再做评估。</p></div>
    ${final?line('feedback:'+final.id,'wave','',final.title,md(final.date)+' · 总结评估已完成'):''}
    <div class="tags">${B('retryReport','重试生成报告','primary')+B('back','返回')}</div>
  </section>`
}
function retryReport(){
  const target=$('[data-do="retryReport"]')
  if(!target || target.disabled)return
  target.disabled=true
  target.textContent='正在生成报告…'
  setTimeout(()=>{
    if(!target.isConnected)return
    d.reportFailed=false
    save()
    render()
    toast('专题报告已生成','success')
  },650)
}
pages.report=()=>{
  const t=topic(param)
  if(!t)return empty('当前账号无法查看这份报告。',B('nav:graph','查看学习进展','soft'))
  const x=reportData(t)
  if(d.reportFailed&&completed(t))return reportFailure(t,x)
  const targets=t.goals.map(g=>goalPair(g,x))
  const words=x.words.map(w=>wordFold(t,w,x)).join('')||empty('本专题还没有收藏语块。')
  return `<div class="stack report-page">
    <div class="pageTitle"><h1>${completed(t)?'专题训练报告':'阶段进展'}</h1>${B('jumpSuggestions','下一步建议'+I('right'),'soft')}</div>
    ${summary(t,x,targets,true)}
    ${goalsPanel(t,targets)}
    ${panel('语块变化与自然使用','<p class="small">以下为总结时的记录。同一场迁移中多次独立使用同一语块，只计一场。</p><div>'+words+'</div>',chip(x.words.length+' 条'))}
    <div class="two">${panel('掌握程度分布',distribution(t,x.words))}<div id="reportNext" tabindex="-1">${suggestions(targets,x.words)}</div></div>
    ${panel('训练记录','<div>'+dayFolds(t,x)+'</div>',chip(x.log.length+' 条','gray'))}
  </div>`
}
pages.records=()=>{
  const t=topic(param)
  const rows=t?reportData(t).log:d.records
  return `<div class="stack records-page"><div class="pageTitle"><h1>训练记录</h1></div>
    ${panel(esc(t?.name||'全部练习'),logs(rows),chip(rows.length+' 条','gray'))}</div>`
}
pages.graph=()=>{
  const t=todayTopic()||d.topics.at(-1)
  const past=d.topics.filter(item=>completed(item)&&item!==t)
  const reports=past.length?panel('历史专题报告','<div>'+[...past].reverse().map(item=>line('report:'+item.id,'topic','',item.name,item.start+' 至 '+item.end)).join('')+'</div>'):''
  let overview=''
  if(!t||t.state==='待开始'){
    const link=t?B('nav:today','去今日训练','soft'):B('create',I('plus')+'新建专题','soft')
    overview=panel(t?esc(t.name):'本专题进展',empty(t?'完成首练后，在这里回顾表现和语块。':'创建专题并完成第一次训练，就能回听自己的回答。',link),t?chip(t.state,'amber'):'')
  }else{
    const x=reportData(t)
    const targets=t.goals.map(g=>goalPair(g,x))
    overview=summary(t,x,targets)+goalsPanel(t,targets)+
      '<div class="two">'+panel('掌握程度分布',distribution(t,x.words),chip(x.words.length+' 条','gray'))+
      panel('最近训练',logs(x.log.slice(-3)),B('records:'+t.id,'本专题记录'+I('right'),'link'))+'</div>'
  }
  return `<div class="stack progress-page">
    <div class="toolbar"><span class="small">${t?'本专题进展':'训练与回顾'}</span>${B('records','全部记录'+I('right'),'link')}</div>
    ${overview}${reports}
  </div>`
}

// 个人空间只切换本浏览器内的预设身份。退出后隐藏导航和所有训练内容。
function accountRows(query=''){
  const matches=db.all.map((a,i)=>({a,i})).reverse().filter(({a})=>
    [a.name,a.previewLabel].join(' ').toLowerCase().includes(query.toLowerCase()))
  if(!matches.length)return empty('没有找到对应账号，试试其他名称。')
  const group=example=>{
    const rows=matches.filter(({a})=>!!a.previewLabel===example)
    if(!rows.length)return ''
    const title=example?'示例账号':'本地账号'
    return '<section class="account-list"><h3>'+title+'</h3>'+rows.map(({a,i})=>
      line('switchAccount:'+i,example?'layers':'settings',example?'blue':'',a.name,
        a.previewLabel||title+' '+(i+1),i===db.user?chip('当前'):I('right'))).join('')+'</section>'
  }
  return group(false)+group(true)
}
function account(){
  const search=db.all.length>=6?'<input type="search" id="accountSearch" aria-label="搜索账号或示例名称" placeholder="搜索账号或示例名称">':''
  modal(db.user<0?'选择登录账号':'切换账号',`<div class="stack tight">
    <div class="tags spread"><small>仅限当前浏览器体验</small>${B('addUser',I('plus')+'新建账号','soft')}</div>
    ${search}<div id="accountRows">${accountRows()}</div></div>`)
  $('#accountSearch')?.addEventListener('input',()=>$('#accountRows').innerHTML=accountRows(V('accountSearch')))
}
function makeUser(){
  if(!valid())return
  const name=V('username')
  if(db.all.some(a=>a.name===name))return error($('#username'),'请换用不同的名称')
  db.all.push({...seed(),name})
  switchUser(db.all.length-1)
}
function denied(type){
  const action={audio:'播放这段录音',records:'查看这条训练记录',report:'查看这份专题报告'}[type]||'查看该内容'
  modal('无权查看',`<div class="stack tight" role="alert">
    <p>当前登录的是${esc(d.name)}。只有内容所属的账号才可以${action}。</p>
    <p class="small">请切换到原账号后重新打开。</p></div>
    <div class="actions">${B('close','返回')+B('account','切换账号','primary')}</div>`)
}
function accessExample(){
  if(d.example!=='denied')return ''
  return panel('已切换到账号乙',`<p class="small">尝试从旧入口访问账号甲的内容。</p>
    <div class="tags">${B('denied:records','打开记录')+B('denied:report','查看报告')+B('denied:audio','播放录音')}</div>`,chip('访问示例','gray'))
}
function editProfile(){
  modal('个人背景',`<div class="stack tight">
    ${field('nickname','显示名称',d.name)}
    ${field('role','岗位',d.role,'text',false)}
    ${field('bio','相关经历',d.bio,'area',false)}
    <small>背景信息用于新建专题，已开始的训练计划保持不变。</small>
  </div><div class="actions">${B('close','取消')+B('saveProfile','保存','primary')}</div>`)
}
function editSpeed(){
  modal('语音设置',`<div class="stack tight">
    ${select('speed','示例朗读语速',['慢速','正常','快速'],d.speed)}
    <small>仅调整示例朗读，面试难度保持不变。</small>
  </div><div class="actions">${B('close','取消')+B('saveSpeed','保存','primary')}</div>`)
}
function saveSettings(data){
  if(!valid())return
  if(data.name&&db.all.some(a=>a!==d&&a.name===data.name))return error($('#nickname'),'请换用不同的名称')
  const prev={...d}
  Object.assign(d,data)
  if(!save()){
    Object.assign(d,prev)
    return toast('保存失败，请检查浏览器存储权限后重试。')
  }
  stopAudio()
  closeDialog()
  render()
  toast('设置已保存','success')
}
function previewSpeed(){
  const el=$('[data-do="testVoice"]')
  const reset=()=>{el.innerHTML=I('play')+'试听语音';el.ariaPressed='false'}
  if(el.ariaPressed==='true'){ stopAudio();reset();return }
  el.innerHTML=I('pause')+'停止试听'
  el.ariaPressed='true'
  speak('Welcome back. Are you ready for today’s speaking practice?',reset)
}
pages.login=()=>`<div class="stack run-login">
  <div class="row run-brand">${logo}SpeakFlow</div>
  <section class="panel stack run-message">
    <h1>尚未登录</h1><p class="muted">登录后可继续训练，查看自己的练习记录。</p>
    <div class="stack tight">${B('account','选择账号登录','primary')+B('addUser','新建本地账号','quiet')}</div>
    <small>仅演示登录状态，无需输入密码。</small>
  </section>
</div>`
pages.settings=()=>{
  const edit=(id,name)=>B(id,I('edit')+'修改','link','修改'+name)
  const identity=`<div class="row"><span class="avatar">${esc(d.name[0])}</span>
    <div class="od-field od-fill"><b>${esc(d.name)}</b><small>${d.previewLabel?'示例账号':'本地账号'} · ${esc(d.level)}</small></div></div>
    <p class="small">${persist?'此原型仅在当前浏览器中保存体验记录。':'浏览器存储不可用，记录仅在本次打开期间保留。'}</p>
    <div class="tags">${B('account','切换账号')+B('logout','退出登录','quiet')}</div>`
  const profile=`<p class="details">${esc([d.role,d.bio].filter(Boolean).join('\n')||'补充岗位和相关经历，方便下一次创建面试专题。')}</p>`
  const voice=`<p>示例朗读语速 · ${esc(d.speed)}</p>
    <div class="tags">${B('testVoice',I('play')+'试听语音','soft')}</div>`
  const examples=`<p class="small">按面试训练日查看预设进度，也可以体验中断和恢复。</p>
    <div class="tags">${B('examples',I('layers')+'体验示例','soft')}</div>`
  return `<div class="stack">${accessExample()}<div class="two settings-grid">
    ${panel('个人账号',identity)}
    ${panel('个人背景',profile,edit('profileEdit','个人背景'))}
    ${panel('语音设置',voice,edit('voicePref','语音设置'))}
    ${panel('原型体验',examples)}
  </div></div>`
}
Object.assign(handlers,{
  reportMetric:metricSheet,retryReport,
  reportProof(id,wordId){
    go('feedback',id)
    const el=document.getElementById('transfer-'+wordId)
    if(!el)return
    const details=el.querySelector('details')
    if(details)details.open=true
    el.focus({preventScroll:true})
    el.scrollIntoView({block:'start'})
  },
  jumpSuggestions(){
    const el=$('#reportNext')
    el.focus({preventScroll:true})
    el.scrollIntoView({block:'center'})
  },
  account,denied,
  addUser:()=>modal('新建本地账号',field('username','显示名称')+
    '<div class="actions">'+B('close','取消')+B('makeUser','创建并进入','primary')+'</div>'),
  makeUser,switchAccount:i=>switchUser(+i),
  logout:()=>switchUser(-1),
  profileEdit:editProfile,saveProfile:()=>saveSettings({name:V('nickname'),role:V('role'),bio:V('bio')}),
  voicePref:editSpeed,saveSpeed:()=>saveSettings({speed:V('speed')}),testVoice:previewSpeed
})
})()
