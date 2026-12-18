// MVP 对话画面。预先写好的英文素材、点评和迁移样本，不读取麦克风或评估真实语音。
;(()=>{
const projectGoal='Describe your role, one challenge and how you handled it.'
const panels={
 1:['Project deep dive','Technical interviewer','You’re interviewing for a backend engineering role. You’ve just helped deploy a new payment service.',projectGoal,
    'Could you walk me through a recent project?','Could you say that another way?',
    'Of course. What did you do during the last deployment?','I was responsible for deploying our payment service. We had, um, a problem with the rollout.',
    'What made the rollout difficult?','The hardest part was keeping the service up. Some requests timed out.',
    'How did you resolve the issue?','We found that the timeout setting was wrong. I corrected it and the service recovered.'],
 2:['Working with a partner team','Technical interviewer','Your last project involved moving a billing API to a new platform.',projectGoal,
    'What part of the migration did you handle?','I worked on the billing API with our platform team.',
    'How did you handle the biggest risk?','We tested both versions side by side to avoid duplicate charges.'],
 3:['Introduce yourself','Hiring manager','You’re meeting a hiring manager at the start of a technical interview.','Explain your experience, current responsibilities and next career goal.',
    'Could you tell me a little about yourself?','I’ve been a backend engineer for five years. I work on payments.',
    'Where would you like to grow next?','I’d like to work on bigger projects.'],
 4:['Technical decisions','Engineering manager','Your team redesigned a payment service for the holiday rush.','Explain your design choice, its benefits and one trade-off.',
    'Which design did you choose for the payment service?','We added a message queue to absorb sudden spikes in traffic.',
    'What did that cost you?','Messages sometimes arrived a little later.'],
 5:['Sharing a technical design','Engineering manager','Your team introduced caching for a high-volume product catalog.','Explain your design choice, its benefits and one trade-off.',
    'Why did you decide to cache product data?','Caching reduced the number of database reads.',
    'What was the downside?','Some users could see stale product data for a few seconds.'],
 6:['A last-minute constraint','Technical interviewer','Your team needs to pick a datastore for a new reporting service.','Choose an option under the new constraint and give one reason.',
    'You have one week to launch. Which database would you choose?','I would choose PostgreSQL.',
    'What makes it a good fit for that deadline?','PostgreSQL would still be my choice.'],
 7:['Importing customer data','Technical interviewer','You’re discussing a customer data import with a technical interviewer. The team had to keep the new records consistent.',projectGoal,
    'What did you do during the import?','My role was to validate the imported records. We ran into a configuration issue.',
    'What made the job difficult?','The hardest part was keeping the data consistent.',
    'What did your investigation uncover?','It turned out that the configuration was wrong. I corrected it and the records matched.'],
 8:['Meeting a new team','Hiring manager','You’re applying for a role on a team that builds tools for developers.','Explain your experience, current responsibilities and next career goal.',
    'What would you bring to our team?','I’ve spent five years building backend services. I currently maintain the payment API.',
    'What would you like to do here?','I’d like to make it easier for developers to test their integrations.'],
 9:['Reliable notifications','Engineering manager','Your team sends time-sensitive notifications when customers place orders.','Explain your design choice, its benefits and one trade-off.',
    'How did you design the notification service?','We chose an event queue to keep checkout responsive during busy periods.',
    'What compromise did that involve?','Customers may wait a few seconds for a message, but their orders are never blocked.'],
 10:['A tighter deadline','Technical interviewer','A team is deciding where to store session data for a new application.','Choose an option under the new constraint and give one reason.',
    'The release is tomorrow. What would you use for session data?','I would use Redis.',
    'Why does it fit your schedule?','Redis is the option I would pick.'],
 11:['A delayed release','Technical interviewer','A recent deployment had to be postponed by an hour.',projectGoal,
    'What happened before the release?','I was on call. We ran into a permissions issue.',
    'How did you fix it?','I updated the service account and ran the checks again.'],
 12:['Keeping search fast','Engineering manager','Your team improved the search function for an online store.','Explain your design choice, its benefits and one trade-off.',
    'How did you speed up search?','We built a separate index for product names.',
    'What was the downside?','We had to keep the index in sync with the database.'],
 13:['An unexpected request','Technical interviewer','A partner asks for a new export format shortly before launch.','Choose an option under the new constraint and give one reason.',
    'How would you handle a last-minute export request?','I would add a separate export worker.',
    'Why would you choose that approach?','It would let us deliver the feature without changing the core service.'],
 14:['Service recovery','Staff engineer','You coordinated recovery after a service outage. The interviewer wants to understand how you restored service.',projectGoal,
    'What was your part in the response?','I led the recovery. We ran into a gap in our logs, so I checked the traces.',
    'What happened during rollback?','We ran into a version mismatch. I restored the previous release.',
    'Was the service ready at that point?','Not yet. We ran into an issue with a dependent service, so I brought it back online.',
    'How did you check that everything worked?','We ran into a stale cache problem during testing. After clearing it, we verified that orders went through.']
}
const script=lines=>lines.map((text,i)=>({text,speaker:i%2?'me':'ai'}))
const closing=()=>({speaker:'ai',text:'Thank you for sharing. That’s all for today.'})
const pickDay=r=>Number(r.scriptDay||r.day)
const isTransfer=r=>r.kind==='迁移评估'||r.kind==='总结评估'
const myTurns=r=>r.turns.flatMap((t,i)=>t.speaker==='me'&&!t.missing?[i]:[])
function hasGap(r){return r.turns.some(t=>t.missing)||r.failed||r.incomplete||r.goal==null}
function baseline(r){
 return d.records.find(x=>x.topic===r.topic&&x.title===r.title&&x.kind==='口语基线'&&!hasGap(x)&&myTurns(x).includes(3))
}
window.callFixture=(day,t)=>{
 const info=dayScene(+day),n=pickDay(info),p=panels[n],turns=script(p.slice(4))
 if(n===1){
  turns[3].hint=[0,1]
  turns[5].hint=[2]
  turns[7].hint=[3]
 }
 turns.push(closing())
 return {...info,id:uid(),day:+day,date:dateFor(+day,t),topic:t.id,scene:p[0],
  mins:10,seconds:[0,290,265,235,302,274,219,308,241,269,207,289,310,244,336][n],
  goal:n!==6&&n!==10,reason:'自然结束',turns}
}
const six=['流畅性','连贯性','准确性','自然度','丰富度','沟通效果']
const changes={
 7:['有进步','从分段描述部署故障，到连续交代导入问题的原因和解决过程。','介绍问题时少了首次练习中的犹豫。','先说职责，再讲障碍、原因和结果。','用过去时交代已经解决的问题。','用具体搭配描述配置问题。','加入了描述难点和引出发现的不同句型。','这次把修复动作与数据核对结果连了起来。'],
 8:['有进步','从笼统地说想做更大的项目，到明确指出希望解决的开发者问题。','自我介绍仍然简短、连贯。','把既往经验与应聘方向串在一起。','经历和当前职责的时态清楚。','表达意愿时语气符合面试场景。','具体提到维护接口和集成测试。','求职方向更具体，面试官能了解你的目标。'],
 9:['有进步','从只提到消息延迟，到能说明为什么这样的取舍值得。','解释收益和代价时语速平稳。','这次把延迟与下单体验放在一起解释。','队列与系统响应之间的因果清楚。','用口语化的对比说明影响。','增加描述高峰和响应速度的用词。','说明了用户要等多久，以及为什么能接受这个代价。'],
 10:['未改善','两次都明确给出了选择，但追问时仍缺少一个具体理由。','两次都能直接说出选项。','第二轮重复选项，没有衔接到原因。','回答使用了合适的条件表达。','复述决定的语气自然。','两次回答的内容重复较多。','还需要解释这个选择如何帮助按时发布。'],
 14:['有进步','相比第一次描述部署故障，这次能按顺序讲清排查、回滚和恢复验证。','从说明难点时的犹豫，到连续讲述故障经过。','按照恢复顺序说明问题和对应动作。','能用准确的过去时描述处置过程。','把问题放在实际操作中叙述，容易理解。','描述不同环节的用词更具体，句式仍可变化。','交代个人职责，并说明如何验证服务恢复。']
}
window.voiceComparison=r=>{
 const b=baseline(r),n=pickDay(r),detail=changes[n]
 const baseQuote=3,quote=['shown','wrong','repeated'].includes(r.variant)?3:n===7||n===14?1:3
 const ready=detail&&b?.turns[baseQuote]?.text&&r.turns[quote]?.text&&!hasGap(r)&&!r.variant
 if(!ready){
  const note=!b?'尚无可比的口语基线。本场表现单独记录。':r.turns[quote]?.missing?'本次关键回答缺少录音，暂时无法判断变化。':
   ['shown','wrong','repeated'].includes(r.variant)?'本次示例只核对语块使用，缺少与基线可比的完整回答。':'本场只保留部分证据，暂不判断前后变化。'
  return {outcome:'证据不足',baseQuote,quote,dimensions:[],note}
 }
 if(b.day===2)return {baseQuote,quote,outcome:'有进步',note:'这次在说明职责和处理过程后，还补充了如何确认结果。',dimensions:[
  '两次回答都有自然的停顿。','从列举动作到交代事件的来龙去脉。','过去时使用准确。','在介绍障碍时直接说明背景。','增加了说明排查过程的表达。','对方能更清楚地了解你的贡献和结果。']}
 return {baseQuote,quote,outcome:detail[0],note:detail[1],dimensions:detail.slice(2)}
}

// 一个页面演示两种节奏。手动模式等待点按，完整示例按预设英语回合自动播放。
let session
function scenarioDay(){
 return Number(param)||d.day
}
function exampleOptions(n){
 const choices=[['manual','学习者主动结束'],['timeout','到时结束'],['offline','技术中断'],['failed','反馈生成失败'],['denied','麦克风不可用'],['blocked','对话内容不可用']]
 if(n===7)choices.push(['shown','示范与无机会'],['wrong','使用错误'],['repeated','同场多次使用'])
 else if(n<14)choices.push(['missing','局部录音缺失'])
 return `<details class="voice-examples"><summary>其他示例与异常演示</summary><p class="small">演示不同结束和反馈状态。已完成的示例会保留在本次记录中。</p>
  <div class="tags">${choices.map(([key,label])=>B('example:'+key,label)).join('')}</div></details>`
}
pages.brief=()=>{
 const info=dayScene(scenarioDay()),n=pickDay(info),[name,partner,background,target]=panels[n]
 const hint=info.kind==='口语基线'?'这次有效回答将建立该目标的口语基线。':isTransfer(info)?'换一个新情境，用自己习惯的方式回答。':'根据对方的问题，自由组织回答。'
 return `<div class="brief voice-brief stack">
 <div class="pageTitle spread tags"><h1>${esc(info.title)}</h1>${chip(info.kind)}</div>
 <section class="panel stack english" lang="en">
  <h2>${name}</h2>
  <div class="voice-roles"><div><h3>YOUR ROLE</h3><p>Backend engineer</p></div><div><h3>YOUR PARTNER</h3><p>${partner}</p></div></div>
  <div><h3>SCENARIO</h3><p>${background}</p></div>
  <div class="summary"><h3>YOUR GOAL</h3><p>${target}</p></div>
  <div class="voice-time">${I('clock')}<span>Estimated duration <b>5 min</b></span><span>Time limit <b>8 min</b></span></div>
 </section>
 <div class="voice-context"><p>${hint}</p></div>
 <div class="small">原型使用预设英文对话，无需开麦。开始后可按回合推进，或使用自动播放的示例。</div>
 <div class="voice-actions tags">${B('call:manual',I('mic')+'开始对话','primary')+B('call:sample','使用示例对话')+B('example','直接查看示例反馈'+I('right'),'link')}</div>
 <div role="alert" class="error" id="micError"></div>
 ${exampleOptions(n)}
 </div>`
}
const bars=()=>Array.from({length:17},(_,i)=>`<i style="height:${8+Math.abs(Math.sin(i*2.5))*Math.sin(Math.PI*i/16)*60}px;animation-delay:-${i*.28}s"></i>`).join('')
function clockText(){
 const x=Math.max(0,Math.ceil((session.end-performance.now())/1000))
 return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')
}
pages.call=()=>`<section class="call">
 <div class="spread"><div class="english" lang="en">${session.r.scene}</div><span class="countdown" id="remaining" aria-label="整场剩余时间">${clockText()}</span></div>
 <div class="stack"><h1 lang="en">${panels[pickDay(session.r)][1]}</h1><div class="orb live">${bars()}</div><p aria-live="polite" id="phase">正在连接</p><small>${session.sample?'示例对话 · 双方语音由浏览器朗读':'模拟对话 · 点按推进预设回答'}</small></div>
 <div class="row call-controls">
 <div class="od-cell">${B('mute',I('mic'),'circle','静音')}<small id="muteLabel">静音</small></div>
 ${B('turn','打断并回答','btn')}
 <div class="od-cell">${B('hangup',I('end'),'circle off','结束对话')}<small>结束</small></div>
 </div></section>`
function phase(key){
 const s=session
 s.phase=key
 const labels={ask:'对方正在说话',listen:'正在聆听你的回答',reply:'正在播放示例回答',wait:'正在等待回应',close:'对方正在收尾'}
 const buttons={ask:'打断并回答',listen:'完成回答',reply:'下一轮',wait:'请稍候',close:'完成对话'}
 $('#phase').textContent=s.muted?'已静音，整场计时继续':labels[key]
 $('.orb').classList.toggle('live',!s.muted&&!['wait','listen'].includes(key))
 const btn=$('[data-do="turn"]')
 btn.disabled=s.muted||key==='wait'
 btn.textContent=buttons[key]
}
function queue(s,fn,delay){
 clearTimeout(s.next)
 s.next=setTimeout(()=>{if(session===s&&!s.muted&&view==='call')fn()},delay)
}
function playTurn(){
 const s=session,t=s.r.turns[s.i]
 if(!t)return finish('自然结束')
 const close=s.i===s.r.turns.length-1
 const mine=t.speaker==='me'
 const key=close?'close':mine?s.sample?'reply':'listen':'ask'
 phase(key)
 if(key==='listen'){
  queue(s,()=>{
   phase('ask')
   speak('Would you like a little more time?',()=>{if(session===s)phase('listen')})
  },14000)
 }else speak(t.text,()=>{if(session===s)advance()})
}
function advance(){
 const s=session
 if(!s||s.muted||s.phase==='wait')return
 clearTimeout(s.next)
 stopAudio()
 s.i++
 if(s.i===s.r.turns.length)return finish('自然结束')
 phase('wait')
 queue(s,playTurn,350)
}
function finish(reason){
 const s=session
 if(!s)return
 session=null
 clearInterval(s.tick)
 clearTimeout(s.next)
 stopAudio()
 const r=s.r
 if(reason!=='自然结束'){
  r.reason=reason
  const completed=s.i===r.turns.length-1
  r.turns=r.turns.slice(0,s.i+(r.turns[s.i]?.speaker==='ai'&&s.phase!=='wait'?1:0))
  r.incomplete=reason==='技术中断'
  if(!completed){
   r.goal=r.incomplete||(reason==='学习者主动结束'&&!myTurns(r).includes(3))?null:false
   r.variant='none'
  }
  r.seconds=reason==='到时结束'?480:Math.max(1,Math.round((performance.now()-s.start)/1000))
 }
 finishCall(r)
}
function start(mode){
 const start=performance.now()
 session={sample:mode==='sample',r:callFixture(scenarioDay(),current()),i:0,start,end:start+480000}
 go('call')
 session.tick=setInterval(()=>{
  if(view!=='call'||!session)return
  $('#remaining').textContent=clockText()
  if(performance.now()>=session.end)finish('到时结束')
 },250)
 playTurn()
}
// 独立演示入口只用于切换原型样本。
function preview(option){
 if(option==='blocked'){
  stopAudio()
  return modal('对话已暂停',`<p role="alert">本次回复无法安全使用，已停止播放，不会计入评价。你仍可查看已保存的笔记。</p>
   <div class="actions">${B('nav:book','查看笔记本')+B('nav:today','返回今日训练')+B('close','返回重试','primary')}</div>`)
 }
 if(option==='denied'){
  const el=$('#micError')
  el.textContent='麦克风暂时不可用。请允许浏览器使用麦克风后重新开始，或先体验示例对话。'
  return el.scrollIntoView({block:'center'})
 }
 const r=callFixture(scenarioDay(),current()),n=pickDay(r)
 if(option==='failed')r.failed=true
 if(option==='missing'){
  r.turns.findLast(t=>t.speaker==='me').missing=true
  r.goal=null
 }
 const reason={manual:'学习者主动结束',timeout:'到时结束',offline:'技术中断'}[option]
 if(reason){
  r.reason=reason
  r.incomplete=option==='offline'
  r.goal=r.incomplete?null:false
  r.seconds=option==='timeout'?480:159
  r.turns.splice(-2)
  r.variant='none'
  if(n===7){
   r.variant='partial'
   r.turns=script(['What did you find?','It turned out that the configuration was wrong.','What was the main challenge?'])
  }
 }
 if(option==='shown'){
  r.variant=option
  r.turns=script(['What did you do for this import?','I checked the data for duplicates.',
   'It turned out that the configuration was wrong. Is that right?',
   'Yes, it turned out that the configuration was wrong. I fixed it and the records matched.'])
  r.turns.push(closing())
 }else if(option==='wrong'){
  r.variant=option
  r.turns=script(['What was your part in the investigation?','I checked the import logs.',
   'What did you find?','It turned that the configuration was wrong. I fixed it and the records matched.'])
  r.turns.push(closing())
 }else if(option==='repeated'){
  r.variant=option
  r.turns=script(['What did you find when checking the import?','It turned out that the configuration was wrong.',
   'And what caused the duplicate entries?','It turned out that two import jobs were running. I stopped one and checked the results.'])
  r.turns.push(closing())
 }
 finishCall(r)
}
function jump(selector){
 const node=$(selector)
 node?.focus({preventScroll:true})
 node?.scrollIntoView({block:'start'})
}
Object.assign(handlers,{
 call:start,turn:advance,example:preview,
 hangup:()=>finish('学习者主动结束'),
 mute:()=>{
  const s=session
  s.muted=!s.muted
  clearTimeout(s.next)
  stopAudio()
  const b=$('[data-do="mute"]')
  b.innerHTML=I(s.muted?'mute':'mic')
  b.classList.toggle('muted',s.muted)
  $('#muteLabel').textContent=s.muted?'取消静音':'静音'
  b.setAttribute('aria-label',$('#muteLabel').textContent)
  if(s.muted)phase(s.phase)
  else playTurn()
 },
 play:(id,i)=>{
  const t=record(id)?.turns?.[+i]
  if(t?.text&&!t.missing)speak(t.text)
  else toast('这段原声不可用。')
 },
 jumpAdvice:()=>jump('#voiceAdvice'),
 jumpEvidence:()=>jump('#voiceEvidence'),
 fixCall:id=>retryBrief(id),
 fixAnalysis:id=>retryFeedback(id),
 collectAdvice:(id,n)=>{
  const r=record(id),a=advice(r)[n]
  collectFrom(id,r.turns[a.i].text,a.w,'me',a.example,a.i)
 }
})
window.addEventListener('offline',()=>{if(view==='call')finish('技术中断')})
const listenButton=(r,i)=>r.turns[i]?.missing?chip('原声缺失','amber'):
 B('play:'+r.id+':'+i,I('wave')+'回听示例','link')
function turnLink(r,i){
 const n=r.turns.slice(0,i+1).filter(t=>t.speaker==='ai').length
 return B('locateTurn:'+r.id+':'+i,'第 '+n+' 轮'+(r.turns[i].speaker==='me'?'原话':'提问')+I('right'),'link')
}
function quoteCard(r,i,label){
 if(!r?.turns[i])return ''
 return `<div class="answer"><small>${esc(label)}</small><p class="english" lang="en">${esc(r.turns[i].text)}</p>
  <div class="tags">${turnLink(r,i)+listenButton(r,i)}</div></div>`
}
const examples={
 1:[[3,0,'I was responsible for deploying the payment service.','负责的工作说得很清楚，可以保留这个搭配。'],
    [3,1,'We ran into a problem during the rollout.','说到问题时有一处停顿。把动作和障碍放在一起，更容易一口气讲完。'],
    [5,2,'One of the biggest challenges was keeping the service available.','原句已经说明难点。要强调这是多个挑战之一时，可以这样说。'],
    [7,3,'It turned out that the timeout was misconfigured.','用一个从句直接说出排查结果。']],
 2:[[1,0,'I was responsible for migrating the billing API.','用具体动作交代你的责任。']],
 3:[[1,0,'I’m responsible for maintaining the payment service.','比只介绍工作领域更具体。']],
 4:[[3,2,'One of the biggest challenges was keeping delivery times short.','把延迟和团队面对的挑战联系起来。']],
 5:[[3,1,'We ran into a problem with stale data.','直接概括缓存带来的问题。']],
 6:[[3,0,'I’d choose PostgreSQL because I’m already responsible for maintaining it.','可以把选择和时间限制联系起来。若已有维护经验，就能用这个理由。']],
 7:[[3,2,'One of the biggest challenges was keeping the data consistent.','原话已说明难点。要介绍多个难点时，也可以用这个开头。']],
 8:[[1,0,'I’m responsible for maintaining the payment API.','直接将工作内容和个人职责联系起来。']],
 9:[[3,2,'One of the biggest challenges was avoiding delays at checkout.','明确说明想要避免的代价。']],
 10:[[3,0,'I’d choose Redis because I’m responsible for our existing Redis setup.','只重复了选择。可以用已有经验解释期限紧迫时为什么选它，注意与实际经历相符。']],
 11:[[1,1,'We ran into a permissions issue just before the release.','遇到的困难很具体，再加上时间点，听者更容易理解事情经过。']],
 12:[[3,2,'One of the biggest challenges was keeping the index up to date.','先交代需要解决的难题。']],
 13:[[3,1,'We could run into problems if we changed the core service.','先说风险，再说明如何避开它。']],
 14:[[7,3,'It turned out that the cache was stale.','多次用同一个开头描述问题。最后一次可以换成排查发现。']]
}
function advice(r){
 let rows=examples[pickDay(r)]||[]
 if(r.variant==='wrong')rows=[[3,3,'It turned out that the configuration was wrong.','动词短语漏了 out，后面再接说明发现的从句。']]
 else if(['partial','shown','repeated'].includes(r.variant))rows=[]
 return rows.filter(([i])=>myTurns(r).includes(i)).map(([i,w,example,why])=>({i,w,example,why}))
}
// 预置收藏沿用同一条反馈建议，方便从笔记本回到对应的原话。
window.adviceForSample=(r,index)=>advice(r).find(x=>x.w===index)
function analysisList(r){
 const groups=new Map()
 advice(r).forEach((a,n)=>{
  const {i,w,example,why}=a
  const saved=d.words.find(x=>x.origin===r.id&&x.sourceTurn===i&&x.suggestion===example)
  const link=saved?B('word:'+saved.id,I('check')+'已收藏 · 查看','link savedSuggestion','查看已收藏的 '+saved.en):
   B('collectAdvice:'+r.id+':'+n,I('book')+'收藏表达','link','收藏表达 '+samples[w][0])
  if(!groups.has(i))groups.set(i,[])
  groups.get(i).push(`<div class="summary suggestion">
   <small class="green">建议表达</small><p lang="en" class="english">${esc(example)}</p>
   <p class="small">${esc(why)}</p>
   <div class="spread tags top"><b class="english" lang="en">${esc(samples[w][0])}</b>${link}</div>
  </div>`)
 })
 return Array.from(groups,([i,items])=>`<article class="review">
  <div><div class="spread tags">${turnLink(r,i)+listenButton(r,i)}</div>
  <p class="english" lang="en">${esc(r.turns[i].text)}</p></div>
  ${items.join('')}</article>`).join('')
}
const remarks={
 1:['能说清自己的职责、服务异常和修复结果。','回听第二轮。试着把碰到的障碍直接连在动作之后。','第二轮在说明问题前有一次停顿。','按职责、难点、处理方法和结果展开。','用过去时交代了部署和修复。','职责的表达自然，问题可以说得更直接。','说明难点和发现原因时可变换句式。','面试官能了解你的具体贡献。'],
 2:['回答包括具体分工和避免重复扣费的办法。','再补充测试结果，说明风险是否消除。'],
 3:['用工作年限和业务领域交代了背景。','把希望接手更大的项目换成一个具体目标。'],
 4:['队列设计、流量高峰和代价都讲到了。','说明多长时间的延迟可以接受。'],
 5:['解释了缓存的收益和用户影响。','还可以加一句团队如何减少数据过时的影响。'],
 6:['面对临时变化，直接给出了选择。','第二轮重复了选择，补充这个决定怎样帮助按期发布。','两次都能直接说出选项。','两句之间缺少原因的衔接。','选择的条件表达准确。','回答简洁，符合面试语气。','两轮使用的词义重复。','面试官仍不知道为什么能按时发布。'],
 7:['说明了职责、遇到的问题及核对结果。','介绍难点后也可以补充如何定位配置问题。'],
 8:['将工作经验与岗位目标联结了起来。','可以补充一次开发者工具相关的经历。'],
 9:['把消息延迟与下单体验放在一起解释。','说明哪些通知最需要及时送达。'],
 10:['很快给出了技术选择。','追问时仍在重复选择，补充一个和截止时间有关的理由。'],
 11:['说清了权限异常和重新检查的过程。','补充检查是否通过，给回答一个结尾。'],
 12:['说明了索引的作用与维护代价。','可以量化检索速度的变化。'],
 13:['把单独的导出任务与降低风险联系起来。','说明如何用剩余时间验证新格式。'],
 14:['从诊断、回滚一直讲到恢复验证，过程清楚。','四次说到问题时使用了相同的开头。可以换一种说法引出发现。']
}
function dimensions(rows){
 return '<div>'+rows.map((label,i)=>`<div class="rate"><b>${six[i]}</b><p class="small">${esc(label)}</p></div>`).join('')+'</div>'
}
function overview(r,compare){
 if(r.failed)return ''
 const n=pickDay(r),indices=myTurns(r)
 const lean=hasGap(r)||r.variant
 const short=!indices.length||n===1&&!indices.includes(3)
 if(short)return panel('整体评价','<p>可用片段不足，暂时无法分析本场表现。</p>')
 const [good,improve,...details]=remarks[n]
 let strength=good,priority=improve
 let rows=compare?.dimensions.length?compare.dimensions:details
 if(!rows.length)rows=['回答节奏平稳，短句间有自然停顿。','能接住追问，并补充相关细节。','主要句子的时态与语境一致。','回答直接，符合面试场合。','使用了与具体工作相关的词汇。',good]
 if(lean){
  strength='已保留可回听的回答。'
  priority=hasGap(r)?'部分片段的证据不足，暂不判断整场表现。':'最后一问尚未回答，沟通任务没有完成。'
  rows=[]
  if(['shown','wrong','repeated'].includes(r.variant)){
   strength='能够说明排查发现和修复结果。'
   priority=r.variant==='wrong'?'回听说明发现的那句，注意短语动词的完整结构。':r.variant==='repeated'?'连续两次说明发现时，可以换一个开头。':'尝试用自己的说法引出调查结果。'
   rows=['说明过程时停顿自然。','解释了发现和处理动作。',r.variant==='wrong'?'说明发现的动词短语缺少 out。':'时态使用正确。','简短回答符合面试语气。','有机会换一种说法引出原因。','对方能了解处理结果。']
  }
 }
 const quote=indices.includes(3)&&(![7,14].includes(n)||r.variant)?3:indices[0]
 return panel(compare?.dimensions.length?'整体评价 · 与口语基线对照':'整体评价',`<div class="voice-overview">
  <div class="summary stack tight"><div><h3>${lean?'已保存的表现':'做得好的地方'}</h3><p>${esc(strength)}</p></div>
   <div><h3>${lean&&!rows.length?'待核对':'优先改善'}</h3><p>${esc(priority)}</p></div>
   ${rows.length?'<div class="tags">'+turnLink(r,quote)+listenButton(r,quote)+'</div>':''}
  </div>${rows.length?dimensions(rows):quoteCard(r,quote,'有效片段')}
 </div>`)
}
function transferRows(r){
 if(!isTransfer(r)||r.failed)return []
 const rows=[]
 for(const index of [3,1,2]){
  const w=word('w'+index),h=w?.history.find(x=>x.record===r.id)
  if(!h)continue
  const hit=(count,turns,why)=>rows.push({w,h,count,turns,why})
  if(index===1){
   if(pickDay(r)===14)hit(4,[1,3,5,7],'诊断、回滚、依赖和验证中分别独立用出一次，计 4 次、1 场。尚未到期，不抵扣。')
   else hit(1,[1],'用 ran into a configuration issue 描述意外障碍。结构和用途一致，是独立使用的合理变体。尚未到期。')
  }else if(index===2){
   if(r.variant==='shown')hit(0,[],'本场没有合适的使用机会，原复习安排不变。')
   else if(r.variant==='partial')hit(0,[2],'最后一问尚未回答，缺少本条的使用证据，保留待办。')
   else hit(0,[3],'用 The hardest part was … 同样说明了难点。没有观察到原句型，保留当次待办。')
  }else if(r.variant==='shown')hit(0,[2,3],'面试官先示范，随后复用可以完成沟通，不算独立使用。')
  else if(r.variant==='repeated')hit(2,[1,3],'分别说明设置异常和数据重复的原因。两次独立使用记为一场，最多抵扣一次。')
  else if(r.variant==='wrong')hit(0,[3],'有使用机会，但漏掉了 out。没有自然使用证据，需针对性强化。')
  else hit(1,[r.variant==='partial'?1:5],'面试官没有示范。你用完整的从句独立、自然地说明了排查发现。')
 }
 return rows
}
function transferRow(r,{w,h,count,turns,why}){
 const title=h.result==='本次未观察到'?'gray':count>0?'':'amber'
 const level=h.before===h.level?levels[h.level]+'（保持）':levels[h.before]+' → '+levels[h.level]
 const date=h.due?((h.formal?'下次复习 ':'保留 ')+md(h.due)+(h.due<=r.date?' · 仍待复习':'')+(h.stage===1?' · 针对性强化':'')):'尚未安排复习'
 const quotes=turns.filter(i=>r.turns[i]).map(i=>`<div class="matchQuote">
  <p class="english" lang="en">${esc(r.turns[i].text)}</p>
  <div class="tags">${turnLink(r,i)+listenButton(r,i)}</div></div>`).join('')
 return `<article class="transferRow" id="transfer-${esc(w.id)}" tabindex="-1">
  <div class="spread tags"><h3 class="english" lang="en">${esc(w.en)}</h3>${chip(h.result,title)}</div>
  <div class="transferEffect">
   <b class="${h.formal?'green':''}">${h.formal?'抵扣 1 次正式复习':'未抵扣复习'}</b>
   <span>使用 +${count} 次 · 独立使用 +${count?1:0} 场</span>
  </div>
  <div class="small">${esc(level)}${h.due?' · '+intervals[h.gap]+' 天档':''}<br>${date}</div>
  <div class="transferOutcome">
   ${quotes?`<details class="transferProof">
    <summary>原话与判定理由</summary>
    <div class="stack tight"><p class="small">${esc(why)}</p>${quotes}</div>
   </details>`:`<p class="small">${esc(why)}</p>`}
   ${B('word:'+w.id,'语块历史'+I('right'),'link')}
  </div>
 </article>`
}
function evidence(r,rows,compare){
 if(!compare)return ''
 const b=baseline(r)
 const migration=rows.length?panel('语块迁移 · '+rows.length+' 条',
  '<div>'+rows.map(row=>transferRow(r,row)).join('')+'</div>',chip('抵扣 '+(r.credit||0)+' 次复习',r.credit?'':'gray')):''
 const pair=quoteCard(b,compare.baseQuote,'口语基线 · '+(b?.scene||''))+quoteCard(r,compare.quote,'本次评估 · '+r.scene)
 const comparison=panel('前后回答',`<p>${esc(compare.note)}</p>
  ${pair?'<div class="report-pair">'+pair+'</div>':''}
  ${B('nav:graph','查看学习进展'+I('right'),'link')}`,chip(compare.outcome,compare.outcome==='有进步'?'':'gray'))
 return `<div class="stack" id="voiceEvidence" tabindex="-1">${migration+comparison}</div>`
}
function feedbackContext(r,t){
 const [scene,role,background,goal]=panels[pickDay(r)]
 return `<details class="voice-context-review">
 <summary class="small"><span lang="en">${esc(scene)}</span> · ${esc(t?.level)} · 本场 ${Math.floor(r.seconds/60)} 分 ${r.seconds%60} 秒</summary>
 <div class="answer english" lang="en">
  <b>Backend engineer · ${role}</b>
  <p>${background}</p><p><b>Your goal</b> · ${goal}</p>
  <small>Estimated duration 5 min · Time limit 8 min</small>
 </div>
 </details>`
}
function heading(r,rows,count){
 const t=topic(r.topic)
 const goal=r.failed||r.goal==null?'沟通目标待核实':r.goal?'沟通目标达成':'沟通目标未达成'
 const hasMissing=r.turns.some(x=>x.missing)
 const retry=(r.incomplete||r.needsRetry)&&!r.repaired&&current()===t
 const partial=r.variant==='partial'?'已用出的语块单独判断，缺少证据的语块保留原复习安排。':''
 const status=r.repaired?'已补练缺项，保留本次结束前的有效片段。':r.incomplete?'连接中断，已保留有效片段。'+partial:r.needsRetry?'本场总结没有完成，补练后可查看报告。':
  hasMissing?'部分原声缺失，受影响的判断暂时保留。'+(r.kind==='口语基线'?'这场不建立口语基线。':''):
  record(r.redo)?.credit?'上次已抵扣的复习保留，本场只补练缺项。':partial
 const recap=rows.length?`<div class="transferRecap">
  <span>核对 ${rows.length} 条语块 · <b>抵扣 ${r.credit||0} 次正式复习</b></span>
  ${B('jumpEvidence','查看判定'+I('right'),'link')}
 </div>`:''
 const basis=r.kind==='口语基线'&&baseline(r)===r
 return panel(esc(r.title),`<div class="voice-meta tags"><span>${esc(r.date)}</span><span>${esc(r.kind)}</span><span>结束原因 · <b>${esc(r.reason)}</b></span></div>
 ${basis?'<p class="small green">已建立本目标的口语基线，后续评估将与这次回答对照。</p>':''}
 ${recap+feedbackContext(r,t)}
 <p class="small">示例对话 · 模拟评估，回听由浏览器朗读。</p>
 ${r.failed?'<div class="voice-status" id="reviewNotice" role="alert"><b>反馈生成失败</b><p>已保存本场回答，重试时无需重新对话。</p></div>':''}
 ${status?`<p class="voice-status${r.repaired?' resolved':''}">${status}</p>`:''}
 <div class="tags">
 ${retry?B('fixCall:'+r.id,'补练缺项','primary'):''}
 ${r.failed?B('fixAnalysis:'+r.id,'重试分析','primary'):''}
 ${t?.state==='已完成'?B('report:'+t.id,'查看专题报告'+I('arrow'),'primary'):''}
 ${count?B('jumpAdvice','重点分析 · '+count+' 条'+I('right'),'link'):''}
 ${r.turns.length?B('openPlayback','完整回顾'+I('right'),'link'):''}
 ${isTransfer(r)&&!r.failed&&!rows.length?B('jumpEvidence','前后回答'+I('right'),'link'):''}
 </div>`,chip(goal,r.failed||!r.goal?'amber':''))
}
pages.feedback=()=>{
 const r=record(param)
 if(!r?.turns)return empty('没有可查看的对话。',B('nav:today','返回今日训练','soft'))
 const rows=transferRows(r),count=r.failed?0:advice(r).length
 const compare=isTransfer(r)&&!r.failed?voiceComparison(r):null
 const link=d.words.some(w=>w.stage<2)?B('nav:book','打开语块笔记本'+I('arrow'),'soft'):B('nav:today','返回今日训练')
 return `<div class="stack voice-feedback">
 <div class="pageTitle spread tags"><h1>对话反馈</h1>${B('nav:today','返回今日训练')}</div>
 ${heading(r,rows,count)+overview(r,compare)+evidence(r,rows,compare)}
 ${count?`<div id="voiceAdvice" tabindex="-1">${panel('重点分析',analysisList(r))}</div>`:''}
 ${panel('完整回顾',playback(r))}
 <div id="trainingLink">${link}</div></div>`
}
})()
