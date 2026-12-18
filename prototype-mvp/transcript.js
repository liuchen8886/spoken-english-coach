// 按句定位和选择，朗读选句与回听整个回合使用不同的操作。
;(()=>{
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

const expandedTranscripts = new WeakSet()
const sentenceAt=(turn,j)=>sentenceRanges(turn.text)[+j]
window.playback=r=>{
 let count=r.turns.filter(t=>t.speaker==='me').length,round=0
 const lines=r.turns.map((t,i)=>{
  const mine=t.speaker==='me',role=mine?'我':'面试官'
  const n=mine?++round:Math.min(round+1,count)
  const ranges=sentenceRanges(t.text)
  const text=ranges.map(({text,end},j)=>{
   const space=ranges[j+1]?esc(t.text.slice(end,ranges[j+1].start)):''
   const label=(n?'第 '+n+' 轮，':'')+role+'，'+text
   return `<span class="spokenSentence" role="button" tabindex="0" aria-pressed="false" aria-controls="sentenceTools" aria-label="${esc(label)}" data-do="pickSentence:${i}:${j}" data-sentence="${j}">${esc(text)}</span>${space}`
  }).join('')
  const ordinal=!mine&&round<count?`<span class="turnNo" aria-hidden="true">${String(n).padStart(2,'0')}</span>`:''
  return `<p class="scriptLine ${mine?'isMine':''}" id="voice-turn-${i}" tabindex="-1">
   ${ordinal}<b class="speaker">${role}</b> <span class="english" lang="en">${text}</span>
   ${t.missing?'<small class="scriptFlag">原声缺失 · 待核实</small>':''}</p>`
 }).join('')
 return `<details id="voicePlayback" data-record="${esc(r.id)}" ${r.failed||expandedTranscripts.has(r)?'open':''}>
  <summary>逐轮转写和回听${count?`<small>共 ${count} 轮</small>`:''}</summary>
  ${lines?`<p class="transcriptHint small">点选一句，可朗读、回听整轮或收藏。示例回听由浏览器朗读。</p>
  <div class="scriptText">${lines}<div id="sentenceTools" role="group" aria-label="所选句子的操作" hidden></div></div>`:empty('本次没有保存语音片段。')}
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
 const turn=r.turns[i]
 if(!sentenceAt(turn,j))return ''
 const key=r.id+':'+i+':'+j
 const actions=B('readSentence:'+key,I('play')+'朗读示例','link')
  +(turn.missing?'':B('play:'+r.id+':'+i,I('wave')+'回听整轮','link'))
  +B('collectSentence:'+key,I('book')+'收藏表达','link')
 return `<div class="sentenceActions">${actions}</div>${turn.missing?'<div class="sentenceNote">原声缺失，暂时无法回听。</div>':''}`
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

 locateTurn,
 openPlayback:()=>{
   const node=$('#voicePlayback')
   node.open=true
   node.querySelector('summary').focus({preventScroll:true})
   node.closest('.panel').scrollIntoView({block:'start'})
 },
 readSentence:(id,i,j)=>{
  const s=sentenceAt(record(id).turns[i],j)
  if(s)speak(s.text)
 },
 collectSentence:(id,i,j)=>{
  const turn=record(id).turns[i],sentence=sentenceAt(turn,j)
  if(!sentence)return
  hideSentenceTools()
  collectFrom(id,sentence.text,turn.hint?.[+j]??-1,turn.speaker,'',+i)
 }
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
 if(!r)return
 if(event.target.open)expandedTranscripts.add(r)
 else {expandedTranscripts.delete(r);hideSentenceTools()}
},true)
window.addEventListener('resize',placeSentenceTools)
})()
