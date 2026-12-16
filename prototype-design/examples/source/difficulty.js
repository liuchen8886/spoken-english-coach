// 难度条件随记录保存。示例里的连续表现来自预设答案，不从评分按钮或停顿秒数推断。
function difficultyLabel(rule){
 const task=rule.style==='project'?'描述职责，解释一个难点':rule.style==='choice'?'说明技术选型':''
 return [task,rule.followups+' 次追问',rule.reasons?rule.reasons+' 个理由':'',
  rule.action==='simplify'?'简短提问':rule.action==='organize'?'加强表达练习':''].filter(Boolean).join(' · ')
}
function difficultyRows(t,goal,at){
 const rows=goalRecords(t,goal,at).filter(r=>r.title===goal&&r.key!=='transfer'&&
  ['口语基线','情境对话','快速问答'].includes(r.kind))
 const base=rows.findLastIndex(r=>isGoalBase(r)&&usableDifficulty(r))
 return base>0?rows.slice(base):rows
}
function usableDifficulty(r){
 return r&&!r.pending&&!r.incomplete&&!r.feedbackState&&!r.unverifiedRevision&&!r.recheck&&
  r.reason!=='技术中断'&&!r.turns?.some(t=>t.missing)&&
  (r.turns?.some(t=>t.mine&&t.text&&(r.sample||t.clip))||(!r.turns&&r.sample&&r.goal))
}
function difficultyBase(t,goal){
 return difficultyRows(t,goal).findLast(r=>isGoalBase(r)&&usableDifficulty(r))
}
function sameConditions(rule){
 return {style:rule?.style||'ordinary',followups:rule?.followups??1,reasons:rule?.reasons||0}
}
function nextDifficulty(t,goal,at){
 const rows=difficultyRows(t,goal,at)
 const latest=rows.at(-1)
 const rule={...sameConditions(latest?.difficulty),action:'hold',sources:[],why:'先了解你在这个目标上的实际表现。'}
 if(!latest){
  rule.action='baseline'
 }else if(!usableDifficulty(latest)){
  rule.why='中断或证据不足，等下一次有效表现再判断。'
 }else{
  // 只回查当前目标、当前要求下连续的有效表现。变更要求后重新观察。
  const recent=[]
  for(const r of [...rows].reverse()){
   if(!usableDifficulty(r))continue
   if(r.signal!==latest.signal||r.difficulty?.followups!==latest.difficulty?.followups||
      r.difficulty?.reasons!==latest.difficulty?.reasons)break
   recent.push(r)
  }
  rule.sources=recent.map(r=>r.id)
  rule.why='保留这次要求，换个情境继续观察。难度感受只作参考。'
  if(latest.signal==='effort'){
   rule.action='rotate'
   rule.why='能完成任务，但组织理由仍有些吃力。换一个技术选型情境，追问次数和理由数量不变。'
  }else if(recent.length>1){
   if(latest.signal==='smooth'&&latest.goal&&rule.followups===0){
    rule.action='addFollowup'
    rule.followups=1
    rule.why='连续几场都能流畅交代职责和难点。保留原要求，只增加 1 次追问。'
   }else if(latest.signal==='listening'&&!latest.goal){
    rule.action='simplify'
    rule.why='多次未听懂问题，没能回应要求。下次改用更短、更直接的提问，回答要求不变。'
   }else if(latest.signal==='expression'&&!latest.goal){
    rule.action='organize'
    rule.why='能听懂问题，但几次都没能组织出理由。保持输入难度，换个情境练习说明选择的原因。'
   }
  }
  if(latest.rate)rule.rating=latest.rate
 }
 rule.summary=difficultyLabel(rule)
 return rule
}

