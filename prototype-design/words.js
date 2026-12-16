const results=['流畅使用','困难使用','使用错误','未能调取','本次未观察到']
const types=['固定表达','句型框架','常用搭配','短语动词','话语标记','专业表达']
const dueText=w=>w.status!=='正常'?'已停止排期':!w.due?'首次强化后安排复习':w.due===today?'今日到期':w.due<today?'已逾期 '+(-delta(w.due))+' 天':md(w.due)+' 复习'
let pendingWord,practice,query=''
function filteredWords(){
 let f=filters.book||'全部'
 return d.words.filter(w=>f==='已归档'?w.status==='已归档':f==='已暂停'?w.status==='暂停':f==='待复习'?w.status==='正常'&&w.due&&w.due<=today:f==='待强化'?w.status==='正常'&&w.stage<2:w.status!=='已归档').filter(w=>[w.en,w.zh,w.ex,w.use,w.notes,w.source,w.original,...w.more.flatMap(x=>[x.source,x.ex,x.original])].join(' ').toLowerCase().includes(query.toLowerCase()))
}
function wordRows(){
 const rows=filteredWords()
 if(!rows.length&&!query&&filters.book==='待复习'){
  const next=d.words.filter(w=>w.status==='正常'&&w.due>today).sort((a,b)=>a.due.localeCompare(b.due))[0]
  return empty('今天没有到期复习。'+(next?'下次复习在 '+md(next.due)+'。':'新收藏完成首次强化后，次日开始复习。'),
   d.words.some(w=>w.status==='正常'&&w.stage<2)?B('filter:book:待强化','查看待强化语块','soft'):'')
 }
 return rows.map(w=>B('word:'+w.id,`<span class="od-fill od-field">
   <b class="english">${esc(w.en)}</b><small>${esc(w.zh)}</small>
   <span class="tags">${chip(stages[w.stage],w.stage===2?'':'amber')+chip(levels[w.level],'gray')+(w.status==='正常'?'':chip(w.status,'gray'))}
    <small class="wordDue">${dueText(w)}</small>
   </span>
  </span>${I('right')}`,'line')).join('')||empty(query?'没有找到匹配的语块。试试其他关键词，或切换筛选条件。':'这里还没有语块。可调整筛选条件，或手动添加表达。')
}
pages.book=()=>`<div class="stack bookPage">
 ${param==='remaining'?`<div class="exampleBar spread"><b>${filters.book==='待复习'?'待复习的语块':'语块笔记本'}</b>${B('nav:today',I('back')+'返回今日训练','link')}</div>`:''}
 <div class="toolbar"><span class="small">${d.words.filter(w=>w.status!=='已归档').length} 条收藏</span>
  <div class="tags">${B('extra',I('bolt')+'加练','btn')+B('addWord',I('plus')+'添加语块','primary')}</div>
 </div>
 <section class="panel bookPanel" aria-label="收藏列表">
  <div class="bookFilters">
   <label class="bookSearch">${I('search')}<input type="search" id="wordSearch" value="${esc(query)}" maxlength="120" placeholder="搜索英文表达或中文释义" aria-label="搜索英文表达或中文释义"></label>
   ${tabs('book',['全部','待复习','待强化','已暂停','已归档'],filters.book||'全部')}
  </div>
  <div id="wordRows" class="wordList">${wordRows()}</div>
 </section></div>`
