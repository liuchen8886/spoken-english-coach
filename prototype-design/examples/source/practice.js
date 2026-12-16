// 在计划中只显示数量。口语基线、迁移或无提示复习开始前，首页不透露目标语块。
function taskName(task,tasks){
 if(!task.key?.startsWith('fresh'))return task.title
 const fresh=tasks.filter(x=>x.key?.startsWith('fresh'))
 return task.title+(fresh.length>1?' · 第 '+(fresh.indexOf(task)+1)+' 条':'')
}
// 仅切换已有的笔记本筛选，保留计划中的任务与顺序。
handlers.openTrainingList=()=>{
 query=''
 filters.book='待强化'
 go('book','',true)
}
function practicePlanNote(tasks){
 const included=tasks.filter(t=>t.key?.startsWith('fresh'))
 const waiting=d.words.filter(w=>w.status==='正常'&&w.stage===0&&w.miss<3&&!included.some(t=>t.words?.includes(w.id)))
 if(!waiting.length)return ''
 if(!included.length){
  if(!waiting.some(w=>w.added===today)||tasks.some(t=>!t.done&&['base','transfer'].includes(t.key)))return ''
  return `<div class="planReason trainingLink"><span>另有 ${waiting.length} 条收藏待强化</span>${B('openTrainingList','自行选择'+I('right'),'link')}</div>`
 }
 return `<div class="planReason"><span>今天先练 ${included.length} 条新收藏。另有 ${waiting.length} 条待强化，达标后再排首次复习。</span>${B('openTrainingList','查看待强化'+I('right'),'link')}</div>`
}
function distinctTries(w){return new Set(w.tries.map(x=>x.n)).size}
function progressForPractice(w,p,feedback=false){
 if(p.mode!=='learn')return ''
 if(w.due&&w.stage===1){
  return `<div class="practiceTrack"><b>针对性强化</b><p>换个情境练习这次用错或没想起的表达。原定 ${md(w.due)} 的复习仍可按期进行。</p></div>`
 }
 if(w.stage===2)return ''
 const count=distinctTries(w),used=w.tries.some(x=>x.correct)
 const note=p.retry&&!feedback?'本题已看过参考。重试会保存，仍算同一道题。':
 count>=2&&!used?(feedback?'还差一次在新情境中看参考前用对。下一题会换个场合。':'这次换了情境。看参考前用对，就能安排首次复习。'):
 count===1&&used?'再换一个情境作答，即可安排首次复习。':
 '先开口，再对照参考。至少两道不同情境题，其中一道在看参考前用对。'
 return `<div class="practiceTrack">
  <div class="spread"><b>首次强化</b><small>已尝试 ${w.tries.length} 次</small></div>
  <div class="practiceSteps">
   <span class="${count>=2?'met':''}">${count>=2?I('check'):''}不同情境 <b>${Math.min(2,count)} / 2</b></span>
   <span class="${used?'met':''}">${used?I('check'):''}参考前用对 <b>${+used} / 1</b></span>
  </div><p>${note}</p></div>`
}
function practicePath(w,p){
 if(p.mode==='hint'){
  const words=w.en.split(/\s+/)
  const partial=words.length>1?words.slice(0,Math.min(2,words.length-1)).join(' '):w.en.slice(0,1)
  const titles=['意图与场合','部分语块','完整语块']
  const help=['想到了就直接说。需要时可以看语块开头。','试着接下去说，也可以查看完整语块。','用这个语块说一句符合情境的话。']
  return `<div class="cueSteps"><div class="cueLabels" role="list" aria-label="回忆提示">${titles.map((x,i)=>`<span role="listitem" class="${i<=p.hint?'active':''}" ${i===p.hint?'aria-current="step"':''}>${x}</span>`).join('')}</div>
  <p class="${p.hint?'big green english':''}">${esc(p.hint===2?w.en:p.hint===1?partial+' …':w.use)}</p>
  <small>${p.answer?'作答时所用提示 · '+titles[p.hint]:help[p.hint]}</small></div>`
 }
 if(p.mode==='review')return ''
 const partner=p.mode==='extra'&&p.n%4===3&&practicePartner(w)
 return `<div><small>${partner?'尝试组合两条语块':'目标语块'}</small><p class="big green english">${esc(w.en)}</p>
  ${partner?'<p class="english green">+ '+esc(partner.en)+'</p>':''}</div>`
}
function practicePartner(w){
 return d.words.find(other=>other!==w&&other.status==='正常'&&other.en!==w.en&&other.ex)
}
function practiceQuestion(w,p){
 const first=p.n%2===0
 const q=(first?w.q:w.q2)||'在'+(first?'工作交流':'团队讨论')+'中，用英语表达「'+w.zh+'」。'
 const ex=(first?w.ex:w.ex2)||w.ex
 if(p.mode==='extra'){
  const partner=practicePartner(w)
  const variants=[
   [q+' 补充一个原因。',ex+' We needed to meet a tight deadline.'],
   [q+' 说明当时的限制。',ex+' We had only two days to finish the work.'],
   [q+' 再说明最后的结果。',ex+' In the end, we finished on time.'],
   partner?['向新同事介绍工作，用两句话分别表达「'+w.zh+'」和「'+partner.zh+'」。',w.ex+' '+partner.ex]:[q,ex]]
  return variants[p.n%4]
 }
 if(p.n<2)return [q,ex]
 if(w.en===samples[1][0]){
  const variants=[
   ['向项目经理说明测试时遇到了权限问题，并解释原因。','We ran into a permissions issue during testing because our account had expired.'],
   ['在团队例会上说明升级时遇到兼容性问题，以及时间限制。','We ran into a compatibility issue during the upgrade and had only an hour to fix it.'],
   ['向客服同事解释登录时遇到的问题以及处理结果。','We ran into a login issue, but a password reset fixed it.']]
  return variants[(p.n-2)%3]
 }
 const changes=[['给负责人做简短汇报','补充原因','We needed more time for testing.'],['和新同事沟通','补充一项限制','We were working with a small team.'],['在项目复盘会上发言','说明结果','We managed to finish on time.']]
 const [place,request,detail]=changes[(p.n-2)%changes.length]
 return [place+'，用英语表达「'+w.zh+'」，再'+request+'。',ex+' '+detail]
}
// 示例选择决定口答素材。先完成一次回答，才显示该题的参考和判定。
function presetAnswer(w,p,kind){
 const ref=question(w,p)[1]
 const index=samples.findIndex(x=>x[0]===w.en)
 const alternate=[
  'I took care of the payment API design.',
  p.n===0?'A configuration issue came up during deployment.':p.n===1?'A problem delayed the data migration.':'We had some trouble with our work.',
  'The hardest part was reducing latency.','We found that the configuration was wrong.',
  'That made our system more reliable.','I can explain the architecture step by step.',
  'Lower costs meant we had to give up some reliability.','Could I share my screen?'
 ][index]
 const wrong=[
  'I was responsible to designing the payment API.','We ran a problem into during deployment.',
  'One of the biggest challenge were reducing latency.','It turned that the configuration was wrong.',
  'As result, the system became more reliable.','Let me walk the architecture through you.',
  'We had to make a trade-off of cost to reliability.','Would you mind if I sharing my screen?'
 ][index]
 if(kind==='error')return {grade:2,spoken:ref,text:ref.replace(/^([^ ]+) [^ ]+ /,'$1 '),misheard:true}
 if(kind==='struggle')return {grade:1,text:'Let me think… '+ref}
 if(kind==='wrong'&&wrong)return {grade:2,text:wrong}
 if(kind==='forgot'&&p.mode==='hint')return {grade:2,text:alternate||'Let me try again.'}
 if(kind==='forgot')return {grade:3,text:'I can’t remember the expression I need here.'}
 if(kind==='alternate')return {grade:p.mode==='review'?4:1,text:alternate||'I’m not sure how to say it.'}
 return {grade:p.mode==='hint'&&p.hint>0?1:0,text:ref}
}
function presetChoices(p,w){
 const review=p.mode==='review',hint=p.mode==='hint'
 const options=hint?[['forgot','未用出目标语块']]:review?[
  ['struggle','吃力后用出'],['wrong','结构用错'],['forgot','明确想不起'],['alternate','换种说法'],['error','转写有误示例']
 ]:[['alternate','用其他说法作答']]
 const choices=options.filter(([key])=>!['wrong','alternate'].includes(key)||samples.some(a=>a[0]===w.en))
 if(!choices.length&&!review&&!hint)choices.push(['alternate','没能说出'])
 const label=hint&&p.hint?'借助提示作答示例':'使用示例作答'
 return `<div class="practicePresets">
  ${B('sampleAnswer',label,'link')}
  <details><summary>其他作答示例</summary><div class="tags">${choices.map(([key,label])=>B('sampleAnswer:'+key,label,'btn')).join('')}</div></details>
 </div>`
}
function practiceActions(p,w){
 if(p.sample){
  const grade=p.presetGrade??(p.misheard?2:0)
  const label=p.mode==='hint'?['自行想起并用出','借助提示才用出','仍未用出'][grade]:'查看示例判定'
  return B('grade:'+grade,label,'primary')
 }
 if(p.mode==='review')return B('grade:5','保存回答，待核实','primary')
 if(p.mode==='hint')return [!p.hint&&B('grade:0','自行想起并用出','primary'),p.hint>0&&B('grade:1','借助提示才用出','primary'),B('grade:2','仍未用出')].filter(Boolean).join('')
 return B('grade:0','正确使用','primary')+B('grade:1','还需练习')
}
// 反馈使用作答时的日期，笔记本使用当前日期。选做建议只随预设记录提供。
function reviewDates(w,r){
 const details=!r
 const sourceRecord=details?record(w.history.findLast(isFormalReview)?.id):r
 const history=details?w:w.history.find(x=>x.id===r.id)
 if(!history?.due)return ''
 const {due,gap}=history
 const preview=sourceRecord?.datePreview
 const calendar=preview&&due===sampleDate(preview.day)?preview:null
 const label=calendar?'第 '+calendar.day+' 天':due.slice(0,4)!==today.slice(0,4)?due.slice(0,4)+' 年':''
 const extra=calendar?.optional
 return `<section class="reviewDates" aria-label="复习安排">
  <div class="datePrimary">
   <span class="ico">${I('calendar')}</span><div><b>下次正式复习</b><small>${intervals[gap]} 天档</small></div>
   <div class="dateValue"><time datetime="${due}">${md(due)}</time>${label?'<small>'+label+'</small>':''}</div>
  </div>
  ${extra?`<div class="dateExtra"><div><span>建议加练</span>${chip('选做','gray')}</div>
    <div class="dateValue"><time datetime="${extra}">${md(extra)}</time><small>第 8 天</small></div>
    <small>有空可以再练一次，正式复习日期不变。</small></div>`:''}
 </section>`
}
function practiceSummary(w,r,h){
 if(!h)return ''
 const hint=r.mode==='hint',review=r.mode==='review',prev=h.prior
 const dates=review&&h.formal&&!r.pending&&h.due>r.date?reviewDates(w,r):''
 const heading=hint?'辅助回忆记录':r.pending?'当前保留的进度':r.revised?'重评结果 · 已更新原记录':'本次结果'
 const formal=review?(h.formal?'正式复习 1 次':'未计正式复习'):hint?'辅助回忆 · 不计正式复习':''
 const shift=prev&&prev.level!==h.level?levels[prev.level]+' → '+levels[h.level]:levels[h.level]+' · 保留'
 const next=h.due?((h.due<=r.date?'仍待复习 · ':'')+h.due+' · '+intervals[h.gap]+' 天档'):'完成首次强化后安排'
 const label=hint?['仅意图与场合','看到部分语块','看到完整语块'][r.hint]:''
 const note=r.mode==='learn'&&h.result==='强化完成'?
   (prev?.due?'已完成针对性强化。原定的复习日期不变。':
   (r.grade===0?'这一题在看参考前用对了。':'这一题用了其他说法，之前已有一道在看参考前用对。')+
   '已完成至少两个不同情境，次日开始复习。'):
   hint?(r.grade===1?'确需提示才用出，记录为「未能调取」。':r.grade===2?'本次仍未用出，仅凭看到提示无法判断调取能力。':'自行想起，保留下一次观察机会。')+
   (r.grade===1||r.hint===2?'已转入强化。':'')+'此前三次替代保留，不累计负面复习。':
   (h.note||'').replace(/^完成 1 次正式复习( · )?/,'')
 return `<div class="practiceResult"><div class="spread tags"><h3>${heading}</h3>${formal?chip(formal,h.formal?'':'gray'):''}</div>
   ${hint?'<p>所用提示 · '+label+'</p>':''}${note?'<p>'+esc(note)+'</p>':''}
   <dl><div><dt>训练阶段</dt><dd>${stages[h.stage]}</dd></div><div><dt>掌握程度</dt><dd>${shift}</dd></div>
    ${dates?'':`<div><dt>下次复习</dt><dd>${next}</dd></div>`}</dl>${dates}</div>`
}
