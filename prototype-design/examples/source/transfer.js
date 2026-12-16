// 说明卡之前锁定名单。仅原型预设片段有教学判定，真实录音只呈现待核实状态。
function prepareTransfer(task){
 if(task.key!=='transfer')return
 const available=d.words.filter(w=>w.status==='正常')
 const groups={mixed:[0,3,2,1],repeat:[1],shown:[2,3]}
 const candidates=task.title===goals[1]?(groups[d.example?.kind]||[3,1,2]):[]
 const selected=task.targets||candidates.map(i=>available.find(w=>w.en===samples[i][0])?.id)
 task.targets=[...new Set(selected)].filter(id=>available.some(w=>w.id===id))
}

function transferExamples(task){
 if(task.final||task.title!==goals[1])return []
 switch(d.example?.kind){
  case 'shown':return [
   {id:'shown',label:'示范后复用'},{id:'alternate',label:'示范后换种说法'},
   {id:'plainAlt',label:'主动替代'},{id:'noChance',label:'没有机会'},
   {id:'unknown',label:'关键录音缺失'},{id:'incompleteGoal',label:'任务未达成'}]
  case 'mixed':return [{id:'mixed',label:'四项不同表现'}]
  case 'repeat':return [{id:'repeat',label:'同场多次使用'}]
  default:return [...(topic(task.topic)?.goals.includes(goals[3])?[{id:'paired',label:'同场两个目标'}]:[]),{id:'misheard',label:'转写有误'},{id:'gap',label:'关键录音缺失'}]
 }
}
function prepareTransferExample(r,id){
 const interview=(text)=>({mine:false,text})
 const answer=(text,extra={})=>({mine:true,text,...extra})
 const prompt='One of the biggest challenges was downtime for my team. What was your biggest challenge?'
 const alt='The hardest part was keeping the service available. I moved the data in batches and avoided downtime.'
 r.variant=id
 r.sample=true
 r.pending=['unknown','gap'].includes(id)
 r.goal=!r.pending&&id!=='incompleteGoal'
 r.incomplete=r.pending
 switch(id){
 case 'paired':
  r.turns.push(interview('What would you do if traffic spiked during the migration?'),
   answer('I would slow down the migration and watch response times so that customers could keep using the service.'))
  r.otherGoals=[{title:goals[3],comparison:{outcome:'有进步',turn:5,baselineTurn:1,dimensions:[
   '保持直接作答，能顺畅补充原因。','把措施、监测指标和用户影响连在一起。',
   '两次均能正确使用条件语气。','把动作和目的用 so that 自然衔接。',
   '从单一动作扩展到一组具体操作。','说明做法的同时交代了保护用户体验的目的。'
  ]}}]
  break
 case 'mixed':
  r.turns=[
   interview('What did you do on this project?'),
   answer('I was… I was re… I was responsible for moving the data.',{pause:5}),
   interview('What did you discover and how did you handle it?'),
   answer('It turned that the configuration was wrong. We ran a problem into. I fixed the settings and the migration succeeded.'),
   interview('What was particularly challenging?'),
   answer('I can’t remember the expression I wanted to use for the biggest challenge.')]
  break
 case 'repeat':
  r.turns=[
   interview('Did anything go wrong during the migration?'),
   answer('We ran into a routing issue. We also ran into a timeout.'),
   interview('What happened next?'),
   answer('We ran into a cache issue and then ran into a database lock. It turned out that the cache was stale. I cleared it and the migration succeeded.')]
  break
 case 'shown':
  r.turns=[interview(prompt),answer('One of the biggest challenges was keeping the service available. I moved the data in batches and avoided downtime.')]
  break
 case 'alternate':case 'plainAlt':
  r.turns=[interview(id==='alternate'?prompt:'What made it difficult?'),answer(alt)]
  break
 case 'noChance':
  r.turns=[interview('Please just confirm your role and the delivery date.'),answer('I led the migration. We delivered on time on Friday.')]
  break
 case 'unknown':case 'gap':
  r.turns=[interview('How did you work out what went wrong?'),
   answer(id==='unknown'?'We ran into a configuration issue.':'We ran into a configuration issue. It turned out that the configuration was wrong.'),
   interview('And the most challenging part?'),
   ...(id==='gap'?[answer('Could you clarify the question?'),interview('What was difficult about it?')]:[]),
   answer('',{missing:true})]
  break
 case 'incompleteGoal':
  r.turns=[interview('What made it difficult, and how did you resolve it?'),answer('The hardest part was… Well, that’s all.')]
  break
 case 'misheard':
  r.turns=[interview('What did you find during the migration?'),
   answer('It turned that the configuration was wrong.',{spoken:'It turned out that the configuration was wrong.'}),
   interview('How did you handle it?'),
   answer('We ran into a configuration issue. The hardest part was avoiding downtime. I changed the setting and we finished on time.')]
  break
 }
}

