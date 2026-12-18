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
]
const levels=['待学习','初步理解','尝试调取','熟练调取','自然运用'],stages=['待强化','强化中','定期复习'],intervals=[1,3,7,14,30,60]
// MVP 原型。保存的是这个浏览器里的演示状态，和完整版相互独立。
const STORE='speakflow-ui-mvp-1'
function seed(){
 return {name:'新学习者',level:'未自评',role:'',bio:'',speed:'正常',topics:[],records:[],words:[],day:1,example:''}
}
function newWord(a,id=uid()){
 const [en,zh,def,ex,use,q,q2,ex2]=a
 return {id,en,zh,def,ex,use,q,q2,ex2,stage:0,level:0,history:[],gap:0,due:'',notes:'',original:'',source:'对话反馈',origin:'',added:today,topic:current()?.id||'',type:['常用搭配','短语动词','句型框架','句型框架'][samples.indexOf(a)]||'常用表达',uses:0,sessions:0,tries:[]}
}
let db
try{db=JSON.parse(localStorage.getItem(STORE))}catch{}
db||={user:0,all:[seed()]}
let d=db.all[db.user]||db.all[0],view='today',param='',historyStack=[],timer,modalTrigger,dialog=$('dialog'),handlers={},filters={},persist=true
function save(){
 try{localStorage.setItem(STORE,JSON.stringify(db));persist=true;return true}
 catch{persist=false;return false}
}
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
function clearToast(){
 clearTimeout(timer)
 $$('.toast').forEach(note=>note.hidden=true)
}
const pages=window.pages={}
const todayTopic=()=>d.topics.find(t=>t.state!=='已完成')
const dateFor=(n,t=todayTopic()||d.topics.at(-1))=>iso(+n-1,dateAt(t?.start||today))
const dayOf=t=>t.state==='待开始'?1:t.state==='已完成'?14:d.day
const recordLink=r=>(r.words?'practiceRecord:':'feedback:')+r.id
function setTrainingDate(){today=d.calendar||iso(0,new Date())}
function switchUser(index){
 db.user=Number(index)
 d=db.all[db.user]||db.all[0]
 filters={}
 setTrainingDate()
 save()
 go(db.user<0?'login':'today','',true)
}
let speechRun=0,speechTimer
function stopAudio(){
 speechRun++
 clearTimeout(speechTimer)
 window.speechSynthesis?.cancel()
}
function speak(text,finish){
 stopAudio()
 const run=speechRun
 function done(){
  if(run!==speechRun)return
  clearTimeout(speechTimer)
  speechRun++
  finish?.()
 }
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
  toast('当前浏览器暂时无法朗读')
  speechTimer=setTimeout(done,1000)
  return
 }
 const s=new SpeechSynthesisUtterance(text)
 s.lang='en-US'
 s.rate=({慢速:.78,正常:1,快速:1.18})[d.speed]||1
 s.onend=done
 s.onerror=()=>{if(run===speechRun){toast('当前设备暂时无法朗读示例');speechTimer=setTimeout(done,1000)}}
 speechTimer=setTimeout(done,Math.max(text.length*125,4500))
 speechSynthesis.speak(s)
}
function go(v,p='',root=false){
 clearToast()
 stopAudio()
 closeDialog()
 if(root)historyStack=[]
 else historyStack.push({view,param,y:scrollY,folds:$$('#page details').map(el=>el.open)})
 view=v
 param=p
 render()
 scrollTo(0,0)
}
function back(){
 if(view==='call')return
 clearToast()
 stopAudio()
 closeDialog()
 const entry=historyStack.pop()||{view:'today',param:'',y:0}
 view=entry.view
 param=entry.param
 render()
 if(entry.folds)$$('#page details').forEach((el,i)=>el.open=!!entry.folds[i])
 scrollTo(0,entry.y)
}
function render(){
 if(db.user<0)view='login'
 const active=routes.includes(view)?view:historyStack[0]?.view||'today'
 const title=titles[routes.indexOf(active)]||'今日训练'
 const login=view==='login'
 $('aside').hidden=login
 $('aside').innerHTML=login?'':B('nav:today',logo+'SpeakFlow','brand')+`<nav>${routes.map((r,i)=>B('nav:'+r,I(r)+`<span class="desktop">${titles[i]}</span><span class="mobile">${['今日','专题','笔记本','进展','设置'][i]}</span>`,'nav'+(r===active?' on':''))).join('')}</nav>`+B('account',`<span class="avatar">${esc(d.name[0])}</span><span class="od-field od-fill"><b class="od-truncate">${esc(d.name)}</b><small>${esc(d.level)}</small></span>${I('right')}`,'profile')
 $('nav .on')?.setAttribute('aria-current','page')
 document.body.classList.toggle('calling',view==='call')
 const head=routes.includes(view)?`<div class="head"><div class="row"><span class="mobileLogo">${logo}</span><h1>${title}</h1></div><div class="meta">${I('calendar')}<span><span class="year">${today.slice(0,4)}年</span>${md(today)}<span class="weekday"> 星期${weekday(today)}</span></span>${B('notice',I('bell'),'circle'+(d.seen||!todayTopic()?'':' dot'),'训练提醒')}</div></div>`:view==='call'||login?'':`<div class="head subHead">${B('back',I('back')+'返回','quiet')}<span>${title}</span></div>`
 $('#page').dataset.view=view
 $('#page').innerHTML=head+pages[view]()
}
Object.assign(handlers,{
 nav:r=>go(r,'',true),back,close:closeDialog,
 filter:(k,v)=>{
  filters[k]=v
  render()
  $$('.segment button').find(b=>b.dataset.do==='filter:'+k+':'+v)?.focus({preventScroll:true})
 },
 notice(){
  d.seen=true
  save()
  $('.dot')?.classList.remove('dot')
  const rows=schedule().map((t,i)=>t.done?'':line('task:'+i,'clock','',t.title,t.kind+' · '+t.mins+' 分钟'))
  modal('训练提醒',rows.join('')||empty('今天没有未完成的任务。'))
 }
})
for(const target of ['feedback','practiceRecord','word','report','records','detail'])handlers[target]=id=>go(target,id)
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(!b||b.disabled)return
 const [a,...args]=b.dataset.do.split(':')
 handlers[a]?.(...args)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input:not([type=checkbox])')){
  const action=e.target.closest('dialog')?.querySelector('.primary')
  if(action){e.preventDefault();action.click()}
 }
})
document.addEventListener('focusout',e=>{
 if(e.target.matches('dialog [required]'))error(e.target,e.target.value.trim()?'':'请填写此项')
})