// 情境、职责、难点、追问和示例回答。没有追问的场次只使用第一组问答。
const projectCases=[
 ['Payment processing','an online checkout service','checking payment requests','keeping checkout fast during a sale','How did you find the slowest step?','I compared traces from fast and slow checkouts.'],
 ['Stock updates','a warehouse inventory system','updating stock levels','keeping counts accurate when two stores sold the same item','How did you keep the counts accurate?','I processed the updates in order.'],
 ['Order tracking','a parcel tracking service','tracking order status','showing the right status when updates arrived late','How did you handle a late update?','I compared event times before updating the order.'],
 ['Delivery notifications','a delivery notification service','sending delivery updates','avoiding duplicate messages when a courier retried a request','How did you prevent duplicate messages?','I checked the event ID before sending each message.'],
 ['Digital ticketing','a concert booking service','issuing digital tickets','preventing two people from booking the same seat','How did you keep a seat available for the right person?','I held the seat until the customer finished checking out.'],
 ['Live scheduling','a scheduling tool for medical appointments','managing appointment slots','keeping calendars in sync across several clinics','How did you keep the calendars in sync?','I sent each change to the clinics as soon as it happened.']
]
const choiceCases=[
 ['Caching store settings','a store settings service','cache the settings or read them from the database','cache the settings','most requests use the same settings'],
 ['Receiving orders','a busy order service','use a queue or process requests immediately','use a queue','it can absorb sudden spikes in traffic'],
 ['Storing invoices','an invoice service','use object storage or a relational database for invoice files','use object storage','the files are large and rarely change'],
 ['Search technology','a product search team','use a search engine or query the existing database','use a search engine','our customers often misspell product names'],
 ['Planning routes','a route planning service','calculate routes in advance or on demand','calculate routes on demand','traffic conditions change throughout the day'],
 ['Activity logs','an activity log service','write events in batches or one at a time','write events in batches','it reduces the load on the database']
]
function practiceScene(rule,index){
 const simple=rule.action==='simplify'
 if(rule.style==='project'){
  const [name,project,task,challenge,question,response]=projectCases[index]
  return [name,'Technical interviewer','In a technical interview, you are discussing your work on '+project+'.',
   'Describe your responsibilities and explain one challenge.',
   simple?'What was your job? What was difficult?':'Could you describe your role on this project and explain one difficulty you faced?',
   question,'I was responsible for '+task+'. The hardest part was '+challenge+'.',response]
 }
 const [name,project,options,choice,reason]=choiceCases[index]
 return [name,'Engineering manager','You are discussing a technical decision for '+project+' in an interview.',
  'Make a technical choice. Give one reason when the interviewer follows up.',
  'Would you '+options+'?','What makes that a good fit for this project?',
  'I would '+choice+'.','I would choose it because '+reason+'.']
}
function difficultySample(t,goal,signal,{id=uid(),date=today,base=false,index=0}={}){
 const project=goal===goals[1]
 const rule={style:project?'project':'choice',followups:project?0:1,reasons:project?0:1,
  action:base?'baseline':'hold',sources:[],why:base?'首次有效练习，记录本目标的起始条件。':'按原条件换情境练习。'}
 rule.summary=difficultyLabel(rule)
 const scene=practiceScene(rule,index)
 if(base&&['listening','expression'].includes(signal))signal='complete'
 const goalMet=!['listening','expression'].includes(signal)
 if(signal==='effort'){
  scene[7]=index===1?'I, um, I mean the queue gives us time to handle a spike in orders.':
   index===2?'I chose it because, well, because our invoices are large and rarely change.':
   'Let me think. It helps because, um, the same settings are used again and again.'
 }
 if(signal==='listening')scene[6]=index===1?'I’m sorry, I still don’t understand what you’re asking about the warehouse.':'I heard something about tracking, but I couldn’t follow the rest of the question.'
 if(signal==='expression')scene[7]=index===1?'I understand you want a reason for the queue. I can’t put it into words.':'You’re asking why I chose object storage. I know why, but I’m struggling to explain it.'
 const r={id,date,title:goal,topic:t.id,kind:base?'口语基线':project?'情境对话':'快速问答',key:base?'base':project?'talk':'follow',
  sample:true,goal:goalMet,reason:goalMet?'自然结束':'到时结束',mins:goalMet?5:8,time:[5,8],
  scene,role:'Backend engineer',difficulty:rule,challenge:rule.summary,signal,planSnapshot:topicConfig(t)}
 turnsOf(r)
 return r
}