document.addEventListener('input',e=>{if(e.target.id==='wordSearch'){query=e.target.value.trim();$('#wordRows').innerHTML=wordRows()}})
function isFormalReview(h){
 return h.formal ?? (!h.id && results.slice(0,4).includes(h.result))
}
function wordChange(h){
 const level = h.before !== undefined && h.before !== h.level ? levels[h.before]+' → '+levels[h.level] : levels[h.level]
 const when = h.due ? '下次复习 '+h.due+(intervals[h.gap]?' · '+intervals[h.gap]+' 天档':'') : '尚未排期'
 return [stages[h.stage],level,when].filter(Boolean).join(' · ')
}
function historyEvidence(w,r){
 if(!r || r.words) return ''
 const proof = w.proof.find(p=>p.id===r.id)
 const observed = r.evidence?.find(e=>e.id===w.id)
 const turns = (r.turns||[]).map((t,i)=>({...t,i})).filter(t=>t.mine)
 const indices = observed?.turns?.length ? observed.turns : [observed?.turnIndex]
 const relevant = turns.filter(t=>indices.includes(t.i))
 const clips = relevant.length ? relevant : turns.filter(t=>matches(w.en,t.text||''))
 const context = proof?.scene || r.scene?.[0]
 return `${context?`<small class="english">${esc(context)}</small>`:''}
 ${proof?`<p class="green">独立使用 ${proof.count} 次 · 计 1 场</p>`:''}
 ${clips.map(t=>`<div class="answer"><p class="english">${markMatches(t.text,observed?.hits?.filter(hit=>hit.index===t.i)||[])}</p>
 <div class="tags">${t.missing?'<small>原声缺失</small>':B('play:'+r.id+':'+t.i,I('play')+(t.clip?'回听原话':'朗读示例原话'),'link')}
 ${B('locateTurn:'+r.id+':'+t.i,'第 '+(turns.findIndex(x=>x.i===t.i)+1)+' 轮原话'+I('right'),'link')}</div></div>`).join('')}`
}
function historyRows(w){
 return [...w.history].reverse().map(h=>{
  const r=record(h.id)
  const pending=h.result==='证据不足'||(r?.words&&r.pending)
  return `<div class="strip"><div class="spread tags"><b>${esc(h.result)}</b><small>${h.date}</small></div>
  <div class="tags">${r?chip(r.kind,'gray'):''}${isFormalReview(h)?chip('正式复习 1 次'):r&&!r.words?chip('未抵扣复习','gray'):''}${pending?chip('待核实','amber'):r?.revised?chip('已重评','blue'):''}</div>
  ${historyEvidence(w,r)}
  ${h.note?`<p>${esc(h.note)}</p>`:''}<p class="small">${wordChange(h)}</p>
  ${r?B('feedback:'+h.id,'查看依据'+I('right'),'link'):''}</div>`
 }).join('')||empty('完成练习后，这里会保留每次表现和等级变化。')
}
function wordSourceLink(w,label){
 const r=record(w.origin)
 if(!r)return ''
 // 编辑过转写后，句序可能变化。只有原句仍对应时才精确定位，否则定位原回合。
 const turn=w.sourceTurn!=null&&r.turns?.[w.sourceTurn]
 if(!turn)return B('feedback:'+w.origin,label,'link')
 const exact=w.sourceSentence!=null&&sentenceAt(turn,w.sourceSentence)?.text===w.original
 return B('locateTurn:'+w.origin+':'+w.sourceTurn+(exact?':'+w.sourceSentence:''),label,'link')
}
function collectionQuote(w){
 if(!w.fragment)return esc(w.original)
 const {start,end}=w.fragment
 return esc(w.original.slice(0,start))+'<mark>'+esc(w.original.slice(start,end))+'</mark>'+esc(w.original.slice(end))
}
function collectionSource(w,editing=false){
 const details=w.scene||w.context||w.advice
 const picker=editing&&w.original&&w.original.trim().includes(' ')
 return `<div class="collectionSource">
  <small class="green">${esc(w.source)}</small>
  ${w.original?`<p lang="en" class="english" ${editing?'id="sourceQuote"':''}>${collectionQuote(w)}</p>`:''}
  ${picker?`<div id="quotePicker">${B('selectQuote',w.fragment?'调整片段':'选取片段','link')}</div>`:''}
  ${details?`<details ${editing?'':'open'}><summary>${w.advice?'查看建议与原意':'查看当时语境'}</summary>
   ${w.scene?`<small>${esc(w.scene)}</small>`:''}
   ${w.context?`<p><small>${esc(w.context.speaker)}</small>　<span lang="en" class="english">${esc(w.context.text)}</span></p>`:''}
   ${w.advice?`<p class="green">表达意图 · ${esc(w.advice.intent)}</p>
    <p lang="en" class="english">${esc(w.advice.example)}</p><p class="small">${esc(w.advice.why)}</p>`:''}
  </details>`:''}
  ${editing?'':wordSourceLink(w,'回到原记录'+I('right'))}
 </div>`
}
function collectionEntry(w){
 return `<article class="wordExample stack tight">
  <p lang="en" class="summary english">${esc(w.ex)}</p>${collectionSource(w)}
 </article>`
}
function collectionActions(w,afterSave=false){
 const id=w.id,labels=[]
 const action=(mode,name)=>labels.push(B('practice:'+id+':'+mode,name,labels.length?'btn':'primary'))
 const saved=Object.values(d.practiceDrafts||{}).filter(p=>p.id===id)
 if(w.status!=='正常'){
  if(!afterSave)labels.push(B('manage:'+id+':正常','恢复训练','primary'))
 }else{
  if(w.miss>=3)action('hint','辅助回忆')
  else{
   if(w.due&&w.due<=today)action('review',saved.some(x=>x.mode==='review')?'继续复习':'开始复习')
   if(w.stage<2)action('learn',w.stage||saved.some(x=>x.mode==='learn')?'继续强化':'开始强化')
  }
  if(!afterSave||!labels.length)action('extra',afterSave?'立即加练':'自主加练')
  if(!afterSave)labels.push(B('manage:'+id+':暂停','暂停','quiet'))
 }
 if(!afterSave&&w.status!=='已归档')labels.push(B('manage:'+id+':已归档','归档','quiet'))
 return labels.join('')
}
function wordSchedule(w){
 if(w.status!=='正常')return '已停止排期，恢复时沿用已有记录。'
 const date=w.due?(w.due<today?'原定 ':'下次复习 ')+w.due+' · '+intervals[w.gap]+' 天档':'首次强化达标后，次日开始复习。'
 if(w.miss>=3)return '下次先做辅助回忆。'+date
 if(w.due&&w.due<today)return date+' · 今日补排'
 if(w.stage===1&&w.due)return date+'。强化可以继续，原定复习照常进行。'
 return date
}
pages.word=()=>{
 const w=word(param),f=w.history.filter(isFormalReview).length
 const tags=w.types||[w.type]
 const summary=`<div class="stack tight wordMeaning">
   <h1 class="english" lang="en">${esc(w.en)}</h1>
   <div><p>${esc(w.zh)}</p><p class="muted" lang="en">${esc(w.def)}</p></div>
   <div class="tags">${chip(stages[w.stage],w.stage===2?'':'amber')+chip(levels[w.level],'gray')+chip(w.status,w.status==='正常'?'gray':'amber')}</div>
  </div>
  ${w.due>today&&w.status==='正常'&&w.stage===2&&w.miss<3?reviewDates(w):`<div class="summary">${wordSchedule(w)}</div>`}
  <div class="tags wordActions">${collectionActions(w)}</div>`
 const sources=`<div class="tags">${tags.map(x=>chip(x,'gray')).join('')}<p>${esc(w.use)}</p></div>
  ${w.notes?`<p class="small details">备注 · ${esc(w.notes)}</p>`:''}
  ${[w,...w.more].map(collectionEntry).join('')}`
 return `<div class="stack"><section class="panel wordOverview">${summary}</section>
  <div class="two"><div class="stack">${panel('用法和来源',sources)}
  ${panel('迁移与复习',stats([[w.proof.reduce((n,p)=>n+p.count,0),'使用次数'],[w.proof.length,'独立场次'],[f,'正式复习']]))}</div>
  ${panel('训练历史','<div>'+historyRows(w)+'</div>')}</div></div>`
}

