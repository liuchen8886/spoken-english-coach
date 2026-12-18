// 笔记本和收藏弹窗。候选来自演示语料，允许在确认前补充当前原句。
;(function () {
let query = '', owner, pendingWord
const due = w => w.due && w.due <= today
const isReview = h => h.formal ?? (record(h.record)?.kind === '无提示复习' &&
  ['流畅使用','困难使用','使用错误','未能调取'].includes(h.result))
const reviewCount = w => w.history.filter(isReview).length
const dueText = w => !w.due ? '首次强化后排期' : w.due === today ? '今日到期' :
 w.due < today ? '已逾期 ' + (-delta(w.due)) + ' 天' : md(w.due) + ' 复习'

function wordRows(){
 const f=filters.book||'全部'
 const rows=d.words.filter(w=>f==='全部'||(f==='待复习'?due(w):stages[w.stage]===f))
  .filter(w=>[w.en,w.zh,w.ex,w.use,w.notes,w.source,w.original].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 if(!rows.length&&query.trim())return empty('没有找到匹配的语块。试试其他关键词，或切换筛选条件。')
 if(!rows.length&&f==='待复习'){
  const next=d.words.filter(w=>w.due>today).sort((a,b)=>a.due.localeCompare(b.due))[0]
  return empty('今天没有到期复习。'+(next?'下次复习在 '+md(next.due)+'。':'新收藏完成首次强化后，次日开始复习。'),
   d.words.some(w=>w.stage===0)?B('filter:book:待强化','查看待强化语块','soft'):'')
 }
 if(!d.words.length)return empty('还没有收藏。从对话反馈的建议或原话中选择想练的表达。',B('nav:today','去今日训练','soft'))
 return rows.map(w=>B('word:'+w.id,`<span class="od-fill od-field">
   <b class="english" lang="en">${esc(w.en)}</b><small>${esc(w.zh)}</small>
   <span class="tags">${chip(stages[w.stage],w.stage===2?'':'amber')+chip(levels[w.level],'gray')}
    <small class="wordDue ${due(w)?'green':''}">${dueText(w)}</small>
   </span>
  </span>${I('right')}`,'line')).join('')||empty('暂无该阶段的语块。',B('filter:book:全部','查看全部','soft'))
}
pages.book=()=>{
 if(owner!==d){query='';owner=d}
 return `<div class="stack bookPage">
 <div class="toolbar"><span class="small">共 ${d.words.length} 条收藏　·　${d.words.filter(due).length} 条到期</span>
  ${B('nav:today','今日训练'+I('right'),'link')}</div>
 <section class="panel bookPanel" aria-label="收藏列表">
  <div class="bookFilters">
   <label class="bookSearch">${I('search')}<input type="search" id="wordSearch" value="${esc(query)}" maxlength="120" placeholder="搜索英文表达或中文释义" aria-label="搜索英文表达或中文释义"></label>
   ${tabs('book',['全部','待复习',...stages],filters.book||'全部')}
  </div>
  <div id="wordRows" class="wordList">${wordRows()}</div>
 </section></div>`
}
document.addEventListener('input',e=>{
 if(e.target.id==='wordSearch'){
  query=e.target.value
  $('#wordRows').innerHTML=wordRows()
 }
})

function historyRows(w){
 return [...w.history].reverse().map(h=>{
  const r=record(h.record)
  const change=h.before!=null&&h.before!==h.level ? levels[h.before]+' → '+levels[h.level] : levels[h.level]
  const detail=[stages[h.stage],change,h.due?'下次复习 '+h.due:'尚未排期'].filter(Boolean).join(' · ')
  const proof=!!r&&!r.words
  return `<div class="strip">
   <div class="spread tags"><b>${esc(h.result)}</b><small>${esc(h.date)}</small></div>
   <div class="tags">${r?chip(r.kind,'gray'):''}${isReview(h)?chip('正式复习 1 次'):proof?chip('未抵扣复习','gray'):''}</div>
   ${h.note?'<p>'+esc(h.note)+'</p>':''}
   <p class="small">${detail}</p>
   ${r?B(recordLink(r),(proof?'回顾这场对话':'查看这次回答')+I('right'),'link'):''}</div>`
 }).join('')||empty('完成练习后，可在这里回听和查看每次表现。')
}
function collectionQuote(w){
 if(!w.fragment)return esc(w.original)
 const {start,end}=w.fragment
 return esc(w.original.slice(0,start))+'<mark>'+esc(w.original.slice(start,end))+'</mark>'+esc(w.original.slice(end))
}
function collectionSource(w,editing=false){
 const r=record(w.origin)
 const picker=editing&&w.original?.trim().includes(' ')
 const jump=r?.turns?.[w.sourceTurn]?'locateTurn:'+w.origin+':'+w.sourceTurn:'feedback:'+w.origin
 return `<div class="collectionSource">
  <small class="green">${esc(w.source||r?.title||'对话反馈')}</small>
  ${editing||!w.added?'':'<small>收藏于 '+esc(w.added)+'</small>'}
  ${w.original?`<p lang="en" class="english" ${editing?'id="sourceQuote"':''}>${collectionQuote(w)}</p>`:''}
  ${picker?`<div id="quotePicker">${B('selectQuote',w.fragment?'调整片段':'选取片段','link')}</div>`:''}
  ${w.scene||w.context||w.suggestion?`<details ${editing?'':'open'}><summary>${w.suggestion?'查看建议与原意':'查看当时语境'}</summary>
   ${w.scene?`<small>${esc(w.scene)}</small>`:''}
   ${w.context?`<p><small>${esc(w.context.speaker)}</small>　<span lang="en" class="english">${esc(w.context.text)}</span></p>`:''}
   ${w.suggestion?`<p class="green">表达意图 · ${esc(w.intent||w.use)}</p>
    <p lang="en" class="english">${esc(w.suggestion)}</p>`:''}
  </details>`:''}
  ${editing||!r?'':B(jump,'回到原记录'+I('right'),'link')}
 </div>`
}
function wordAction(w,afterSave=false){
 if(w.stage===2&&!due(w))return ''
 const reason=practiceBlocked(w)
 if(reason)return afterSave?'':`<div class="tags wordActions"><small>${esc(reason)}</small>${B('nav:today','查看今日训练'+I('right'),'link')}</div>`
 const pending=d.pendingAnswer?.id===w.id
 const label=pending?'重试分析':due(w)?'开始复习':w.due?'重新强化':w.stage?'继续强化':'开始强化'
 const button=B('train:'+w.id,label,'primary')
 return afterSave?button:'<div class="tags wordActions">'+button+'</div>'
}
pages.word=()=>{
 const w=word(param)
 if(!w)return empty('找不到这条收藏。',B('nav:book','返回笔记本','soft'))
 const summary=`<div class="stack tight wordMeaning">
   <h1 class="english" lang="en">${esc(w.en)}</h1>
   <div><p>${esc(w.zh)}</p><p class="muted" lang="en">${esc(w.def)}</p></div>
   <div class="tags">${chip(stages[w.stage],w.stage===2?'':'amber')+chip(levels[w.level],'gray')}</div>
  </div>
  <div>${w.due?practiceDates(w):'<div class="summary">首次强化达标后，次日开始复习。</div>'}
  ${w.stage===1&&w.due?'<p class="small top">强化还可继续，已排定的复习照常进行。</p>':''}</div>
  ${wordAction(w)}`
 const sources=`<div class="tags">${w.type?chip(w.type,'gray'):''}<p>${esc(w.use)}</p></div>
  ${w.notes?`<p class="small details">备注 · ${esc(w.notes)}</p>`:''}
  <article class="wordExample stack tight"><p lang="en" class="summary english">${esc(w.ex)}</p>
   ${collectionSource(w)}
  </article>`
 return `<div class="stack"><section class="panel wordOverview">${summary}</section>
  <div class="two"><div class="stack">${panel('用法和来源',sources)}
  ${panel('迁移与复习',stats([[w.uses||0,'使用次数'],[w.sessions||0,'独立场次'],[reviewCount(w),'正式复习']]))}</div>
  ${panel('训练历史','<div>'+historyRows(w)+'</div>')}</div></div>`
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

// 原句候选仅用于展示，未知内容交由学习者在确认前补全。
const excerpts=[
 [/walk me through/i,'walk someone through something','带某人逐步了解','to explain a process step by step','请人介绍经历'],
 [/what did you do/i,'What did you do during …?','在……期间你做了什么？','to ask about past activities','追问具体职责'],
 [/what made/i,'What made … difficult?','是什么让……变得困难？','to ask about the cause of a difficulty','追问难点'],
 [/resolve the issue/i,'resolve the issue','解决这个问题','to fix a problem','说明如何解决问题'],
 [/another way/i,'say that another way','换一种说法','to express the same idea differently','请对方换一种说法'],
 [/the hardest part/i,'The hardest part was …','最难的部分是……','to describe the main difficulty','介绍困难'],
 [/timed out/i,'time out','超时','to exceed a time limit','说明超时'],
 [/we found that/i,'We found that …','我们发现……','to report a discovery','描述排查结果'],
 [/had,? (um,? )?a problem with/i,'have a problem with …','在……方面遇到问题','to experience a difficulty with something','说明实际困难'],
 [/service recovered/i,'the service recovered','服务恢复了','the service started working again','介绍处理结果'],
 [/my role was/i,'My role was to …','我的职责是……','to explain one’s role','介绍职责']
]
function phraseSample(text){
 const i=[/responsible for/i,/(?:ran|run) into/i,/one of the biggest challenges/i,/turned out that/i].findIndex(re=>re.test(text))
 if(i>=0)return samples[i]
 const hit=excerpts.find(a=>a[0].test(text))
 return hit?[hit[1],hit[2],hit[3],text,hit[4]]:[text,'','',text,'']
}
window.collectFrom=(recordId,text,index=-1,speaker='me',suggestion='',turnIndex)=>{
 const r=record(recordId)
 if(!text||!r)return toast('请先选中要收藏的原句。')
 const a=samples[index]||phraseSample(text)
 const w=pendingWord=newWord(a)
 const turns=r.turns||[]
 const i=turnIndex??turns.findIndex(t=>t.text.includes(text))
 const round=Math.min(turns.filter(t=>t.speaker==='me').length,
  turns.slice(0,i).filter(t=>t.speaker==='me').length+1)
 const adjacent=speaker==='me'?turns[i-1]:turns[i+1]
 const source=suggestion?'重点分析':speaker==='me'?'我的发言':'面试官发言'
 Object.assign(w,{origin:r.id,original:text,topic:r.topic,added:today,sourceTurn:i,
   suggestion,intent:w.use,ex:suggestion||a[3]||text,source:r.title+' · '+source+(round?' · 第 '+round+' 轮':''),
   scene:[r.date,topic(r.topic)?.name,r.title].filter(Boolean).join(' · ')})
 if(adjacent)w.context={speaker:adjacent.speaker==='me'?'我':'面试官',text:adjacent.text}
 wordForm()
}
function wordForm(){
 const w=pendingWord
 const tip=w.zh?'核对候选和来源，确认后内容只读。':'请补全这句表达的释义、用途和例句，确认后内容只读。'
 modal('确认收藏',`<div class="stack tight collectionForm">
  ${collectionSource(w,true)}
  <p class="small">${tip}</p>
  ${field('wen','英文语块',w.en,w.en.length>55?'area':'text')}
  ${field('wzh','中文释义',w.zh)+field('wdef','英文释义',w.def)+field('wuse','表达用途',w.use)}
  ${field('wex','英文例句',w.ex,'area')+field('wnote','个人备注（选填）',w.notes,'text',false)}
 </div><div class="actions collectionFoot">${B('close','取消')+B('checkWord','确认收藏','primary')}</div>`)
}
function checkWord(){
 if(!valid())return
 Object.assign(pendingWord,{en:V('wen'),zh:V('wzh'),def:V('wdef'),use:V('wuse'),ex:V('wex'),notes:V('wnote')})
 keepWord()
}
function keepWord(){
 const w=pendingWord
 if(!w)return
 const existing=d.words.find(item=>item.en.trim()===w.en)
 if(existing)return modal('已收藏',`<div class="stack tight">
   <h3 class="english">${esc(existing.en)}</h3><p>笔记本里已有这条表达，保留原有的训练记录和复习安排。</p>
   <div class="tags">${chip(stages[existing.stage])+chip(levels[existing.level],'gray')}</div></div>
   <div class="actions">${B('wordForm','返回修改')+B('word:'+existing.id,'查看已有语块','primary')}</div>`)
 if(d.example==='saveFail'&&!d.handledWordError){
  d.handledWordError=true
  return modal('收藏保存失败',`<p role="alert">暂时无法保存。已保留输入内容和来源，可以重试。</p>
   <div class="actions">${B('wordForm','返回修改')+B('retryWordSave','重试保存','primary')}</div>`)
 }
 const i=samples.findIndex(a=>a[0]===w.en)
 if(i>=0){
  if(!word('w'+i))w.id='w'+i
  w.type=['常用搭配','短语动词','句型框架','句型框架'][i]
  w.q=samples[i][5]
  w.q2=samples[i][6]
  w.ex2=samples[i][7]
 }else{
  w.type=''
  w.q=w.q2=w.ex2=''
 }
 d.words.push(w)
 pendingWord=null
 query=''
 filters.book='全部'
 save()
 render()
 modal('已收藏到笔记本',`<div class="stack tight">
  <h3 class="english">${esc(w.en)}</h3>
  <div class="tags">${chip('待强化')+chip('待学习','gray')}</div>
  <p class="small">完成首次强化后，次日开始复习。</p>
  </div><div class="actions">${B('close','继续看反馈','quiet')+B('word:'+w.id,'查看语块')+wordAction(w,true)}</div>`)
}
Object.assign(handlers,{
 checkWord,wordForm,retryWordSave:keepWord,
 selectQuote,quoteToken,finishQuote,
 clearQuote:()=>{delete pendingWord.fragment;finishQuote()},
 useQuote:()=>{
  const {start,end}=pendingWord.fragment
  $('#wen').value=pendingWord.original.slice(start,end)
  finishQuote()
  $('#wen').focus()
 }
})
})()