// 保留每个命中的回合和片段。同一句中的两个实例分别计数，同一场只写一次历史。
function matchPhrases(i,text){
 const rules=[
  /\bresponsible for [a-z]+ing\b/gi,
  /\b(?:ran|run|runs|running) into (?:a |an |some )?(?:[a-z-]+ ){0,3}?(?:problems?|issues?|timeouts?|locks?|difficulty|errors?)\b/gi,
  /\bone of the (?:biggest|greatest) challenges was\b/gi,
  /\bit turn(?:ed|s)? out that\b/gi
 ]
 return text.match(rules[i])||[]
}
const missingEvidenceNote='关键录音缺失，暂时无法判断这条表达。'
function assessPhrase(w,r){
 const i=samples.findIndex(a=>a[0]===w.en)
 const turns=turnsOf(r)
 const outcome=(result,why,turnIndex,extra={})=>({result,why,turnIndex,count:0,turns:turnIndex>=0?[turnIndex]:[],...extra})
 const uncertain=()=>outcome('证据不足','缺少可核对的原声，暂不调整进度。',turns.findIndex(x=>x.missing||x.mine))
 if(!r.sample||i<0||i>3)return uncertain()
 let prompt=-1,usedPrompt=-1
 const hits=[]
 for(const [index,t] of turns.entries()){
  if(t.missing||!t.text)continue
  const tokens=matchPhrases(i,t.text)
  if(!tokens.length)continue
  if(!t.mine){prompt=index;continue}
  if(prompt>=0){usedPrompt=index;continue}
  for(const quote of tokens)hits.push({index,quote})
 }
 if(hits.length){
  const first=hits[0].index
  if(i===0&&r.variant==='mixed')return outcome('困难使用','多次重新起句后独立说对，完成了职责说明。',first)
  const why=i===1?'独立用出合理变体，具体问题随情境变化。':'独立、自然地用出目标表达。'
  return outcome('流畅使用',why,first,{count:hits.length,hits,turns:[...new Set(hits.map(h=>h.index))]})
 }
 if(usedPrompt>=0)return outcome('提示后使用','在面试官示范后正确复用，沟通有效。独立调取和替代次数不变。',usedPrompt,{prompt})
 const mine=re=>turns.findIndex(t=>t.mine&&!t.missing&&re.test(t.text))
 const errorAt=i===3?mine(/it turned that/i):i===1?mine(/ran a problem into/i):-1
 if(errorAt>=0)return outcome('使用错误',i===3?'转写中的结构缺少 out。可回听并更正原话。':'动词和介词的位置有误。',errorAt)
 if(i===2){
  const forgotten=mine(/can.t remember the expression/i)
  if(forgotten>=0)return outcome('未能调取','本人明确表示想不起用于描述挑战的表达。',forgotten)
  const alt=mine(/the hardest part was/i)
  if(alt>=0){
   if(r.goal && !r.pending)return outcome('本次未观察到','用 “The hardest part was …” 完成了难点说明，原表达的调取能力仍未知。',alt,{prompt})
   return outcome('证据不足','没有完成难点说明，不能据此记为主动替代或未能调取。',alt,{prompt})
  }
  const missing=turns.findIndex(t=>t.missing)
  if(missing>=0)return outcome('证据不足',missingEvidenceNote,missing)
 }
 if(r.variant==='noChance'||['shown','alternate','plainAlt','incompleteGoal'].includes(r.variant)&&i===3)
  return outcome('没有使用机会','本轮没有要求说明'+(i===3?'排查发现。':'项目难点。'),0)
 return outcome('证据不足','没有足够证据判断这条表达，保留原进度。',-1)
}

function compareProject(r){
 if(!r.sample||!r.goal||r.pending||r.incomplete||r.title!==goals[1]||r.variant&&!['main','paired'].includes(r.variant))return
 const first=goalRecords(topic(r.topic),r.title,r).findLast(a=>isGoalBase(a)&&usableDifficulty(a)&&a.goal)
 if(!first?.sample)return
 const baselineTurn=turnsOf(first).findIndex(t=>t.mine&&/um, was the response time/i.test(t.text))
 if(baselineTurn<0)return
 const text=turnsOf(r).filter(t=>t.mine).map(t=>t.text).join(' ')
 if(!(r.final?/restored the service/i:/migration went smoothly/i).test(text))return
 return {outcome:'有进步',baselineTurn,turn:r.variant==='paired'?3:turnsOf(r).findLastIndex(t=>t.mine),dimensions:r.final?[
  '从介绍卡顿转为连续讲述故障经过。','先后交代了四个故障，最后说明服务恢复。','过去时和问题搭配准确，基线也基本准确。','能在不同故障间自然替换宾语。','故障词汇更具体，句式仍有重复。','交代了处置与结果，下一步可补充恢复时间。'
 ]:[
  '基线描述难点时有填充词，这次连贯说完。','从罗列问题和修复，进步到说明难点、原因和结果。','两次的过去时都基本准确。','用更自然的搭配说出配置问题。','增加了具体障碍和排查发现的表达。','讲清个人处理方式，还交代了迁移结果。'
 ]}
}
function settleTransfer(r,redo=false){
 if(r.key!=='transfer')return
 if(!r.targets)r.targets=r.evidence?.map(x=>x.id)||[]
 const previous=r.evidence||[]
 r.evidence=r.targets.map(word).filter(Boolean).map(w=>{
  const e=assessPhrase(w,r)
  const old=previous.find(x=>x.id===w.id)
  const note=!r.sample?'等待核实':redo?replaceWordOutcome(w,r,e.result,e.count):reviewWord(w,r,e.result,e.count)
  if(note===null&&old)return old
  const h=w.history.find(h=>h.id===r.id)
  return {...e,id:w.id,note,formal:!!h?.formal,prior:h?.prior||wordSnapshot(w),level:h?.level??w.level,due:h?.due??w.due}
 })
 r.comparison=compareProject(r)||difficultyComparison(r)
}


