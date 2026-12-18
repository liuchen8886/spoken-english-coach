// 口答原型只播放预设台词，录音、判定与排期变化均用于展示界面。
;(function(){
let p
const labels=['流畅使用','困难使用','使用错误','未能调取','本次未观察到']
const distinct=w=>new Set(w.tries.map(t=>t.n)).size
const alternatives=[
 ['I designed the payment API.','I maintained the database for our team.'],
 ['We had a configuration issue during deployment.','A permissions issue delayed the migration.'],
 ['Reducing latency was especially hard.','Keeping the data consistent was difficult for us.'],
 ['We discovered a configuration error.','We found that the cache had expired.']
]
// 每组分别用于无提示复习、换题和重新强化。作答前只显示中文题干。
const scenes=[
 [
  ['向新同事说明团队分工，你承担了监控服务的工作。','I was responsible for monitoring the service.','I monitored the service.','I was responsible to monitoring the service.'],
  ['在团队复盘时讲清自己的工作，你在发布前测试了系统。','I was responsible for testing the system before release.','I tested the system before release.','I was responsible to testing the system.'],
  ['向客户说明上线后由你收集反馈。','I was responsible for collecting feedback after launch.','I collected feedback after launch.','I was responsible to collecting feedback.']
 ],
 [
  ['向主管说明升级时为何停工，原因是网络出现了故障。','We ran into a network problem during the upgrade.','A network failure interrupted the upgrade.','We ran a problem into the network.'],
  ['在站会上解释导入为何变慢，原因是数据格式有问题。','We ran into a formatting problem during the import.','A formatting issue slowed down the import.','We ran a problem into the format.'],
  ['告诉测试同事，登录故障导致你们没能按时开会。','We ran into a login problem and joined the meeting late.','We were late because we could not log in.','We ran a login problem into.']
 ],
 [
  ['回顾项目，说明保障支付安全有多难。','One of the biggest challenges was keeping payments secure.','Keeping payments secure was especially hard.','One of the biggest challenge was payment security.'],
  ['向经理说明，团队当时最难处理的事情之一是控制成本。','One of the biggest challenges was controlling costs.','Controlling costs was particularly difficult.','One of the biggest challenge was controlling costs.'],
  ['客户问起跨国协作的难点，请强调时差带来的困扰。','One of the biggest challenges was working across time zones.','Time zones made collaboration especially hard.','One of the biggest challenge was working across time zones.']
 ],
 [
  ['向团队汇报排查的结论，日志里的时间有误。','It turned out that the timestamps were wrong.','We found errors in the timestamps.','It turned that the timestamps were wrong.'],
  ['解释调查结果，原来是服务器磁盘满了。','It turned out that the disk was full.','We discovered the disk was full.','It turned that the disk was full.'],
  ['向用户说明核查后的发现，订单已经退款。','It turned out that the order had already been refunded.','We verified that the order had been refunded.','It turned that the order had already been refunded.']
 ]
]
function scene(w,n,review,repeat){
 const i=samples.findIndex(a=>a[0]===w.en)
 if(i<0){
  const role=['在工作交流中','在一次面试中','和新同事沟通时','在项目总结会上'][n%4]
  return [role+'，请用英语表达「'+w.zh+'」。',w.ex]
 }
 if(!review&&!repeat&&n<2){
  const a=samples[i]
  const example=n?a[7]:a[3]
  const errorExample=example.replace('responsible for','responsible to').replace('ran into','ran on')
   .replace('biggest challenges','biggest challenge').replace('turned out','turned')
  return [a[5+n],example,alternatives[i][n],errorExample]
 }
 const count=w.history.filter(h=>h.formal).length
 const slot=review?count:repeat?n+count:n
 return scenes[i][slot%scenes[i].length]
}
window.reviewExample=w=>scene(w,0,true,false)
window.practiceDates=w=>{
 const t=topic(w.topic)
 const day=t&&delta(w.due,t.start)+1
 return `<div class="reviewDates"><div class="datePrimary">
  <span class="ico">${I('calendar')}</span>
  <div><b>下次正式复习</b><small>${intervals[w.gap||0]} 天档</small></div>
  <div class="dateValue"><time datetime="${w.due}">${md(w.due)}</time>
   <small>${day>0&&day<=14?'第 '+day+' 天':w.due.slice(0,4)+'年 · 星期'+weekday(w.due)}</small></div>
 </div></div>`
}
function progress(w){
 const count=distinct(w),used=w.tries.some(t=>t.correct)
 if(w.due)return `<div class="practiceTrack"><b>针对性强化</b><p>新题在看参考前用对即可完成。原定 ${md(w.due)} 的复习照常进行。</p></div>`
 const note=p.retry&&!p.graded?'本题已看过参考。重试会保存，仍算同一道题。':
 count>=2&&!used?'还差一次在新情境中看参考前用对。':
 count===1&&used?'再换一个情境作答，即可安排首次复习。':
 '至少两道不同情境题，其中一道在看参考前用对。'
 return `<div class="practiceTrack">
  <div class="spread"><b>首次强化</b><small>已尝试 ${w.tries.length} 次</small></div>
  <div class="practiceSteps">
   <span class="${count>=2?'met':''}">${count>=2?I('check'):''}不同情境 <b>${Math.min(2,count)} / 2</b></span>
   <span class="${used?'met':''}">${used?I('check'):''}参考前用对 <b>${+used} / 1</b></span>
  </div><p>${note}</p></div>`
}
window.startPractice=task=>{
 const id=task.words[0],w=word(id)
 const review=task.kind==='无提示复习',repeat=task.kind==='重新强化'
 if(!w)return
 if(!w.stage){w.stage=1;save()}
 p={id,kind:task.kind,n:distinct(w),review,repeat}
 if(review&&d.pendingAnswer?.id===id)Object.assign(p,d.pendingAnswer,{failed:true})
 go('practice',id)
}
function recordingControls(w){
 if(p.failed)return `<div class="answer"><b role="alert">分析超时，回答已保存</b>
   <p>复习日期未变。无需重录，重新分析这次回答就好。</p>
   ${B('listenAnswer',I('play')+'回听已交回答 · 示例','link')}</div>
   ${B('submitAnswer','重试分析','primary')}`
 if(p.answer)return `<div class="actions">${B('listenAnswer',I('play')+'试听录音','link')+B('redoAnswer',I('repeat')+'重新录音','quiet')}</div>
  <small>试听使用示例朗读。提交后才能查看参考。</small>
  ${B('submitAnswer','提交回答','primary')}`
 const hasVariants=samples.some(a=>a[0]===w.en)
 const mic=p.recording?'停止录音':'开始录音'
 return `<div class="bars ${p.recording?'live':''}" aria-hidden="true">${Array.from({length:19},(_,i)=>'<i style="height:'+(14+Math.sin(4*i)*10+10)+'px;animation-delay:-'+i*.17+'s"></i>').join('')}</div>
  ${B('demoMic',I(p.recording?'pause':'mic'),'recButton'+(p.recording?' recording':''),mic)}
  <small>${p.recording?'模拟录音中 · 点击停止':'点击开始模拟录音，使用预设回答'}</small>
  <div class="practicePresets">
   ${B('sampleAnswer:0','使用示例作答','link')}
   <details><summary>其他作答示例</summary><div class="tags">
    ${p.review?B('sampleAnswer:1','吃力后用对','btn'):''}
    ${hasVariants?B('sampleAnswer:2','结构用错','btn')+B('sampleAnswer:4','换种说法','btn'):''}
    ${B('sampleAnswer:3','明确想不起','btn')}
   </div></details>
  </div>`
}
pages.practice=()=>{
 if(param.startsWith('done:')){
  const id=param.slice(5)
  return practiceFeedback(record(id),p?.graded===id)
 }
 const w=word(param)
 if(!w||p?.id!==param)return empty('请从今日训练继续。',B('nav:today','今日训练','primary'))
 const [question]=p.scene||scene(w,p.n,p.review,p.repeat)
 return `<div class="brief stack practicePage">
  <div class="pageTitle"><h1>${p.kind}</h1>${chip(p.review?'单条口答':(p.retry?'同题重试':'情境 '+(p.n+1)),'gray')}</div>
  <section class="panel"><div class="practiceMain">
   <small>请用英语口头作答</small><h2>${esc(question)}</h2>
   ${p.review?'':'<div><small>目标语块</small><p class="big green english" lang="en">'+esc(w.en)+'</p></div>'}
   ${recordingControls(w)}
  </div></section>
  ${p.review?'':progress(w)}
  ${B('nav:today',p.failed?'返回今日训练':'稍后继续','quiet')}
 </div>`
}
function sampleAnswer(value){
 const w=word(p.id)
 p.scene=scene(w,p.n,p.review,p.repeat)
 const [,correct,other,wrong]=p.scene
 const grade=+value
 const text=[correct,'Um… let me think… '+correct,wrong,'I can’t remember how to say that.',other][grade]
 p.answer={grade,text}
 p.recording=false
 render()
}
function demoMic(){
 if(p.recording)return sampleAnswer(0)
 p.recording=true
 render()
 $('button.recButton').focus({preventScroll:true})
}
function redoAnswer(){
 stopAudio()
 p.answer=null
 p.recording=false
 render()
 $('button.recButton').focus({preventScroll:true})
}

function submitAnswer(){
 if(!p.answer||p.graded)return
 stopAudio()
 if(p.review&&d.example==='analysisFail'&&!d.handledWordError){
  d.handledWordError=true
  d.pendingAnswer={id:p.id,scene:p.scene,answer:p.answer}
  p.failed=true
  save()
  render()
  return
 }
 const w=word(p.id),before=w.level
 const [question,reference]=p.scene
 const {text,grade}=p.answer
 const r={id:uid(),topic:current()?.id||'',day:current()?d.day:0,date:today,
  words:[w.id],kind:p.kind,title:w.en,mins:2,seconds:grade===1?11:7,
  question,answer:text,reference,formal:p.review&&grade!==4}
 const evidence=[
  ['用 responsible for 加动名词说清了自己承担的工作。','说明职责时，动名词前的搭配是 responsible for。'],
  ['用 ran into 交代意外的障碍，后面换成了具体问题，结构和用途都合适。','表示遇到问题时，ran into 要连用，再接具体问题。'],
  ['用 one of the biggest challenges 突出了多项挑战中的一项。','one of 后面表示多个挑战，challenges 需要用复数。'],
  ['用 It turned out that 引出核查后的发现，后面的从句交代了结论。','turned 后遗漏了 out。补全短语后再接表示发现的从句。']
 ][samples.findIndex(a=>a[0]===w.en)]
 const reason=[
  evidence?.[0]||'这句话完整表达了题意，目标结构用得自然、准确。',
  '先明确说需要想一想，停顿后独立用对了目标表达。',
  evidence?.[1]||'目标表达的结构有误。请对照下方参考。',
  '回答中明确说想不起该怎么表达。',
  '换了合适的说法，意思讲清楚了。这次无法判断能否调取目标表达。'
 ]
 r.note=reason[grade]
 if(p.review){
  r.result=labels[grade]
  if(r.formal){
   const last=w.history.findLast(h=>h.formal)
   w.level=Math.max(2,w.level)
   if(!grade&&last?.result===labels[0]&&last.date!==today)w.level=Math.max(3,w.level)
   w.gap=grade===0?Math.min(intervals.length-1,w.gap+1):grade===1?Math.max(0,w.gap-1):0
   w.due=iso(intervals[w.gap])
   if(grade===2||grade===3){
    w.stage=1
    w.tries=[]
   }
  }
  if(d.pendingAnswer?.id===w.id)delete d.pendingAnswer
 }else{
  r.result=grade===4?'使用其他表达':grade?labels[grade]:p.retry?'参考后用对':'参考前用对'
  if(p.retry)r.note+=' 本题已看过参考，仍算同一道题，不能计为独立用对。'
  w.tries.push({n:p.n,correct:!p.retry&&grade===0})
  const reached=p.repeat?w.tries.at(-1).correct:distinct(w)>=2&&w.tries.some(t=>t.correct)
  if(reached){
   w.stage=2
   if(!p.repeat){
    w.level=1
    w.gap=0
    w.due=iso(1)
   }
  }
 }
 w.history.push({record:r.id,date:r.date,result:r.result,before,level:w.level,stage:w.stage,
  gap:w.gap,due:w.due,note:r.note,formal:r.formal})
 d.records.push(r)
 p.graded=r.id
 param='done:'+r.id
 save()
 render()
 scrollTo(0,0)
}
function nextQuestion(retry){
 if(remainingMinutes()<2)return toast('今天的剩余时间不足，已保留本次进度。')
 const {id,n,repeat,kind}=p
 stopAudio()
 p={id,kind,n:retry?n:n+1,repeat,retry}
 param=id
 render()
 scrollTo(0,0)
}
function decision(w,r,h){
 const home=B('nav:today','返回今日训练','primary')
 const active=r.kind!=='无提示复习'&&w.stage===1
 if(active){
  const left=remainingMinutes()
  return `<div class="practiceDecision stack tight">${progress(w)}
   <small>${left<2?'今天剩余时间不足。已保留进度，下次接着练。':Number.isFinite(left)?'每次口答预留 2 分钟，今天还剩 '+left+' 分钟。':'本次强化只计入个人语块历史。'}</small>
   <div class="tags practiceActions">${left<2?home:B('variant','下一情境'+I('arrow'),'primary')+B('sameQuestion','同题重试')+B('nav:today','稍后继续','link')}</div>
  </div>`
 }
 const next=schedule().find(task=>!task.done)
 const another=next?.words&&next.key!==w.id&&!practiceBlocked(word(next.key))
 const retry=w.stage===1&&r.kind==='无提示复习'&&w.due>today&&!practiceBlocked(w)
 const primary=retry?B('train:'+w.id,'重新强化'+I('arrow'),'primary'):
  another?B('train:'+next.key,(next.kind==='无提示复习'?'下一条复习':'下一条强化')+I('arrow'),'primary'):''
 return `<div class="practiceDecision stack tight">
  ${h?.due?practiceDates({...h,topic:r.topic}):''}
  <div class="tags practiceActions">${primary?primary+B('nav:today','返回今日训练','link'):home}</div>
 </div>`
}
function practiceFeedback(r,live=false){
 const w=word(r?.words?.[0])
 if(!r||!w)return empty('暂时无法打开练习记录。',B('back','返回','soft'))
 const h=w.history.find(item=>item.record===r.id)
 const review=r.kind==='无提示复习'
 const good=['流畅使用','参考前用对','独立用对'].includes(r.result)
 const formal=h?.formal??r.formal??(review&&labels.slice(0,4).includes(r.result))
 const reached=!review&&h?.stage===2
 let note=review?(formal?'正式复习 1 次':'未抵扣复习，原日期不变'):reached?
  r.kind==='首次强化'?'首次强化达标，次日开始复习':'重新强化达标，复习日期不变':'本次仅计强化，不计正式复习'
 if(review&&h?.stage===1&&formal)note+=' · 需要重新强化'
 const rank=h?.before!=null&&h.before!==h.level?levels[h.before]+' → '+levels[h.level]:levels[h?.level]
 const details=`<div class="practiceResult">
  <div class="tags">${chip(note,reached||formal?'':'gray')}</div>
  <p>${esc(r.note||h?.note||'查看本次回答并对照参考表达。')}</p>
  ${rank?'<dl><div><dt>训练阶段</dt><dd>'+esc(stages[h.stage]||'—')+'</dd></div><div><dt>掌握程度</dt><dd>'+esc(rank)+'</dd></div></dl>':''}
 </div>`
 const dates=h?.due?practiceDates({...h,topic:r.topic}):'<small>本次练习后尚未安排首次复习。</small>'
 const response=`<div class="stack tight">
   <p>${esc(r.question)}</p>
   <div class="answer mine"><b>我的回答</b><p class="english" lang="en">${esc(r.answer)}</p>
    ${B('replayAnswer:'+r.id,I('play')+'回听回答 · 示例','link')}</div>
   <div class="answer"><b>参考表达</b><p class="english" lang="en">${esc(r.reference)}</p>
    ${B('readReference:'+r.id,I('play')+'朗读示例','link')}</div>
   <small>本原型以示例朗读演示回听。</small>
  </div>`
 return `<div class="brief stack practiceReview">
  <div class="pageTitle"><h1>${esc(r.kind)}${live?'反馈':'回顾'}</h1><small>${esc(r.date)}</small></div>
  ${panel('<span class="english" lang="en">'+esc(w.en)+'</span>',details+(live?decision(w,r,h):dates)+response,chip(r.result,good?'':'amber'))}
  ${line('word:'+w.id,'book','','查看语块详情','来源、表现和当前复习安排')}
 </div>`
}
pages.practiceRecord=()=>practiceFeedback(record(param))
Object.assign(handlers,{
 demoMic,sampleAnswer,redoAnswer,submitAnswer,
 listenAnswer:()=>speak(p.answer.text),
 replayAnswer:id=>speak(record(id).answer),
 readReference:id=>speak(record(id).reference),
 variant:()=>nextQuestion(false),
 sameQuestion:()=>nextQuestion(true)
})
})()
