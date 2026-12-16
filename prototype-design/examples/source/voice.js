const situations=[
 ['Introduce yourself','Hiring manager','You’re meeting a hiring manager at the start of a technical interview.','Introduce your background, current responsibilities and career interests.','Could you tell me a little about yourself?','What would you like to focus on in your next role?','I’ve been a Java backend engineer for five years.','I’d like to work on high-volume payment services.'],
 ['Project deep dive','Technical interviewer','You’re interviewing for a backend engineering role. The interviewer wants to understand your contribution to a recent project.','Explain a challenging project, your approach and the impact of your work.','Could you walk me through a difficult project you worked on?','How did you identify the cause, and what changed after your fix?','I was responsible for the payment API. The biggest problem, um, was the response time.','We found that the cache was wrong. We fixed it and requests became faster.'],
 ['Technical decisions','Engineering manager','You are discussing the architecture of a payment service in a technical interview.','Explain your design decisions and the trade-offs you considered.','Why did you choose this architecture?','What did you give up by choosing that approach?','We used a queue to handle spikes in payment requests.','It was more reliable, but the queue added some latency.'],
 ['Follow-up questions','Technical interviewer','The interviewer would like to explore a different constraint on your project.','Respond to an unexpected change and explain how you would adapt.','What if traffic doubled overnight?','What would you monitor first?','I would scale out the application servers first.','I would monitor the queue length and the response time.'],
 ['A new project scenario','Senior engineer','Your new team is discussing a recent data migration. You are sharing a similar experience from a previous role.','Describe the challenge, your personal contribution and the outcome.','What was the hardest part of your data migration?','How did you resolve it?','The hardest part was moving data without downtime. We ran into a configuration issue.','It turned out that the configuration was wrong. I changed it and the migration went smoothly.']
]
let brief,session,recording,playing,speechId=0,clips=new Map(),loading=false
function sceneFor(r){
 if(r.scene)return r.scene
 let i=goals.indexOf(r.title)
 if(r.key==='transfer'&&i===1)return r.final?['Service recovery','Staff engineer','Your team is reflecting on an incident during a major service upgrade.','Explain what went wrong, your approach and the outcome.','Tell me about the incident.','What did you do next?','We ran into a routing issue. We also ran into a timeout.','We ran into a cache issue and then ran into a database lock. We fixed each issue and restored the service.']:situations[4]
 if(i>=0)return situations[i]
 let t=topic(r.topic),idx=templates.findIndex(x=>x[1].includes(r.title)),travel=idx===2
 return [travel?'At the hotel':idx===1?'Team meeting':idx===3?'Client discussion':'A real-world conversation',travel?'Receptionist':idx===3?'Client':'Conversation partner',travel?'You are talking to the front desk during your trip.':idx===1?'Your team is meeting to discuss the current sprint.':idx===3?'You are meeting a client to clarify a request.':'You are having a conversation about the situation you selected.',travel?'Explain what you need and confirm the arrangements.':'Explain your situation clearly and agree on a next step.',travel?'Welcome! How can I help you?':'Could you tell me more about the situation?',travel?'Would you like me to confirm that for you?':'What would you suggest we do next?',travel?'I’d like to check in, please.':'We need a little more time to confirm the details.',travel?'Yes, please. Thank you.':'Let’s meet again tomorrow morning.']
}
// 临时对话只收场景与目的。离线演示按常见情境套用英文角色卡，原需求留在卡片外。
function temporaryBrief(context,aim,mins){
 const input=context+' '+aim
 let role='Participant',scene=sceneFor({title:''})
 if(/面试|项目|开发|interview|project/i.test(input)){
  role='Backend engineer'
  scene=situations[/自我|自己|introduce/i.test(input)?0:/方案|架构|architecture/i.test(input)?2:1]
 }else if(/酒店|旅[行游]|住宿|入住|hotel|check[ -]?in/i.test(input)){
  role='Guest'
  scene=['At the hotel','Receptionist','You are at the front desk of your hotel.','Explain your request and confirm the arrangements for your stay.','Welcome! How can I help you?','When would you like the room to be ready?','I have a reservation under Lin. Could I check in early?','I’d like to leave my bags here and come back at noon.']
 }else if(/餐|咖啡|点单|restaurant|coffee/i.test(input)){
  role='Customer'
  scene=['Ordering a meal','Server','You are at a busy restaurant.','Explain what you would like and confirm the details of your order.','What can I get for you?','Would you like anything to drink?','Could I have the pasta without cheese, please?','Just water for me, please.']
 }else if(/会[议面]|周会|进度|延期|客户|meeting|client/i.test(input)){
  role='Project lead'
  scene=['A project update',/客户|client/i.test(input)?'Client':'Colleague','You are discussing the status of an ongoing project.','Explain a change to the schedule and agree on the next step.','How is the project going?','When can we expect an update?','We need a few more days to finish testing.','I’ll send you the revised timeline tomorrow.']
 }
 scene=scene.slice()
 const english=x=>/[A-Za-z]/.test(x)&&!/[㐀-鿿]/.test(x)
 if(english(context))scene[2]=context
 if(english(aim))scene[3]=aim
 return {title:context,kind:'临时对话',topic:null,role,scene,aim,mins:mins+2,time:[mins,mins===2?4:mins===5?8:12]}
}
function startBrief(r){
 if(runtimePaused())return
 brief={topic:current()?.id,...r}
 if(brief.key==='transfer')prepareTransfer(brief)
 brief.scene=sceneFor(brief)
 brief.time=r.time||(r.mins<=4?[2,4]:r.mins<=8?[5,8]:[8,12])
 prepareDifficulty(brief)
 rememberBrief(brief)
 go('brief')
}
function exampleOptions(){
 const special=brief.key==='transfer'&&brief.difficulty?.followups!==0&&typeof transferExamples==='function'?transferExamples(brief):[]
 const options=[['manual','学习者主动结束'],['timeout','到时结束'],['offline','技术中断'],['failed','反馈生成失败']]
 if(brief.key!=='transfer')options.push(['pause','同一句话有停顿'],['missing','局部录音缺失'])
 const choices=options.concat(special.map(x=>[x.id,x.label]))
 return `<details class="voice-examples"><summary>其他示例与异常演示</summary><p class="small">选择后直接查看对话反馈，并在当前账号保存示例记录。</p><div class="tags">${choices.map(([id,label])=>B('example:'+id,esc(label),'btn')).join('')}</div></details>`
}
pages.brief=()=>{
 const [name,role,bg,target]=brief.scene,[estimate,limit]=brief.time
 const myRole=brief.role||(goals.includes(brief.title)?'Backend engineer':role==='Receptionist'?'Guest':'Participant')
 return `<div class="brief voice-brief stack">
 <div class="pageTitle spread tags"><h1>${esc(brief.title)}</h1>${chip(brief.kind)}</div>
 ${brief.aim?`<p class="small">沟通目标 · ${esc(brief.aim)}<br>原型采用预设英文情境，可能与描述有出入。</p>`:''}
 ${brief.retryOf?'<p class="small">已保留上次有效片段。这次将重新开始对话，单独记录作答。</p>':''}
 <section class="panel stack english" lang="en">
 <h2>${esc(name)}</h2>
 <div class="voice-roles"><div><h3>YOUR ROLE</h3><p>${esc(myRole)}</p></div><div><h3>YOUR PARTNER</h3><p>${esc(role)}</p></div></div>
 <div><h3>SCENARIO</h3><p>${esc(bg)}</p></div>
 <div class="summary"><h3>YOUR GOAL</h3><p>${esc(target)}</p>${briefConditions(brief)}</div>
 <div class="voice-time">${I('clock')} <span>Estimated duration <b>${estimate} min</b></span><span>Time limit <b>${limit} min</b></span></div>
 </section>
 ${briefContext(brief)}
 <div class="small">通话全程计时，结束后可看转写。麦克风录音仅保存在本机。示例对话采用预设语音。</div>
 <div class="voice-actions tags">${B('call:mic',I('mic')+'开始对话','primary')+B('call:sample','使用示例对话')+B('example','直接查看示例反馈'+I('right'),'link')}</div>
 <div role="alert" class="error" id="micError"></div>
 ${exampleOptions()}
 </div>`
}
function say(text,finish,who=0){
 stopAudio();let id=speechId
 function end(){
  if(id!==speechId)return
  if(session?.sample&&session.muted){setTimeout(end,300);return}
  speechId++
  finish?.()
 }
 if(!window.speechSynthesis){
  if(session&&!session.sample)return endCall('技术中断')
  toast('浏览器不支持语音朗读，可在反馈中阅读转写。')
  setTimeout(end,3000)
  return
 }
 let u=new SpeechSynthesisUtterance(text);u.lang=d.voice==='英式英语'?'en-GB':'en-US';u.rate={'较慢':.78,'正常':.96,'较快':1.12}[d.speed]||1;u.pitch=who?1.08:.95;u.onend=end;u.onerror=end;window.speechSynthesis.speak(u);setTimeout(end,Math.max(5500,text.length*125))
}
function stopAudio(){speechId++;window.speechSynthesis?.cancel();if(playing){playing.pause();URL.revokeObjectURL(playing.src);playing=null}}
function clipStore(key,blob){return new Promise(resolve=>{try{let q=indexedDB.open('SpeakFlowClips',1);q.onupgradeneeded=()=>q.result.createObjectStore('audio');q.onerror=()=>resolve();q.onsuccess=()=>{let base=q.result,store=base.transaction('audio',blob?'readwrite':'readonly').objectStore('audio'),op=blob?store.put(blob,key):store.get(key);op.onsuccess=()=>resolve(op.result);op.onerror=()=>resolve();base.close()}}catch{resolve()}})}
async function playClip(turn){
 stopAudio();if(!turn)return
 if(turn.missing)return toast('这一段缺少原声，暂时无法回听。')
 if(!turn.clip){
  const original=turn.spoken||turn.text
  if(!original)return toast('本段没有可回听的语音。')
  if(!turn.pause)return say(original,null,turn.mine)
  const split=original.indexOf(' ',Math.floor(original.length/3))
  if(split<1)return say(original,null,turn.mine)
  return say(original.slice(0,split),()=>{
   const id=speechId
   setTimeout(()=>{if(id===speechId)say(original.slice(split+1),null,turn.mine)},turn.pause*1000)
  },turn.mine)
 }
 const id=speechId
 const key=db.user+'-'+turn.clip
 const blob=clips.get(key)||await clipStore(key)
 if(id!==speechId)return
 if(!blob)return showPlaybackIssue(turn)
 playing=new Audio(URL.createObjectURL(blob))
 playing.play().catch(()=>{if(id===speechId)showPlaybackIssue(turn)})
}
async function getMic(){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error()
 return await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}})
}
function release(s){s?.getTracks().forEach(t=>t.stop())}
function capture(stream,automatic=false){
 let m=new MediaRecorder(stream),chunks=[],key=uid(),ctx,interval,heard=false,voiceTime=0,start=Date.now()
 const storageKey=db.user+'-'+key
 let ready=new Promise(resolve=>{m.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};m.onstop=()=>{clearInterval(interval);ctx?.close().catch(()=>{});if(chunks.length){let blob=new Blob(chunks,{type:m.mimeType});clips.set(storageKey,blob);clipStore(storageKey,blob);resolve({clip:key,mine:true,text:'',seconds:Math.round((Date.now()-start)/1000),heard:heard||!ctx})}else resolve(null)}})
 m.start(300);recording={m,ready}
 try{ctx=new AudioContext();ctx.resume();let analyser=ctx.createAnalyser(),data=new Uint8Array(512);analyser.fftSize=512;ctx.createMediaStreamSource(stream).connect(analyser)
 interval=setInterval(()=>{analyser.getByteTimeDomainData(data);let volume=Math.max(...data)-Math.min(...data);if(volume>22){heard=true;voiceTime=Date.now()}if(automatic&&m.state==='recording'&&session?.phase==='listen'&&!session.muted){if(heard&&Date.now()-voiceTime>2200)finishAnswer();else if(!heard&&Date.now()-start>14000)repeatQuestion(true)}},120)}catch{}
}
async function stopCapture(){let old=recording;recording=null;if(!old)return null;if(old.m.state==='recording')old.m.stop();return await old.ready}
const bars=()=>Array.from({length:17},(_,i)=>`<i style="height:${8+Math.abs(Math.sin(i*2.5))*Math.sin(Math.PI*i/16)*60}px;animation-delay:-${i*.28}s"></i>`).join('')
function elapsed(){return Math.max(0,Math.ceil((session.end-Date.now())/1000))}
function clockText(){let x=elapsed();return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')}
pages.call=()=>`<section class="call">
 <div class="spread"><div class="english" lang="en">${esc(brief.scene[0])}</div><span class="countdown" id="remaining" aria-label="整场剩余时间">${clockText()}</span></div>
 <div class="stack"><h1 lang="en">${esc(brief.scene[1])}</h1><div class="orb live">${bars()}</div><p aria-live="polite" id="phase">正在连接</p><small>${session.sample?'示例对话 · 双方语音由浏览器朗读':'模拟对话 · 使用本机麦克风'}</small></div>
 <div class="row call-controls">
 <div class="od-cell">${B('mute',I('mic'),'circle','静音')}<small id="muteLabel">静音</small></div>
 ${B('turn','打断并回答','btn')}
 <div class="od-cell">${B('hangup',I('end'),'circle off','结束对话')}<small>结束</small></div>
 </div></section>`
function phase(p){
 if(!session||session.ending)return
 const {sample,muted}=session
 session.phase=p
 const speaking=p==='ask'||p==='closing'
 $('#phase').textContent=p==='wait'?'正在等待回应':sample&&muted?'示例已暂停，整场计时继续':speaking?'对方正在说话':sample?'正在播放示例回答':muted?'麦克风已关闭':'正在聆听你的回答'
 $('.orb').classList.toggle('live',p!=='wait'&&(!muted||(!sample&&speaking)))
 const btn=$('[data-do="turn"]')
 btn.disabled=p==='wait'||p==='closing'||(sample&&muted)
 btn.textContent=p==='closing'?'正在收尾':p==='ask'?'打断并回答':sample?'下一轮':'完成回答'
}
function askQuestion(extra=''){
 if(!session||session.ending)return
 const text=extra||session.script?.[2*session.index].text||brief.scene[4+session.index]
 session.turns.push({text,mine:false})
 phase('ask')
 say(text,listen)
}
function listen(){
 if(!session||session.ending)return
 stopAudio()
 phase('listen')
 if(session.sample)say(session.script[2*session.index+1].text,finishAnswer,1)
 else try{capture(session.stream,true)}catch{endCall('技术中断')}
}
function interruptQuestion(){
 const s=session
 if(!s.sample||s.interrupted)return listen()
 // 首次打断示例时插入一轮普通问答，整场计时继续。
 s.interrupted=true
 const request='Could you put that another way?'
 s.turns.push({mine:true,text:request})
 phase('listen')
 const rephrase=s.index?'What would you do next?':brief.title===goals[1]?'What made that project difficult for you?':'What’s the main thing you’d like me to know?'
 const resume=()=>{if(session===s&&!s.ending&&s.resuming){s.resuming=null;askQuestion(rephrase)}}
 s.resuming=resume
 say(request,resume,1)
}
async function repeatQuestion(silence){
 const s=session
 if(!s||s.ending)return
 phase('wait')
 await stopCapture()
 if(s===session&&!s.ending)askQuestion(silence?'Would you like more time? '+brief.scene[4+s.index]:undefined)
}
async function finishAnswer(){
 const s=session
 if(!s||s.ending||s.phase!=='listen')return
 if(s.resuming)return s.resuming()
 phase('wait')
 stopAudio()
 s.saving=s.sample?Promise.resolve(s.script[2*s.index+1]):stopCapture()
 const t=await s.saving
 if(s!==session||s.ending)return
 s.saving=null
 if(t&&t.heard!==false)s.turns.push(t)
 else return askQuestion('Could you repeat that, please?')
 if(++s.index<s.total)return askQuestion()
 phase('closing')
 const text='Thank you for sharing. That’s all for today.'
 s.turns.push({mine:false,text})
 say(text,()=>endCall('自然结束'))
}

function saveAssessment(r,redo=false){
 const t=topic(r.topic)
 if(r.key==='transfer'){
  settleTransfer(r,redo)
  if(!redo&&t&&!r.incomplete){
   t.lastWeek=Math.floor(dayOf(t)/7)
   if(r.final){t.report=true;t.state='已完成'}
  }
 }else if(!redo&&t&&r.key&&usableDifficulty(r)&&!t.base.includes(r.title)&&
   t.goals.includes(r.title)&&d.records.indexOf(r)>=goalStart(t,r.title)){
  r.establishedBase=true
  t.base.push(r.title)
 }
 if(!redo&&r.retryOf&&!r.incomplete){
  const prior=record(r.retryOf)
  if(prior)prior.resolvedBy=r.id
 }
 save()
}

async function endCall(reason){
 const s=session
 if(!s||s.ending)return
 s.ending=true
 stopAudio()
 clearInterval(s.tick)
 const t=await (s.saving||stopCapture())
 if(t&&t.heard!==false)s.turns.push(t)
 release(s.stream)
 session=null
 const complete=s.index>=s.total
 const r={...brief,id:uid(),turns:s.turns,date:today,sample:s.sample,reason,plannedMinutes:brief.mins,
  goal:s.sample&&complete,pending:!s.sample&&!!(complete||t?.heard),
  mins:reason==='到时结束'?brief.time[1]:s.sample&&complete?brief.mins:Math.max(1,Math.ceil((Date.now()-s.start)/60000))}
 if(s.variant)r.variant=s.variant
 if(s.exampleId==='missing'){
  r.turns.findLast(t=>t.mine).missing=true
  r.goal=false
  r.pending=true
 }else if(s.exampleId==='pause')r.turns[1].pause=2
 else if(s.exampleId&&r.key==='transfer'&&s.exampleId!=='failed')prepareTransferExample(r,s.exampleId)
 r.incomplete=!s.sample||!complete||!!r.pending
 d.records.push(r)
 if(s.exampleId==='failed'){
  r.feedbackState='failed'
  r.incomplete=true
  r.pending=true
  r.goal=false
  save()
 }else saveAssessment(r)
 if(view==='call'){historyStack.pop();view='brief'}
 go('feedback',r.id)
 historyStack=historyStack.filter(x=>x[0]!=='brief')
}

const liveTransferVariants=['mixed','shown','repeat']
function defaultVariant(){
 if(brief.key==='transfer'&&!brief.final&&brief.title===goals[1]&&liveTransferVariants.includes(d.example?.kind))return d.example.kind
}
function previewConversation(id){
 if(session||loading)return
 if(!id||id==='main')id=defaultVariant()
 const reason={manual:'学习者主动结束',timeout:'到时结束',offline:'技术中断'}[id]
 const turns=turnsOf({...brief})
 const total=turns.length/2
 if(reason){
  if(brief.key==='transfer'&&!brief.final&&brief.title===goals[1]&&total===2){
   // 同场前半段已留下可核对的证据，结尾的追问没有作答。
   turns[3].text='It turned out that the configuration was wrong.'
   turns.push({text:'What happened after that?',mine:false})
  }else turns.pop()
 }
 session={sample:true,total,index:reason?total-1:total,turns,start:Date.now(),exampleId:reason?undefined:id}
 return endCall(reason||'自然结束')
}
function turnsOf(r){
 if(!r.turns){
  const a=sceneFor(r)
  r.turns=[{text:a[4]},{text:a[6],mine:true}]
  if(r.difficulty?.followups!==0)r.turns.push({text:a[5]},{text:a[7],mine:true})
 }
 return r.turns
}
const dims=['流畅性','连贯性','准确性','自然度','丰富度','沟通效果']
// 预设反馈引用情境里的示例回答，轮次仍按完整对话编号。
function sampleAnswerIndex(r,scene=r.scene){
 const answer=scene?.[6]
 if(!r.sample||!answer)return -1
 return turnsOf(r).findIndex(t=>t.mine&&(t.text===answer||t.spoken===answer))
}
function feedbackAnswers(r){
 const answers=turnsOf(r).map((t,i)=>({...t,i})).filter(t=>t.mine)
 if(!r.sample||!r.scene)return answers
 // 提前结束时，未说出的示例回答没有对应的点评或收藏建议。
 let expected=r.scene.slice(6)
 if(r.variant){
  if(!liveTransferVariants.includes(r.variant))return answers
  const script={}
  prepareTransferExample(script,r.variant)
  expected=script.turns.filter(t=>t.mine).map(t=>t.text)
 }
 const replies=answers.filter(t=>t.missing||expected.includes(t.spoken||t.text))
 return replies.length||r.incomplete?replies:answers
}
function answerNumber(r,i){return turnsOf(r).slice(0,+i+1).filter(t=>t.mine).length}
function turnLink(r,i){
 return B('locateTurn:'+r.id+':'+i,'第 '+answerNumber(r,i)+' 轮原话'+I('right'),'link')
}
function listenButton(r,i){
 const t=turnsOf(r)[i]
 if(t.missing||(!t.clip&&!t.text&&!t.spoken))return chip('原声缺失','amber')
 return B('play:'+r.id+':'+i,I('play')+(t.clip?'回听录音':'朗读示例'),'link')
}
function voiceFindings(r){
 const answers=feedbackAnswers(r)
 const usable=answers.filter(t=>r.sample&&t.text&&!t.missing)
 const pause=usable.find(t=>t.pause||/\bum\b/i.test(t.text))
 const wrong=usable.find(t=>t.spoken&&t.spoken!==t.text)
 const isProject=r.title===goals[1]
 const partial=answers.some(t=>t.missing)
 const earned=r.goal&&!r.pending
 if(!usable.length){
  const why=answers.length?'缺少可核对的原声或转写':'没有收到完整回答'
  return {strength:why+'，暂不判断。',priority:answers.length?'在完整回顾中核对已保存的片段。':'重新练习，先说出你的主要观点。',
   notes:['尚无可分析的停顿信息。','需要连贯的上下文。','待核实转写。','待核实语境和措辞。','还没有足够的表达样本。',r.pending?'等待有效证据，暂不更新进度。':'未完成本场沟通任务。']}
 }
 const first=usable[0],last=usable.at(-1)
 if(!r.incomplete&&!r.pending&&!wrong&&!partial){
  const specific=scenarioFindings(r,first,last)
  if(specific)return specific
 }
 const strength=r.variant==='noChance'?'直接交代了分工和交付日期。':r.variant==='mixed'?'几次重新起句后，仍能说明自己的职责和项目结果。':earned?(isProject?'先交代困难，再解释行动和结果，听者可以跟上你的思路。':'正面回应了问题，并用后续回答补充细节。'):'已回应对方的问题，可以回听确认保留下来的细节。'
 const priority=partial?'先核对缺失片段。其余回合仍可单独查看。':wrong?'回听并核对这一轮的转写，再判断表达是否准确。':!earned?'补充没有说完的信息，明确行动或下一步。':r.variant==='mixed'?'先核对第二轮描述发现和问题时的动词搭配。':isProject?'把自己的行动和结果连起来，让对方听出你的贡献。':'说明原因或预期结果，让回答更具体。'
 return {strength,priority,lead:wrong||pause||first,notes:[
  pause?'第 '+answerNumber(r,pause.i)+' 轮'+(pause.pause?'有 '+pause.pause+' 秒停顿':'有一次犹豫')+'，仍继续作答。停顿本身不代表调取失败。':'保留的回答连贯，没有明显的长停顿。',
  usable.length>1?'按问题顺序展开，前后信息能衔接。':'可以听清开头的意思，后续衔接待核实。',
  wrong?'转写与示例原声不一致，请先核对。':partial?'仅核对有原声的部分，缺失处待核实。':r.variant==='mixed'?'第二轮有两处短语搭配错误。':'可核对的回答中，关键动词表达了行动或状态。',
  wrong?'用法需结合原声再核对。':'可核对的部分以口语句式回应，符合当时的语境。',
  first.i===last.i?'本场可核对的句型较少。':'本场能用不同句式分别交代背景和行动。',
  r.pending?'证据不完整，目标是否达成仍待核实。':earned?'回应了本场沟通目标。':'还缺少完成本场目标所需的信息。'
 ]}
}
function assessment(r){
 const {strength,priority,lead,notes}=voiceFindings(r)
 return panel('整体评价',`<div class="voice-overview"><div class="summary stack tight">
  <div><h3>优点</h3><p>${strength}</p></div><div><h3>优先改进</h3><p>${priority}</p></div>
  ${lead?'<div class="tags">'+turnLink(r,lead.i)+listenButton(r,lead.i)+'</div>':''}
  </div><div>${notes.map((s,i)=>`<div class="rate"><b>${dims[i]}</b><p class="small">${s}</p></div>`).join('')}</div></div>`)
}

// 每条建议只引用本场可核对的原话，收藏时沿用该句的场景。
function voiceAdvice(r){
 const [first,...others]=feedbackAnswers(r).filter(t=>r.sample&&t.text&&!t.missing)
 if(!first)return []
 const last=others.at(-1)
 const entries=[]
 const add=(t,w,why,example=samples[w][3])=>entries.push({i:t.i,w,why,example})
 if(r.signal==='listening'){
  add(first,7,'说明自己没听清后，可以礼貌地请求对方换个说法。','Would you mind if I asked you to rephrase that?')
 }else if(r.difficulty?.style==='project'&&first.text.includes('The hardest part was ')){
  add(first,2,'也可以强调这是整个项目中最重要的难点之一。',first.text.replace(/^.*The hardest part was /,'One of the biggest challenges was '))
 }else if(r.difficulty?.style==='choice'){
  add(last||first,6,'交代选型依据时，可以直接说出需要权衡的两个方面。','We had to consider the trade-off between speed and cost.')
 }else if(r.title===goals[1]&&r.key!=='transfer'){
  add(first,2,'把最关键的难点放在句首，让对方立刻知道问题所在。')
  if(last){
   add(last,3,'先交代排查发现，再解释调整措施。','It turned out that the cache was misconfigured.')
   add(last,1,'把遇到的问题和出现的场景放在一起。','We ran into a caching issue with the payment API.')
  }
  add(first,0,'补充自己具体负责的工作。')
 }else if(r.key==='transfer'&&r.title===goals[1]){
  const bad=[first,...others].find(t=>t.spoken&&t.spoken!==t.text)
  if(r.variant==='mixed'&&others[0]){
   add(others[0],3,'动词短语需要保留 out，后面再接说明发现的从句。')
   add(others[0],1,'先说 ran into，再交代遇到的具体问题。','We ran into a configuration problem.')
  }else if(bad)add(bad,3,'先回听核对。从句可以交代排查出的具体原因。',bad.spoken)
  else if(/without downtime/i.test(first.text))add(first,2,'你已经清楚地描述了难点。也可以强调这是多个难点之一。','One of the biggest challenges was moving data without downtime.')
  else add(first,5,'引入细节前，先告诉对方你将怎样说明情况。','Let me walk you through what happened.')
  if(last&&r.goal&&r.variant!=='mixed')add(last,4,'明确指出行动带来的结果。',r.final?'As a result, we restored the service.':'As a result, the migration went smoothly.')
 }else if(r.scene?.[1]==='Receptionist'||r.scene?.[1]==='Server'){
  add(first,7,'委婉地确认对方是否方便满足这个请求。',r.scene[1]==='Server'?'Would you mind if I changed my order?':'Would you mind if I checked in a little early?')
 }else if(r.title===goals[2])add(first,6,'把选择的收益和代价放进同一个句子。','We considered the trade-off between reliability and latency.')
 else if(r.title===goals[0])add(first,0,'用一件具体的工作说明你的职责。')
 else add(first,5,'邀请对方跟着你的思路了解细节。','Let me walk you through my plan.')
 return entries
}
// 只显示从本次建议明确收藏的状态。同一轮的不同建议按各自例句区分。
function suggestionLink(r,entry,n){
 const {i,w,example}=entry
 const saved=d.words.find(item=>[item,...item.more].some(src=>
  src.origin===r.id&&src.sourceTurn===i&&src.advice?.example===example))
 return saved?B('word:'+saved.id,I('check')+'已收藏 · 查看','link savedSuggestion','查看已收藏的 '+saved.en):
  B('collect:'+w+':'+r.id+':'+i+':'+(n+1),I('book')+'收藏表达','link','收藏表达 '+samples[w][0])
}
function trainingLink(){
 return d.words.some(w=>w.status==='正常'&&w.stage<2)?
  B('openTrainingList','查看待强化语块'+I('arrow'),'soft'):B('nav:today','返回今日训练','btn')
}
function refreshSuggestionLinks(){
 const r=record(param),advice=voiceAdvice(r)
 $$('[data-advice]').forEach(el=>{
  const n=Number(el.dataset.advice)
  el.innerHTML=suggestionLink(r,advice[n],n)
 })
 const footer=$('#trainingLink')
 if(footer)footer.innerHTML=trainingLink()
}
// 每轮原话只出现一次。保留原建议序号，收藏后仍能核对同一句来源。
function analysisList(r){
 const groups=new Map()
 voiceAdvice(r).forEach((entry,n)=>{
  if(!groups.has(entry.i))groups.set(entry.i,[])
  groups.get(entry.i).push(`<div class="summary suggestion">
   <small class="green">建议表达</small><p class="english" lang="en">${esc(entry.example)}</p>
   <p class="small">${esc(entry.why)}</p>
   <div class="spread tags top"><b class="english" lang="en">${esc(samples[entry.w][0])}</b>
    <span data-advice="${n}">${suggestionLink(r,entry,n)}</span></div>
  </div>`)
 })
 return Array.from(groups,([i,items])=>`<article class="review">
  <div><div class="spread tags">${turnLink(r,i)+listenButton(r,i)}</div>
  <p class="english" lang="en">${esc(turnsOf(r)[i].text)}</p></div>
  ${items.join('')}</article>`).join('')||
 '<p class="small">尚无足够的原话与语音依据。可在完整回顾中核对片段、补充本人的转写。</p>'
}
function turnComment(r,t,i){
 if(t.missing)return '原声缺失，此处待核实。更正转写后仍需语音证据。'
 if(!t.mine)return !turnsOf(r)[i+1]&&r.incomplete?'对话在此处结束，没有收到后续回答。':''
 if(!r.sample)return '录音已保留，原型不自动识别或评价本机语音。'
 if(r.feedbackState)return '作答已保存，等待本轮分析。'
 if(r.signal==='listening')return '这轮说明了自己没有听懂，尚未回答项目问题。'
 if(r.signal==='expression'&&answerNumber(r,i)>1)return '听懂了追问，还没能给出选型理由。'
 if(r.signal==='effort'&&answerNumber(r,i)>1)return '有几次重新组织措辞，最后说清了理由。'
 if(t.spoken&&t.text!==t.spoken)return '转写与示例原声有差异，可回听并更正。'
 if(t.pause)return '这里停顿了 '+t.pause+' 秒，之后继续了回答。'
 if(/\bum\b/i.test(t.text))return '这里有一次犹豫，之后仍能补充具体内容。'
 if(r.pending)return '本轮可核对，其余缺少依据的判断暂缓。'
 return ''
}
// 只在同一条记录上替换判断。正在重评或失败时保留上一版结果和本次更正。
const activeAssessments=new Set()
function reviewNotice(r){
 const busy=activeAssessments.has(r)
 const action=r.recheck?'重评':'分析'
 if(busy)return `<div id="reviewNotice" class="summary" role="status">${action}中… 已保存本次作答。${r.recheck?'下方保留上一次判定。':''}</div>`
 if(r.feedbackState)return `<div id="reviewNotice" class="summary stack tight" role="alert"><b>反馈生成失败</b>
 <p>暂时无法生成反馈。你的作答已保存，可以稍后重试。</p><div>${B('retryAnalysis:'+r.id,'重试分析','primary')}</div></div>`
 if(r.recheck)return `<div id="reviewNotice" class="summary stack tight" role="alert"><b>重评失败</b>
 <p>更正已保存，原判定和下次复习日期暂时保留。重试只更新这条记录。</p>
 <p class="english" lang="en">${esc(r.recheck.text)}</p><div class="tags">${B('retryRevision:'+r.id,'重试重评','primary')+B('correct:'+r.id+':'+r.recheck.i,'修改转写','btn')}</div></div>`
 if(r.revised)return `<div class="summary" role="status">${r.unverifiedRevision?'转写已保存，原声不足或与更正不符。此处待核实，保留原有进度。':'转写已更正，重评已更新本次判定。不会重复计次。'}</div>`
 return ''
}
function refreshAnalysis(r){
 save()
 if(view!=='feedback'||param!==r.id||record(r.id)!==r)return
 const opened=$('#voicePlayback')?.open
 const anchor=activeSentence()
 const y=anchor?.getBoundingClientRect().top
 render()
 if(opened)$('#voicePlayback').open=true
 if(anchor&&opened){
  const [,i,j]=anchor.dataset.do.split(':')
  const target=$('#voice-turn-'+i+' [data-sentence="'+j+'"]')||$('#voice-turn-'+i+' .spokenSentence')
  if(target){
   window.scrollBy(0,target.getBoundingClientRect().top-y)
   showSentenceTools(i,target.dataset.sentence)
  }
 }
}
function runAnalysis(r,fail=false){
 if(!r||activeAssessments.has(r)||(!r.recheck&&!r.feedbackState))return
 if(runtimePaused())return
 const owner=d
 activeAssessments.add(r)
 closeDialog()
 refreshAnalysis(r)
 if(!activeSentence())window.scrollTo(0,0)
 setTimeout(()=>{
  activeAssessments.delete(r)
  if(d!==owner||record(r.id)!==r)return
  if(!fail){
   if(r.recheck){
    const {i,text}=r.recheck
    const t=turnsOf(r)[i]
    if(r.sample&&!t.missing)t.spoken??=t.text
    t.revised=true
    r.revised=true
    delete r.recheck
    const normalize=x=>x?.toLowerCase().replace(/[^a-z0-9]/g,'')
    const verified=r.sample&&!t.missing&&t.spoken&&normalize(text)===normalize(t.spoken)
    if(verified||!r.sample||t.missing){
     t.text=text
     delete t.pendingText
    }else t.pendingText=text
    r.unverifiedRevision=turnsOf(r).some(a=>a.revised&&(a.missing||!a.spoken||a.pendingText))
    if(verified)saveAssessment(r,true)
   }else{
    delete r.feedbackState
    r.goal=true
    r.pending=false
    r.incomplete=false
    saveAssessment(r)
   }
  }
  refreshAnalysis(r)
 },1000)
}
function correctTranscript(id,i,j){
 const r=record(id),t=turnsOf(r)[i]
 if(!t?.mine||activeAssessments.has(r))return
 stopAudio()
 const edit=r.recheck?.i===+i?r.recheck:null
 j??=edit?.sentence
 const part=j==null?null:sentenceAt(t,j)
 const text=part?(edit?.replacement??part.pending??part.text):(edit?.text??t.pendingText??t.text)
 const original=part?part.spoken:t.spoken
 const showOriginal=original&&original!==text&&!t.missing
 const key=id+':'+i+(part?':'+j:'')
 const listen=part&&part.text&&!t.clip&&!t.missing?B('readSentence:'+key,I('play')+'朗读示例','link'):listenButton(r,i)
 modal('纠正我的转写',`<div class="stack tight">
 <div class="spread tags"><b>第 ${answerNumber(r,i)} 轮 · ${part&&t.text?'第 '+(+j+1)+' 句':'我的原话'}</b>${listen}</div>
 ${field('rev',part&&t.text?'本句英文原话':'英文原话',text,'area')}
 ${part?'<input id="revSentence" type="hidden" value="'+Number(j)+'">':''}
 ${showOriginal?B('useSpoken:'+key,'填入示例原声对应转写','soft'):''}
 <p class="small">${t.missing?'此段原声缺失，补充文字后仍需核实。':r.sample?'重评会替换这一场的原判定，不会重复统计。':'仅保存转写。本机录音缺少自动评估，判断仍待核实。'}</p>
 </div><div class="actions">${B('close','取消')+B('revise:'+id+':'+i,r.sample?'保存并重评':'保存转写','primary')}</div>
 ${r.sample?'<details class="voice-examples"><summary>异常演示</summary>'+B('revise:'+id+':'+i+':fail','模拟重评失败')+'</details>':''}`)
}
function retryConversation(id){
 const r=record(id)
 if(!r)return
 if(r.feedbackState)return go('feedback',id)
 const {title,kind,scene,time,topic,key,final,targets,role,aim,cycle,makeup,scheduled}=r
 startBrief({title,kind,scene,time,topic,key,final,targets,role,aim,cycle,makeup,scheduled,mins:r.plannedMinutes||r.mins,retryOf:id})
}
// 反馈导航指向当前页的原话和明细，键盘焦点随阅读位置一起移动。
function focusSection(node){
 if(!node)return
 node.focus({preventScroll:true})
 node.scrollIntoView({block:'start',behavior:'instant'})
}
handlers.jumpAdvice=()=>focusSection($('#voiceAdvice'))
function feedbackHeading(r,t){
 const busy=r.feedbackState||r.pending
 const reason=r.reason==='主动结束'?'学习者主动结束':r.reason
 const goal=busy?'沟通目标待核实':r.goal?'沟通目标达成':'沟通目标未达成'
 const canRetry=!r.key||t?.state==='进行中'&&t.goals.includes(r.title)&&d.records.indexOf(r)>=goalStart(t,r.title)
 const interrupted=reason==='技术中断'
 let status=''
 if(!r.feedbackState){
  if(r.resolvedBy)status='缺失的训练已补练。'
  else if(interrupted&&r.incomplete)status=r.key?'语音已中断。已保留有效片段，缺少的练习会重新安排。':'语音已中断。可保留有效片段并重新练习。'
  else if(r.pending)status='缺少证据的部分暂缓判断，其他有效结果仍保留。'
  else if(r.incomplete)status='最后一问尚未完成。已有回答仍可回听，按有效证据逐项判断。'
 }
 const issue=turnsOf(r).findIndex(t=>t.mine&&t.spoken&&t.spoken!==t.text)
 const timing=r.time?`<p class="small">预计对话时长 ${r.time[0]} 分钟 · 最长对话时长 ${r.time[1]} 分钟</p>`:''
 const advice=!r.feedbackState&&voiceAdvice(r).length
 const transfer=r.key==='transfer'&&r.sample&&!busy&&r.evidence?.length
 const recap=transfer?`<div class="transferRecap">
  <span>核对 ${r.evidence.length} 条语块 · <b>抵扣 ${r.evidence.filter(x=>x.formal).length} 次正式复习</b></span>
  ${B('jumpEvidence','查看判定'+I('right'),'link','查看语块判定')}
 </div>`:''
 return panel(esc(r.title),`<div class="voice-meta tags"><span>${esc(r.date)}</span><span>${esc(r.kind)}</span><span>结束原因 · <b>${esc(reason)}</b></span></div>
 ${r.establishedBase?'<p class="small green">已建立口语基线，后续评估会与这次回答对照。</p>':''}
 ${recap}
 ${difficultyAtPractice(r,timing)||timing}
 <p class="small">${r.sample?'示例对话 · 模拟评估，回听由浏览器朗读。':'本机录音，原型未接入语音识别与自动评估。'}</p>
 ${reviewNotice(r)}
 ${status?`<p class="voice-status${r.resolvedBy?' resolved':''}">${status}</p>`:''}
 <div class="tags">
 ${r.incomplete&&!r.feedbackState&&!r.resolvedBy&&canRetry?B('retryCall:'+r.id,r.key?'补练缺项':'重新练习',t?.report?'btn':'primary'):''}
 ${issue>=0&&!r.recheck&&!r.feedbackState?B('correct:'+r.id+':'+issue,'核对并纠正转写','soft'):''}
 ${t?.report?B('report:'+t.id,'查看专题报告'+I('arrow'),'primary'):''}
 ${advice?B('jumpAdvice','重点分析 · '+advice+' 条'+I('right'),'link'):''}
 ${turnsOf(r).length?B('openPlayback','完整回顾'+I('right'),'link'):''}
 ${!transfer&&!r.feedbackState&&r.key==='transfer'&&r.evidence?.length?B('jumpEvidence','查看语块判定'+I('right'),'link'):''}
 </div>`,chip(goal,busy||!r.goal?'amber':''))
}
pages.feedback=()=>{
 const r=record(param)
 if(r.words)return wordFeedback(r)
 const t=topic(r.topic)
 const transcript=panel('完整回顾',playback(r))
 const rating=difficultyPanel(r,t)
 const moreGoals=t&&r.key==='transfer'&&!r.final&&!r.incomplete&&t.state==='进行中'
  ? t.goals.filter(g=>goalReport(t,g).status==='尚未评估'):[]
 const later=moreGoals.length?panel('后续评估',`<p>尚未评估的目标将分批安排，已保存的语块强化可以继续。</p>
   <div class="tags">${moreGoals.map(g=>chip(g,'gray')).join('')}</div>`,B('report:'+t.id,'查看进展'+I('right'),'link')):''
 const evidence=!r.feedbackState&&r.key==='transfer'?`<div class="stack" id="voiceEvidence" tabindex="-1">${transferPanel(r)}${transferComparison(r)}${later}</div>`:''
 return `<div class="stack voice-feedback">
 <div class="pageTitle spread tags"><h1>对话反馈</h1>${B('nav:today','返回今日训练','btn')}</div>
 ${feedbackHeading(r,t)}
 ${r.feedbackState?transcript:`
 ${assessment(r)}
 ${r.signal?rating:''}
 ${evidence}
 ${typeof exampleNext==='function'?exampleNext(r):''}
 ${transcript}
 <div class="grid"><div class="stack" id="voiceAdvice" tabindex="-1">
 ${panel('重点分析',analysisList(r))}<div id="trainingLink">${trainingLink()}</div></div>
 ${r.signal?'':rating}</div>`}
 </div>`
}
Object.assign(handlers,{
 temp:()=>modal('临时对话',`<div class="stack tight">${field('scene','对话场景（可用英文）','','area')+field('aim','沟通目标')+select('length','预计对话时长',['2 分钟','5 分钟','8 分钟'],'5 分钟')}</div><div class="actions">${B('close','取消')+B('launchTemp','查看情境','primary')}</div>`),
 launchTemp:()=>{if(valid())startBrief(temporaryBrief(V('scene'),V('aim'),parseInt(V('length'))))},
 call:async mode=>{
  if(loading||session)return
  loading=true
  const sample=mode==='sample',source=brief
  let stream
  try{if(!sample)stream=await getMic()}
  catch{if($('#micError'))$('#micError').textContent='无法访问麦克风。请允许录音并使用安全连接，或选择示例对话。';return}
  finally{loading=false}
  if(view!=='brief'||brief!==source){release(stream);return}
  const variant=sample&&defaultVariant()
  const plan={...brief}
  if(variant)prepareTransferExample(plan,variant)
  const script=sample?turnsOf(plan):null
  session={stream,sample,variant,script,total:sample?script.length/2:1+(brief.difficulty?.followups??1),index:0,turns:[],start:Date.now(),end:Date.now()+brief.time[1]*60000}
  if(stream)stream.getAudioTracks()[0].onended=()=>endCall('技术中断')
  go('call')
  session.tick=setInterval(()=>{if(!session)return;$('#remaining').textContent=clockText();if(!elapsed())endCall('到时结束')},250)
  askQuestion()
 },
 example:previewConversation,
 turn:()=>session.phase==='ask'?interruptQuestion():finishAnswer(),
 hangup:()=>endCall('学习者主动结束'),
 mute:()=>{
  session.muted=!session.muted
  session.stream?.getTracks().forEach(t=>t.enabled=!session.muted)
  const b=$('[data-do="mute"]')
  b.innerHTML=I(session.muted?'mute':'mic')
  b.classList.toggle('muted',session.muted)
  $('#muteLabel').textContent=session.muted?'取消静音':'静音'
  b.setAttribute('aria-label',$('#muteLabel').textContent)
  if(session.sample&&window.speechSynthesis)session.muted?window.speechSynthesis.pause():window.speechSynthesis.resume()
  phase(session.phase)
 },
 rate:(id,v)=>rateConversation(id,v),
 retryCall:retryConversation,
 play:(id,i)=>playClip(turnsOf(record(id))[+i]),
 feedback:id=>go('feedback',id),
 openPlayback:()=>{const p=$('#voicePlayback');p.open=true;p.closest('.panel').scrollIntoView({block:'start'})},
 jumpEvidence:()=>focusSection($('#voiceEvidence')),
 locateTurn,
 correct:correctTranscript,
 useSpoken:(id,i,j)=>{
  const turn=turnsOf(record(id))[i]
  $('#rev').value=j==null?turn.spoken:sentenceAt(turn,j).spoken
  $('#rev').focus()
 },
 revise:(id,i,mode)=>{
  if(!valid())return
  const r=record(id)
  if(!turnsOf(r)[i]?.mine)return
  if(!/[A-Za-z]/.test(V('rev'))){error($('#rev'),'请填写英文原话');return}
  const j=$('#revSentence')?.value
  const t=turnsOf(r)[i],part=j==null?null:sentenceAt(t,j)
  const replacement=V('rev')
  if(part){
   const source=t.text||''
   const text=source.slice(0,part.start)+replacement+source.slice(part.end)
   r.recheck={i:+i,sentence:+j,replacement,text}
  }else r.recheck={i:+i,text:replacement}
  runAnalysis(r,mode==='fail')
 },
 retryAnalysis:id=>runAnalysis(record(id)),
 retryRevision:id=>runAnalysis(record(id))
})
window.addEventListener('offline',()=>{if(session)endCall('技术中断')})