// 示例只支持常见结构。遇到未收录的表达时，保留输入供学习者补全。
const collectionSamples=[
 ['征求许可','Would you mind if we recorded the meeting?'],
 ['请对方做事','Would you mind sending the notes?'],
 ['固定表达改写','As a consequence, we had to postpone the launch.'],
 ['遇到问题','We ran into a configuration issue during deployment.']
]
const sampleTags=[
 ['常用搭配'],['短语动词','常用搭配'],['句型框架'],['句型框架'],
 ['固定表达','话语标记'],['句型框架'],['专业表达','常用搭配'],['句型框架']
]
function matches(en,s){
 const i=samples.findIndex(a=>a[0]===en)
 if(i>=0)return [
  /\bresponsible for\b/i,/\b(ran|run|running|runs) into (a |an |some )?([a-z-]+ ){0,3}((problem|issue|timeout|lock|error)s?|difficult(y|ies))\b/i,
  /\bone of the (biggest|greatest) challenges\b/i,/\bturn(ed|s)? out that\b/i,
  /\bas a result\b(?!\s+of\b)/i,/\bwalk(ed)? .+ through\b/i,/\btrade.off between\b/i,/\bwould you mind if (?:i|we)\b/i
 ][i].test(s)
 if(/^would you mind if we\b/i.test(en))return /\bwould you mind if we\b/i.test(s)
 if(/^would you mind doing/i.test(en))return /\bwould you mind \w+ing\b/i.test(s)
 const normalized=text=>text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 return !!normalized(en)&&(' '+normalized(s)+' ').includes(' '+normalized(en)+' ')
}
function sampleChunk(i){
 const w=newWord(samples[i])
 w.types=sampleTags[i]
 w.type=w.types[0]
 return w
}
function extractWord(s,direct=false){
 const i=samples.findIndex(a=>matches(a[0],s))
 let w
 if(i>=0)w=sampleChunk(i)
 if(i===7&&/\bif we\b/i.test(s)){
  w.en='Would you mind if we …?'
  w.zh='介意我们……吗？'
  w.ex=collectionSamples[0][1]
  w.q='征求大家对会议录音的许可。'
  w.q2='询问对方是否介意你们先记下要点。'
  w.ex2='Would you mind if we took some notes?'
 }else if(/\bwould you mind \w+ing\b/i.test(s)){
  w=newWord(['Would you mind doing …?','可以请你……吗？','to ask someone to do something politely',
   collectionSamples[1][1],'请对方做事','请同事把会议记录发给你。','请同事把文件发给客户。','Would you mind sending the file to the client?'])
 }else if(/\bas a consequence\b(?!\s+of\b)/i.test(s)){
  w=newWord(['as a consequence','因此','to introduce a consequence',collectionSamples[2][1],'说明结果',
   '说明因此只好推迟上线。','说明因此减少了投诉。','As a consequence, we received fewer complaints.'])
  w.type='固定表达'
  w.types=['固定表达','话语标记']
 }
 if(!w){
  w=newWord([s,'','',s,''])
  w.type='固定表达'
 }
 if(direct)w.en=s
 else if(!/…|\.\.\./.test(s)&&/[.!?]$/.test(s))w.ex=s
 return w
}
function manualWord(){
 modal('手动添加语块',`<div class="stack tight collectionForm">
  ${field('sentence','英文表达或完整句子','','area')}
  ${field('externalSource','出处（选填）','','text',false)}
  <p class="small">短表达可直接添加。输入整句后，先提炼可复用的语块，再核对释义和用法。</p>
  <div class="manualSamples"><small>填入示例</small><div class="tags">
   ${collectionSamples.map(([title],i)=>B('collectionSample:'+i,title,'tab')).join('')}
  </div></div>
 </div><div class="actions">${B('directWord','直接添加')+B('extract','提炼语块','primary')}</div>`)
}
function fromManual(direct){
 if(!valid())return
 const s=V('sentence'),source=V('externalSource')
 pendingWord=extractWord(s,direct)
 pendingWord.original=s
 pendingWord.source='手动添加'+(source?' · '+source:'')
 wordForm()
}
function fromConversation(j,id,k,advice,idx){
 const r=record(id),turns=turnsOf(r),t=turns[k]
 const text=idx==null?t.text:sentenceAt(t,idx)?.text
 if(!text)return
 const suggestion=advice&&voiceAdvice(r)[+advice-1]
 const scene=sceneFor(r)
 const round=answerNumber(r,k)+(t.mine?0:1)
 const label=j!=='turn'?'重点分析':t.mine?'我的发言':'对方发言 · '+speakerLabel(r,t)
 const adjacent=turns[+k+(t.mine?-1:1)]
 const w=pendingWord=j==='turn'?extractWord(text):sampleChunk(+j)
 Object.assign(w,{origin:id,original:text,sourceTurn:+k,ex:suggestion?.example||text,
  scene:[r.date,scene[0],scene[2]].filter(Boolean).join(' · '),
  source:r.title+' · '+label+' · 第 '+round+' 轮'})
 if(idx!=null)w.sourceSentence=+idx
 if(adjacent?.text)w.context={speaker:speakerLabel(r,adjacent),text:adjacent.text}
 if(suggestion)w.advice={intent:w.use,example:suggestion.example,why:suggestion.why}
 wordForm()
}

// 收藏只标记原句中的一段，保留原文和字符位置。首词、末词都能用键盘选中。
function selectQuote(){
 const tokens=[...pendingWord.original.matchAll(/\S+/gu)]
 const where=$('#quotePicker')
 where.innerHTML=`<p class="small" id="quotePrompt" aria-live="polite">依次点选片段的首词、末词。收藏时会保留整句。</p>
  <div class="quoteTokens" lang="en">${tokens.map((m,i)=>B('quoteToken:'+i,esc(m[0]),'english')).join(' ')}</div>
  <div class="spread tags">${B('clearQuote','选用整句','quiet')+B('useQuote','填入英文语块','link')+B('finishQuote','完成','link')}</div>`
 where.dataset.anchor=''
 where.querySelector('[data-do="useQuote"]').disabled=!pendingWord.fragment
 where.querySelectorAll('.quoteTokens button').forEach((el,i)=>{
  const f=pendingWord.fragment
  el.setAttribute('aria-pressed',!!f&&tokens[i].index>=f.start&&tokens[i].index<f.end)
 })
 where.querySelector('button').focus({preventScroll:true})
}
function quoteToken(index){
 const picker=$('#quotePicker'),w=pendingWord
 const points=[...w.original.matchAll(/\S+/gu)]
 const first=picker.dataset.anchor==='',anchor=first?+index:+picker.dataset.anchor
 const a=Math.min(+index,anchor),b=Math.max(+index,anchor)
 const start=points[a].index,end=points[b].index+points[b][0].replace(/[.,!?;:]+$/,'').length
 w.fragment={start,end}
 picker.dataset.anchor=first?index:''
 $$('.quoteTokens button').forEach((el,i)=>el.setAttribute('aria-pressed',i>=a&&i<=b))
 $('#quotePrompt').textContent=first?'再选末词，或点「完成」保留单词。':'已标记片段。可以重新选择，或点「完成」保留标记。'
 $('#sourceQuote').innerHTML=collectionQuote(w)
 picker.querySelector('[data-do="useQuote"]').disabled=false
}
function finishQuote(){
 const picker=$('#quotePicker')
 $('#sourceQuote').innerHTML=collectionQuote(pendingWord)
 picker.innerHTML=B('selectQuote',pendingWord.fragment?'调整片段':'选取片段','link')
 picker.querySelector('button').focus({preventScroll:true})
}
function wordForm(){
 const w=pendingWord,tags=w.types||[w.type]
 const tip=w.zh?'核对候选和来源，确认后内容只读。':'示例库暂未识别这条表达，请补充释义、用途和例句。确认后内容只读。'
 modal('确认收藏',`<div class="stack tight collectionForm">
  ${collectionSource(w,true)}
  <p class="small">${tip}</p>
  ${field('wen','英文语块',w.en,w.en.length>55?'area':'text')}
  ${field('wzh','中文释义',w.zh)+field('wdef','英文释义',w.def)+field('wuse','表达用途',w.use)}
  <fieldset id="wtype"><legend>语块类型 * <small>可多选</small></legend>
   <div class="tags">${types.map(x=>`<label><input type="checkbox" value="${x}" ${tags.includes(x)?'checked':''}><span>${x}</span></label>`).join('')}</div>
   <p class="error" role="alert"></p>
  </fieldset>
  ${field('wex','英文例句',w.ex,'area')+field('wnote','个人备注（选填）',w.notes,'text',false)}
  ${collectionDemo('checkWord:fail')}
 </div><div class="actions collectionFoot">${B('close','取消')+B('checkWord','确认收藏','primary')}</div>`)
 dialog.scrollTop=0
}
function collectionDemo(action){
 return `<details class="collectionDemo"><summary class="small">异常演示</summary>${B(action,'模拟保存失败','link')}</details>`
}
function checkWord(mode){
 if(!valid())return
 const tags=$$('#wtype input:checked').map(x=>x.value)
 if(!tags.length){
  $('#wtype .error').textContent='请至少选择一种类型'
  $('#wtype input').focus()
  return
 }
 const w=pendingWord
 Object.assign(w,{en:V('wen'),zh:V('wzh'),def:V('wdef'),type:tags[0],types:tags,use:V('wuse'),ex:V('wex'),notes:V('wnote')})
 if(mode==='fail')return failedWord('retryWord',true)
 compareWord()
}