// 常规面试样本换情境，保留基线的任务与追问数量。项目经历的主线素材仍由 sceneFor 提供。
const transferCases={
 0:[
  ['Joining a project','Project lead','You are meeting a new project lead before joining a team.','Introduce your background, current responsibilities and career interests.','Could you tell me about your background and what you do now?','What would you like to learn on this project?','I’ve been a backend engineer for five years and I maintain our checkout service.','I’d like to learn more about designing reliable systems.'],
  ['Meeting a mentor','Engineering mentor','A mentor is getting to know you at a career event.','Introduce your background, current responsibilities and career interests.','How did you get into engineering, and what are you working on now?','What interests you about your next role?','I started in backend development five years ago and now I manage order processing.','I’d like to work on services used by international teams.']
 ],
 2:[
  ['Product availability','Staff engineer','Your team needs to display product availability on a popular shopping site.','Explain your design decision and the trade-off you considered.','How would you handle frequent requests for the same product?','What would you give up with that choice?','I would cache product details to reduce database traffic.','The details could be briefly out of date, but pages would load faster.'],
  ['Analytics pipeline','Technical interviewer','You are reviewing how the team processes usage statistics.','Explain your design decision and the trade-off you considered.','How would you process incoming events?','What is the downside of that approach?','I would process events in batches to reduce storage costs.','The reports would take longer to update.']
 ],
 3:[
  ['A delayed supplier','Operations lead','An external supplier has changed its delivery schedule at short notice.','Respond to the change and explain how you would adapt.','What if the supplier could only send updates once an hour?','What would you check first?','I would show the time of the last update on the order page.','I would check how many customers had orders in transit.'],
  ['An unavailable partner','Delivery manager','A partner service may be offline during the launch.','Respond to the change and explain how you would adapt.','What if the partner service went offline during the launch?','What would you monitor?','I would queue new requests until the service came back.','I would monitor the number of requests waiting.']
 ]
}
function adjustedScene(brief,t){
 const {title}=brief
 const changed=t.changes?.some(x=>x.before.bio!==x.after.bio||x.before.focus!==x.after.focus)
 const added=t.changes?.some(x=>!x.before.goals.includes(title)&&x.after.goals.includes(title))
 const context=t.bio+' '+t.focus
 const retail=/订单|物流|电商|order|shipping|e-commerce/i.test(context)
 const field=retail?'an online ordering and delivery service':/支付|payment/i.test(context)?'a payment service':
  /数据|data/i.test(context)?'a data platform':/移动|手机|mobile/i.test(context)?'a mobile app':'your current project'
 const scene=brief.scene.slice()
 if(!changed&&!added&&!/风险|risk/i.test(title))return scene
 brief.adapted=true
 if(/风险|risk/i.test(title)){
  const test=brief.key==='transfer'
  return [test?'Release planning':'Launch review','Release manager',
   'Your team is preparing '+(test?'a major update to ':'a new feature for ')+field+'.',
   'Explain one launch risk and how you would reduce it.',
   test?'What concerns you most about this update?':'What could go wrong when we release this feature?',
   test?'How would you limit the impact?':'How would you manage that risk?',
   test?'Older clients may still rely on the previous format.':'A sudden increase in traffic could slow the service down.',
   test?'I would keep both formats available until all clients upgrade.':'I would roll it out gradually and monitor response times.']
 }
 if(title===goals[3]&&/选型|选择|理由|choice/i.test(t.focus)&&brief.key!=='transfer'){
  const name=retail?'Order fulfillment':'System design'
  Object.assign(brief.difficulty,{style:'choice',reasons:1,followups:1})
  return [name,'Technical interviewer','You are selecting a design for '+field+'.',
   'Make a technical choice. Give one reason when the interviewer follows up.',
   'Would you send updates immediately or put them in a queue?','Why did you choose that approach?',
   'I would put them in a queue.','It would let us retry failed deliveries without delaying the customer.']
 }
 if(!goals.includes(title)&&!templates.some(x=>x[1].includes(title))){
  const test=brief.key==='transfer'
  const target=/^[a-zA-Z][a-zA-Z ,.'’()?!-]*$/.test(title)?title:
   /协作|团队|冲突/.test(title)?'Explain how to work together and agree on a next step.':
   /原因|理由|决策/.test(title)?'Explain your decision and give one reason.':'Describe your situation and agree on a next step.'
  return [test?'Project handover':'Project discussion',test?'Project lead':'Colleague',
   'You are discussing '+field+' with '+(test?'a new project lead.':'a colleague.'),target,
   test?'What needs our attention before the handover?':'What would you suggest for this project?',
   test?'What should we do about it?':'Why would that help?',
   test?'We need to review the release plan.':'I would run a short trial first.',
   test?'Let’s schedule a review with the team.':'It would give us time to fix problems before launch.']
 }
 if(goals.includes(title))scene[2]+=' Your experience includes work on '+field+'.'
 if(changed&&title===goals[1]&&retail&&brief.key!=='transfer')return practiceScene({style:'project'},3)
 return scene
}
function prepareDifficulty(brief){
 const t=topic(brief.topic)
 if(!t||!brief.key||brief.kind==='临时对话')return
 const prior=brief.retryOf&&record(brief.retryOf)
 if(prior?.difficulty){
  Object.assign(brief,{planSnapshot:prior.planSnapshot,difficulty:prior.difficulty,challenge:prior.challenge,
   role:prior.role,scene:prior.scene,time:prior.time,adapted:prior.adapted})
  return
 }
 brief.planSnapshot=topicConfig(t)
 const base=difficultyBase(t,brief.title)
 const transfer=brief.key==='transfer'
 const rule=brief.difficulty=transfer?{
  ...sameConditions(base?.difficulty),action:'transfer',sources:base?[base.id]:[],
  why:base?'换一个情境，按原口语基线的要求评估。日常新增的挑战不带入本场。':'还没有可比基线，本场只记录实际表现。'
 }:nextDifficulty(t,brief.title)
 if(brief.key==='base'&&!t.base.includes(brief.title)){
  Object.assign(rule,sameConditions(),{action:'baseline',sources:[],why:'首次有效作答将建立这个目标的口语基线。'})
  delete rule.rating
 }
 if(rule.style==='project'||rule.style==='choice'){
  const previous=difficultyRows(t,brief.title).at(-1)
  const cases=rule.style==='project'?projectCases:choiceCases
  const index=transfer?(brief.final?5:4):previous?.scene?.[0]===cases[3][0]?1:3
  brief.scene=practiceScene(rule,index)
 }else if(transfer){
  const scenes=transferCases[goals.indexOf(brief.title)]
  if(scenes)brief.scene=scenes[brief.final?1:0]
 }
 brief.scene=adjustedScene(brief,t)
 if(brief.adapted&&/java|工程师|开发|技术|engineer/i.test(t.bio))brief.role='Backend engineer'
 rule.summary=difficultyLabel(rule)
 brief.challenge=rule.summary
}
function difficultyComparison(r){
 const rule=r.difficulty
 if(!r.sample||!r.goal||!usableDifficulty(r)||rule?.action!=='transfer'||r.variant)return
 const base=record(rule.sources[0])
 if(!base?.sample||!base.goal||!usableDifficulty(base)||base.title!==r.title||base.topic!==r.topic)return
 const index=goals.indexOf(r.title)
 const source=base.scene||situations[index]
 if(!source||base.adapted||r.adapted||source[0]===r.scene[0])return
 const turn=sampleAnswerIndex(r),baselineTurn=sampleAnswerIndex(base,source)
 if(turn<0||baselineTurn<0)return
 let comparison
 if(rule.style==='project'&&rule.followups===0)comparison=['未改善','两次都能连续说清职责和难点。','都先介绍职责，再解释一个难点。','两次都能准确描述过去负责的工作。','职责和难点的说法都符合面试语境。','更换了项目词汇，句式变化不大。','都完成两项要求，未增加追问。']
 else if(rule.style==='choice')comparison=['未改善','两次都能说完自己的选择。','两次都先做选择，再解释原因。','选择和理由的句式可理解。','两次都按追问说明原因。','都给出一个支持选择的理由。','完成相同要求，仍可加强理由的具体性。']
 else if(index===0)comparison=['有进步','都能直接开始介绍。','这次把年限和当前工作连在一起。','工作经历和现在的职责使用了合适的时态。','介绍与新角色的交流目的相符。','增加了职责相关的具体动词。','补充了当前职责和兴趣，信息更完整。']
 else if(index===2)comparison=['未改善','两次都能直接作答。','都先说明选择，再解释代价。','关键动词和逻辑关系清楚。','都符合设计讨论的口吻。','主题词有变化，句式仍较接近。','两次都说出方案及取舍，未见明显变化。']
 else if(index===3)comparison=['未改善','两次都能直接给出应对方式。','先提出措施，再说明观察对象。','两次条件表达均能传意。','都能回应临时变化。','两次仍主要用 I would 开头。','完成追问，仍可补充选择依据。']
 if(!comparison)return
 return {outcome:comparison[0],dimensions:comparison.slice(1),turn,baselineTurn}
}

function briefConditions(r){
 const rule=r.difficulty
 if(!rule)return ''
 return `<div class="voice-conditions">
  <span>${rule.followups===0?'No follow-up questions':rule.followups+' follow-up question'}</span>
  ${rule.reasons?'<span>Give one reason</span>':''}
  ${rule.action==='simplify'?'<span>Short, direct questions</span>':''}
 </div>`
}
function briefContext(r){
 const rule=r.difficulty
 if(!rule)return ''
 const adjusted=r.adapted?`<p class="small">训练重点 · ${esc(r.planSnapshot.focus)}<br>根据已确认的背景和目标选用预设英文素材，可能与描述有出入。</p>`:''
 const rating=rule.rating?'上次你觉得「'+esc(rule.rating)+'」。':''
 return `<div class="voice-context"><p>${rating}${esc(rule.why)}</p>${adjusted}</div>`
}
function difficultyLinks(ids=[],exclude){
 const rows=ids.filter(id=>id!==exclude).map(record).filter(Boolean)
 if(!rows.length)return ''
 return `<details class="difficulty-sources"><summary>查看依据 · ${rows.length} 场</summary>
 ${rows.map(r=>line('feedback:'+r.id,'wave','',md(r.date)+' · '+r.kind,
 [r.scene?.[0]||r.title,r.rate?'感受「'+r.rate+'」':''].filter(Boolean).join(' · '))).join('')}</details>`
}
function difficultyAtPractice(r,timing=''){
 const x=r.planSnapshot,rule=r.difficulty
 if(!x||!rule)return ''
 return `<details class="practice-conditions"><summary>当时的训练安排 · ${esc(rule.summary)}</summary>
  <div class="stack tight">
   ${timing}<p>${esc(r.scene?.[0])} · ${esc(rule.why)}</p>
   ${difficultyLinks(rule.sources)}
   <p class="small">${esc(x.name)} · 每天 ${x.minutes} 分钟 · 至 ${esc(x.end)}</p>
   <p>目标 · ${esc(x.goals.join('、'))}</p>
   <p>训练重点 · ${esc(x.focus)}${x.priority?' · 优先练习「'+esc(x.priority)+'」':''}</p>
   <p>背景 · ${esc(x.bio)}</p>
  </div></details>`
}
function difficultyPanel(r,t){
 const valid=usableDifficulty(r)
 const daily=t&&r.kind!=='临时对话'&&r.key!=='transfer'
 const recordOnly=!daily||!valid
 const buttons=['太简单','合适','太难'].map(x=>`<button type="button" data-do="rate:${esc(r.id)}:${x}" aria-pressed="${r.rate===x}" class="${r.rate===x?'soft':'btn'}">${x}</button>`).join('')
 let result=''
 if(recordOnly){
  const note=!t||r.kind==='临时对话'?'临时对话只记录本次感受，不影响专题难度。':
   !valid?'本场中断或证据不足，暂不调整难度。':'迁移沿用原口语基线。难度感受单独记录，不改变可比条件。'
  result=`<p class="small">${note}</p>`
 }else if(r.rate){
  const next=nextDifficulty(t,r.title,r)
  const old=difficultyRows(t,r.title).at(-1)!==r||!t.goals.includes(r.title)||t.state!=='进行中'
  result=`<div class="summary stack tight" aria-live="polite">
   <div><small class="green">${old?'当时的练习建议':'下一场日常练习'} · ${esc(r.title)}</small>
    <h3>${esc(next.summary)}</h3></div><p>${esc(next.why)}</p>
   <p class="small">你的感受是「${esc(r.rate)}」。这里只结合该目标的有效练习，其他目标和口语基线不变。</p>
   ${difficultyLinks(next.sources,r.id)}
  </div>`
 }
 return `<div id="difficultyFeedback">${panel('本次难度',`<div class="tags">${buttons}</div>${result}`,r.rate?chip('已记录'):'')}</div>`
}
function rateConversation(id,value){
 const r=record(id)
 if(!r||r.words)return
 r.rate=value
 save()
 const target=$('#difficultyFeedback')
 if(target&&view==='feedback'&&param===id){
  target.outerHTML=difficultyPanel(r,topic(r.topic))
  $('#difficultyFeedback [aria-pressed="true"]')?.focus({preventScroll:true})
 }
 toast('难度反馈已保存','success')
}

function scenarioFindings(r,first,last){
 if(r.signal==='listening')return {
  strength:'听不懂时主动说明了困难，让对方有机会换一种问法。',
  priority:'先听清对方要了解的内容。下次聚焦自己的职责和一个难点。',
  lead:first,notes:[
   '能直接说明没有听懂。','本轮只说明了理解上的困难。','用完整句子说明自己没能理解问题。',
   '说明困难的措辞符合面试语境。','项目描述样本不足，暂不判断。','尚未交代项目中的职责和难点。'
  ]}
 if(r.signal==='expression')return {
  strength:'已经作出选择，也明确说出了对方追问的是原因。',
  priority:'保留问题难度，练习把选择和一个具体理由连起来。',
  lead:last,notes:[
   '可以直接说出选择，解释理由时未能继续。','理解了问题与追问之间的关系。','选择的句式准确。',
   '能自然说明自己表达上的困难。','只给出了选择，还缺少支持理由。','追问已听懂，但没有说明选型依据。'
  ]}
 if(r.difficulty?.style==='choice'){
  const effort=r.signal==='effort'
  return {strength:'先说明技术选择，再给出一个支持理由。',
   priority:effort?'给理由时有重复和重新组织。保持同样要求，在新情境里再练一次。':'下次可以把理由和项目的具体限制联系起来。',
   lead:last,notes:[
    effort?'重组了措辞，最后仍说出了原因。':'能直接回应选型追问。','先说选择，再说明原因，顺序清楚。','选择和原因都表达清楚。',
    '回答符合技术讨论的语境。','能用原因或结果解释自己的选择。','回答了 1 次追问，给出了 1 个选型理由。'
   ]}
 }
 if(r.difficulty?.style==='project'){
  const more=r.difficulty.followups>0
  return {strength:'清楚地说明了自己负责的工作和一个具体难点。',
   priority:more?'把追问中的做法和遇到的困难联系得更紧。':'下次可以试着应对一次临时追问。',
   lead:more?last:first,notes:[
    '能够连续交代职责和难点。','从个人贡献过渡到项目难点，顺序清楚。','描述过去的职责时，关键动词的时态正确。',
    '能用直接的口语说法突出困难。','职责和难点分别使用了不同句式。',more?'完成了原任务，也回应了新增的追问。':'达成了本场要求，本场没有安排追问。'
   ]}
 }
}