function markMatches(text,quotes){
 if(!text)return ''
 let from=0,parts=''
 for(const {quote} of quotes){
  const start=text.indexOf(quote,from)
  if(start<0)continue
  parts+=esc(text.slice(from,start))+'<mark>'+esc(quote)+'</mark>'
  from=start+quote.length
 }
 return parts+esc(text.slice(from))
}
function evidenceQuote(r,e,index,label){
 const turn=turnsOf(r)[index]
 if(!turn)return ''
 const quotes=e.hits?.filter(hit=>hit.index===index)||[]
 const round=turnsOf(r).slice(0,index+1).filter(t=>t.mine).length
 const text=turn.missing?'这段录音缺失':turn.text
 return `<div class="matchQuote"><div class="english">${markMatches(text,quotes)}</div>
  ${B('locateTurn:'+r.id+':'+index,(label||(turn.mine?'我的回答':'对方提问'))+(turn.mine?' · 第 '+round+' 轮':'')+(quotes.length>1?' · '+quotes.length+' 次':'')+I('right'),'link')}</div>`
}
function transferRow(r,e){
 const w=word(e.id)
 if(!w)return ''
 const h=w.history.find(x=>x.id===r.id)
 const before=h?.prior||e.prior,after=h||e
 const changed=(a,b)=>a===b?a+'（保持）':a+' → '+b
 const level=before?changed(levels[before.level],levels[after.level]):''
 const date=before?.due?(before.due===after.due?'保留 '+md(after.due)+(after.due<=r.date?' · 仍待复习':' 复习'):md(before.due)+' → '+md(after.due)):'尚未安排复习'
 const delta=before?.due?' · '+intervals[after.gap??before.gap]+' 天档':''
 const title=e.result==='流畅使用'?'':e.result==='本次未观察到'?'gray':'amber'
 const count=e.count??0
 const extra=e.formal&&[results[2],results[3]].includes(e.result)?(e.result===results[2]?'针对错误强化':'重新强化'):''
 const context=e.prompt>=0?evidenceQuote(r,e,e.prompt,'面试官先示范'):''
 const reason=turnsOf(r)[e.turnIndex]?.missing?missingEvidenceNote:e.why||e.note
 const quotes=context+(e.turns||[]).map(i=>evidenceQuote(r,e,i)).join('')
 const fold='transfer-'+r.id+'-'+w.id
 return `<article class="transferRow">
  <div class="spread tags"><h3 class="english" lang="en">${esc(w.en)}</h3>${chip(e.result,title)}</div>
  <div class="transferEffect">
   <b class="${e.formal?'green':''}">${e.formal?'抵扣 1 次正式复习':'未抵扣复习'}</b>
   <span>使用 +${count} 次 · 独立使用 +${count?1:0} 场</span>
  </div>
  <div class="small">${esc(level)}${esc(delta)}<br>${esc(date)}${extra?' · '+extra:''}${h?.result===results[4]&&before?.miss>=2?' · 下次辅助回忆':''}</div>
  <div class="transferOutcome">
   ${quotes?`<details class="transferProof" data-fold="${esc(fold)}" ${filters[fold]?'open':''}>
    <summary>原话与判定理由</summary>
    <div class="stack tight"><p class="small">${esc(reason)}</p>${quotes}</div>
   </details>`:`<p class="small">${esc(reason)}</p>`}
   ${B('word:'+w.id,'语块历史'+I('right'),'link')}
  </div>
 </article>`
}
function transferPanel(r){
 if(r.key!=='transfer')return ''
 if(!r.sample)return panel('语块迁移','<p class="small">原声需要核实。尚未计入使用场次，复习计划保持不变。</p>')
 const rows=r.evidence||[]
 if(!rows.length)return panel('语块迁移','<p class="small">本场没有可核对的入选语块，仍可查看沟通表现。</p>')
 const credits=rows.filter(x=>x.formal).length
 const text=`<div class="transferList">${rows.map(e=>transferRow(r,e)).join('')}</div>`
 return panel('语块迁移 · '+rows.length+' 条',text,chip('抵扣 '+credits+' 次复习',credits?'':'gray'))
}
