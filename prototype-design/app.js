const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const icons={
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M16 16l5 5',
today:'M3 5a2 2 0 0 1 2-2h4v7H3z M15 3h4a2 2 0 0 1 2 2v5h-6z M3 14h6v7H5a2 2 0 0 1-2-2z M15 14h6v5a2 2 0 0 1-2 2h-4z',
topic:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 10h18',
book:'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M4 19q0-2 2-2h13 M9 3v8l3-2 3 2V3',
graph:'M4 3v16a1 1 0 0 0 1 1h16 M8 14l4-5 3 3 6-7',
settings:'M9 4l1-2h4l1 2 2 1 2-.3 2 3.6-1.5 2V13l1.5 2.5-2 3.6-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3-2-3.6L4.5 13v-2.7L3 8.4l2-3.7L7 5z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4m10-4v4M3 11h18',
bell:'M5 10a7 7 0 1 1 14 0q0 4 2 7H3q2-3 2-7m5 10q2 2 4 0',
right:'M9 6l6 6-6 6',back:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',close:'M6 6l12 12M6 18 18 6',plus:'M12 5v14M5 12h14',check:'m5 12 5 5L20 7',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6',
chat:'M21 11.5a9 9 0 0 1-9.5 9A10 10 0 0 1 7 19.4L3 21l1.2-4.5A9 9 0 1 1 21 11.5 M8 10h8m-8 4h5',
wave:'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
layers:'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5M2 16l10 5 10-5',
repeat:'M4 11a8 8 0 1 1 2 7M4 5v6h6',bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
play:'M7 4.8q0-1.5 1.4-.7l12 7.1q1.1.8 0 1.6l-12 7.1Q7 20.7 7 19.2z',pause:'M8 5v14m8-14v14',edit:'m4 16 13-13 4 4-13 13-5 1zM14 6l4 4',end:'M3 17q-2 0-1-4c2-7 18-7 20 0q1 4-1 4h-4l-2-4H9l-2 4z',mute:'M3 3l18 18M9 5a3 3 0 0 1 6 0v6m-6-2v3q0 4 4 3m-8-5v2a7 7 0 0 0 12 5m2-3v-4m-7 9v3'
}
function I(k){return `<svg class="od-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}" ${k==='play'?'fill="currentColor" stroke="none"':''}/></svg>`}
const logo=`<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="13" fill="#008574"/><path d="M8 18v5m6-11v16m6-21v26m6-20v13m6-10v6" fill="none" stroke="white" stroke-width="3.3" stroke-linecap="round"/></svg>`
function art(){
 let curves='',points=''
 for(let j=0;j<54;j++){
  let f=j/53
  curves+=`<path d="M0 ${185+f*90} C 154 ${250-f*340},205 ${40+f*300},335 ${137+f*46} S 487 ${-55+f*440},628 ${137-f*32} S 790 ${190-f*174},870 ${94+f*100}" stroke="url(#sound)" opacity="${.4+.42*Math.cos(f*6.28)**2}"/>`
 }
 for(let i=0;i<58;i++){let x=320+i*6,y=145,h=4+Math.abs(Math.sin(i*3.82)*Math.cos(i*.27)+.35)*76*Math.exp(-((i-31)**2)/295);points+=`<path d="M${x} ${y-h/2}v${h}" stroke="#b2ffed" stroke-width="2.6" stroke-linecap="round" opacity="${.12+.82*Math.exp(-((i-31)**2)/370)}"/>`}
 return `<svg class="art" viewBox="0 0 760 290" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sound"><stop stop-color="#28c1a1" stop-opacity="0"/><stop offset=".27" stop-color="#24b998" stop-opacity=".4"/><stop offset=".57" stop-color="#59f1c7" stop-opacity=".94"/><stop offset="1" stop-color="#47dcc2" stop-opacity=".54"/></linearGradient><radialGradient id="halo"><stop stop-color="#078471"/><stop offset="1" stop-color="#078471" stop-opacity="0"/></radialGradient><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#9fffe8" opacity=".17"/></pattern></defs><ellipse cx="510" cy="124" rx="348" ry="256" fill="url(#halo)"/><rect x="220" width="540" height="290" fill="url(#dots)"/><g fill="none" stroke-width=".9">${curves}${points}</g></svg>`
}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const B=(a,label,cls='btn',hint='')=>`<button type="button" class="${cls}" data-do="${esc(a)}" ${hint?'aria-label="'+esc(hint)+'"':''}>${label}</button>`
const C=(a,k,hint)=>B(a,I(k),'circle',hint), chip=(s,c='')=>`<span class="chip ${c}">${esc(s)}</span>`
const field=(id,label,v='',type='text',req=true)=>`<label>${label}${req?' *':''}${type==='area'?`<textarea id="${id}" aria-describedby="${id}-error" maxlength="800" ${req?'required':''}>${esc(v)}</textarea>`:`<input type="${type}" id="${id}" value="${esc(v)}" maxlength="120" aria-describedby="${id}-error" ${req?'required':''}>`}<span class="error" aria-live="polite" id="${id}-error"></span></label>`
const select=(id,label,list,v)=>`<label>${label}<select id="${id}">${list.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
const V=id=>$('#'+id)?.value.trim()||''
function error(el,s){el.setAttribute('aria-invalid',!!s);el.nextElementSibling.textContent=s;return !s}
function valid(){
 const fields=$$('dialog [required]')
 fields.forEach(el=>error(el,el.value.trim()?'':'请填写此项'))
 const first=fields.find(el=>!el.value.trim())
 if(first){
  first.focus({preventScroll:true})
  first.closest('label')?.scrollIntoView({block:'center'})
 }
 return !first
}
let today
const iso=(n=0,d=today?dateAt(today):new Date())=>{let t=new Date(d);t.setDate(t.getDate()+n);return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')}
today=iso()
const dateAt=d=>new Date(d+'T12:00:00'), delta=(d,b=today)=>Math.round((dateAt(d)-dateAt(b))/86400000), md=d=>d?`${+d.slice(5,7)}月${+d.slice(8)}日`:'待安排', weekday=d=>'日一二三四五六'[dateAt(d).getDay()]
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6)
const titles=['今日训练','训练专题','语块笔记本','学习进展','个人设置'],routes=['today','topic','book','graph','settings'],goals=['自我介绍','描述项目经历','解释技术方案','回答临时追问']
const samples=[
 ['be responsible for doing something','负责做某事','to have a duty to do something','I was responsible for designing the payment API.','说明职责','向面试官说明你负责设计支付接口。','向同事介绍你在项目中负责维护数据库。','I was responsible for maintaining the database.'],
 ['run into a problem','遇到问题','to face an unexpected difficulty','We ran into a configuration issue during deployment.','描述障碍','向同事说明部署时遇到了配置问题。','向客户解释数据迁移过程中遇到了问题。','We ran into a problem during data migration.'],
 ['One of the biggest challenges was …','最大的挑战之一是……','to introduce a major obstacle','One of the biggest challenges was reducing latency.','介绍难点','向面试官说明降低延迟是项目中很大的挑战。','向新成员说明保持数据一致性是团队的一大难题。','One of the biggest challenges was keeping the data consistent.'],
 ['It turned out that …','结果发现……','to reveal a finding','It turned out that the configuration was wrong.','说明发现','向经理说明最后发现是配置出错了。','解释排查后的发现，缓存已经过期了。','It turned out that the cache had expired.'],
 ['as a result','因此','to introduce a consequence','As a result, the system became more reliable.','说明结果','说明系统因此变得更可靠了。','说明调整后客户满意度有所提高。','As a result, customer satisfaction improved.'],
 ['walk someone through something','带某人逐步了解','to explain step by step','Let me walk you through the architecture.','阐述步骤','邀请面试官逐步了解系统架构。','提出带新同事了解部署流程。','Let me walk you through the deployment process.'],
 ['trade-off between A and B','在两者间权衡','a balance between competing priorities','We had to consider the trade-off between cost and reliability.','讨论取舍','说明需要在成本与可靠性之间权衡。','说说性能和可读性之间的权衡。','There is a trade-off between performance and readability.'],
 ['Would you mind if I …?','介意我……吗？','to ask for permission','Would you mind if I shared my screen?','征求许可','礼貌地征求共享屏幕的许可。','询问对方是否介意你先记录一些要点。','Would you mind if I took some notes?']
]
const levels=['待学习','初步理解','尝试调取','熟练调取','自然运用'],stages=['待强化','强化中','定期复习'],intervals=[1,3,7,14,30,60]
function newWord(a,id=uid()){let [en,zh,def,ex,use,q,q2,ex2]=a;return {id,en,zh,def,ex,use,q,q2,ex2,stage:0,level:0,status:'正常',due:'',gap:0,history:[],tries:[],proof:[],notes:'',source:'手动添加',added:today,type:'句型框架',more:[],miss:0,bad:0}}
function seed(blank=false){
 let d={name:blank?'新学习者':'林知远',level:blank?'未自评':'中高级',bio:blank?'':'五年 Java 后端开发经验，负责高并发支付系统。',minutes:20,voice:'美式英语',speed:'正常',topics:[],words:[],records:[],seen:false}
 if(blank)return d
 d.topics=[{id:'java',name:'Java 后端工程师英文面试',state:'进行中',start:iso(-4),end:iso(9),goals:[...goals],focus:'讲清项目难点与解决方案',bio:d.bio,minutes:20,base:[...goals]}]
 d.words=samples.map((s,i)=>{let w=newWord(s,'w'+i);w.added=iso([-4,-4,-2,-1,-3,-1,-2,-4][i]);w.source='英文面试 · 对话反馈';w.origin='rec'+(-delta(w.added));w.type=['常用搭配','短语动词','句型框架','句型框架','话语标记','固定表达','专业表达','句型框架'][i]
 if([0,1,2,4,7].includes(i)){w.stage=2;w.level=i===1?3:2;w.gap=i===1?2:1;w.due=iso([2,7,2,0,1,0,0,2][i]);w.history=[{date:w.added,result:'完成首次强化',level:1,due:iso(1,dateAt(w.added))},{date:iso(1,dateAt(w.added)),result:'流畅使用',level:2,due:i===1?today:w.due}];if(i===1)w.history.push({date:today,result:'流畅使用',level:3,due:w.due})}return w})
 d.records=[4,3,2,1].map((n,i)=>({id:'rec'+n,date:iso(-n),mins:[9,8,10,8][i],title:[goals[1],goals[0],goals[2],goals[3]][i],kind:'口语基线',topic:'java',sample:true,goal:true,reason:'自然结束'}))
 for(let n=4;n>0;n--)d.records.push({id:'pr'+n,date:iso(-n),mins:[0,10,10,10,11][n],title:n===4?'首次强化':'语块复习与强化',kind:'语块练习',topic:'java',words:d.words.filter(w=>w.history.some(h=>h.date===iso(-n))).map(w=>w.id)})
 d.records.push({id:'due5',date:today,mins:5,title:'到期语块复习',kind:'无提示复习',topic:'java',words:['w1'],key:'review',answer:samples[1][3]});return d
}
let db;try{db=JSON.parse(localStorage.getItem('speakflow-v1'))}catch{}
db||={user:1,all:[seed(),seed(true)]}
let d=db.all[db.user],view='today',param='',historyStack=[],timer,modalTrigger,dialog=$('dialog'), handlers={},filters={},persist=true
function setTrainingDate(){ today=d.example?.date || iso(0,new Date()) }
setTrainingDate()
function save(){try{localStorage.setItem('speakflow-v1',JSON.stringify(db));persist=true;return true}catch{persist=false;return false}}
// 弹窗打开时，把即时反馈放在同一层，避免被遮罩挡住。
function toast(s,tone='info'){
 clearToast()
 const note=dialog.open?$('#dialogStatus'):$('#toast')
 if(!note)return
 note.dataset.tone=tone
 note.innerHTML=(tone==='success'?I('check'):'')+'<span>'+esc(s)+'</span>'
 note.hidden=false
 timer=setTimeout(()=>note.hidden=true,3200)
}
function modal(title,body){
 clearToast()
 if(!dialog.open)modalTrigger=document.activeElement?.dataset.do
 dialog.innerHTML=`<div class="spread dialogHead">
   <h2 id="dlgtitle" tabindex="-1" autofocus>${esc(title)}</h2>${C('close','close','关闭')}
  </div>
  <div class="dialogBody">${body}</div>
  <div id="dialogStatus" class="toast" role="status" hidden></div>`
 if(!dialog.open)dialog.showModal()
 // 长表单先展示标题与说明。桌面端短表单可直接输入，移动端避免自动弹出键盘。
 dialog.scrollTop=0
 const field=dialog.querySelector('input:not([type=checkbox]),textarea,select')
 const focusField=field&&!matchMedia('(pointer: coarse)').matches&&dialog.scrollHeight<=dialog.clientHeight
 const target=focusField?field:$('#dlgtitle')
 target.focus({preventScroll:true})
}
function closeDialog(){if(dialog.open)dialog.close()}
dialog.addEventListener('close',()=>{if(!dialog.open)$$('[data-do]').find(b=>b.dataset.do===modalTrigger)?.focus({preventScroll:true})})
function commit(msg){save();closeDialog();render();toast(msg,'success')}
const current=()=>d.topics.find(t=>t.state==='进行中'),topic=id=>d.topics.find(t=>t.id===id),word=id=>d.words.find(w=>w.id===id),record=id=>d.records.find(r=>r.id===id)
const stats=items=>`<div class="stats divide">${items.map(([n,l])=>`<div class="od-stat"><b>${n}</b><small>${l}</small></div>`).join('')}</div>`
const line=(a,k,c,title,desc,end=I('right'))=>B(a,`${k?`<span class="ico ${c}">${I(k)}</span>`:''}<span class="od-fill od-field"><b>${esc(title)}</b><small>${esc(desc)}</small></span>${end}`,'line')
const panel=(t,body,act='')=>`<section class="panel stack tight"><div class="spread"><h2>${t}</h2>${act}</div>${body}</section>`
const empty=(s,b='')=>`<div class="empty">${s}${b?`<div class="actions">${b}</div>`:''}</div>`
function tabs(group,items,v){
 const label={topic:'专题状态',book:'语块筛选',period:'统计周期'}[group]
 return `<div class="segment" role="group" aria-label="${label}">
  ${items.map(x=>`<button type="button" class="tab${x===v?' on':''}" aria-pressed="${x===v}" data-do="filter:${group}:${esc(x)}">${esc(x)}</button>`).join('')}
 </div>`
}
// 首页可以预览新专题。练习记录仍归属实际进行中的专题。
function todayTopic() {
  const preview = topic(d.previewTopicId)
  if (preview?.state === '待开始') return preview
  return current() || d.topics.find(t => t.state === '待开始')
}

const dayOf = t => t.state === '待开始' ? 1 : Math.max(1, delta(today,t.start) + 1)
const duration = t => delta(t.end,t.start) + 1
function rememberBrief(task) {
 if(!task.key || !task.topic)return
 d.startedTask={date:today,key:task.key,topic:task.topic,title:task.title}
 save()
}
function unfinishedCalls(t) {
 if(!t)return []
 const latest=new Map()
 for(const r of d.records){
  if(r.topic===t.id && !r.words && r.key && t.goals.includes(r.title) && d.records.indexOf(r)>=goalStart(t,r.title))
   latest.set(r.key+'|'+r.title,r)
 }
 return [...latest.values()].filter(r=>r.incomplete).reverse()
}
function schedule(t = todayTopic()) {
 const firstDay=t && dayOf(t)===1
 const log=d.records.filter(r=>r.date===today && !r.historyOnly && (r.key||r.practiceKey) &&
  (r.topic===t?.id || (!firstDay && (!r.topic || r.words))))
 const tasks=log.filter(r=>r.key && !r.incomplete).map(r=>({
  ...r,done:r.id,
  mins:r.practiceKey?log.filter(x=>x.practiceKey===r.practiceKey).reduce((sum,x)=>sum+x.mins,0):r.mins
 }))
 let left=(t?.minutes||d.minutes)-log.reduce((sum,r)=>sum+r.mins,0)
 const started=d.startedTask
 function add(key,title,kind,mins,extra={}){
  if(left<1||tasks.some(r=>r.key===key))return
  if(['talk','follow'].includes(key)&&!extra.retryOf&&left<4)return
  if(extra.words&&left<2&&!extra.resume)return
  const opened=started?.date===today&&started.topic===t?.id&&started.key===key&&started.title===(extra.title||title)
  mins=Math.min(left,mins)
  tasks.push({key,title,kind,resume:opened,...extra,mins})
  left-=mins
 }
 const missing=unfinishedCalls(t)
 function repair(r){
  add(r.key,r.title,r.kind,r.final||r.key==='transfer'?10:r.key==='follow'?4:8,
    {retryOf:r.id,scene:r.scene,time:r.time,targets:r.targets,final:r.final,resume:true,
     cycle:r.cycle,makeup:r.makeup,scheduled:r.scheduled,difficulty:r.difficulty})
 }
 missing.filter(r=>r.key==='transfer'&&(r.final||dayOf(t)<duration(t))).forEach(repair)
 if(t)guidedSchedule(t,add)
 missing.filter(r=>r.key!=='transfer').forEach(repair)
 const saved=pendingPracticeTasks()
 const reserved=new Set(saved.filter(x=>x.kind==='无提示复习').flatMap(x=>x.words))
 const continuePractice=task=>{
  const {key,title,kind,mins,words}=task
  const ids=kind==='无提示复习'?words.slice(0,Math.max(1,Math.floor(left/2))):words
  if(ids.length)add(key,title,kind,Math.min(mins,kind==='无提示复习'?ids.length*2:mins),{...task,words:ids})
 }
 const normal=d.words.filter(w=>w.status==='正常'&&!reserved.has(w.id))
 const due=normal.filter(w=>w.due&&w.due<=today&&w.miss<3)
  .sort(reviewOrder)
 saved.filter(x=>x.kind==='无提示复习').forEach(continuePractice)
 for(let index=0;index<due.length&&left>=2;){
  const batch=due.slice(index,index+Math.min(3,Math.floor(left/2)))
  add('due'+batch[0].id,'到期语块复习','无提示复习',2*batch.length,{words:batch.map(w=>w.id)})
  index+=batch.length
 }
 // 已排定的复习优先于未完成的针对性强化，避免续练占用到期名额。
 const followup=saved.filter(x=>x.kind!=='无提示复习'&&!x.words.some(id=>due.includes(word(id))||reserved.has(id)))
 followup.forEach(continuePractice)
 const weak=normal.find(w=>!followup.some(x=>x.words.includes(w.id))&&
   (w.miss>=3||w.stage===1&&!due.includes(w)))
 if(weak)add((weak.miss>=3?'hint':'weak')+weak.id,weak.miss>=3?'辅助回忆':weak.due?'针对性强化':'继续强化',weak.miss>=3?'辅助回忆':'语块练习',weak.due||weak.miss>=3?2:4,{words:[weak.id],resume:!!weak.tries.length})
 if(t)guidedConversation(t,add,tasks)
 const fresh=normal.filter(w=>!w.stage&&w.miss<3).sort((a,b)=>(a.priority??99)-(b.priority??99)||a.added.localeCompare(b.added))
 let available=3-new Set(log.filter(r=>r.mode==='learn'&&!word(r.words[0])?.history.find(h=>h.id===r.id)?.prior?.due).map(r=>r.words[0])).size
 if(due.length<=3)for(const w of fresh){
  if(left<4||available--<=0)break
  add('fresh'+w.id,'新语块强化','造句练习',4,{words:[w.id]})
 }
 return tasks
}
function planNotes(t,tasks){
 const finished=d.records.filter(r=>r.topic===t?.id && r.date===today && r.evidence)
 const due=d.words.filter(w=>w.status==='正常' && w.due && w.due<=today)
 const saved=unfinishedCalls(t)
 const credits=finished.reduce((sum,r)=>sum+r.evidence.filter(x=>x.formal).length,0)
 const notes=[]
 if(credits)notes.push('迁移已抵扣 '+credits+' 次正式复习')
 if(due.length && (!tasks.some(r=>!r.done&&r.key==='transfer') || credits))notes.push('仍待复习 '+due.length+' 条')
 if(saved.length)notes.push(saved[0].feedbackState?'作答已保存，可重新分析':tasks.some(task=>task.retryOf)?'有效片段已保存，补练时重新开始对话':'有效片段已保存，缺失任务将在后续训练补排')
 if(!tasks.some(r=>!r.done) && (due.length||saved.length) && t)notes.push('今日预算已用完')
 return notes.length?'<p class="planNote small">'+notes.join(' · ')+(saved.length?B('feedback:'+saved[0].id,'查看已保存记录'+I('right'),'link'):'')+'</p>':''
}
function weekly(){
 const days=Array.from({length:7},(_,i)=>iso(i-6)),log=d.records.filter(r=>days.includes(r.date))
 return `<section class="panel"><div class="spread"><h2>近 7 天</h2>${B('nav:graph','学习进展'+I('right'),'link')}</div><div class="week">${days.map(x=>{let has=log.some(r=>r.date===x);return `<div class="od-cell"><span>${x===today?'今天':weekday(x)}</span><span class="day ${x===today?'now':has?'past':''}" aria-label="${md(x)}${has?'已训练':'未训练'}">${has&&x!==today?I('check'):+x.slice(-2)}</span></div>`}).join('')}</div>${stats([[new Set(log.map(r=>r.date)).size,'训练天数'],[log.reduce((a,r)=>a+r.mins,0),'时长（分）'],[d.words.filter(w=>days.includes(w.added)).length,'新增语块']])}</section>`
}
// 复用已有反馈、补练和笔记本入口。示例只提供视图状态，不编排任务。
function continuation(t,next,n){
 const example=d.example
 const savedId=next?.retryOf||example?.resumeId
 const source=savedId&&record(savedId)
 if(source&&t&&t.id===source.topic&&t.state==='进行中'){
  if(source.resolvedBy||!source.incomplete){
   return {title:source.resolvedBy?'已完成补练':'反馈已生成',
    text:source.title+' · '+source.kind,link:'feedback:'+(source.resolvedBy||source.id),label:'查看反馈'}
  }
  if(next?.title!==source.title||next.key!==source.key)return
  const failed=source.feedbackState==='failed'
  if(!failed&&source.reason!=='技术中断')return
  return {
   title:failed?'反馈生成失败':'对话因技术问题中断',warn:true,
   text:failed?'本次作答已保存，重试时无需重新开口。':'有效片段已保存。补练时将重新开始这场对话。',
   action:(failed?'resumeAnalysis:':'retryCall:')+source.id,button:failed?'重试分析':'补练缺项',
   icon:failed?'repeat':'play',caption:failed?'沿用已保存的作答':'重新开始对话',
   link:'feedback:'+source.id,label:'查看已保存记录',row:true
  }
 }
 if(!['reviewMore','budgetEnd'].includes(example?.kind)||t?.id!=='interview'||t.state!=='进行中')return
 if(example.kind==='reviewMore'&&next?.kind==='无提示复习'){
  return {title:'上一批复习已完成',text:'还有 1 条到期语块，可以接着练。',
   action:'task:'+n,button:'继续复习',icon:'play',caption:'剩余 1 条 · 约 2 分钟'}
 }
 if(!next&&example.kind==='budgetEnd'&&word('w0')?.status==='正常'&&word('w0').due<=today){
  return {title:'今日预算已用完',text:'还有 1 条到期语块留待复习，今天可以先休息。',
   action:'remainingReviews',button:'查看待复习项',icon:'book',caption:'已练满 10 分钟'}
 }
 if(!next)return {title:'本次复习已完成',text:'今天的到期语块都已练完。',link:'nav:book',label:'查看笔记本'}
}
function continuationNote(state){
 return `<div role="status" class="resumeNote${state.warn?' caution':''}">
  <span class="resumeMark">${I(state.warn?'repeat':state.icon==='book'?'clock':'check')}</span>
  <div><b>${state.title}</b><p class="small">${esc(state.text)}</p>
  ${state.link?B(state.link,state.label+I('right'),'link'):''}</div></div>`
}
handlers.resumeAnalysis=id=>{
 go('feedback',id)
 handlers.retryAnalysis(id)
}
handlers.remainingReviews=()=>{
 query=''
 filters.book='待复习'
 go('book','remaining',true)
}
function home(){
 const t = todayTopic()
 const pending = t?.state === '待开始'
 // 只给当天刚结束的专题保留返回报告的入口，归档后沿用历史入口。
 const finished = !d.example&&d.topics.find(item=>item.report&&item.state==='已完成'&&
  conclusionRecord(item,reportLog(item))?.date===today)
 const tasks = schedule(t)
 const n = tasks.filter(task => task.done).length
 const next = tasks[n]
 const resume = continuation(t,next,n)
 const showReport = finished&&!t&&!next
 const reportBanner = finished&&!showReport?
  `<section class="panel dayReport"><div><small>今天已完成</small><h2>${esc(finished.name)}</h2></div>
   ${B('report:'+finished.id,'查看专题报告'+I('right'),'link')}</section>`:''
 const mins = tasks.slice(n).reduce((total, task) => total + task.mins, 0)
 let status = showReport?chip('专题已完成'):chip('自由训练')
 if (pending) {
  status = chip(t.state, 'pending') + `<span class="meta">共 ${duration(t)} 天 · 每天 ${t.minutes} 分钟</span>`
 } else if (t) {
  status = chip(t.state) + `<span class="meta">第 ${dayOf(t)} / ${duration(t)} 天</span>`
 }
 const firstVisit = isNewLearner()
 const introduction = firstVisit ? '从英文面试、团队周会等真实场景开始。' : '按自己的节奏复习语块，或开启新的训练专题。'
 const emptyTasks = showReport?'今天的计划已完成，可以休息了。':firstVisit ? '创建专题后，在这里查看每天的练习。' : '暂无待办，可以从一次临时对话开始。'
 // 自选强化也占用学习时间。把实际用时和剩余任务的预计用时分开标注。
 const practiced=d.records.filter(r=>r.date===today&&!r.historyOnly)
 const timeNote=t&&!pending&&practiced.some(r=>r.words&&!r.practiceKey)?
  `<p class="small practicedToday">今天已练 ${progressSums(practiced).minutes} 分钟，含自选练习。</p>`:''
 const taskCount = firstVisit || !tasks.length ? '' : `<span class="count">已完成 <b>${n}</b> / ${tasks.length}</span>`
 let action
 if (resume?.action) {
  action=B(resume.action,I(resume.icon)+resume.button,'inverse')+`<span class="meta">${resume.caption}</span>`
 } else if (showReport) {
  action=B('report:'+finished.id,'查看专题报告'+I('arrow'),'inverse')+B('create','新建专题','planReturn')
 } else if (next) {
  const startedToday = t?.state === '进行中' && t.start === today
  const label = !pending&&next.key==='transfer'?(next.final?'开始总结评估':'开始迁移评估'):
   !pending&&next.kind==='无提示复习'?(next.resume?'继续复习':'开始复习'):
   !pending && (startedToday || n > 0 || next.resume) ? '继续训练' : '开始训练'
  const timeLabel = n||next.resume ? '待办约' : '计划共'
  action = B('task:'+n, I('play')+label, 'inverse') + `<span class="meta">${I('clock')}${timeLabel} ${mins} 分钟</span>`
  if (pending && current()) action += B('viewPlan:'+current().id, '返回进行中的专题', 'planReturn')
 } else if (t) {
  action = B('temp', I('plus')+'临时对话', 'inverse') + (unfinishedCalls(t).length?'已保存本次训练':'今日计划已完成')
 } else {
  action = newTopicAction()
 }
 return `<div class="stack">${exampleBar()}<section class="hero">${art()}
 <div class="row">${status}</div>
 <h2>${esc(showReport?finished.name:t?.name||'今天想练习什么？')}</h2>
 <p>${showReport?'总结评估已计入报告。回听前后两次回答，看看下一步练什么。':t?'今日重点 · '+esc(t.focus):introduction}</p>
 <div class="row">${action}</div></section>${reportBanner}
 <div class="grid"><section class="panel tasks"><div class="spread"><h2>今日任务</h2>${taskCount}</div>${tasks.length?`<progress class="taskProgress" aria-label="今日任务进度" max="${tasks.length}" value="${n}"></progress>`:''}${timeNote}${resume?continuationNote(resume):''}${planContext(t,tasks)}${tasks.map((r,i)=>{
 let [ic,col]=r.words?(r.kind==='无提示复习'?['repeat','blue']:['layers','amber']):r.key==='follow'?['chat','purple']:['mic','']
 if(i===n&&resume?.row)return B(resume.action,`<span class="ico ${col}">${I(ic)}</span>
  <span class="od-field od-fill"><b>${esc(r.title)}</b><span class="meta">${esc(r.kind)} · <span class="green">${resume.button}</span></span></span>
  <span class="circle">${I(resume.icon)}</span>`,'task next')
 return B('task:'+i,`<span class="ico ${col}">${I(ic)}</span><span class="od-field od-fill"><b>${esc(taskName(r,tasks))}</b><span class="meta">${esc(r.kind)}${!r.done&&r.kind==='无提示复习'?' · '+r.words.length+' 条':''} · ${r.mins} 分钟${!r.done&&r.resume?'<span class="green">'+(r.retryOf?(record(r.retryOf)?.feedbackState==='failed'?'重试反馈':'补练缺项'):'可继续')+'</span>':''}</span></span>${r.done?`<span class="complete">${I('check')}已完成</span>`:`<span class="circle">${I(i===n?'play':'right')}</span>`}`,'task'+(i===n?' next':''))}).join('')||empty(emptyTasks)}${resume?.action?'':planNotes(t,tasks)}${assessmentQueue(t)}${practicePlanNote(tasks)}</section>
 <div class="rail">${practiceBasis(t)}${weekly()}<section class="panel quick"><h2>自主练习</h2>${line('temp','wave','','临时对话','自定义场景，随时开口')+line('extra','bolt','amber','语块加练','选择想巩固的表达')}</section></div></div></div>`
}
function clearToast(){
 clearTimeout(timer)
 $$('.toast').forEach(note=>note.hidden=true)
}
function go(v,p='',root=false){clearToast();if(view==='call'&&v!=='feedback')return;window.stopAudio?.();closeDialog();if(root)historyStack=[];else historyStack.push([view,param,scrollY]);view=v;param=p;render();window.scrollTo(0,0)}
function back(){if(view==='call')return;clearToast();window.stopAudio?.();closeDialog();let [v,p,y]=historyStack.pop()||['today','',0];view=v;param=p;render();window.scrollTo(0,y)}
function render(){
 let active=routes.includes(view)?view:historyStack[0]?.[0]||'today',title=titles[routes.indexOf(active)]
 $('aside').innerHTML=B('nav:today',logo+'SpeakFlow','brand')+`<nav>${routes.map((r,i)=>B('nav:'+r,I(r)+`<span class="desktop">${titles[i]}</span><span class="mobile">${['今日','专题','笔记本','进展','设置'][i]}</span>`,'nav'+(r===active?' on':''))).join('')}</nav>`+B('account',`<span class="avatar">${esc(d.name[0])}</span><span class="od-field od-fill"><b class="od-truncate">${esc(d.name)}</b><small>${esc(d.level)}${d.level==='中高级'?' · B2':''}</small></span>${I('right')}`,'profile')
 $('nav .on')?.setAttribute('aria-current','page')
 document.body.classList.toggle('calling',view==='call')
 const head=routes.includes(view)?`<div class="head"><div class="row"><span class="mobileLogo">${logo}</span><h1>${title}</h1></div><div class="meta">${I('calendar')}<span><span class="year">${today.slice(0,4)}年</span>${md(today)}<span class="weekday"> 星期${weekday(today)}</span></span>${B('notice',I('bell'),'circle'+(d.seen?'':' dot'),'训练提醒')}</div></div>`:view==='call'?'':`<div class="head subHead">${B('back',I('back')+'返回','quiet')}<span>${title}</span></div>`
 $('#page').dataset.view=view
 $('#page').innerHTML=head+(view==='today'?home():window.pages[view]())
}
window.pages={}
function openTask(index, confirmedSwitch) {
 const t = todayTopic()
 const tasks = schedule(t)
 const task = tasks[index]
 if (!task) return
 if (task.done) return go('feedback', task.done)
 const priority = tasks.find(item => !item.done && ['transfer','base'].includes(item.key))
 if (priority && task !== priority) return toast('请先完成「'+priority.kind+'」，再继续其他任务。')
 if (task.retryOf && record(task.retryOf)?.feedbackState==='failed') return go('feedback',task.retryOf)
 if (task.words) return startPractice(task)
 if (t?.state === '待开始') {
  if (current() && !confirmedSwitch) return confirmSwitch(t, 'task:'+index+':switch')
  activate(t)
  save()
 }
 startBrief(task)
}

Object.assign(handlers, {
 nav:r=>go(r,'',true), back, close:closeDialog,
 filter:(k,v)=>{
  filters[k]=v
  render()
  $$('.segment button').find(b=>b.dataset.do==='filter:'+k+':'+v)?.focus({preventScroll:true})
 },
 notice:()=>{
  d.seen = true
  save()
  $('.dot')?.classList.remove('dot')
  const rows = schedule().map((task, index) => task.done ? '' :
    line('task:'+index, 'clock', '', task.title, task.kind+' · '+task.mins+' 分钟'))
  modal('训练提醒', rows.join('') || empty('今天没有未完成的任务。'))
 },
 task:openTask
})
document.addEventListener('click',e=>{let b=e.target.closest('[data-do]');if(!b||b.disabled)return;let [a,...args]=b.dataset.do.split(':');handlers[a]?.(...args)})
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input:not([type=checkbox])')){e.preventDefault();e.target.closest('dialog')?.querySelector('.primary')?.click()}})
document.addEventListener('focusout',e=>{if(e.target.matches('dialog [required]'))error(e.target,e.target.value.trim()?'':'请填写此项')})
