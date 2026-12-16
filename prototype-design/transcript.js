// 一个回合可以包含多句。保留原文的字符位置，单句编辑不会重拼相邻的句子。
const sentenceTokenizer=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'sentence'}):null
function sentenceRanges(text=''){
 const parts=sentenceTokenizer
  ? [...sentenceTokenizer.segment(text)]
  : [...text.matchAll(/[\s\S]+?(?:[.!?。！？]+[”’"')]*?(?=\s|$)|$)/gu)].map(m=>({index:m.index,segment:m[0]}))
 const ranges=[]
 for(const {index,segment} of parts){
  const value=segment.trim()
  if(!value)continue
  const start=index+segment.indexOf(value),end=start+value.length
  const last=ranges.at(-1)
  if(last&&/(?:\b(?:Mr|Ms|Mrs|Dr|Prof|Sr|Jr|e\.g|i\.e)|\b[A-Z])\.$|…$|\.{3}$/u.test(last.text)){
   last.end=end
   last.text=text.slice(last.start,end)
  }else ranges.push({start,end,text:value})
 }
 return ranges
}
function sentenceAt(turn,j){
 const text=turn.text||''
 const ranges=sentenceRanges(text)
 const range=ranges[j]||(!text&&+j===0?{text:'',start:0,end:0}:null)
 if(!range)return null
 // 只有边界一一对应时才用示例原声替换转写。录音始终按原始回合回听。
 const matching=value=>{
  if(!value)return
  const parts=sentenceRanges(value)
  if(parts.length===ranges.length)return parts[j]?.text
 }
 return {...range,spoken:matching(turn.spoken),pending:matching(turn.pendingText)}
}

const expandedTranscripts=new WeakSet()
function speakerLabel(r,t){
 if(t.mine)return '我'
 const partner=sceneFor(r)[1]
 const labels={'Technical interviewer':'面试官','Hiring manager':'招聘经理','Engineering manager':'工程经理','Senior engineer':'高级工程师','Staff engineer':'资深工程师',Receptionist:'前台',Server:'服务员',Client:'客户',Colleague:'同事','Conversation partner':'对方'}
 return labels[partner]||partner
}
function playback(r){
 const turns=turnsOf(r)
 const count=turns.filter(t=>t.mine).length
 let round=0
 const lines=turns.map((t,i)=>{
  const role=speakerLabel(r,t)
  const n=t.mine?++round:Math.min(round+1,count)
  const ranges=sentenceRanges(t.text||'')
  const text=(ranges.length?ranges:[{text:t.missing?'原声缺失，尚无转写':'尚无转写'}]).map(({text,end},j)=>{
   const space=ranges[j+1]?esc(t.text.slice(end,ranges[j+1].start)):''
   const label=`${n?'第 '+n+' 轮，':''}${role}，${text}`
   return `<span class="spokenSentence" role="button" tabindex="0" aria-pressed="false" aria-controls="sentenceTools" aria-label="${esc(label)}" data-do="pickSentence:${i}:${j}" data-sentence="${j}">${esc(text)}</span>${space}`
  }).join('')
  const flag=t.missing&&t.text?'原声缺失':t.pendingText?'更正待核实':t.revised?'已更正':''
  const ordinal=!t.mine&&round<count?`<span class="turnNo" aria-hidden="true">${String(n).padStart(2,'0')}</span>`:''
  return `<p class="scriptLine ${t.mine?'isMine':''}" id="voice-turn-${i}" tabindex="-1">
    ${ordinal}<b class="speaker" title="${esc(t.mine?r.role||'我':sceneFor(r)[1])}">${esc(role)}</b> <span class="english ${ranges.length?'':'unwritten'}" lang="${ranges.length?'en':'zh'}">${text}</span>${flag?` <small class="scriptFlag ${flag==='已更正'?'verified':''}">${flag}</small>`:''}</p>`
 }).join('')
 const hint=r.feedbackState?'点选一句即可朗读或收藏。分析完成后还可纠正自己的转写。':'点选一句即可朗读或收藏。选中自己的发言还可纠正转写。'
 return `<details id="voicePlayback" data-record="${esc(r.id)}" ${r.feedbackState||expandedTranscripts.has(r)?'open':''}>
  <summary>逐轮转写和回听${count?`<small>共 ${count} 轮</small>`:''}</summary>
  ${lines?`<p class="transcriptHint small">${hint}</p>
   <div class="scriptText">${lines}<div id="sentenceTools" role="group" aria-label="所选句子的操作" hidden></div></div>`:empty('本次未保存语音片段。')}
 </details>`
}

function activeSentence(){
 return $('#voicePlayback .spokenSentence[aria-pressed="true"]')
}
function hideSentenceTools(returnFocus=false){
 const sentence=activeSentence(),menu=$('#sentenceTools')
 if(!sentence||!menu)return
 stopAudio()
 sentence.setAttribute('aria-pressed','false')
 menu.hidden=true
 menu.replaceChildren()
 if(returnFocus)sentence.focus({preventScroll:true})
}
function placeSentenceTools(){
 const target=activeSentence(),menu=$('#sentenceTools')
 if(!target||!menu||menu.hidden||!target.getClientRects().length)return
 const box=menu.offsetParent.getBoundingClientRect(),rect=target.getBoundingClientRect()
 const nav=$('aside').getBoundingClientRect()
 const bottom=nav.width>=innerWidth-1?nav.top:innerHeight
 const spaceBelow=bottom-rect.bottom,spaceAbove=rect.top
 const above=spaceAbove>=menu.offsetHeight+16||spaceAbove>spaceBelow
 const line=Array.from(target.getClientRects()).at(above?0:-1)
 const x=line.left+line.width/2
 const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
 const bounds=$('#voicePlayback').closest('.panel').getBoundingClientRect()
 const left=clamp(x-menu.offsetWidth/2,bounds.left+8,bounds.right-menu.offsetWidth-8)
 const top=above?rect.top-menu.offsetHeight-10:rect.bottom+10
 menu.classList.toggle('above',above)
 menu.style.left=(left-box.left)+'px'
 menu.style.top=(top-box.top)+'px'
 menu.style.setProperty('--pointer',clamp(x-left,16,menu.offsetWidth-16)+'px')
}
function sentenceTools(r,i,j){
 const t=turnsOf(r)[i],sentence=sentenceAt(t,j)
 if(!sentence)return ''
 const key=r.id+':'+i+':'+j
 const actions=[]
 if(sentence.text)actions.push(B('readSentence:'+key,I('play')+(t.missing||t.clip||t.spoken&&!sentence.spoken?'朗读本句':'朗读示例'),'link'))
 if(t.mine&&!r.feedbackState&&!r.recheck){
  actions.push(B('correct:'+key,I('edit')+(t.text?'纠正转写':'补充转写'),'link'))
 }
 if(sentence.text)actions.push(B('collectSentence:'+key,I('book')+'收藏表达','link'))
 let note=turnComment(r,t,+i)
 const editing=r.recheck&&r.recheck.i===+i
 if(editing)note=activeAssessments.has(r)?'重评中，正在核对此次更正。':'重评失败，已保留本次更正。'
 else if(t.pendingText)note='待核实的更正 · '+(sentence.pending||t.pendingText)
 else if(t.revised&&!t.missing)note=r.sample?'已在原记录上更新本轮判定。':'已保存本人转写，语音证据待核实。'
 const whole=t.clip||t.spoken&&!sentence.spoken
 const replay=whole&&!t.missing?B('play:'+r.id+':'+i,I('wave')+(t.clip?'回听整轮录音':'整轮示例'),'link'):''
 const retry=editing&&!activeAssessments.has(r)?B('retryRevision:'+r.id,'重试重评','link'):''
 return `<div class="sentenceActions">${actions.join('')}</div>${note||replay||retry?`<div class="sentenceNote"><span>${esc(note)}</span>${replay}${retry}</div>`:''}`
}
function showSentenceTools(i,j,keyboard=false){
 const sentence=$('#voice-turn-'+i+' [data-sentence="'+j+'"]')
 const menu=$('#sentenceTools')
 if(!sentence||!menu)return
 hideSentenceTools()
 sentence.setAttribute('aria-pressed','true')
 menu.innerHTML=sentenceTools(record(param),i,j)
 menu.hidden=false
 placeSentenceTools()
 if(keyboard)menu.querySelector('button')?.focus({preventScroll:true})
}
function locateTurn(id,i,j){
 const r=record(id)
 if(!r||r.words)return
 if(view!=='feedback'||param!==id)go('feedback',id)
 const line=$('#voice-turn-'+Number(i))
 if(!line)return toast('未找到对应回合。')
 const target=j==null?line:line.querySelector('[data-sentence="'+Number(j)+'"]')||line
 hideSentenceTools()
 line.closest('details').open=true
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'center'})
 if(target!==line)showSentenceTools(i,j)
}
Object.assign(handlers,{
 pickSentence:(i,j)=>{
  const sentence=$('#voice-turn-'+i+' [data-sentence="'+j+'"]')
  if(sentence===activeSentence())return hideSentenceTools()
  showSentenceTools(i,j)
 },
 readSentence:(id,i,j)=>{
  const t=turnsOf(record(id))[i],s=sentenceAt(t,j)
  if(s?.text)say(!t.missing&&s.spoken||s.text,null,t.mine)
 },
 collectSentence:(id,i,j)=>handlers.collect('turn',id,i,undefined,j)
})
document.addEventListener('keydown',event=>{
 if(dialog.open||!$('#voicePlayback')?.open)return
 if(event.key==='Escape'&&activeSentence()){
  event.preventDefault()
  hideSentenceTools(true)
 }else if(['Enter',' '].includes(event.key)&&event.target.matches('.spokenSentence')){
  event.preventDefault()
  if(event.repeat)return
  if(event.target===activeSentence())return hideSentenceTools(true)
  const [,i,j]=event.target.dataset.do.split(':')
  showSentenceTools(i,j,true)
 }
})
document.addEventListener('click',event=>{
 if(!event.target.closest('dialog,.spokenSentence,#sentenceTools'))hideSentenceTools()
},true)
document.addEventListener('toggle',event=>{
 if(event.target.id!=='voicePlayback'||!event.target.isConnected)return
 const r=record(event.target.dataset.record)
 if(event.target.open)expandedTranscripts.add(r)
 else {expandedTranscripts.delete(r);hideSentenceTools()}
},true)
window.addEventListener('resize',placeSentenceTools)