// 只比较收藏过程中当前的候选。相似用法但结构不同的表达只能另存。
function chunkPattern(w){
 const s=w.en.toLowerCase().replace(/\s+/g,' ').trim()
 const fixed=(w.types||[w.type]).includes('固定表达')
 const structure=(group,key,core,slot)=>({group,key,core,slot,fixed})
 if(/^would you mind if (i|we)\b/.test(s)){
  const subject=/\bif we\b/.test(s)?'we':'I'
  return structure('mind','permit','Would you mind if …?',subject+' + 过去式动词，可换人称和动作')
 }
 if(/^would you mind \w+ing\b/.test(s))
  return structure('mind','request','Would you mind doing …?','换成其他 -ing 动作')
 if(/^as a (result|consequence)[.!?,]?$/.test(s))
  return structure('result',s.replace(/[.!?,]$/,''),w.en,'短语内部固定，可换后面的结果')
 if(matches(samples[1][0],s))
  return structure('problem','runInto','run into + 困难','动词时态、问题名称')
 if(/^encounter(ed|ing|s)?\b/.test(s)&&/\b(problems?|issues?|difficult(y|ies))\b/.test(s))
  return structure('problem','encounter','encounter + 困难','动词时态、问题名称')
 const key=s.replace(/[.!?]$/,'')
 const slot=['负责人、职责','','具体难点','发现的情况','','听众、说明对象','两项取舍对象'][samples.findIndex(a=>a[0]===w.en)]
 return structure(key,key,w.en,fixed?'按原样使用':slot||'按例句核对')
}
function compareWord(){
 const w=pendingWord
 const b=chunkPattern(w)
 const candidates=d.words.map(old=>{
  const a=chunkPattern(old)
  if(a.group!==b.group)return
  const sameText=old.en.toLowerCase()===w.en.toLowerCase()
  const sameUse=old.use.trim()===w.use.trim()
  const allow=a.key===b.key&&sameUse&&(sameText||!a.fixed&&!b.fixed)
  return {old,a,allow,sameUse}
 }).filter(Boolean)
 const match=candidates.find(x=>x.allow)||candidates[0]
 if(!match)return keepWord()
 const {old,a,allow,sameUse}=match
 const reason=allow?
  b.key==='permit'?'两句都在征求许可。人称和动作可以换，核心结构和用途相同。':
  b.key==='runInto'?'两种说法都用 run into 说明遇到困难，时态或问题名称可以变化。':'核心结构和用途相同，可把本次例句放入已有收藏。':
  b.group==='mind'&&a.key!==b.key?'if 从句用来征求许可，-ing 形式用来请对方做事。两种请求应分开练习。':
  !sameUse?'两条语块的表达用途不同，分别收藏可以按各自的用途练习。':
  a.fixed||b.fixed?'这条固定表达有自己的用词。改写可以传达相近的意思，不能算作原语块的有效变体。':
  '两种说法能表达相近的意思，核心结构不同，应单独收藏。'
 const pair=(x,y,style='')=>`<div class="collectionPair ${style}"><span>${esc(x)}</span><span>${esc(y)}</span></div>`
 const row=(name,x,y)=>`<div class="collectionRow"><small>${name}</small>${pair(x,y)}</div>`
 const note=allow?'合并仅追加例句和来源，原有释义、备注、历史和复习计划保持不变。':'单独收藏后，原条目的进度和复习日期保持不变。'
 modal(allow?'发现相似语块':'建议单独收藏',`<div class="collectionCompare stack tight">
   <p class="summary">${reason}</p>
   <div class="collectionTable">
    ${pair('已有收藏','本次候选','green small')}
    ${pair(old.en,w.en,'english')}
    ${row('核心结构',a.core,b.core)+row('可变部分',a.slot,b.slot)+row('表达用途',old.use,w.use)}
   </div>
   <div><small>已有收藏 · ${levels[old.level]} · ${old.status==='正常'&&old.due?'下次复习 <time class="od-nowrap">'+esc(old.due)+'</time>':dueText(old)}</small>
    <p class="small">${note}</p></div>
   ${collectionDemo(allow?'failKeep:'+old.id:'failKeep')}
  </div><div class="actions collectionFoot">
   ${B('wordForm','返回修改','quiet')+B('keep','单独收藏',allow?'btn':'primary')+(allow?B('keep:'+old.id,'合并收藏','primary'):'')}
  </div>`)
 dialog.scrollTop=0
}
function failedWord(action,simulated=false){
 const w=pendingWord
 modal('收藏保存失败',`<div class="stack tight">
  <p role="alert">${simulated?'本次模拟保存失败。':'当前浏览器未能保存数据。'}笔记本没有变化，输入和来源仍在这里。</p>
  <h3 class="english">${esc(w.en)}</h3><p>${esc(w.zh)} · ${esc(w.def)}</p>
  ${collectionEntry(w)}${w.notes?`<p>备注 · ${esc(w.notes)}</p>`:''}
 </div><div class="actions">${B('wordForm','返回核对')+B(action,action.startsWith('keep:')?'重试合并':'重新保存','primary')}</div>`)
 dialog.scrollTop=0
}
function keepWord(id){
 const w=pendingWord
 if(!w)return
 const x=id?word(id):w
 if(!x)return
 if(id){
  const {ex,source,origin,original,sourceTurn,sourceSentence,scene,context,advice,fragment}=w
  x.more.push({ex,source,origin,original,sourceTurn,sourceSentence,scene,context,advice,fragment,added:today})
 }else d.words.unshift(x)
 if(save()===false){
  if(id)x.more.pop()
  else d.words.shift()
  return failedWord(id?'keep:'+id:'keep')
 }
 pendingWord=null
 filters.book='全部'
 query=''
 const later=x.status==='正常'&&x.stage<2&&x.miss<3
 modal(id?'已合并到笔记本':'已收藏到笔记本',`<div class="stack tight">
   <h3 class="english">${esc(x.en)}</h3>
   <div class="tags">${chip(stages[x.stage])+chip(levels[x.level],'gray')}</div>
   ${id?'<p>已追加这条例句和来源，原有学习记录和进度已保留。</p>':''}
   <p class="small">${wordSchedule(x)}</p>
  </div><div class="actions">
  ${B('close',view==='feedback'?'继续看反馈':later?'留待强化':'继续浏览','quiet')+B('word:'+x.id,'查看语块')+collectionActions(x,true)}</div>`)
 if(view==='book'||view==='today')render()
 if(view==='feedback'&&w.advice)refreshSuggestionLinks()
}
Object.assign(handlers,{
 word:id=>go('word',id),addWord:manualWord,
 collectionSample:i=>{
  $('#sentence').value=collectionSamples[i][1]
  error($('#sentence'),'')
  $('#sentence').focus()
 },
 directWord:()=>fromManual(true),extract:()=>fromManual(false),collect:fromConversation,
 checkWord,wordForm,retryWord:compareWord,keep:keepWord,
 failKeep:id=>failedWord(id?'keep:'+id:'keep',true),
 selectQuote,quoteToken,finishQuote,
 clearQuote:()=>{delete pendingWord.fragment;finishQuote()},
 useQuote:()=>{
  const {start,end}=pendingWord.fragment
  $('#wen').value=pendingWord.original.slice(start,end)
  finishQuote()
  $('#wen').focus()
 },
 manage:(id,s)=>{if(s==='已归档')return modal('归档语块',`<p>归档将停止自动排期，历史记录和掌握程度都会保留。</p><div class="actions">${B('close','取消')+B('changeWord:'+id+':已归档','确认归档','warn')}</div>`);handlers.changeWord(id,s)},
 changeWord:(id,s)=>{let w=word(id);w.status=s;commit(s==='正常'?(w.due&&w.due<today?'已恢复训练，逾期复习安排在今天':'已恢复训练，沿用原有进度'):s==='暂停'?'已暂停，停止自动排期':'已归档，可从归档列表找回')},
 extra:()=>modal('选择加练语块','<p class="small">加练不会改变正式复习日期。</p>'+ (d.words.filter(w=>w.status==='正常').map(w=>line('practice:'+w.id+':extra','book','',w.en,w.zh)).join('')||empty('暂无可加练的语块',B('addWord','添加语块','primary')))),
 practice:(id,mode)=>startPractice({words:[id],mins:2,kind:mode==='extra'?'自主加练':mode==='review'?'无提示复习':'造句练习',title:word(id).en},mode)
})
// 每次评定前只保存此语块的学习进度。重评不回滚管理状态、收藏内容和其他语块。
function wordSnapshot(w){
 const {stage,level,due,gap,bad,miss,tries}=w
 return {stage,level,due,gap,bad,miss,tries:tries.map(x=>({...x}))}
}
function logWord(w,r,result,before,formal=false,note='',extra={}){
 const entry={date:r.date,id:r.id,result,before,level:w.level,stage:w.stage,gap:w.gap,due:w.due,formal,note,...extra}
 w.history.push(entry)
 return entry
}
function outcomeNote(h){
 return h.note+(h.due?' · '+md(h.due)+' 复习':'')
}
function reviewWord(w,r,result,proof=0){
 const existing=w.history.find(h=>h.id===r.id)
 if(existing)return outcomeNote(existing)
 const prior=wordSnapshot(w)
 const eligible=w.due&&w.due<=r.date&&w.status==='正常'
 const formal=!!eligible&&results.slice(0,4).includes(result)
 let note=eligible?'仍待复习':w.due?'尚未到期，未抵扣复习':'尚未排期，未抵扣复习'
 if(proof){
  const scene=r.scene?.[0]||sceneFor(r)[0]
  if(w.proof.some(p=>p.date!==r.date&&p.scene!==scene))w.level=4
  w.proof.push({id:r.id,count:proof,date:r.date,scene})
  w.miss=0
 }
 if(result===results[4]){
  w.miss++
  note='保留档位和等级 · '+(w.miss>=3?'下次辅助回忆':'下次再观察')
 }else if(formal){
  const previous=w.history.filter(isFormalReview).at(-1)
  w.miss=0
  if(w.level===1&&!previous)w.level=2
  if(result===results[0]){
   w.bad=0
   w.gap=Math.min(intervals.length-1,w.gap+1)
   if(previous?.result===result&&previous.date!==r.date)w.level=Math.max(w.level,3)
  }else{
   if(++w.bad>=2){w.level=Math.max(1,w.level-1);w.bad=0}
   if(result===results[1])w.gap=Math.max(0,w.gap-1)
   else{w.gap=0;w.stage=1;w.tries=[]}
  }
  w.due=iso(intervals[w.gap],dateAt(r.date))
  note='完成 1 次正式复习'
  if(result===results[2])note+=' · 针对错误强化'
  if(result===results[3])note+=' · 重新强化'
 }
 const h=logWord(w,r,result,prior.level,formal,note,{prior,count:proof})
 return outcomeNote(h)
}
// 在原场次的位置重新结算，后续作答仍用各自的实际练习日期。
// 若先前缺证据未入历史，可插回原位置。传 null 撤销该场旧判定。
function replaceWordOutcome(w,r,result,proof=0){
 const original=w.history.findIndex(h=>h.id===r.id)
 const recordIndex=d.records.indexOf(r)
 let start=original
 if(start<0)start=w.history.findIndex(h=>h.date>r.date||
  (h.date===r.date&&recordIndex>=0&&d.records.indexOf(record(h.id))>recordIndex))
 if(start<0)return result==null?'':reviewWord(w,r,result,proof)
 const prior=w.history[start].prior||r.evidence?.find(e=>e.id===w.id)?.prior
 const tail=w.history.slice(start+(original>=0?1:0))
 if(!prior||tail.some(h=>!record(h.id)))return null
 const affected=new Set(w.history.slice(start).map(h=>h.id))
 const status=w.status
 w.history.length=start
 w.proof=w.proof.filter(p=>!affected.has(p.id))
 Object.assign(w,wordSnapshot(prior),{status:'正常'})
 const note=result==null?'':reviewWord(w,r,result,proof)
 for(const h of tail){
  const later=record(h.id)
  if(later.words&&later.mode!=='review')applyPractice(w,later)
  else{
   const updated=reviewWord(w,later,h.result,h.count||0)
   if(later.words){later.note=updated;later.due=w.due}
   const evidence=later.evidence?.find(e=>e.id===w.id)
   if(evidence){
    const latest=w.history.at(-1)
    Object.assign(evidence,{note:updated,prior:latest.prior,formal:latest.formal,level:latest.level,due:latest.due})
   }
  }
 }
 w.status=status
 return note
}
// 按账号保存题号、提示、已结束的录音或示例。未提交的回答不会产生正式训练记录。
function practiceAvailable(id,mode){
 const w=word(id)
 if(!w||w.status!=='正常')return false
 if(mode==='review')return w.due&&w.due<=today&&w.miss<3
 if(mode==='hint')return w.miss>=3
 return mode==='extra'||w.stage<2
}
function practiceStep(task,mode,index){
 const w=word(task.words[index])
 return {task,mode,index,id:w.id,n:mode==='learn'?distinctTries(w):mode==='extra'?d.records.filter(r=>r.mode==='extra'&&r.words?.includes(w.id)).length:0,hint:0}
}
function practiceDraftKey(p){
 return p.task.key||('self-'+p.mode+'-'+p.id)
}
function savePractice(p){
 const drafts=d.practiceDrafts??={}
 const {task,mode,id,index,n,hint,answer,sample,retry,misheard,presetGrade}=p
 drafts[practiceDraftKey(p)]={task,mode,id,index,n,hint,answer,sample,retry,misheard,presetGrade}
 save()
}
function pendingPracticeTasks(){
 const tasks=[]
 for(const p of Object.values(d.practiceDrafts||{})){
  const t=p.task
  if(!t.key)continue
  const words=t.words.slice(p.index).filter(id=>practiceAvailable(id,p.mode))
  if(p.mode==='learn'&&words.some(id=>practiceAvailable(id,'review')||practiceAvailable(id,'hint')))continue
  if(!words.length)continue
  const spent=d.records.filter(r=>r.date===today&&r.practiceKey===t.key).reduce((n,r)=>n+r.mins,0)
  tasks.push({...t,words,mins:p.mode==='review'?words.length*2:Math.max(2,t.mins-spent),resume:true})
 }
 return tasks
}
function startPractice(task,mode,index=0){
 const id=task.words[index],w=word(id)
 mode=mode||(task.kind==='无提示复习'?'review':'learn')
 if(w.miss>=3&&mode!=='extra')mode='hint'
 // 从笔记本直接做计划内的到期题，也要归入今天的任务。
 if(!task.key&&mode!=='extra'){
  const scheduled=schedule().find(t=>!t.done&&t.words?.includes(id)&&
   (mode==='review'?t.kind==='无提示复习':mode==='hint'?t.kind==='辅助回忆':t.kind!=='无提示复习'&&t.kind!=='辅助回忆'))
  if(scheduled){
   // 笔记本单独挑选批次中的另一条时单独计时，当前批次按剩余语块续练。
   task=scheduled.words[0]===id?scheduled:{...task,key:'single'+id,title:'到期语块复习'}
  }
 }
 if(!practiceAvailable(id,mode))return toast('这条语块的安排已更新，请返回今日训练查看。')
 const draft=Object.values(d.practiceDrafts||{}).find(p=>p.mode===mode&&p.id===id)
 const saved=task.key&&d.practiceDrafts?.[task.key]
 if(saved&&saved.id!==id&&saved.task.words.includes(id)){
  practice=practiceStep(saved.task,mode,saved.task.words.indexOf(id))
 }else if(draft){
  practice={...draft,resumed:true}
  if(task.key&&!draft.task.key){
   delete d.practiceDrafts[practiceDraftKey(draft)]
   Object.assign(practice,{task,index})
  }
 }else practice=practiceStep(task,mode,index)
 if(mode==='learn'&&w.stage===0)w.stage=1
 if(usedDraftOutsideBudget(practice,task))Object.assign(practice,{task,index})
 savePractice(practice)
 if(view==='practice'){render();scrollTo(0,0)}else go('practice')
}
function usedDraftOutsideBudget(p,task){
 return task.key&&p.task.words.length>task.words.length&&p.task.words.slice(p.index).filter(id=>practiceAvailable(id,p.mode)).length>task.words.length
}
function question(w,p){return practiceQuestion(w,p)}
function answerControls(p,w,ex){
 const hint=p.mode==='hint', review=p.mode==='review'
 if(!p.answer)return `<div class="bars" id="bars">${bars()}</div>
  ${B('record',I('mic'),'recButton','开始录音')}
  <p id="recState" class="small">点击麦克风开始录音</p>
  <div class="actions">
   ${hint&&p.hint<2?B('hint',p.hint?'显示完整语块':'提示部分语块'):''}
  </div>${presetChoices(p,w)}`
 const actions=practiceActions(p,w)
 // 与现有「换种说法」示例衔接。先核对自己的作答，回忆结束再对照整句。
 const beforeCue=review&&p.presetGrade===4&&w.miss===2
 const message=beforeCue?'提交后先试试辅助回忆，完成后再看完整参考。':
  hint?'确认回忆结果后可查看完整参考。辅助回忆不计入正式复习。':
  p.misheard?'请对照示例原声与转写。进入回顾后可纠正转写。':
  review&&!p.sample?'原型未接入语音识别和评分。可保存本机录音，暂缓更新复习进度。':
  p.sample?'示例原声由浏览器朗读，提交后查看判定依据。':'本机录音由你自行核对，原型未接入语音评分。'
 return `<div class="answer mine"><small>${p.sample?'示例转写':'我的回答'}</small>
  <p class="english">${esc(p.answer.text||'已录音，可回听核对。')}</p>
  ${B('listenAnswer',I('play')+(p.sample?'朗读示例原话':'回听录音'),'link')}</div>
  ${beforeCue||hint?'':`<div class="summary"><small>参考表达</small><p class="english">${esc(ex)}</p></div>`}
  <h3>${hint?'回忆结果':beforeCue?'核对这次回答':p.misheard?'核对转写':'这次表达得怎么样？'}</h3>
  <div class="actions">${actions}</div>
  <small>${message}</small>`
}
pages.practice=()=>{
 const p=practice
 if(p.graded)return wordFeedback(record(p.graded),true)
 const w=word(p.id),[q,ex]=question(w,p),hint=p.mode==='hint',learn=p.mode==='learn'
 const name=hint?'辅助回忆':learn?(w.due?'针对性强化':'语块强化'):p.mode==='extra'?'自主加练':'无提示复习'
 const number=learn?'情境 '+(p.n+1):'第 '+(p.index+1)+' / '+p.task.words.length+' 条'
 return `<div class="brief stack practicePage"><div class="pageTitle"><h1>${name}</h1>${chip(p.retry?'同题重试 · '+number:number)}</div>
 <section class="panel"><div class="practiceMain">
 <small>${p.answer?(persist?'回答已保存到本机 · 尚未提交':'回答仅在本页保留 · 尚未提交'):p.resumed?'继续上次练习 · 请用英语口头作答':'请用英语口头作答'}</small>
 <h2>${esc(q)}</h2>
 ${practicePath(w,p)}
 ${answerControls(p,w,ex)}</div></section>
 ${progressForPractice(w,p)}
 ${B('nav:today','稍后继续','quiet')}</div>`
}
function endPracticeMedia(){if(practice?.stream){release(practice.stream);practice.stream=null;stopCapture()}}
window.addEventListener('pagehide',()=>{endPracticeMedia();if(session)endCall('技术中断')})
document.addEventListener('click',e=>{if(view==='practice'&&/^(nav|back|task|account|notice)/.test(e.target.closest('[data-do]')?.dataset.do||''))endPracticeMedia()},true)
function applyPractice(w,r){
 const prior=wordSnapshot(w)
 if(r.mode==='review'){
  r.note=reviewWord(w,r,r.result)
 }else{
  const i=r.grade
  if(r.mode==='learn'){
   const repeated=r.retry||w.tries.some(x=>x.n===r.n)
   const correct=i===0&&!repeated
   r.result=i===0?'正确使用':'还需练习'
   r.note='情境 '+(r.n+1)+(repeated?' · 同题重试，已看过参考':correct?' · 看参考前正确使用':' · 还需练习')
   // 旧判定重评后可能已无需重新强化，保留练习而不改动原有排期。
   if(w.stage<2){
    w.stage=1
    w.tries.push({n:r.n,correct})
    // 已有正式排期的纠错强化不再套用首次强化的两题门槛。
    if(w.due?i===0:distinctTries(w)>=2&&w.tries.some(x=>x.correct)){
     w.stage=2
     w.level=Math.max(w.level,1)
     if(!w.due){w.gap=0;w.due=iso(1,dateAt(r.date))}
     r.result='强化完成'
    }
   }
  }else if(r.mode==='hint'){
   r.result=['自行想起','未能调取','仍未用出'][i]
   r.note=['意图与场合','部分提示','完整提示'][r.hint]+(i===1?' · 需要提示才用出':'')+' · 未计正式复习'
   w.miss=0
   if(i===1||r.hint===2){
    w.stage=1
    if(w.due)w.tries=[]
    if(i===1&&w.due){w.gap=0;w.due=iso(1,dateAt(r.date))}
   }
  }else{
   r.result=i===0?'加练正确':'需要巩固'
   r.note='自主加练 · 原复习日期不变'
  }
  logWord(w,r,r.result,prior.level,false,r.note,{prior})
 }
 r.due=w.due
}
function nextPracticeIndex(p){
 return p.task.words.findIndex((id,i)=>i>p.index&&practiceAvailable(id,p.mode))
}
function grade(i){
 const p=practice
 if(!p.answer||p.graded||p.sample&&p.presetGrade!=null&&p.presetGrade!==i)return
 if(p.mode==='hint'&&(i===0&&p.hint>0||i===1&&!p.hint))return
 const w=word(p.id),t=p.task,learn=p.mode==='learn',hint=p.mode==='hint'
 if(!practiceAvailable(p.id,p.mode))return toast('这条语块的安排已更新，请返回今日训练查看。')
 const [questionText,reference]=question(w,p)
 const r={
  id:uid(),date:today,mins:learn?Math.min(t.mins,2):Math.max(1,Math.round(t.mins/t.words.length)),
  topic:current()?.id,title:hint?'辅助回忆':t.title,kind:hint?'辅助回忆':t.kind,
  words:[w.id],question:questionText,reference,turns:[p.answer],sample:!!p.sample,
  answer:p.answer.text,n:p.n,mode:p.mode,grade:i,retry:!!p.retry,hint:p.hint
 }
 if(p.mode==='review'){
  r.result=results[i]||'证据不足'
  r.pending=!p.sample
  if(p.sample&&i===1)p.answer.effortful=true
  if(p.misheard)r.reasoning='示例转写漏掉了关键用词，未识别到完整结构。请回听后核对。'
  else if(p.sample)r.reasoning=['无提示下顺利用出目标表达。','能表达原意，但调取较吃力。','目标结构或用法有误。','有明确的调取困难，未能想起。','主动换用合适表达完成任务，原语块的调取能力仍不清楚。'][i]
 }
 applyPractice(w,r)
 const next=nextPracticeIndex(p)
 const repeat=learn&&w.stage===1
 if(t.key){
  r.practiceKey=t.key
  if(next<0&&!repeat&&!r.pending&&!(p.mode==='review'&&r.result===results[4]))r.key=t.key
 }
 d.records.push(r)
 p.graded=r.id
 delete d.practiceDrafts[practiceDraftKey(p)]
 if(repeat)savePractice(practiceStep(t,p.mode,p.index))
 else if(next>=0)savePractice(practiceStep(t,p.mode,next))
 else save()
 render()
 scrollTo(0,0)
}
function wordFeedback(r,active=false){
 const w=word(r.words[0]),p=practice,h=w?.history.find(x=>x.id===r.id),turn=r.turns?.[0]
 const again=active&&p.mode==='learn'&&w.stage===1&&w.status==='正常'
 const next=active&&nextPracticeIndex(p)>=0
 const cue=r.mode==='review'&&w.miss>=3&&r.result===results[4]&&(active||h?.prior?.miss===2)
 const resumeCue=cue&&Object.values(d.practiceDrafts||{}).some(x=>x.id===w.id&&x.mode==='hint')
 const ref=!cue&&(r.reference||w?.ex)
 const reason=r.reasoning||(turn?.spoken&&turn.spoken!==turn.text?'示例转写与原声有出入。请回听核对遗漏的用词。':'')
 const mismatch=r.mode==='review'&&!r.pending&&turn?.spoken&&turn.spoken!==turn.text&&!turn.missing
 const answer=turn||r.answer?`<div class="answer mine">
   <small>${turn?.clip?'我的回答 · 本机录音':'示例转写 · 原声由浏览器朗读'}</small>
   <p class="english">${esc(r.answer||turn?.text||'已保存录音，尚无转写。')}</p>
   <div class="tags">${turn?.missing?'<small>原声缺失</small>':B('replayAnswer:'+r.id,I('play')+(turn?.clip?'回听录音':'朗读示例原话'),'link')}
   ${B('fixAnswer:'+r.id,'纠正转写',mismatch?'primary':'link')}</div>
  </div>`:''
 const previous=r.originalReview
 const changes=previous?`<details><summary>查看重评前的记录</summary>
  <p class="english">${esc(previous.answer)}</p>
  <p class="small">${esc(previous.result)} · ${wordChange(previous)}</p>
  <small>原判定已替换，不重复计次。</small></details>`:''
 const pending=r.pending?'<div class="summary"><b>证据不足 · 待核实</b><p>已保存回答。无法核对原声和调取表现，暂缓更新等级和排期。</p></div>':''
 // 今日计划的完成项指向最后一条，回顾里仍能逐条核对前面的回答。
 const siblings=r.practiceKey?d.records.filter(x=>x.id!==r.id&&x.practiceKey===r.practiceKey&&x.topic===r.topic&&x.date===r.date):[]
 const related=siblings.length?`<details><summary>同一任务的其他回答 · ${siblings.length} 条</summary>
  ${siblings.map(x=>line('feedback:'+x.id,'book','blue',x.question||x.title,x.pending?'待核实':x.result)).join('')}</details>`:''
 const result=practiceSummary(w,r,h)
 const wordLinks=cue?'':'<div>'+(
  r.words.map(id=>line('word:'+id,'book','',word(id).en,
   r.datePreview?'查看语块详情':'当前 · '+levels[word(id).level]+' · '+dueText(word(id)))).join('')||'练习记录已保存')+'</div>'
 const actions=`<div class="tags practiceActions">
  ${again?B('variant','下一情境','primary')+B('retry','同题重试'):next?B('nextWord','下一条','primary'):''}
  ${active&&r.mode==='hint'&&w.stage===1?B('practice:'+w.id+':learn','开始强化','primary'):''}
  ${active&&r.mode==='extra'?B('anotherExtra:'+w.id,'换个情境','soft'):''}
  ${B('nav:today','返回今日训练',active&&!mismatch&&!again&&!next&&!cue&&r.mode!=='hint'?'primary':'btn')}
  ${active&&r.mode==='learn'&&w.stage===2?B('practice:'+w.id+':extra','拓展练习 · 选做','link'):''}
 </div>`
 // 当前题先说明进度和去向，历史记录仍按原作答与判定顺序回看。
 const guide=active&&!cue&&!r.pending&&!mismatch&&!r.datePreview&&['learn','review'].includes(r.mode)
 const track=again?progressForPractice(w,p,true):''
 const same=answer&&ref&&r.answer?.trim()===ref.trim()
 const needsAttention=r.pending||mismatch||[results[1],results[2],results[3],'还需练习','仍未用出','需要巩固'].includes(r.result)
 const tone=needsAttention?'amber':r.result===results[4]?'gray':''
 const body=`<small>${r.date} · ${esc(r.kind)} · ${r.mins} 分钟</small>
  ${mismatch?`<p class="checkTranscript">${esc(reason)}</p>`:''}
  ${r.datePreview?result+wordLinks:''}
  ${guide?`<div class="stack tight practiceDecision">
    ${again?track:result}
    ${again?'<small>同题重试会保留记录，仍算同一个情境。</small>':''}
    ${actions}
  </div>`:''}
  ${r.question?`<p>${esc(r.question)}</p>`:''}
  ${answer}
  ${same?'<small class="referenceMatch">参考表达与本次回答相同。</small>':answer&&ref?`<div class="summary"><small>参考表达</small><p class="english">${esc(ref)}</p></div>`:''}
  ${pending}
  ${!mismatch&&!r.pending&&reason?`<p>${esc(reason)}</p>`:''}
  ${!r.datePreview&&(!guide||again)?result:''}
  ${!guide?track:''}
  ${changes}${related}
  ${cue?`<div class="summary cueIntro"><b>试着想起原来的表达</b>
   <p>你已连续 3 次换用其他说法。可以先自己想，需要时再看提示。完成后可查看完整参考。</p>
   ${w.status==='正常'?B('practice:'+w.id+':hint',resumeCue?'继续辅助回忆':'开始辅助回忆','primary'):'<small>恢复这条语块后可继续回忆。</small>'}</div>`:
    r.datePreview?'':wordLinks}`
 return `<div class="brief stack practiceReview"><h1>练习回顾</h1>${reviewDateExamples(r)}
 ${panel(esc(cue&&r.title===w.en?r.kind:r.title),body,chip(r.pending?'待核实':r.result||'已完成',tone))}
 ${typeof exampleNext==='function'?exampleNext(r):''}
 ${guide?'':actions}</div>`
}
function playPracticeAnswer(turn){
 if(!turn||turn.missing)return toast('这一段缺少原声，暂时无法回听。')
 playClip({...turn,text:turn.spoken||turn.text})
}
function fixAnswer(id){
 const r=record(id),turn=r.turns?.[0]
 const replay=turn?.missing?'<small>原声缺失，暂缓更新进度。</small>':
  B('replayAnswer:'+id,I('play')+(r.sample?'朗读示例原话':'回听录音'),'link')
 const fill=r.sample&&turn?.spoken&&!turn.missing?B('fillAnswer:'+id,'填入示例原话','link'):''
 const review=r.mode==='review'
 const tip=review?'核对原话后更正。重评只替换本次判定，并按原作答日重算后续进度。':'可以修正转写，原先的自评和练习次数保持不变。'
 modal('纠正转写',`<div class="stack tight"><p>${tip}</p>
 <div class="tags">${replay+fill}</div>
 ${field('rev','英文作答',r.answer||turn?.text,'area')}
 <small>${r.sample?'示例使用预设原话和流畅度演示核对过程。':'未接入语音识别与自动评分，无法核实的部分暂缓更新。'}</small></div>
 <div class="actions">${B('close','取消')+B('saveAnswer:'+id,review?'保存并重评':'保存转写','primary')}</div>`)
}
function saveAnswer(id){
 if(!valid())return
 const r=record(id),w=word(r.words[0]),answer=V('rev')
 const turn=r.turns?.[0],old=w.history.find(h=>h.id===id)
 const previous=r.beforeVerification||{answer:r.answer||turn?.text,result:r.result,stage:old?.stage,level:old?.level,gap:old?.gap,due:old?.due}
 r.answer=answer
 if(turn)turn.text=answer
 if(r.mode!=='review')return commit('转写已保存，保留原自评')
 // 仅预设样本有可核对的原声和流畅度。新文本本身不能证明流畅使用。
 const normalize=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')
 const verified=r.sample&&turn?.spoken&&!turn.missing&&normalize(answer)===normalize(turn.spoken)&&matches(w.en,answer)
 const result=turn?.effortful?'困难使用':'流畅使用'
 const note=verified?replaceWordOutcome(w,r,result):null
 if(!note){
  r.pending=true
  r.beforeVerification=previous
  return commit('已保存转写，证据不足，进度暂不变')
 }
 const h=w.history.find(x=>x.id===id)
 r.originalReview??=previous
 delete r.beforeVerification
 Object.assign(r,{result,note,due:h.due,pending:false,revised:true,
  reasoning:'转写与示例原声一致，已核对目标结构和示例中的调取表现。'})
 commit('已更新同一次复习，未重复计次')
}
function continueLearning(retry){
 const p=practice
 if(!practiceAvailable(p.id,p.mode))return toast('这条语块的安排已更新，请返回今日训练查看。')
 practice={...practiceStep(p.task,p.mode,p.index),retry,n:retry?p.n:p.n+1}
 savePractice(practice)
 render()
 scrollTo(0,0)
}
Object.assign(handlers,{
 anotherExtra:id=>handlers.practice(id,'extra'),
 hint:()=>{if(practice.answer||practice.hint>=2||practice.stream)return;endPracticeMedia();practice.hint++;savePractice(practice);render()},
 sampleAnswer:variant=>{
  endPracticeMedia()
  const p=practice
  if(p.answer)return
  const sample=presetAnswer(word(p.id),p,variant)
  p.sample=true
  p.presetGrade=sample.grade
  p.misheard=!!sample.misheard
  p.answer={mine:true,spoken:sample.spoken||sample.text,text:sample.text}
  savePractice(p)
  render()
 },
 record:async()=>{
  const p=practice
  if(loading)return
  loading=true
  try{
   if(p.stream){
    const a=await stopCapture()
    release(p.stream)
    p.stream=null
    if(view!=='practice'||p!==practice||p.answer)return
    if(!a?.heard){render();return toast('未检测到声音，请重新作答。')}
    p.answer=a
    savePractice(p)
    render()
    return
   }
   const stream=await getMic()
   if(view!=='practice'||p!==practice||p.answer){release(stream);return}
   p.stream=stream
   capture(stream)
   const b=$('.recButton')
   b.innerHTML=I('pause')
   b.setAttribute('aria-label','结束录音')
   b.classList.add('recording')
   $('#bars').classList.add('live')
   $('#recState').textContent='正在录音，点击结束'
  }catch{
   endPracticeMedia()
   if($('#recState'))$('#recState').textContent='麦克风不可用，请授权后重试，或使用示例作答。'
  }finally{loading=false}
 },
 listenAnswer:()=>playPracticeAnswer(practice.answer),
 grade:i=>grade(+i),
 retry:()=>continueLearning(true),
 variant:()=>continueLearning(false),
 nextWord:()=>startPractice(practice.task,practice.mode,nextPracticeIndex(practice)),
 replayAnswer:id=>{
  const r=record(id)
  playPracticeAnswer(r.turns?.[0]||{text:r.answer,mine:true})
 },
 fixAnswer,
 fillAnswer:id=>{$('#rev').value=record(id).turns[0].spoken;$('#rev').focus()},
 saveAnswer
})
