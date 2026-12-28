(()=>{
 if(typeof PICS==='undefined'||!PICS.length)return
 const kind=PICS[0].kind
 if(['ng','speech4','voice','blow'].includes(kind))return
 const id=x=>document.getElementById(x)
 const help=id('help'),questions=id('hints')
 if(!help||!questions)return
 window.iglCoach=true
 const key='igl.controls.v1.'+(['gx','hear'].includes(kind)?'interactive':'classic')
 const visible=el=>el&&el.offsetWidth&&el.offsetHeight&&getComputedStyle(el).visibility==='visible'
 const intro=help.onclick
 let box,halo,steps,index,focus,active,waiting=true
 const seen=()=>{try{return !!localStorage.getItem(key)}catch{return false}}
 function finish(){
  if(!box)return
  try{localStorage.setItem(key,'1')}catch{}
  box.remove();halo.remove();box=null;active=null
  window.removeEventListener('resize',place)
  document.removeEventListener('keydown',keys,true)
  document.removeEventListener('click',click,true)
  focus?.focus({preventScroll:true})
 }
 function keys(e){
  e.stopPropagation()
  if(e.key==='Escape')finish()
  if(e.key==='Tab'){
   e.preventDefault()
   const list=[...box.querySelectorAll('button:not([hidden])')]
   list[(list.indexOf(document.activeElement)+(e.shiftKey?-1:1)+list.length)%list.length].focus()
  }
 }
 function click(e){
  if(!box||box.contains(e.target))return
  e.stopImmediatePropagation();e.preventDefault()
  if(active.contains(e.target)){
   const target=active
   if(target===questions||target.id==='gxh'){
    document.removeEventListener('click',click,true)
    target.click()
    document.addEventListener('click',click,true)
   }
   next()
  }
 }
 function place(){
  if(!box)return
  if(!visible(active))return finish()
  const r=active.getBoundingClientRect()
  const clamp=(n,max)=>Math.max(8,Math.min(n,max))
  Object.assign(halo.style,{left:r.left-3+'px',top:r.top-3+'px',width:r.width+6+'px',height:r.height+6+'px'})
  const above=r.top>innerHeight-r.bottom
  box.style.maxHeight=Math.max(110,(above?r.top:innerHeight-r.bottom)-24)+'px'
  box.style.left=clamp(r.left+r.width/2-box.offsetWidth/2,innerWidth-box.offsetWidth-8)+'px'
  box.style.top=(above?r.top-box.offsetHeight-14:r.bottom+14)+'px'
 }
 function next(){
  do{index++}while(index<steps.length&&!visible(id(steps[index][0])))
  if(index>=steps.length)return finish()
  const [name,title,copy]=steps[index]
  active=id(name)
  box.querySelector('small').textContent='Знакомство с игрой · '+(index+1)+' из '+steps.length
  box.querySelector('strong').textContent=title
  box.querySelector('p').textContent=copy
  const b=box.querySelector('.walkGo')
  b.textContent=index===steps.length-1?'Всё понятно, начинаем!':'Дальше →'
  box.querySelector('.walkSkip').hidden=index===steps.length-1
  box.scrollTop=0;place();b.focus({preventScroll:true})
 }
 function open(){
  waiting=false
  if(box)return
  steps=[
   ['hints','Вопросы для ребёнка',document.body.classList.contains('noside')?'Нажмите «Вопросы», чтобы открыть подсказки для взрослого. Задайте один вопрос и дайте ребёнку время ответить.':'Панель с вопросами уже открыта. Нажмите «Вопросы», чтобы скрыть её или вернуть на экран.'],
   ['gxh','Если ответить трудно','Нажмите «Подсказка» и попробуйте выполнить задание вместе.'],
   ['good','Похвалите ребёнка','Нажмите «Молодец!», чтобы отпраздновать удачную попытку вместе.'],
   ['next','Следующее задание','Дождитесь ответа ребёнка. Когда будете готовы, нажмите «Дальше».']
  ].filter(([n])=>visible(id(n)))
  if(!steps.length)return
  focus=document.activeElement;index=-1
  halo=document.createElement('div');halo.className='walkFocus'
  box=document.createElement('div');box.className='walkCoach';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Знакомство с игрой')
  box.innerHTML='<div aria-live="polite"><small></small><strong></strong><p></p></div><footer><button class="walkSkip">Пропустить</button><button class="walkGo"></button></footer>'
  box.querySelector('.walkGo').onclick=next
  box.querySelector('.walkSkip').onclick=finish
  document.body.append(halo,box)
  window.addEventListener('resize',place)
  document.addEventListener('keydown',keys,true)
  document.addEventListener('click',click,true)
  next()
 }
 const replay=help.cloneNode(false)
 replay.id='walkReplay';replay.textContent='?';replay.title='Знакомство с кнопками';replay.setAttribute('aria-label',replay.title)
 questions.after(replay);replay.onclick=open
 help.onclick=function(e){
  waiting=false
  intro?.call(help,e)
  const card=id('mcard')
  if(!card||!visible(id('modal')))return
  const b=document.createElement('button');b.className='btn';b.textContent='Показать кнопки игры'
  b.onclick=()=>{closeModal();open()}
  card.prepend(b)
 }
 if(seen())return
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#iglbig'))waiting=false},{once:true})
 function launch(){if(!waiting||seen()||document.hidden)return; if(visible(id('iglbig'))){id('iglbig').querySelector('button').addEventListener('click',()=>setTimeout(launch,350),{once:true});return} if(!visible(id('modal')))open()}
 setTimeout(launch,600)
})()

