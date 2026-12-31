const {skills:S,forms:F,lessons:L,modes:M,levels:LV}=DB
const get=id=>L.find(g=>g.id===id),uniq=a=>[...new Set(a)],keys=Object.keys(S),by=(a,f)=>a.slice().sort((x,y)=>f(y)-f(x)),lab=k=>S[k].icon+' '+S[k].parent
const related={ask:['words','turn'],turn:['ask','talk'],imit:['turn'],oral:['imit'],voice:['echo'],echo:['voice','words'],hear:['att'],phon:['memory','hear'],syll:['echo','memory'],auto:['syll'],under:['space','words'],space:['under'],words:['ask','under'],phrase:['words','ask'],grammar:['phrase','words'],talk:['ask','turn'],story:['order','phrase'],feel:['talk'],att:['under'],memory:['phon','att'],order:['story','under'],group:['att','words'],why:['under','story']}
function scores(s){
let rr=Object.fromEntries(keys.map(k=>[k,{yes:0,help:0,no:0,skip:0}]))
;(F[s.band]||[]).forEach(q=>rr[q.skill][s.answers[q.id]||'skip']++)
return rr}
function priority(s,k){let r=scores(s)[k],n=r.yes+r.help+r.no;return (n?(r.help+2*r.no)/n:0)+(s.level<2&&['ask','turn','echo'].includes(k)?.3:0)}
function candidates(s){
const a=by(M.filter(m=>get(m.id).auto&&!(m.id===5&&s.level===0)&&!(m.id===61&&s.level===0&&s.goal!=="phon")&&m.min<=s.level&&(![34,60].includes(m.id)||(s.goal==='auto'&&s.sound&&((m.id===34&&s.sound==='Ш')||(m.id===60&&['С','Ш','Р','Л'].includes(s.sound)))))&&!(m.id===3&&!s.themes.includes('быт'))),m=>{
let match=m.tags[0]===s.goal?3:m.tags.includes(s.goal)?2:related[s.goal].includes(m.tags[0])?1:0
let topic=m.themes.some(t=>s.themes.includes(t))
return match*1000+Math.round(priority(s,m.tags[0])*10)+ (m.min===s.level?5:0)+(topic?40:0)-(s.last===m.id?60:0)
}).filter(m=>m.tags.includes(s.goal)||related[s.goal].includes(m.tags[0]))
return a.filter((m,i)=>a.findIndex(z=>z.id===m.id)===i)}
const firstInstruction={
 '2-1':'Попросите положить мяч на стул. Теперь предложите спрятать его под стол.',
 '2-2':'Куда закатился мяч? Переложите его и снова спросите, где он теперь.',
 '11-1':'Послушайте звук вместе. Предложите показать, какая из трёх картинок к нему подходит.',
 '26-1':'Подождите, пока ребёнок попросит продолжения взглядом или жестом. Сразу покажите, что будет дальше.',
 '26-2':'Перед следующим действием скажите «дай» или «ещё». Сделайте паузу для ответа.',
 '32-1':'Выберите одно движение героя. Повторите его вместе, а затем поменяйтесь ролями.',
 '50-1':'Покажите на героя и воскликните «Ой, смотри!». Что привлекло внимание ребёнка?',
 '50-2':'Посмотрите сценку до конца. Спросите, что случилось с героем.',
 '51-1':'Посмотрите, чем занят Мишка. Чего ему не хватает? Предложите назвать или показать нужную вещь.',
 '51-2':'Если ребёнок называет предмет, покажите, как попросить его у Мишки двумя словами. Например, «дай кисточку».',
 '52-1':'Следите за машинкой. Спросите, что она сделала у домика. Подскажите начало слова, если нужно.',
 '53-1':'Называйте по очереди, что делаете с машиной. Например, «моем», «трём», «сушим».',
 '53-2':'Пока моете машину, говорите короткими фразами. Начните с «моем колёса» и подождите ответа.',
 '54-1':'Озвучьте полёт птички вместе. Она взлетает, и голос звучит выше. Опускается — ниже.'
}
function homeScene(m){return scene(({home_again:/робот/.test(m.action)?10:/машинк/.test(m.action)?3:6,home_turn:4,home_echo:9,home_face:9,home_next:0,home_request:6,home_pair:8,home_guess:8,home_under:3,home_memory:1,home_animal:2,home_sound:7})[m.key]??0)}
function planOptions(s){
 const goals=[...new Set((s.goals?.length?s.goals:[s.goal]).filter(k=>Object.hasOwn(S,k)))];
 if(!goals.length)goals.push('turn');
 const baby=s.band==='any'||Number(s.band)>=12, level=baby?0:Number(s.level)||0;
 const themes=new Set(s.themes||[]);
 if(themes.has('транспорт'))themes.add('поезда');
 if(themes.has('поезда'))themes.add('транспорт');
 const pool=[],past=Object.entries(s.days||{}).filter(([k])=>k!==date());
 const last=past.slice(-1)[0]?.[1].today||[], prev=past.slice(-3).flatMap(([,d])=>d.today||[]);
 const log=(s.log||[]).filter(v=>v.n!==3&&v.date!==date()).slice(-12);
 const rank=m=>{
    const goal=goals.find(k=>m.tags[0]===k)||goals.find(k=>m.tags.includes(k))||goals.find(k=>related[k]?.includes(m.tags[0]));
    m.goal=goal||m.tags[0];
    const direct=!!goal&&m.tags.includes(m.goal);if(!direct)m.goal=m.tags[0];
    m.fit=direct?'target':goal?'prep':'support';
    return (direct?100:m.fit==='prep'?42:0)+(m.tags[0]===m.goal?5:0)
      +(m.themes.some(t=>themes.has(t))?14:0)+(m.min===level?4:0)+(s.ways?.includes(m.min)?8:0)
      +(m.id?(get(m.id).access==='full'?18:10):0)
      -prev.filter(x=>x.key===m.key).length*6
      -(last.some(x=>x.key===m.key)?29:0)
      -log.filter(x=>x.task===m.key).length*3;
 };
 const add=m=>{m.rank=rank(m);pool.push(m)};
 // Only these five restricted lessons explicitly describe what is available to a guest.
 const partial=new Set([50,51,52,53,54]);
 {
  for(const item of [...M,...DB.guided]){
   const g=get(item.id);
   if(!g?.auto||[32,33,56].includes(g.id)||item.min>level||!(g.access==='full'||partial.has(g.id)))continue;
   if(item.guided&&!goals.includes(item.tags[0]))continue;
   
   let m={...item,action:firstInstruction[item.key]||item.action,guided:!!item.guided,title:g.name,preview:g.preview};
   if(m.guided)m.themes=[...new Set(M.filter(q=>q.id===g.id).flatMap(q=>q.themes))];
   add(m);
  }
 }
 // A full six-game subscriber plan may otherwise lose one slot to the separate warm-up.
 if(level>=1&&+s.time===6&&window.iglHasPaidAccess?.()&&new Set(pool.map(m=>m.id)).size<6){
  const extra=M.find(m=>m.id===63&&m.min<=level)
  if(extra&&!pool.some(m=>m.id===extra.id))add({...extra,title:get(extra.id).name,preview:get(extra.id).preview})
 }
 return pool.sort((a,b)=>b.rank-a.rank||a.key.localeCompare(b.key));
}
function nextPool(s){
 const all=planOptions(s),today=[],later=[],used=new Set();
 const gs=[...new Set((s.goals?.length?s.goals:[s.goal]).filter(k=>Object.hasOwn(S,k)))];
 if(!gs.length)gs.push('turn');
 const done=[...new Set((s.log||[]).filter(x=>x.n!==3&&x.date!==date()).map(x=>x.date))].length;
 const offset=done%gs.length,order=gs.slice(offset).concat(gs.slice(0,offset));
 const size=Math.min([2,4,6].includes(+s.time)?+s.time:2,new Set(all.map(m=>m.id)).size);
 const free=x=>!today.some(m=>m.key===x.key)&&(!x.id||!used.has(x.id));
 function take(m,k){if(!m)return;today.push({...m,goal:k||m.goal});if(m.id)used.add(m.id)}
 // Each selected skill gets a turn before we repeat it. Avoid using the sole
 // suitable game for a later goal if another close match is available now.
 for(const k of order){
  if(today.length>=size)break;
  const matches=all.filter(m=>free(m)&&m.tags.includes(k));
  const laterGs=order.slice(order.indexOf(k)+1);
  const penalty=m=>m.id&&laterGs.some(g=>all.some(a=>a.id===m.id&&a.tags.includes(g))&&!all.some(a=>a.id!==m.id&&a.tags.includes(g)&&free(a)))?26:0;
  const best=matches.sort((x,y)=>(y.rank-penalty(y))-(x.rank-penalty(x)))[0];
  take(best,k);
 }
 while(today.length<size){
  const pool=all.filter(free);
  if(!pool.length)break;
  const value=m=>m.rank-today.filter(x=>x.goal===m.goal).length*14;
  take(pool.sort((x,y)=>value(y)-value(x))[0]);
 }
 if(s.band!=='any'&&Number(s.band)<12){
  for(const k of order){
   const ranked=candidates({...s,themes:s.themes||[],answers:s.answers||{},goal:k});
   for(const m of ranked){
    const g=get(m.id);
    if([32,33].includes(m.id)||g.access==='full'||used.has(m.id)||later.some(y=>y.id===m.id)||m.id===56)continue;
    if(m.id===61&&s.level===0&&k!=='phon')continue;
    if(!m.tags.includes(k))continue;
    later.push({...m,goal:k,title:g.name,guided:false,preview:g.preview});if(later.length>=6)break;
   }
   if(later.length>=6)break;
  }
 }
 return {today,later};
}
function makeDay(s){
 s.days??={};const dayKey=date();
 if(s.days[dayKey]?.today.some(m=>!m.id)){
 const day=s.days[dayKey],kept=day.today.filter(m=>m.id),pool=planOptions(s)
 for(const m of pool){if(kept.length>=s.time)break;if(!kept.some(t=>t.id===m.id))kept.push(m)}
 day.today=kept;day.later=(day.later||[]).filter(m=>!kept.some(t=>t.id===m.id))
 }
 if(!s.days[dayKey]){
  const number=1+new Set((s.log||[]).filter(x=>x.n!==3&&x.date!==dayKey).map(x=>x.date)).size;
  s.days[dayKey]={number,...nextPool(s)};
 }
 return s.days[dayKey];
}
function swapTask(s,index,key){
 const day=makeDay(s),old=day.today[index],done=new Set((s.log||[]).filter(x=>x.date===date()&&x.n!==3).map(x=>x.task));
 if(!old||done.has(old.key))return day;
 let options=planOptions(s).filter(a=>!done.has(a.key)&&!day.today.some(m=>m.key===a.key||(a.id&&m.id===a.id)));
 let m=key?options.find(a=>a.key===key):options.find(a=>a.tags.includes(old.goal))||options[0];
 if(!m)return day;
 day.today[index]={...m,goal:m.tags.includes(old.goal)?old.goal:m.goal};
 day.later=(day.later||[]).filter(v=>v.id!==m.id);
 return day;
}
function fourGoals(s){
 const baby=s.band==='any'||Number(s.band)>=12,age=Number(s.band),lv=baby?0:Number(s.level)||0;
 const options=baby?[
  ['ask','показывать, что хочется ещё'],
  ['turn','чаще начинать игру взглядом или жестом'],
  ['under','откликаться на знакомую просьбу'],
  ['echo','повторять за взрослым простые звуки'],
  ['imit','повторять движения в знакомых играх'],
  ['words','использовать первые осмысленные слова']
 ]:lv===0?[
  ['ask','самостоятельно просить жестом или звуком'],
  ['turn','по очереди отвечать друг другу в игре'],
  ['echo','подражать голосам животных и звукам машин'],
  ['under','понимать простые бытовые просьбы'],
  ['att','замечать нужный предмет среди похожих'],
  ['voice','чаще откликаться голосом в знакомой игре']
 ]:lv===1?[
  ['words','начать называть любимые игрушки своими словами'],
  ['ask','использовать «дай» и «ещё» в повседневных просьбах'],
  ['echo','повторять короткие слова вслед за взрослым'],
  ['talk','отвечать на вопрос коротким словом или жестом'],
  ['under','выполнять знакомую просьбу без жеста взрослого'],
  ['syll','произносить оба слога в знакомом слове']
 ]:lv===2?[
  ['phrase','собрать первые фразы из двух слов'],
  ['words','добавить к названиям предметов слова-действия'],
  ['ask','использовать короткие просьбы вроде «дай мяч»'],
  ['memory','запоминать два действия в одной просьбе'],
  ['talk','самостоятельно задавать вопросы о предметах'],
  ['space','понимать разницу между «на» и «под»'],
  ['syll','сохранять все слоги в знакомых длинных словах']
 ]:[
  ['story',age>=6?'пересказывать историю своими словами и выделять главное':'рассказывать о событиях дня по порядку'],
  ['grammar','точнее согласовывать слова в предложении'],
  ['talk','поддерживать диалог и задавать встречные вопросы'],
  ['why','объяснять причины событий с помощью слова «потому что»'],
  ['memory',age>=6?'удерживать в памяти несколько шагов задания':'выполнять два поручения подряд без повторения'],
  ['order','последовательно объяснять правила игры'],
  ['feel','объяснять, почему герой радуется или грустит'],
  ['phon','различать на слух похожие звуки в словах'],
  ['group','сравнивать предметы и объяснять, чем они похожи'],
  ['words',age>=6?'подбирать точные слова для собственного объяснения':'описывать предмет по нескольким признакам'],
  ['phrase','расширять фразы подробностями о месте и действии']
 ];
 const list=F[s.band]||[],answers=s.answers||{};
 const weight=k=>{
   const q=list.filter(x=>x.skill===k&&['yes','no','help'].includes(answers[x.id]));
   return q.length?q.reduce((sum,x)=>sum+(answers[x.id]==='no'?2:answers[x.id]==='help'?1:0),0)/q.length:0.25
 };
 return options.sort((a,b)=>weight(b[0])-weight(a[0])).slice(0,3).map(v=>v[1]);
}
const A=document.getElementById('app'),btn=(t,f,c='')=>[t,f,c],go=(t,f)=>btn(t,f,'primary'),skip=(f,t='Пропустить')=>btn(t,f,'quiet'),pick=(a,f,c='')=>a.map((t,i)=>btn(t,()=>f(i,t),c)),pic=g=>'<img class="thumb" src="'+(Number(g.id)===33?'/platform/img/gym.jpg':images[g.cover])+'" alt="">',tag=t=>'<span class="tag">'+t+'</span>',esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),date=(d=Date.now())=>new Date(d).toLocaleDateString('ru')
const storeKey='iglFamily7',catalog=location.protocol.startsWith("http")?"/games/":"https://igrovoylogoped.ru/games/",clone=structuredClone,uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8)
let state={},stack=[],kids=[],step='home',profile=-1,ready=false
function read(storage,key){try{return JSON.parse((storage==='localStorage'?diaryStore:diaryDraft).getItem(key)||'null')}catch{return null}}
kids=read('localStorage',storeKey)||[]
function reset(){return home()}
function draft(){return read('sessionStorage',storeKey)}
const hosted=true
const rootPath=hosted?'':'https://igrovoylogoped.ru'
function scene(n){let a=[3,0,4,1,6,7,5,4,6,3,2,7][n]??1
return '<div class="scene7 set'+Math.floor(a/4)+'" style="background-position:'+a%2*100+'% '+Math.floor(a%4/2)*100+'%" role="img" aria-label="'+['Папа с дочкой строят башню','Мама слушает рассказ сына о машинке','Папа и сын играют с роботом','Мама и дочка вместе читают','Папа и сын озвучивают корову','Девочка просит маму открыть банку','Мама с сыном сортируют игрушки и фрукты','Папа и дочка радуются собранному пазлу'][a]+'"></div>'}
function navbar(){document.querySelector("#brand").href=hosted?"/":"preview.html";
let n=document.querySelector('nav')
const daily=location.pathname.startsWith('/games/segodnya/')
n.closest('header').classList.toggle('daily-platform',daily)
if(daily && window.iglPlatformMenu){
  window.iglPlatformMenu(n, '/games/segodnya/')
  n.classList.remove('open')
  document.querySelector('.hamb')?.setAttribute('aria-expanded','false')
  return
}
n.innerHTML='<a href="'+rootPath+'/games/">Все занятия</a>'+(kids.length?'<button onclick="today()">Занятие на сегодня</button>':'<a href="'+rootPath+'/games/segodnya/">Занятие на сегодня</a>')+'<a href="'+rootPath+'/test-rechi/">Тест речи</a><a href="'+rootPath+'/#price">Тарифы</a>'+(window.diaryUser||kids.length||returning18()||read('localStorage','iglTeacher10')?.length?'<button class="login" onclick="hub19()">Кабинет</button>':'<a href="/games/kabinet/">Войти</a>')
if(read('localStorage','iglTeacher10')?.length)n.innerHTML+='<button onclick="teacher()">Ученики</button>';n.classList.remove('open')
}
function page(label,title,body,actions=[],art=null,mode=''){
navbar()
let q=step.startsWith('q/'),bar=q?'<div class="track"><i style="width:'+((+step.slice(2)+1)*100/F[state.band].length)+'%"></i></div>':''
let large=art!==null,age=step==='years',time=step==='time',hasBack=stack.length||!['home','role'].includes(step),showName=state.name&&!['cab','profile','day','swap','activity'].includes(step)
let tools='<div class="tools">'+(hasBack?'<button class="back" onclick="step===\'swap\'||step===\'activity\'?today():back()">←　Назад</button>':'<i></i>')+bar+(showName?'<span class="who">'+esc(state.name)+'</span>':'<i></i>')+'</div>'
let visual=typeof art==='number'?scene(art):art||''
A.className=step==='book'?'wide':''
A.innerHTML=tools+'<section class="'+(large?'wrap':'stack7')+' screen-'+step.split('/')[0]+' '+mode+'">'+(large?'<div class="visual">'+visual+'</div>':'')+'<div class="copy"><div class="kicker">'+label+'</div><h1>'+title+'</h1>'+body+'<div class="grid '+(age?'agepick':time?'time':!large&&!['goals','themes','dxlist'].includes(step)?'onecol':'')+'" id="actions"></div></div></section>'
let box=document.querySelector('#actions')
for(let [i,[t,f,c]] of actions.entries()){let b=document.createElement('button');b.textContent=t;b.className='btn '+c
if(age){b.setAttribute('aria-label',t);b.textContent=['до 2','2','3','4','5','6','7+'][i]}
if(time)b.innerHTML='<span>'+t.split(' · ')[0]+'</span><small>'+t.split(' · ')[1]+'</small>'
if(c.includes('multi')){let on=step==='goals'?state.goals?.some(k=>lab(k)===t):state.themes?.some(k=>topicsList[k]===t);b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',!!on);if(step!=='dxlist'){let j=t.indexOf(' ');b.innerHTML='<span class="symbol">'+t.slice(0,j)+'</span>'+t.slice(j+1)}}
b.onclick=()=>{if(!c.includes('multi')&&ready)stack.push(snap());f(b);if(c.includes('multi'))b.setAttribute('aria-pressed',b.classList.contains('on'))};box.append(b)}
type14();window.scrollTo(0,0);if(A.querySelector('#num'))animate()
if(q){let h=A.querySelector('h1');let size=parseFloat(getComputedStyle(h).fontSize);while(h.clientHeight>size*3.62&&size>19){size--;h.style.fontSize=size+'px'}}
}
function start(){return {id:uid(),run:uid(),name:'',answers:{},themes:[],time:2,level:0}}
function snap(){return {state:clone(state),step}}
function remember(){if(ready&&!state.sample)try{diaryDraft.setItem(storeKey,JSON.stringify({now:snap(),stack:stack.slice(-45)}))}catch{}}
function enter(k){step=k;remember();render()}
function back(){
 if(step.startsWith('tour')){const i=+step.slice(4);if(i)return proTour(i-1);state=start();stack=[];ready=true;return enter('role')}
 if(!window.diaryUser&&step==='teacherForm')return proTour(2)
 if(!window.diaryUser&&step==='teacherPlan')return teacherForm(lastStudent)
 if(step==='pupil18')return teacher();if(step==='teacherPlan'||step==='teacherForm'||step==='online')return teacher();if(step==='pro'){state=start();ready=true;enter('role');return}if(step==='note')return profilePage(index(state.id));if(!stack.length){if(['more','note'].includes(step))return today();if(step==="profile"||step==="day")return cab();return home()}let z=stack.pop();state=z.state;enter(z.step)}
function resume(){let d=draft();if(!d)return home();stack=d.stack;state=d.now.state;ready=true;enter(d.now.step)}
function home(){if(location.hash)history.replaceState(null,"",location.pathname+location.search);stack=[];ready=false;state=start();enter('home')}
const resultMax=79
const diagnosisGroups=[
  [['Нарушение слуха'],'Покажите задание жестом или на картинке. Убедитесь, что ребёнку хорошо видно лицо взрослого.'],
  [['СДВГ','РАС'],'Давайте по одному короткому заданию. Можно показать его первым и сделать паузу, когда ребёнку нужно время.'],
  [['ЗРР','ОНР','ФФНР','Дислалия','Дизартрия','Алалия','Апраксия речи','Заикание','Ринолалия'],
   'Дайте ребёнку время ответить. В совместной игре можно принять жест, взгляд или слово, когда это подходит заданию.'],
  [['Другое'],'Если специалист дал рекомендации для домашних занятий, используйте их при выборе игры и подсказок.']
]
function diagnosisTips(s){
 const tips=diagnosisGroups.filter(([labels])=>labels.some(label=>s.diagnoses?.includes(label)))
 if(!tips.length)return ''
 return '<div class="note"><h3>Как адаптировать игру</h3>'+tips.map(([,text])=>'<p>'+text+'</p>').join('')+'</div>'
}
function diagnosisPicker(s){
 const labels=diagnosisGroups.flatMap(([label])=>label)
 s.diagnoses??=[]
 page('Заключение','Что указано в заключении?','<small>Выберите формулировки, чтобы увидеть подсказки для совместной игры. Можно пропустить.</small>',
   [...labels.map(label=>btn(label,button=>{
     const selected=!s.diagnoses.includes(label)
     s.diagnoses=selected?[...s.diagnoses,label]:s.diagnoses.filter(x=>x!==label)
     button.classList.toggle('on',selected)
     button.setAttribute('aria-pressed',String(selected))
     remember()
   },'multi')),next('q/0'),skip(()=>{s.diagnoses=[];enter('q/0')})])
 A.querySelectorAll('#actions .multi').forEach((button,index)=>{
   const selected=s.diagnoses.includes(labels[index])
   button.classList.toggle('on',selected)
   button.setAttribute('aria-pressed',String(selected))
 })
}
const resultPoints=(yes,answered)=>Math.round(resultMax*yes/answered)
function gauge(value){return '<svg class="gauge" viewBox="0 0 320 182" data-value="'+value+'" aria-label="Шкала"><defs><linearGradient id="gr"><stop stop-color="#ef6947"/><stop offset=".22" stop-color="#ff9d23"/><stop offset=".38" stop-color="#ffda12"/><stop offset=".60" stop-color="#ffe122"/><stop offset=".78" stop-color="#91cd50"/><stop offset="1" stop-color="#18ac80"/></linearGradient></defs><path d="M25 151A135 135 0 0 1 295 151" fill="none" stroke="#f3f5ef" stroke-width="31" stroke-linecap="round"/><path d="M25 151A135 135 0 0 1 295 151" fill="none" stroke="url(#gr)" stroke-width="22" stroke-linecap="round"/>'+Array.from({length:21},(_,i)=>'<path d="M44 151h'+(i%5?5:10)+'" transform="rotate('+i*9+' 160 151)" stroke="#97b1a7" stroke-width="2.5" stroke-linecap="round"/>').join('')+'<g id="pin"><path d="M10 151L53 144L53 158Z" fill="#204853" stroke="#204853" stroke-width="3" stroke-linejoin="round"/><circle cx="25" cy="151" r="7" stroke="white" fill="#204853" stroke-width="3"/></g><g text-anchor="middle" fill="#17384b" font-weight="750"><text x="25" y="181" font-size="13">0</text><text x="295" y="181" font-size="13">'+(typeof value==='number'?resultMax:'')+'</text><text x="160" y="132" font-size="57" id="num"></text><text x="160" y="159" font-size="13" fill="#526f72">'+(value==='intro'?'Начнём?':value==='goal'?'Наш маршрут':'баллов из '+resultMax)+'</text></g></svg>'}
function animate(){const el=A.querySelector('svg.gauge'),k=el.dataset.value,t=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,seq=[22,69,53,79,73,43,59,32,22]
function tick(x){if(!el.isConnected)return;let p=Math.max(0,x-t),u=reduced?1:Math.min(1,p/1650),v,display
if(k==='intro'){let j=p/1000%8,i=Math.floor(j);v=seq[i]+(seq[i+1]-seq[i])*(1-Math.cos(Math.PI*(j-i)))/2;display=reduced?'?':Math.round(v);if(reduced)v=50}
else{const progress=1-(1-u)**3;v=(k==='goal'?92:100*(+k)/resultMax)*progress;display=k==='goal'?'★':Math.round((+k)*progress)}
el.querySelector('#pin').setAttribute('transform','rotate('+v*1.8+' 160 151)');el.querySelector('#num').textContent=display;if(!reduced&&(k==='intro'||u<1))requestAnimationFrame(tick)}
requestAnimationFrame(tick)}
const ageNames=['До двух лет','2 года','3 года','4 года','5 лет','6 лет','7 лет и старше']
const answerLabel={yes:'Самостоятельно',help:'Иногда или с помощью',no:'Пока нет',skip:'Пропущено'}
function type14(){
 const blocks=A.querySelectorAll('h1,h2,h3,.example,p,.perk,.tile small,.quiz .btn')
 for(const block of blocks){
  let walk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT),node
  while(node=walk.nextNode()){
   if(node.parentElement.closest('button:not(.quiz .btn),input,select,script,svg'))continue
   node.data=node.data.replace(/(^|\s)(в|во|к|ко|у|с|со|на|не|по|о|об|от|за|до|из|и|а|но|для|или|без|при|под|над|что|как) +(?=\S)/giu,'$1$2\u00a0').replace(/ (ли|бы|же)(?=\s|[?.,!])/giu,'\u00a0$1').replace(/ (—|–) /gu,'\u00a0$1 ').replace(/(\d) (лет|дней|года|минут|игры|игр)(?![а-я])/giu,'$1\u00a0$2')
  }
 }
}
function label14(s,q){return s.details14?.[q.id]||answerLabel[s.answers[q.id]]||'Пропущено'}
function families14(q,n,answer){
 const options={'3-4':['Предметы','Животных'],'5-8':['Предметы','Животных'],'15-4':['Для предмета','Для животного'],'any-7':['Человека','Предмет','Животное']}[q.id]
 if(!options)return false
 const title={'3-4':'Что '+state.name+' называет на картинках?','5-8':'Что ребёнок умеет сравнивать по общим признакам?','15-4':'Для чего у малыша есть своё слово?','any-7':'Кого или что ребёнок называет своим словом?'}[q.id]
 let vals=options.filter(t=>state.details14?.[q.id]?.split(', ').includes(t))
 function update(){A.querySelector('.primary').disabled=!vals.length;A.querySelectorAll('.cat14').forEach((el,i)=>{let selected=vals.includes(options[i]);el.classList.toggle('on',selected);el.setAttribute('aria-pressed',selected)})}
 page('Можно выбрать несколько',title,'<div class="example"><b>Например</b>'+q.example+'</div>',[...options.map(t=>btn(t,()=>{stack.pop();vals=vals.includes(t)?vals.filter(x=>x!==t):[...vals,t];update()},'cat14 way12')),go('Продолжить',()=>answer('yes',vals.join(', ').replace(/, (.)/gu,(_,x)=>', '+x.toLowerCase()))),btn('Пока нет',()=>answer('no')),btn('С подсказкой',()=>answer('help','С подсказкой')),skip(()=>answer('skip'))],n,'quiz')
 update();return true
}
function quiz(i){let arr=F[state.band],q=arr[i];if(!q)return bridge()
function answer(v,label){state.details14??={};state.details14[q.id]=label||answerLabel[v];state.trialDone=false;state.trial=[];state.answers[q.id]=v;enter(i===2?'team':i===7?'showcase':i+1===arr.length?'bridge':'q/'+(i+1))}
let n=({memory:4,ask:6,hear:7,phon:7,group:8,story:9,order:9,talk:10,why:11,att:8,space:4})[q.skill]??q.scene
if(/книж|картинк/.test(q.example))n=0;else if(/кубик|башн/.test(q.example))n=1;else if(/робот/.test(q.example))n=10;else if(/мяч/.test(q.example))n=4;else if(/машин/.test(q.example))n=3
if(families14(q,n,answer))return;page('Играем и общаемся',q.text.replaceAll('{name}',state.name),'<div class="example"><b>Например</b>'+q.example+'</div>',[btn('Нет',()=>answer('no'),'no'),btn('Да',()=>answer('yes'),'green'),btn('Иногда',()=>answer('help','Иногда'),'soft'),btn('С подсказкой',()=>answer('help','С подсказкой'),'soft'),skip(()=>answer('skip'))],n,'quiz')}
function demo(ids){return '<div class="demo">'+ids.map(id=>'<div>'+pic(get(id))+esc(get(id).name)+'</div>').join('')+'</div>'}
const groups=[
['Речь и словарь','words phrase voice echo ask','Ребёнку бывает трудно выразить просьбу или назвать то, что происходит.','Обратите внимание, как ребёнок называет предметы и выражает желания.'],
['Понимание речи','under space','Словесную просьбу пока проще выполнить с показом или повторением.','Важно, как ребёнок понимает просьбы и слова о расположении предметов.'],
['Общение и эмоции','turn talk feel imit','В совместной игре может понадобиться помощь, чтобы ответить или продолжить обмен.','Посмотрите, как ребёнок включается в игру и отвечает другому человеку.'],
['Звуки и произношение','oral hear phon syll auto','Некоторые звуки или части слов пока трудно различить или повторить.','Здесь важны различение звуков и порядок слогов в слове.'],
['Фразы и рассказы','story grammar order','При построении фразы или рассказа о событиях может помочь наглядный пример.','Здесь важны связь слов и порядок событий.'],
['Внимание, память и мышление','att memory why group','Иногда легче справиться, если разделить задание на маленькие шаги.','Смотрим, как ребёнок удерживает задание и находит связи.']]
function overview(){let arr=F[state.band];return groups.map(([title,t,txt,desc])=>{let qs=arr.filter(q=>t.split(' ').includes(q.skill)&&['yes','help','no'].includes(state.answers[q.id])),n=qs.filter(q=>state.answers[q.id]==='no').length,h=qs.filter(q=>state.answers[q.id]==='help').length;return {title,qs,n,h,txt,desc,r:(2*n+h)/(2*qs.length||1)}}).filter(o=>o.qs.length).sort((a,b)=>Number(!!b.n)-Number(!!a.n)||b.r-a.r)}
function bridge(){let a=overview();page('Опрос завершён',a.length?(a[0].r?'У нас две новости. Одна не очень хорошая, а другая — отличная!':'Посмотрим, что уже получается?'):'Подберём игру по вашему запросу',a.length?'<p>'+(a[0].r?'Сначала посмотрим, какие навыки пока даются труднее всего.':'Посмотрим, с чем '+state.name+' справляется самостоятельно.')+'</p>':'<p>Вы пропустили вопросы. Можно выбрать цель самостоятельно.</p>',[go(a.length?'К результатам':'Выбрать цель',()=>enter(a.length?'result':'goals'))],9)}
function specific(o){let map={ask:'Попробуйте дать ребёнку возможность самому попросить о продолжении.',turn:'В игре стоит потренировать обмен ходами и паузу для ответа.',imit:'Покажите одно знакомое движение и оставьте время на повтор.',voice:'Попробуйте короткую игру с голосом по очереди.',echo:'Пока может понадобиться образец звука или слова.',hear:'Понаблюдайте, как ребёнок узнаёт знакомые звуки вокруг.',phon:'Попробуйте вместе послушать, чем различаются похожие звуки.',syll:'Обратите внимание, все ли части знакомого слова слышны и идут по порядку.',under:'Понаблюдайте, когда для понимания просьбы нужен жест или повтор.',space:'Потренируйте в игре понимание слов о расположении предметов.',words:'Дайте время самостоятельно назвать знакомую вещь или действие.',phrase:'Попробуйте связать два знакомых слова в одной просьбе.',grammar:'Потренируйте изменение формы знакомых слов в короткой фразе.',talk:'Поддержите разговор ещё одной репликой и подождите ответа.',story:'Картинки помогут связать события в короткий рассказ.',feel:'Обсудите, как герой себя чувствует и что с ним случилось.',att:'Начните с одного заметного отличия между двумя картинками.',memory:'Проверьте в игре, сколько частей просьбы ребёнок запоминает без повторения.',order:'Разберите знакомое дело по шагам и восстановите их порядок.',group:'Вместе разложите знакомые предметы по смыслу.',why:'Предложите объяснить причину знакомого события.'}
let q=o.qs.find(q=>state.answers[q.id]==='no')||o.qs.find(q=>state.answers[q.id]==='help')
return q&&map[q.skill]||o.txt}
function result(){let g=overview(),v=Object.values(state.answers).filter(a=>['yes','help','no'].includes(a)),ok=v.filter(a=>a==='yes').length,weak=g.filter(o=>o.r),good=g.filter(o=>!o.r)
function row(o){return '<div class="skill"><span class="badge '+(o.r?'':'ok')+'">'+(o.r?['💬','👂','🤝','<svg width="36" height="36" viewBox="0 0 40 40" aria-label="Рот"><path fill="#de504c" d="M2 19Q14 7 20 13Q26 7 38 19Q20 43 2 19Z"/><path fill="#822e39" d="M6 19Q20 16 34 19Q20 34 6 19Z"/><path fill="white" d="M9 19Q20 17 31 19Q20 24 9 19"/></svg>','📖','💡'][groups.findIndex(v=>v[0]===o.title)]:'✓')+'</span><div><h3>'+o.title+'</h3><strong>'+(o.n?'Требует внимания':o.h?'Получается не всегда или с помощью':'Получается самостоятельно')+'</strong><details><summary>Посмотреть ответы</summary>'+o.qs.map(q=>'<p>'+q.text.replaceAll('{name}',state.name)+'<small>'+label14(state,q)+'</small></p>').join('')+'</details></div></div>'}
page('Результаты · '+state.age,weak.length?'Что требует внимания?':'На что можно опереться?',(v.length>=4?'<small>Долю ответов «Да» мы переводим в баллы по шкале от 0 до 79. Пропущенные ответы не учитываются.</small>':'<small>Ответов для общей шкалы пока мало.</small>')+diagnosisTips(state)+weak.map(row).join('')+(false?'<details><summary>Другие направления · '+(weak.length-2)+'</summary>'+weak.slice(2).map(row).join('')+'</details>':'')+(good.length?'<details '+(!weak.length?'open':'')+'><summary>Что получается самостоятельно</summary>'+good.map(row).join('')+'</details>':''),[go(weak.length?(v.length>=4&&Math.round(ok/v.length*100)<=45?'Как выбрать занятия?':'А теперь отличная новость'):'Что попробовать дальше?',()=>enter('good'))],v.length>=4?gauge(resultPoints(ok,v.length)):null,'results')}
const topicsList={роботы:'🤖 Роботы',животные:'🐾 Животные',транспорт:'🚂 Транспорт и поезда',музыка:'🥁 Музыка',космос:'🚀 Космос',динозавры:'🦕 Динозавры',сказки:'🏰 Сказки',природа:'🌳 Природа',игрушки:'🧸 Игрушки'}
const goalNames={ask:'Просить о помощи',turn:'Играть по очереди',imit:'Повторять движения',oral:'Гимнастика для губ и языка',voice:'Тянуть звуки и менять громкость',echo:'Подражать звукам',hear:'Узнавать звуки вокруг',phon:'Различать звуки речи',syll:'Говорить слова по слогам',auto:'Закреплять поставленные звуки',under:'Понимать просьбы',space:'Различать «в», «на», «под»',words:'Учить новые слова',phrase:'Говорить фразами',grammar:'Согласовывать слова',talk:'Вести диалог',story:'Рассказывать истории',feel:'Понимать эмоции',att:'Удерживать внимание',memory:'Запоминать на слух',order:'Действовать по порядку',group:'Находить общее',why:'Объяснять причины'}
for(let k of keys)S[k].parent=goalNames[k]
function goalPicker(s){
let order=by(keys,k=>priority(s,k));s.goals??=[]
function update(){let el=A.querySelector('.stick');el.disabled=!s.goals.length;el.textContent=s.goals.length?'Продолжить · выбрано '+s.goals.length:'Выберите хотя бы одну цель'}
page('Цели занятий','Чему уделим внимание?','<p>Выберите несколько навыков. Будем чередовать их в играх.</p>',[...order.map(k=>btn(lab(k),b=>{if(s.goals.includes(k))s.goals=s.goals.filter(x=>x!==k);else s.goals.push(k);s.goal=s.goals[0];b.classList.toggle('on',s.goals.includes(k));remember();update()},'multi')),btn('Продолжить',()=>enter(s.goals.includes('auto')?'sound':'themes'),'primary stick')]);update()}
function miniPlan(s){
let list=nextPool(s).today,goals=s.goals||[s.goal],covers=list.filter(m=>m.id).map(m=>m.id)
page('Персональный план готов',s.name+' · '+s.age,'<p>'+goals.map(k=>tag(S[k].parent)).join('')+'</p><b>'+({'2':'5 минут','4':'10 минут','6':'15–20 минут'})[s.time]+' в день · '+list.length+' '+(list.length===2?'игры':list.length===4?'игры':'игр')+'</b><p>Сохраните результаты и первый день занятий. Завтра часть игр сменится, а знакомые задания можно будет повторить.</p><small>'+(returning18()?'План и дневник сохранятся в вашем кабинете.':'Без оплаты на старте. Для части следующих занятий понадобится подписка.')+'</small>',[go(s.sample?'Пройти со своими ответами':(window.diaryUser||kids.length||returning18()||s.preview19)?'Сохранить результаты и начать':'Зарегистрироваться и начать занятия',s.sample?home:(window.diaryUser||kids.length||returning18()||s.preview19)?commit:()=>enter('sign'))],'<div>'+scene(s.themes.includes('роботы')?10:5)+(covers.length>=2?'<div style="margin-top:24px">'+demo(covers.slice(0,3))+'</div>':'')+'</div>')}
const next=(k,t='Продолжить')=>go(t,()=>enter(k))
function ways12(s){
 s.ways??=[]
 function update(){let el=A.querySelector('.primary');el.disabled=!s.ways.length;A.querySelectorAll('.way12').forEach((b,i)=>{let on=s.ways.includes(i);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
 page('Общение','Как обычно отвечает '+s.name+'?','<small>Выберите все способы, которыми ребёнок пользуется в игре.</small>',[...LV.map((t,i)=>btn(t,()=>{stack.pop();s.ways=s.ways.includes(i)?s.ways.filter(v=>v!==i):[...s.ways,i];remember();update()},'one way12')),go('Продолжить',()=>{s.level=Math.max(...s.ways);enter((s.words==='Пока ни одного'&&s.level>=2||s.words==='1–5'&&s.level===4)?'clarify':'visit')})],10);update()
}
function good12(s){
 const v=Object.values(s.answers).filter(a=>['yes','help','no'].includes(a)),yes=v.filter(a=>a==='yes').length,low=v.length>=4&&Math.round(100*yes/v.length)<=45
 if(low&&!s.trialDone)return page('Подбор занятий · '+resultPoints(yes,v.length)+' из '+resultMax,'Сначала пройдите тест с ребёнком','<p>Проверьте вместе, какие задания сейчас подходят. Обсудите наблюдения с логопедом, чтобы выбрать подходящий уровень и вид помощи.</p><small>Результат отражает ваши ответы. По нему нельзя определить задержку развития.</small>'+diagnosisTips(s)+'<h3>В игре можно тренировать</h3>'+['понимание просьб','общение по очереди','подражание звукам и движениям'].map(t=>'<div class="perk">'+t+'</div>').join(''),[go('Пройти тест с ребёнком',()=>{s.trial=[];enter('trial0')}),skip(()=>enter('goals'),'Составить план без теста')],0)
 const title=v.length<4?'Начнём с совместной игры':s.trialDone?'Как продолжить дома':'Занятия помогут тренировать навыки в игре'
 page(s.trialDone?'После игры':v.length<4?'Ваш план':'Отличная новость',title,(s.trialDone?'<p>'+s.trial.map((t,i)=>['Просьба','Повторение','Общение'][i]+' — '+t.toLowerCase()).join('<br>')+'</p><small>Покажите наблюдения логопеду. Игры можно использовать между встречами.</small>':'')+diagnosisTips(s)+'<h3>За четыре месяца '+s.name+' может заметно улучшить свои навыки</h3><small>Возможные цели при регулярных занятиях</small>'+fourGoals(s).map(text=>'<div class="perk">'+text+'</div>').join(''),[next('goals','Составим план')],s.trialDone?1:gauge('goal'))
}
function trial13(s,j){
 const older=Number(s.band)>=4&&Number(s.band)<12&&s.level>=3
 const tasks=older?[['Два поручения','Положите рядом книгу и игрушку. Скажите «Положи игрушку на книгу, а потом дай книгу мне».'],['Повтори ритм','Хлопните два раза, сделайте паузу и хлопните ещё раз. Предложите повторить.'],['Расскажи о нашей игре','Спросите, что вы сначала делали с игрушкой и что было потом.']]:[['Где игрушка?','Положите рядом знакомую игрушку и книгу. Попросите показать игрушку. Подойдёт взгляд, жест или прикосновение.'],['Повтори за мной','Помашите рукой и предложите повторить. Подождите несколько секунд.'],['Ещё раз?','Покатайте машинку или мяч и остановитесь. Подождите, попросит ли ребёнок продолжить взглядом, жестом или словом.']]
 page('Вместе с ребёнком · '+(j+1)+' из 3',tasks[j][0],'<p>'+tasks[j][1]+'</p><small>Если ребёнок устал или не хочет играть, пропустите задание.</small>',pick(['Самостоятельно','С подсказкой','Пока не получилось','Пропустили'],(i,t)=>{s.trial[j]=t;s.trialDone=j===2;enter(j===2?'good':'trial'+(j+1))},'one'),[0,9,3][j])
}
function preview12(s,d,sample){
 let tasks=(d?makeDay(clone(s)).today:(sample?[26,51,53].map(id=>({id,title:get(id).name})):nextPool(s).today)).slice(0,3)
 return '<div class="covers12">'+tasks.map((m,i)=>'<figure>'+(m.id?pic(get(m.id)):scene([10,1,0][i]))+'<figcaption>'+esc(m.title)+'</figcaption></figure>').join('')+'</div>'
}
function render(){const s=state,n=s.name,choices=(aa,key,to,c='')=>pick(aa,(i,t)=>{s[key]=t;enter(to)},c)
if(step.startsWith('trial'))return trial13(s,+step.slice(-1));if(step.startsWith('q/'))return quiz(+step.slice(2))
switch(step){
case 'home':return page('Для всей семьи','С чего начать занятия речью?','<p>Расскажите, как ребёнок общается дома. Подберём первую игру и подскажем, как помочь, если сразу не получится.</p>',[...(draft()?[go('Продолжить знакомство',resume)]:[]),go('Начать знакомство с платформой',()=>{ready=true;enter('role')}),btn('Посмотреть занятия',()=>location.assign(catalog),'one')],11)
case 'role':return page('Давайте познакомимся','С кем будете заниматься?','',[next('years','Со своим ребёнком'),btn('С учеником',()=>enter('pro'),'one')],0)
case 'pro':return teacher()
case 'years':return page('Возраст','Сколько лет ребёнку?','<small>Выберите возраст от года</small>',pick(ageNames,(i,t)=>{s.age=t;s.band=i?String(i+1):'any';s.answers={};s.details14={};enter('name')}),1)
case 'name':page('Знакомство','Как вы зовёте ребёнка дома?','<input id="nick" aria-label="Имя ребёнка" placeholder="Например, Давид" maxlength="28" autocomplete="off"><small id="msg"></small>',[go('Продолжить',()=>{let value=document.querySelector('#nick').value.replace(/[^а-яёa-z -]/ig,'').trim();if(!/[а-яёa-z]/i.test(value)){stack.pop();document.querySelector('#msg').textContent='Напишите имя, чтобы продолжить';return}s.name=value;enter('gender')})],3)
document.querySelector('#nick').value=s.name;document.querySelector('#nick').onkeydown=e=>{if(e.key==='Enter')document.querySelector('#actions button').click()};return
case 'gender':return page('Знакомство','Мальчик или девочка?','',choices(['Мальчик','Девочка','Только по имени'],'gender','birth'),6)
case 'birth':return page('День рождения','Когда день рождения?','<input type="date" id="birth" aria-label="Дата рождения"><small id="msg">Дата поможет выбрать вопросы по возрасту. В профиле останется только возрастная группа.</small>',[go('Продолжить',()=>{let v=document.querySelector('#birth').value;if(s.age===ageNames[0])s.band='any';if(v){let d=new Date(v+'T12:00:00'),t=new Date(),m=(t.getFullYear()-d.getFullYear())*12+t.getMonth()-d.getMonth()-(t.getDate()<d.getDate()?1:0);if(m<12||ageNames[Math.min(6,Math.floor(m/12)-1)]!==s.age){stack.pop();document.querySelector('#msg').textContent='Проверьте дату и выбранный возраст';return}if(m<24)s.band=m>=18?'18':m>=15?'15':'12'}enter('intro')}),skip(()=>{if(s.age===ageNames[0])s.band='any';enter('intro')})],5)
case 'intro':return page('Займёт около 5 минут','Что уже умеет '+n+'?','<p>Вспомните, как вы играете дома. Отвечайте по памяти, специально проверять ребёнка не нужно.</p>'+['Понимание','Речь','Общение','Внимание'].map(tag).join(''),[next('words','Давайте выясним')],gauge('intro'))
case 'words':return page('Первые слова','Сколько разных слов говорит '+n+'?','<p>Считайте и домашние слова, если они всегда означают одно и то же.</p>',choices(['Пока ни одного','1–5','6–10','11–50','Больше 50','Трудно сказать'],'words','level'),2)
case 'level':return ways12(s)
case 'clarify':return page('Уточним ответ','Какой вариант подходит сейчас?','<p>Вы отметили «'+s.words+'» и «'+LV[s.level]+'». Уточним, чтобы игра была по силам.</p>',[btn('Обычно показывает или выбирает',()=>{s.level=0;s.ways=[0];enter('visit')},'one'),btn('Обычно повторяет звук',()=>{s.level=1;s.ways=[1];enter('visit')},'one'),next('words','Исправить количество слов')],3)
case 'visit':return page('Знакомство','Вы уже были у логопеда?','',[btn('Нет',()=>{s.diagnoses=[];enter('q/0')}),btn('Да',()=>enter('dx'),'green'),skip(()=>{s.diagnoses=[];enter('q/0')})],0)
case 'dx':return page('По желанию','У вас есть заключение с диагнозом?','',[btn('Нет',()=>{s.diagnoses=[];enter('q/0')}),btn('Да',()=>enter('dxlist'),'green'),skip(()=>{s.diagnoses=[];enter('q/0')})],1)
case 'dxlist':return diagnosisPicker(s)
case 'team':return page('Наша команда','Кто создаёт занятия?','<p>Логопеды, психологи и ABA-специалисты придумывают игры и подсказки для вас.</p><div class="tile"><b>Как работает подход ABA</b><p>Ребёнок тянется к банке? Подождите. При необходимости подскажите жест или слово «открой». После просьбы сразу откройте банку.</p></div><small>В следующей игре можно дать чуть меньше подсказок.</small>',[next('q/3','Продолжить знакомство')],'<div class="feature"><img class="face" alt="Александра Карачинцева" src="img/70.webp"><h2>Александра Карачинцева</h2><small>Основатель проекта · психолог · поведенческий аналитик<br>Специалист по запуску речи</small></div>')
case 'showcase':{let early=s.level<2,mid=s.level===2
return page('Играем вместе','Первые изменения можно заметить уже через несколько недель','<p>При регулярных занятиях присмотритесь к тому, как '+n+' '+(early?'начинает игру. Бывает, что вместо ожидания подсказки ребёнок сам протягивает руку или зовёт взрослого.':mid?'просит продолжения. Сначала вы слышите «ещё», а со временем можете услышать и первую фразу «ещё сок».':'рассказывает о событиях. Иногда первой переменой становится целая история вместо отдельных ответов на вопросы.')+'</p><small>В играх есть подсказки для вас. Повторять знакомые слова можно за завтраком, на прогулке и перед сном.</small>',[next('q/8','Продолжить')],'<div>'+scene(early?6:mid?10:0)+'<div style="margin-top:28px">'+demo(early?[26,23,10]:mid?[31,41,53]:[42,16,14])+'</div></div>')}
case 'bridge':return bridge()
case 'result':return result()
case 'good':return good12(s)
case 'goals':return goalPicker(s)
case 'sound':return page('Произношение','Какой звук уже получается отдельно?','Закрепляем только тот звук, который уже получается у ребёнка.',[...choices(['С','Ш','Р','Л'],'sound','themes'),skip(()=>{s.goals=s.goals.filter(k=>k!=='auto');s.goal=s.goals[0];enter(s.goal?'themes':'goals')},'Пока не знаю · убрать эту цель')],2)
case 'themes':return page('Любимые сюжеты','Что больше всего нравится?','<p>Можно выбрать несколько тем. Динозавров пока запомним как пожелание.</p>',[...Object.entries(topicsList).map(([k,t])=>btn(t,b=>{if(s.themes.includes(k))s.themes=s.themes.filter(v=>v!==k);else s.themes.push(k);b.classList.toggle('on',s.themes.includes(k));remember()},'multi')),next('time')])
case 'time':return page('Ваш ритм','Сколько времени удобно заниматься в день?','<p>Возьмём короткие задания из разных игр. Их можно заменить или повторить.</p>',pick(['5 минут · 2 игры','10 минут · 3–4 игры','15–20 минут · 5–6 игр'],i=>{s.time=[2,4,6][i];enter('via')},'one'),10)
case 'via':return page('Последний штрих','Как вы о нас узнали?','',[...choices(['Видео в соцсетях','От знакомых','От специалиста','Из поиска','Из рекламы','Другое'],'via','plan'),skip(()=>enter('plan'))],5)
case 'plan':return miniPlan(s)
case 'sign':case 'code':return window.diaryUser?commit():diaryLogin('resume')
}}
function writeKids(next,onSuccess,retry){
try{diaryStore.setItem(storeKey,JSON.stringify(next));kids=next;onSuccess()}catch(e){page('Сохранение','Браузер не сохранил запись','<p>Проверьте доступ к локальному хранилищу. Можно повторить попытку без создания второго профиля.</p>',[go('Попробовать ещё раз',retry)],6)}}
function current(){return read('localStorage',storeKey)||kids}
function index(id){return kids.findIndex(p=>p.at(-1).id===id)}
function commit(){if(!window.diaryUser)return diaryLogin('resume');if(state.sample){home();return}let next=clone(current()),i=next.findIndex(p=>p.at(-1).id===state.id),s=clone(state)
delete s.diagnoses
if(i===-1){i=next.length;next.push([])}
if(!next[i].some(z=>z.run===s.run)){s.date=date();s.start=Date.now();s.log=[];s.days={};makeDay(s);next[i].push(s)}
writeKids(next,()=>{ready=false;stack=[];try{diaryDraft.removeItem(storeKey)}catch{}bindFirstGame(s.run);day(i)},commit)}
const awards11=['hands','bulb','target','gift'].map(k=>'img/ic_'+k+'.webp')
function workshop(s){
 const total=uniq(s.log.filter(v=>v.n!==3).map(v=>v.date)).length
 const milestones=[1,3,7,14],next=milestones.find(x=>x>total)||7*(1+Math.floor(total/7))
 return '<aside class="family11">'+scene(9)+'<div><h2>Наши достижения</h2><p>Дней вместе — '+total+' · Следующая награда за '+next+' дней</p><div class="trail11"><i style="width:'+100*total/next+'%"></i></div><div class="prizes11">'+[1,3,7,14,...(total>=14?[next]:[])].map((n,j)=>'<div class="'+(n>total?'future11':'')+'"><img src="'+awards11[j%4]+'" alt=""><b>'+n+(n===1?' день':n===3?' дня':' дней')+'</b></div>').join('')+'</div><small>За день с игрой добавляется один шаг. Пропуски не отнимают награды.</small></div></aside>'
}
function today(){kids=current();let last=read('localStorage',storeKey+'Last'),id=last?index(last):-1
if(!kids.length)return location.replace('/games/segodnya/free.html');day(id<0?kids.length-1:id)}
function dailyWarm(count){
 const full=count>=3&&window.iglHasPaidAccess?.()
 const name=full?'Артикуляционная гимнастика':'Разминка для язычка'
 const url=id=>'/games/lesson.html?l='+id+'&amp;today=family-warm'
 const alt=full?'<a class="btn quiet" href="'+url(32)+'">Короткая · 5 минут</a>':''
 return '<article class="dayGame dayWarm"><a class="dayCover" aria-label="'+name+'" href="'+url(full?33:32)+'"><img src="/platform/img/gym.jpg" alt=""></a><div><small>Перед играми · по желанию</small><h3>'+name+'</h3><p>Рекомендуем начать с '+(full?'упражнений для губ и языка.':'пяти минут разминки для губ и языка.')+'</p><b>Без отметки в дневнике</b></div><div><a class="btn primary" href="'+url(full?33:32)+'">'+(full?'Начать гимнастику':'Начать разминку')+'</a>'+alt+'</div></article>'
}
function day(i){
ready=false;stack=[];step='day';let s=kids[i]?.at(-1);if(!s)return cab()
try{diaryStore.setItem(storeKey+'Last',JSON.stringify(s.id))}catch{}
if(!s.days[date()]||s.days[date()].today.some(m=>!m.id)){let next=clone(current()),j=next.findIndex(p=>p.at(-1).id===s.id);if(j<0)return cab();makeDay(next[j].at(-1));return writeKids(next,()=>day(j),()=>day(i))}
// Preserve previous records. Only replace outstanding warm-up slots when there is a suitable game.
if(s.days[date()].today.some(m=>[32,33].includes(m.id)&&!finished(s,m))){
 const next=clone(current()),draft=next[i].at(-1),tasks=draft.days[date()].today
 let changed=false
 tasks.forEach((m,j)=>{
  if([32,33].includes(m.id)&&!finished(s,m)){
   swapTask(draft,j)
   if(tasks[j]!==m)changed=true
  }
 })
 if(changed)return writeKids(next,()=>day(i),()=>day(i))
}
if(!document.querySelector('base')){let base=document.createElement('base');base.href='/start/';document.head.prepend(base)}
history.replaceState(null,'','/games/segodnya/')
document.title='Занятие на сегодня — Игровой логопед'
state=s;let d=makeDay(s)
const games=d.today.map((m,j)=>({m,j})).filter(({m})=>![32,33].includes(m.id))
const done=games.filter(({m})=>finished(s,m)).length
if(done)afterFirstGame(s.run)
page(esc(s.name)+' · День '+d.number,'Занятие на сегодня','<div class="row day-progress"><b>'+done+' из '+games.length+' пройдено</b></div><div class="rail"><i style="width:'+100*done/Math.max(1,games.length)+'%"></i></div>'+dailyWarm(games.length)+'<div class="taskgrid">'+games.map(({m,j},i)=>card7(m,j,s,i)).join('')+'</div><small>'+(hosted?'Если игра не отмечает результат автоматически, нажмите «Задание выполнено» в игре.':'В автономной версии выполните задание вместе и завершите его на экране. Связь с игровым движком доступна в локальной сборке.')+'</small>'+workshop({...s,log:allLogs(kids[i])}),[go('Посмотреть продолжение',()=>more(i)),btn('Дневник',()=>profilePage(i),'one')])
}
function finished(s,m){return s.log.some(x=>x.date===date()&&x.task===m.key&&x.n!==3)}
function card7(m,j,s,number=j){let done=finished(s,m)
return '<article class="dayGame"><button class="dayCover" onclick="runTask('+j+')" aria-label="Играть · '+esc(m.title)+'">'+pic(get(m.id))+'</button><div><small>Игра '+(number+1)+' · '+esc(window.iglHasPaidAccess?.()?'Открыто целиком':m.preview||'')+'</small><h3>'+esc(m.title)+'</h3>'+(done?'<span class="played-today"><span aria-hidden="true">★</span> Пройдена сегодня</span>':'')+'<p>'+esc(m.action)+'</p><b>'+esc(goalNames[m.goal]||'')+'</b></div><div><button class="btn primary" onclick="runTask('+j+')">'+(done?'Повторить игру':'Начать игру')+'</button>'+(done?'':'<button class="btn quiet" onclick="replacement('+j+')">Заменить игру</button>')+'</div></article>'}
function replacement(j){let s=state,d=makeDay(s);step='swap';let options=planOptions(s).filter(a=>!d.today.some(x=>x.key===a.key||(a.id&&a.id===x.id)))
if(!options.length)return page('День '+d.number,'Все подходящие игры уже в плане','<p>Можно повторить любую из них или посмотреть другие занятия в каталоге.</p>',[go('К плану на сегодня',today),btn('Все занятия',()=>location.assign(catalog),'one')],1)
page('Замена · День '+d.number,'Во что сыграем вместо «'+d.today[j].title+'»?', '<p>Заменим только эту игру. Остальной план останется прежним.</p><div class="taskgrid">'+options.slice(0,9).map((m,i)=>'<div class="tile">'+(m.id?pic(get(m.id)):homeScene(m))+'<h3>'+m.title+'</h3><p>'+m.action+'</p><div class="spacer"></div><button class="btn primary" data-slot="'+i+'">Выбрать</button></div>').join('')+'</div>',[skip(today,'Оставить как есть')])
A.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{let next=clone(current()),i=next.findIndex(p=>p.at(-1).run===s.run);if(i<0)return cab();let x=next[i].at(-1);swapTask(x,j,options[+b.dataset.slot].key);writeKids(next,()=>day(i),()=>replacement(j))})}
async function runTask(j){window.diaryFlush?.().catch(()=>{});let s=state,m=makeDay(s).today[j],token=uid(),rec={owner:window.diaryUser,token,run:s.run,id:m.id,task:m.key,date:date(),title:m.title}
if(hosted&&m.id){
try{diaryStore.setItem('iglPending:'+token,JSON.stringify(rec));location.assign('/games/lesson.html?l='+m.id+'&familyTask='+token);return}catch{}}
step='activity';page('Игра вместе',m.title,'<p>'+esc(m.action)+'</p>'+(m.observe?'<div class="note">'+esc(m.observe)+'</div>':'')+(m.id?'<a class="actionlink" href="'+get(m.id).url+'" target="_blank" rel="noopener">Открыть на сайте ↗</a><p></p>':''),[go('Завершить игру',()=>{if(record7(rec,'family'))today();else alert('Запись не сохранилась. Попробуйте ещё раз.')}),skip(today,'Вернуться без отметки')],m.id?pic(get(m.id)):homeScene(m))}
function record7(r,how){let next=clone(current()),s=next.find(p=>p.at(-1).run===r.run)?.at(-1)
if(!s||!s.days[r.date]?.today.some(m=>m.key===r.task&&m.id===r.id))return false
if(!s.log.some(x=>x.date===r.date&&x.task===r.task&&x.n!==3))s.log.push({stamp:Date.now(),date:r.date,task:r.task,title:r.title,t:'Игра пройдена',note:'',n:4,how})
try{diaryStore.setItem(storeKey,JSON.stringify(next));kids=next;return true}catch{return false}}
function sync7(){let changed=false
try{for(let k of Object.keys(localStorage).filter(k=>k.startsWith('iglOutcome:'))){let out=read('localStorage',k),pending='iglPending:'+k.split(':')[1],r=read('localStorage',pending)
if(window.diaryUser&&out&&r&&r.owner===window.diaryUser&&+out.id===r.id&&record7(r,out.kind)){localStorage.removeItem(k);localStorage.removeItem(pending);changed=true}}}catch{}
return changed}
function more(i){let s=kids[i].at(-1);state=s;step='more';let list=makeDay(s).later
page('Следующее занятие','Что можно попробовать дальше?',list.length?'<p>На сайте можно посмотреть пробные фрагменты и открыть полные задания по подписке.</p><div class="taskgrid">'+list.map(m=>'<div class="tile">'+pic(get(m.id))+'<h3>'+m.title+'</h3><p>'+m.action+'</p><a href="'+(hosted?'/games/lesson.html?l='+m.id:get(m.id).url)+'">Посмотреть задание →</a></div>').join('')+'</div>':'<p>Завтра появится новый набор. Знакомые игры можно повторять.</p>',[go('К плану на сегодня',today),skip(cab,'Кабинет')])}
function note7(i,j){step="note";let p=kids[i].at(-1),v=p.log[j];page('По желанию',v.title,'<p>Как получилось в этот раз?</p><input id="note" maxlength="160" placeholder="Что вы заметили?">',pick(['Самостоятельно','С подсказкой','Пока сложно'],(n,t)=>{let next=clone(current()),a=next.find(x=>x.at(-1).run===p.run)?.at(-1)?.log.find(y=>y.stamp===v.stamp&&v.task===y.task);if(!a)return cab();a.editedAt=Date.now();a.n=n;a.t=t;a.note=document.querySelector('#note').value;writeKids(next,()=>profilePage(i),()=>note7(i,j))},'one'),7);A.querySelector('#note').value=v.note||''}
function pastDay(j){let d=new Date();d.setDate(d.getDate()-j);return date(d)}
function allLogs(p){return p.flatMap(s=>s.log.filter(v=>v.n!==3).map(v=>({...v,goal:s.days[v.date]?.today.find(m=>m.key===v.task)?.goal||s.goal}))).sort((a,b)=>a.stamp-b.stamp)}
function diary(p,i,period=7){
 const s=p.at(-1),demo=i<0,days=Array.from({length:period},(_,j)=>pastDay(period-1-j)),all=allLogs(p),log=all.filter(v=>days.includes(v.date)),obs=log.filter(v=>v.n<3)
 const change=uniq(obs.map(v=>v.task)).map(k=>{
 const a=obs.filter(v=>v.task===k),x=a[0],y=a.at(-1)
 if(x.date===y.date)return ''
 return '<article class="compare10"><small>'+goalNames[y.goal]+' · '+esc(y.title)+'</small><b>'+x.date+' · '+x.t+' → '+y.date+' · '+y.t+'</b><p>'+(x.n>y.n?'В последний раз понадобилось меньше помощи.':x.n===y.n?'Уровень помощи остался прежним.':'В последний раз понадобилось больше помощи.')+'</p></article>'
 }).join('')
 const panel='<div class="tabs10">'+[7,14,30,120].map((n,j)=>'<button data-days="'+n+'" aria-pressed="'+(period===n)+'">'+['7 дней','14 дней','30 дней','120 дней'][j]+'</button>').join('')+'</div><div class="journal10"><div><h2>Как проходили занятия</h2><p>Игровых дней — '+uniq(log.map(v=>v.date)).length+' · Заданий — '+log.length+' · Наблюдений — '+obs.length+'</p><div class="calendar10" style="--cols:'+ (period<=14?7:15)+'">'+days.map(d=>{let count=log.filter(v=>v.date===d).length;return '<span title="'+d+' · Заданий — '+count+'" class="'+(count?'played':'')+'">'+d.slice(0,2)+'</span>'}).join('')+'</div><small>'+days[0]+' — '+days.at(-1)+' · Зелёным отмечены дни с играми.</small><h2>Что изменилось</h2>'+(change||'<p>Отметьте, как ребёнок справился с одной и той же игрой в разные дни. Здесь появится сравнение.</p>')+'</div>'+workshop({...s,log:all})+'</div>'
 const history=log.slice().reverse().map(v=>{let j=s.log.findIndex(x=>x.stamp===v.stamp&&x.task===v.task);return '<article class="entry10"><div><small>'+v.date+' · '+goalNames[v.goal]+'</small><h3>'+esc(v.title)+'</h3>'+v.t+(v.note?'<p>'+esc(v.note)+'</p>':'')+'</div>'+(!demo&&j>=0?'<button class="actionlink" onclick="note7('+i+','+j+')">'+(v.n===4?'Добавить наблюдение':'Изменить наблюдение')+'</button>':'')+'</article>'}).join('')
 page(demo?'Пример дневника · Вымышленные данные':'Дневник',esc(s.name)+' · '+s.age,panel+'<h2>История занятий</h2>'+(history||'<p>После первого игрового шага здесь появится запись.</p>')+(demo?'':p.slice().reverse().map(a=>'<details class="entry10"><summary>Опрос от '+a.date+' · '+a.age+'</summary>'+(a.trialDone?'<p>Игра вместе · '+a.trial.map((v,i)=>['Просьба','Повторение','Общение'][i]+' — '+v).join(' · ')+'</p>':'')+(F[a.band]||[]).map(q=>'<p>'+q.text.replaceAll('{name}',esc(a.name))+'<br><b>'+(label14(a,q)||'Пропущено')+'</b></p>').join('')+'</details>').join('')),demo?[go('Начать знакомство',home)]:[go('К занятиям на сегодня',()=>day(i)),btn('Повторить опрос',()=>{state={...start(),id:s.id,name:s.name};ready=true;enter('years')},'one'),skip(cab,'Кабинет')])
 if(!demo) decorate46(log.map(v=>v.date).reverse(),false,s.id)
 A.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>diary(p,i,+b.dataset.days))
}
function profilePage(i){ready=false;stack=[];step='profile';kids=current();let p=kids[i];if(!p)return cab();state=p.at(-1);diary(p,i)}
function exampleDiary(){
 step='exampleDiary';state={...start(),name:'Давид',age:'3 года',goal:'phrase',log:[],days:{}}
 for(let j of [47,28,21,15,12,10,9,7,5,4,2,0]){
 let d=pastDay(j),n=j>10?2:j>2?1:0
 state.log.push({stamp:Date.now()-j*86400000,date:d,task:'a',title:'Первые слова',n,t:['Самостоятельно','С подсказкой','Пока сложно'][n],note:j===0?'Сам попросил «дай мяч».':''})
 if(j%2===0)state.log.push({stamp:Date.now()-j*86400000+1,date:d,task:'b',title:'Автомойка',n:4,t:'Игра пройдена'})
 }
 diary([state],-1)
}
function returning18(){
 const c=read('localStorage','igl_cab')||{}
 return !!(c.token&&((c.access&&c.paidUntil>Date.now())||(c.full&&c.fullUntil>Date.now())))||false
}
function pupil18(id){
 const list=read('localStorage','iglTeacher10')||[],s=list.find(x=>x.id===id)
 if(!s)return teacher()
 ready=false;stack=[];step='pupil18'
 const key='pupil18:'+id,events=read('localStorage',key)||[]
 const mode=M.filter(m=>m.min<=s.level&&m.tags.includes(s.goal)),ids=uniq([s.home,...mode.map(m=>m.id)].filter(k=>k&&get(k)))

 const rows=events.slice().reverse().map(v=>'<article class="entry10"><div><small>'+esc(v.date)+' · '+esc(get(v.game)?.name||'Игра')+' · '+goalNames[v.goal]+'</small><h3>'+esc(v.result)+'</h3>'+esc(v.note)+'</div></article>').join('')
 const trends=uniq(events.map(v=>v.game+'-'+v.goal)).map(k=>{
 let a=events.filter(v=>v.game+'-'+v.goal===k),x=a[0],y=a.at(-1)
 if(x.date===y.date)return ''
 return '<article class="compare10"><b>'+get(y.game).name+' · '+goalNames[y.goal]+'</b>'+x.date+' · '+x.result+' → '+y.date+' · '+y.result+'</article>'
 }).join('')
 page('Дневник ученика',esc(s.name)+' · '+goalNames[s.goal],'<div class="tile"><h2>Как прошло занятие?</h2><label>Игра<select id="pGame">'+ids.map(k=>'<option value="'+k+'">'+get(k).name+'</option>').join('')+'</select></label><label>Заметка<input id="pNote" maxlength="160" placeholder="Например, сам составил фразу"></label><div class="tabs10">'+['Самостоятельно','С подсказкой','Пока сложно'].map(t=>'<button data-mark18>'+t+'</button>').join('')+'</div><small id="pStatus">Выберите результат, чтобы сохранить наблюдение в вашем кабинете.</small></div><h2>Динамика</h2>'+(trends||'<p>Сравнение появится после повторной отметки по одной игре и цели в другой день.</p>')+rows,[go('Открыть занятие',()=>teacherPlan(s)),skip(teacher,window.diaryUser?'К ученикам':'К обзору платформы')])
 decorate46(events.map(v=>v.date).reverse(),true,id)
 A.querySelectorAll('[data-mark18]').forEach(b=>b.onclick=()=>{
 const next=read('localStorage',key)||[]
 next.push({date:date(),goal:s.goal,game:+A.querySelector('#pGame').value,result:b.textContent,note:A.querySelector('#pNote').value})
 try{diaryStore.setItem(key,JSON.stringify(next));pupil18(id);A.querySelector('#pStatus').textContent='Наблюдение сохранено'}catch{A.querySelector('#pStatus').textContent='Не удалось сохранить запись'}
 })
}
let lastStudent;
function proTour(n=0){
 step='tour'+n;ready=false;state=start()
 const slides=[
 ['Занимайтесь по видеосвязи прямо на сайте','Отправьте семье ссылку на занятие. В комнате можно показать игру, услышать ответ ребёнка и увидеть его реакцию.','Попробуйте на экране игру «Что звучит?». Попросите ученика услышать звук и выбрать подходящую картинку.',`<div class="call" aria-label="Пример онлайн-занятия с демонстрацией экрана">
        <div class="call-top"><i></i><i></i><i></i><span>Онлайн-занятие · демонстрация экрана</span></div>
        <div class="call-body">
          <div class="call-screen"><img src="/platform/img/t1a.jpg" alt="На общем экране занятие «Что звучит?»" loading="lazy"><svg class="cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 11-7 1 4 7-3 1.5-4-7-6 5z" fill="#193449" stroke="#fff" stroke-width="1.5"/></svg><span class="yay" aria-hidden="true">Молодец! ★</span></div>
          <div class="call-people">
            <figure class="who-a"><img src="/games/assets/narrator_thumbs.png" alt="" loading="lazy"><figcaption>Специалист</figcaption></figure>
            <figure class="who-b"><img src="/games/assets/sprite_p_olya_joy.png" alt="" loading="lazy"><figcaption>Ребёнок</figcaption></figure>
          </div>
        </div>
        <div class="call-bar" aria-hidden="true"><b>🎤</b><b>📷</b><b class="on">🖥</b><b class="end">✕</b></div>
      </div>`],
 ['Подберите игры для ученика','Укажите, как ребёнок общается и над каким навыком вы работаете. Сначала покажем игры, которые подходят и по уровню речи, и по цели занятия.','Например, для работы над фразой спросите, что чувствует герой и почему. Для домашней практики можно выбрать одну из игр.', '<img class="tourPhoto" src="/start/img/61.jpg" alt="Игра о чувствах героев">'],
 ['Ведите дневник каждого ученика','Отмечайте, что ребёнок выполнил сам, а где понадобилась подсказка. На следующем занятии можно вернуться к записям и сравнить ответы.','Начните с одного ученика. Чтобы посмотреть подборку, достаточно выбрать уровень речи и цель.', '<div class="tourDiary"><small>Пример записи в дневнике</small><h3>Фразы и рассказы</h3><div>Первое занятие<b>С подсказкой</b></div><div>Следующее занятие<b>Самостоятельно</b></div></div>']
 ]
 const [title,p,q,visual]=slides[n]
 navbar()
 A.className='wide'
 A.innerHTML='<div class="tools"><button class="back">← Назад</button></div><section class="proTour"><div class="proShow">'+visual+'</div><div class="proCopy"><small>Для логопеда · '+(n+1)+' из 3</small><h1>'+title+'</h1><p>'+p+'</p><p>'+q+'</p><button class="btn primary">'+(n===2?'Подобрать занятия для ученика':'Продолжить')+'</button>'+(n<2?'<button class="proSkip">Сразу подобрать игры</button>':'')+'</div></section>'
 A.querySelector('.back').onclick=back
 A.querySelector('.primary').onclick=()=>n<2?proTour(n+1):teacherForm()
 if(n<2)A.querySelector('.proSkip').onclick=()=>teacherForm()
 scrollTo(0,0)
}
function saveAfterLogin(){
 const k='pendingTeacherPlan'
 const s=JSON.parse(sessionStorage.getItem(k)||'null')
 if(!s||!window.diaryUser)return false
 if(Date.now()-s.at>1800000){sessionStorage.removeItem(k);return false}
 step='teacherForm'
 page('Для логопеда','Сохранить занятие в этом кабинете?', '<p>'+esc(s.name)+' · '+esc(goalNames[s.goal])+'</p><p>Для домашней практики — '+esc(get(s.home).name)+'</p>',[go('Сохранить занятие',()=>{
 const list=read('localStorage','iglTeacher10')||[]
 diaryStore.setItem('iglTeacher10',JSON.stringify([s,...list.filter(x=>x.id!==s.id)]))
 sessionStorage.removeItem(k);teacher();offerPlan(true)
 }),skip(()=>{sessionStorage.removeItem(k);teacher()},'Отменить')])
 return true
}

function teacher(){if(!window.diaryUser){return proTour()}if(draft()?.now?.step==='pro')diaryDraft.removeItem(storeKey);
 step='pro';ready=false;stack=[];state=start();try{diaryStore.setItem('iglMode19',JSON.stringify('teacher'))}catch{}
 const saved=read('localStorage','iglTeacher10')||[]
 page('Для логопеда','Соберите занятие для ученика','<p>Выберите навык и уровень речи. Сохраните игру для дома и отмечайте в дневнике ученика, когда ему нужна помощь.</p>'+saved.map((s,i)=>'<button class="actionlink" data-plan="'+i+'">'+esc(s.name)+' · '+goalNames[s.goal]+' →</button> <button class="actionlink" data-pupil18="'+i+'">Дневник ученика</button><br>').join(''),[go('Подобрать упражнения',()=>teacherForm()),btn('Как провести онлайн-занятие',()=>{step='online';page('Для логопеда','Занятие по видеосвязи','<p>В кабинете с подпиской нажмите «Создать занятие с учеником». Разрешите доступ к камере и микрофону и отправьте ссылку семье.</p><small><a href="/games/kabinet/">Открыть кабинет</a></small>',[go('Собрать занятие',()=>teacherForm()),skip(teacher,window.diaryUser?'К ученикам':'К обзору платформы')],'<img class="thumb" src="img/online_demo.jpg" alt="Занятие по видеосвязи">')} ,'one'),btn('Все занятия',()=>location.assign(catalog),'one')],0)
 mode19(true);A.querySelectorAll('[data-pupil18]').forEach(b=>b.onclick=()=>pupil18(saved[+b.dataset.pupil18].id));A.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>teacherPlan(saved[+b.dataset.plan]))
}
function teacherForm(s={name:'',level:2,goal:'phrase'}){
 step='teacherForm'
 page('Для логопеда','Что будем тренировать?','<label>Имя или псевдоним ученика<input id="student10" maxlength="28" placeholder="Например, Саша"></label><label>Как общается ученик<select id="level10">'+LV.map((t,i)=>'<option value="'+i+'">'+t+'</option>').join('')+'</select></label><label>Цель занятия<select id="skill10">'+keys.map(k=>'<option value="'+k+'">'+S[k].term+'</option>').join('')+'</select></label><small>Можно использовать псевдоним. Для подбора игр вход не нужен.</small>',[go('Показать игры',()=>teacherPlan({id:s.id||uid(),name:field.value.trim()||'Ученик',level:+A.querySelector('#level10').value,goal:A.querySelector('#skill10').value})),skip(teacher,window.diaryUser?'К ученикам':'К обзору платформы')],10)
 let field=A.querySelector('#student10');field.value=s.name;A.querySelector('#level10').value=s.level;A.querySelector('#skill10').value=s.goal
}
function teacherPlan(s){lastStudent=s;
 step='teacherPlan'
 const matched=by([...M,...DB.guided].filter(m=>m.min<=s.level),m=>100*Number(m.tags.includes(s.goal))+Number(m.tags[0]===s.goal)*10+m.min)
 const items=uniq(matched.map(m=>m.id)).map(id=>matched.find(m=>m.id===id))
 let home=items.some(m=>m.id===s.home)?s.home:items[0]?.id
 const direct=items.filter(m=>m.tags.includes(s.goal)).length
 const bar='<div class="actions11"><button data-mode="all" aria-pressed="true">Все по уровню · '+items.length+'</button><button data-mode="focus" aria-pressed="false">По цели · '+direct+'</button></div><div class="actions11" id="quick11"></div>'
 page('Занятие с учеником',esc(s.name)+' · '+goalNames[s.goal],items.length?bar+'<p>Сначала показаны игры по выбранной цели, затем другие игры доступного уровня. Выберите одну из игр для повторения дома. Условия доступа указаны на карточках.</p><div class="taskgrid">'+items.map(m=>'<article class="tile" data-match="'+Number(m.tags.includes(s.goal))+'">'+pic(get(m.id))+'<small>'+get(m.id).preview+'</small><h3>'+get(m.id).name+'</h3><p>'+esc(m.action)+'<br><small>'+esc(S[m.tags[0]].term)+'</small>'+'</p><a href="'+(hosted?'/games/lesson.html?l='+m.id:get(m.id).url)+'" target="_blank" rel="noopener">Открыть игру ↗</a><label><input style="width:auto;height:auto" type="radio" name="home10" value="'+m.id+'" '+(home===m.id?'checked':'')+'> Повторить дома</label></article>').join('')+'</div><p id="status10" role="status"></p>':'<p>Для такого сочетания пока нет подходящих игр. Выберите другую цель или откройте каталог.</p>',[...(items.length?[go('Сохранить занятие',()=>{let a=read('localStorage','iglTeacher10')||[];s.home=+A.querySelector('input[name=home10]:checked').value;if(!window.diaryUser){sessionStorage.setItem('pendingTeacherPlan',JSON.stringify({...s,at:Date.now()}));sessionStorage.removeItem('iglGuest');return diaryLogin('teacher')}try{diaryStore.setItem('iglTeacher10',JSON.stringify([s,...a.filter(x=>x.id!==s.id)]));teacher()}catch{A.querySelector('#status10').textContent='Не удалось сохранить занятие в браузере.'}})]:[]),btn('Изменить подбор',()=>teacherForm(s),'one'),skip(teacher,window.diaryUser?'К ученикам':'К обзору платформы')])
 if(items.length){
 const quick=A.querySelector('#quick11')
 A.querySelectorAll('#actions button').forEach(el=>{let b=document.createElement('button');b.textContent=el.textContent;b.onclick=()=>el.click();quick.appendChild(b)})
 const cards=A.querySelectorAll('.taskgrid article')
 A.querySelectorAll('[data-mode]').forEach(x=>{x.disabled=x.dataset.mode==='focus'&&!direct;x.onclick=()=>{A.querySelectorAll('[data-mode]').forEach(y=>y.setAttribute('aria-pressed',String(x===y)));cards.forEach((card,j)=>card.hidden=x.dataset.mode==='focus'&&!items[j].tags.includes(s.goal));if(A.querySelector('input:checked')?.closest('article')?.hidden)A.querySelector('article:not([hidden]) input').checked=true}})
 }
}
window.addEventListener('pageshow',()=>{if(sync7()&&step==='day')today()})
window.addEventListener('storage',e=>{if(e.key?.startsWith('iglOutcome:')&&sync7()&&step==='day')today()})
sync7()
function moneyPanel(){return ''}
function hub19(){if(read('localStorage','iglMode19')==='teacher')teacher();else cab()}
function mode19(pro){
 const box=document.createElement('section')
 box.className='mode19'
 box.innerHTML='<div><b>Режим '+(pro?'логопеда':'родителя')+'</b><small>У детей и учеников отдельные дневники. При смене режима записи остаются в вашем кабинете.</small></div><button class="btn" type="button">Перейти в режим '+(pro?'родителя':'логопеда')+'</button>'
 box.querySelector('button').onclick=()=>{
 try{diaryStore.setItem('iglMode19',JSON.stringify(pro?'parent':'teacher'))}catch{}
 if(pro)cab();else teacher()
 }
 A.append(box)
}
function notice19(sample){
 const key='familyNotice18'+(sample||location.search.includes('preview=update')?'Demo':'')
 const box=document.createElement('section')
 box.className='notice19'
 function draw(open){
 box.innerHTML=open?'<div><small>Большое обновление</small><h2>План и дневник для каждого ребёнка</h2><p>Расскажите, как ребёнок общается. Вы сможете следить за изменениями от занятия к занятию. Привычные игры остаются доступны.</p><div class="buttons19"><button class="btn primary">Пройти опрос</button><button class="actionlink">Позже</button><button class="actionlink">Я логопед →</button></div></div>'+scene(0):'<button class="actionlink">Что нового? План занятий и дневник →</button>'
 const btns=box.querySelectorAll('button')
 if(!open){btns[0].onclick=()=>draw(true);return}
 const defer=()=>{try{diaryStore.setItem(key,JSON.stringify('later'))}catch{}draw(false)}
 btns[0].onclick=()=>{defer();if(draft())return resume();state=start();state.preview19=sample;ready=true;enter('years')}
 btns[1].onclick=defer
 btns[2].onclick=()=>{defer();try{diaryStore.setItem('iglMode19',JSON.stringify('teacher'))}catch{}teacher()}
 }
 draw((location.search.includes('notice=open')||(!kids.length&&!read('localStorage',key)))&&(sample||returning18()))
 A.querySelector('.dash').before(box)
}
function cab(){try{diaryStore.setItem('iglMode19',JSON.stringify('parent'))}catch{}ready=false;stack=[];state={};step='cab';kids=current()
const sample=false,paid=returning18(),partner=location.hash.endsWith('-partner')&&sample,admin=sample&&location.hash.endsWith('-admin')
const acc='/games/kabinet/'
const cards=(sample?[ [{name:'Давид',age:'3 года',days:{},log:[]}] ]:kids).map((a,i)=>{const s=a.at(-1),d=s.days[date()],n=d?.today.filter(m=>finished(s,m)).length||0
return '<article class="kid7">'+preview12(s,d,sample)+'<div><h3>'+esc(s.name)+' · '+s.age+'</h3><p>Сегодня · '+(d?n+' из '+d.today.length+' пройдено':'Пора поиграть вместе')+'</p>'+(sample?'<a class="btn primary" href="'+rootPath+'/games/">Все занятия →</a>':'<button class="btn primary" onclick="day('+i+')">Открыть занятие</button><button class="actionlink" onclick="profilePage('+i+')">Дневник →</button>')+'</div></article>'}).join('')
const row=(a,b)=>'<div><span>'+a+'</span><b>'+b+'</b></div>'
const sub=paid?'<b>Доступ к занятиям открыт</b>':'<p>Срок и условия подписки доступны в кабинете</p>'
const live=paid?"<section class=\"live7\"><img src=\"img/online_demo.jpg\" alt=\"Логопед и ученик за столом с планшетом: занятие «Что звучит?»\" style=\"width:100%;height:auto;display:block;border-radius:18px;margin-top:22px;box-shadow:0 14px 30px rgba(20,53,61,.25)\"><div style=\"margin-top:14px;background:#e3f2ec;border-radius:24px;padding:26px;box-shadow:0 10px 28px rgba(23,83,91,.14)\"><span style=\"display:inline-block;background:#ffd23f;color:#7a3b00;font:800 12px Onest,sans-serif;border-radius:999px;padding:5px 12px;letter-spacing:.06em\">НОВОЕ · БЕТА</span><h1 style=\"margin:12px 0 8px;font-size:28px;color:#193449\">Онлайн-занятия с учеником</h1><p>Включите камеру и микрофон, затем отправьте ученику ссылку из комнаты.</p><button class=\"b\" id=\"onlineCreate\" style=\"background:#1b756e;color:#fff;border:0;font-size:16px;padding:14px 28px;margin-top:16px;white-space:nowrap\">Создать занятие с учеником →</button></div></section>":'<section class="live7">'+"<img src=\"img/online_demo.jpg\" alt=\"Логопед и ученик за столом с планшетом: занятие «Что звучит?»\" style=\"width:100%;height:auto;display:block;border-radius:18px;margin-top:22px;box-shadow:0 14px 30px rgba(20,53,61,.25)\">"+'<div><h2>Онлайн-занятия с учеником</h2><p>Для создания занятия нужна действующая подписка.</p><a class="btn primary" href="'+acc+'" target="_blank" rel="noopener">Проверить подписку ↗</a></div></section>'
page(admin?'Пример · Администратор':sample?'Пример · Анна · anna@example.org':'Дневники семьи','Мой кабинет','<div class="dash"><section><div class="familyTitle14"><h2>Мои дети</h2>'+(sample?'':'<button class="actionlink" id="newKid">＋ Добавить ребёнка</button>')+'</div>'+cards+'</section><section><h2>Подписка</h2>'+sub+'<a href="'+acc+'" target="_blank" rel="noopener">Управление подпиской на сайте ↗</a></section></div>'+live+(partner||admin?moneyPanel(admin):'')+"<section class=\"fam\"><h2>Другая помощь семье</h2><div><a href=\"https://igrovoylogoped.ru/aleksandra-karachintseva/speech/\"><img src=\"img/clay_speech.jpg\" alt=\"\" width=\"1000\" height=\"750\" loading=\"lazy\"><b>Развитие речи</b><span>Работа со специалистом по запуску речи.</span><em>Подробнее →</em></a><a href=\"https://igrovoylogoped.ru/aleksandra-karachintseva/products/\"><img src=\"img/clay_toilet.jpg\" alt=\"\" width=\"1000\" height=\"750\" loading=\"lazy\"><b>Туалетный навык</b><span>Курс и руководство для родителей.</span><em>Посмотреть →</em></a><a href=\"https://igrovoylogoped.ru/aleksandra-karachintseva/behavior/\"><img src=\"img/clay_behavior.jpg\" alt=\"\" width=\"1000\" height=\"750\" loading=\"lazy\"><b>Истерики и протесты</b><span>Разбор ситуации и план действий для семьи.</span><em>Подробнее →</em></a></div></section>"+'<p><a href="'+acc+'" target="_blank" rel="noopener">Рассылка и управление аккаунтом на сайте ↗</a></p>')
notice19(sample);mode19(false);if(!sample)document.querySelector('#newKid').onclick=()=>{state=start();ready=true;enter('years')}
if(paid)document.querySelector('#onlineCreate').onclick=()=>window.open(acc,'_blank','noopener')
}
function progressNote(a){let entries=a.log.filter(v=>v.n!==3&&v.n!==4),groups=uniq(entries.map(v=>v.task))
return groups.map(k=>{let sample=entries.filter(v=>v.task===k),first=sample[0],last=sample.at(-1),delta=Math.floor((last.stamp-first.stamp)/86400000)
return '<div class="note"><b>'+(k.includes('-')?get(+k.split('-')[0]).name:lab(a.goal))+'</b><p>'+first.date+' · '+first.t+'</p>'+ (delta>=7?'<p>'+last.date+' · '+last.t+'</p>':'<p>Сравним две похожие ситуации с интервалом в неделю.</p>')+'<small>Ориентиры для повторения — '+[7,14].map(n=>date(first.stamp+n*86400000)).join(' и ')+'.</small></div>'}).join('')}
function book(){step='book';stack=[];ready=false;state={};page('КАРТА ПЛАТФОРМЫ','64 игры · '+M.length+' вариантов','<p>Откройте карточку, чтобы увидеть, что делает ребёнок. Отдельно показано, как взрослый может расширить игру. Фильтр по умолчанию учитывает только встроенные задачи.</p><div class="grid"><input id="find" placeholder="Например, робот"><select id="skill"><option value="">Все навыки</option>'+keys.map(k=>'<option value="'+k+'">'+S[k].term+'</option>').join('')+'</select><select id="filter"><option>Все способы ответа</option>'+LV.map(t=>'<option>'+t+'</option>').join('')+'</select><select id="extra"><option>Встроенные задачи</option><option>Только со взрослым</option></select></div><p id="count"></p><div class="book" id="list"></div>',[],null)
function refresh(){let k=document.querySelector('#skill').value,s=document.querySelector('#find').value.toLowerCase(),n=document.querySelector('#filter').selectedIndex-1,e=document.querySelector('#extra').selectedIndex
let html=[],matched=0
for(let g of L){let xx=[g.extension,...DB.guided.filter(m=>m.id===g.id&&(n<0||m.min<=n)).map(m=>({skill:m.tags[0],prompt:m.action,observe:m.observe}))].filter(x=>!e||!k||x.skill===k),mm=M.filter(m=>m.id===g.id&&(n<0||m.min<=n)&&(!k||(e?xx.length>0:m.tags.includes(k))))
if(!mm.length||!(g.name+' '+mm.map(m=>m.action+' '+m.themes.join(' ')).join(' ')+' '+(e?xx.map(x=>x.prompt).join(' '):'')).toLowerCase().includes(s))continue
matched+=mm.length
html.push('<div class="tile">'+pic(g)+'<small>№ '+g.id+' · '+g.preview+'</small><h3><a href="'+g.url+'" target="_blank" rel="noopener">'+g.name+' ↗</a></h3>'+uniq(mm.flatMap(m=>m.tags)).map(j=>tag(S[j].term)).join('')+'<details '+(k?'open':'')+'><summary>Что делает ребёнок</summary>'+mm.map(m=>'<p><b>'+S[m.tags[0]].term+'</b><br>'+m.action+'<small>'+LV[m.min]+' · '+m.themes.join(', ')+'</small></p>').join('')+'</details>'+xx.map(x=>'<div class="note"><b>Добавляет взрослый · '+S[x.skill].term+'</b><p>'+x.prompt+'</p><small>Что заметить — '+x.observe+'</small></div>').join('')+'<details><summary>План из исходников</summary>'+esc(g.source.outline)+(g.source.controls.length?'<p>На старте · '+esc(g.source.controls.join(' · '))+'</p>':'')+'<small>Записей в движке — '+g.source.entries+'. '+(g.microphone==='optional'?'Микрофон по желанию. ':'')+(g.auto?'':'Исключено из подбора.')+'</small></details></div>')}
document.querySelector('#count').textContent='Игр — '+html.length+(e?'':' · вариантов — '+matched);document.querySelector('#list').innerHTML=html.join('')}
A.querySelectorAll('input,select').forEach(el=>el.oninput=refresh);refresh()}
window.addEventListener('pageshow',e=>{if(e.persisted){kids=current();navbar();if(step==='day')today()}})
if(location.pathname.startsWith('/start/')&&location.hash==='#cab'&&window.diaryUser&&new URLSearchParams(location.search).has('journal'))openJournal46()
else if(location.hash==='#resume'&&window.diaryUser&&!draft())today();else if(location.hash==='#resume'&&window.diaryUser&&draft()){history.replaceState(null,'','/games/segodnya/');resume()}
else if(location.hash==='#family18'){state=start();ready=true;enter('years')}
else if(location.hash==='#teacher'){if(!saveAfterLogin())teacher()}
else if(location.hash==='#cab')hub19();else if(location.hash==='#today')today();else if(location.hash==='#map')book();else if(location.hash==='#role'){history.replaceState(null,'',location.pathname+location.search);kids=current();if(draft())resume();else if(read('localStorage','iglMode19')==='teacher'&&read('localStorage','iglTeacher10')?.length)teacher();else if(kids.length){let last=read('localStorage',storeKey+'Last'),id=last?index(last):-1;profilePage(id<0?kids.length-1:id)}else{state=start();ready=true;enter('role')}}else home()
function bindFirstGame(run){
 const k='iglWelcomeOffer'
 const item=JSON.parse(sessionStorage.getItem(k)||'null')
 if(item&&item.email===read('localStorage','igl_cab')?.email){
  item.run=run
  sessionStorage.setItem(k,JSON.stringify(item))
 }
}
var afterGameTimer
function afterFirstGame(run){
 const item=JSON.parse(sessionStorage.getItem('iglWelcomeOffer')||'null')
 if(!item||item.run!==run)return
 clearTimeout(afterGameTimer)
 afterGameTimer=setTimeout(()=>{
  if(step==='day'&&state.run===run&&!document.hidden)offerPlan(false)
 },1300)
}
async function offerPlan(pro){
 const k='iglWelcomeOffer'
 const item=JSON.parse(sessionStorage.getItem(k)||'null')
 if(!item||!window.diaryUser||returning18()||(!pro&&item.run!==state.run))return
 const owner=window.diaryUser
 const old=step
 if(item.email!==read('localStorage','igl_cab')?.email||Date.now()-item.at>60*60000||localStorage.getItem('welcomeSeen:'+owner))return
 if(!await window.diaryFlush()||step!==old||document.querySelector('.welcomeOffer'))return
 sessionStorage.removeItem('iglWelcomeOffer');const dlg=document.createElement('dialog')
 dlg.className='welcomeOffer'
 dlg.setAttribute('aria-labelledby','offerTitle')
 dlg.innerHTML='<small>'+(pro?'Занятие сохранено':'Первое задание выполнено')+'</small><h2 id="offerTitle">Откройте все игры</h2><p>'+(pro?'Проводите занятия по видеосвязи и выбирайте задания для каждого ученика.':'Результат уже в дневнике. С подпиской можно выбирать любые игры для следующих занятий.')+'</p><div class="offerPrice"><strong>299 ₽</strong> за первый месяц<br><span>Далее 490 ₽ в месяц до отмены</span></div><a class="payFirst" href="/games/kabinet/?plan=1&diaryOffer=1">Выбрать первый месяц</a><a href="/games/kabinet/?diaryOffer=1">Другие тарифы</a><button type="button">Продолжить бесплатно</button>'
 dlg.querySelector('button').onclick=()=>dlg.close()
 dlg.onclose=()=>dlg.remove()
 document.body.append(dlg);dlg.showModal()
 localStorage.setItem('welcomeSeen:'+owner,'1')
}


window.refreshFamilyPage=()=>{
 if(!window.diaryUser)return
 kids=current()
 if(step==='day')today()
 else if(step==='cab')cab()
 else if(step==='profile'){let i=index(state.id);if(i>=0)profilePage(i)}
}
function openJournal46(){
 const q=new URLSearchParams(location.search),type=q.get('journal'),id=q.get('id')
 if(type==='new')return teacherForm()
 if(type==='pupil')return pupil18(id)
 let i=current().findIndex(p=>p.at(-1)?.id===id)
 return i<0?hub19():profilePage(i)
}
function decorate46(dates,pro,id){
 const copy=A.querySelector('.copy'),head=copy?.querySelector('h1')
 if(!head||!location.pathname.startsWith('/start/'))return
 copy.classList.add('journal46')
 const header=document.createElement('div')
 header.className='cover46'
 header.innerHTML='<a href="/games/kabinet/">← Мой кабинет</a><div></div>'
 const choices=pro?(read('localStorage','iglTeacher10')||[]):current().map(p=>p.at(-1))
 const sel=document.createElement('select')
 sel.setAttribute('aria-label',pro?'Выбрать ученика':'Выбрать ребёнка')
 for(const kid of choices)sel.add(new Option(kid.name,kid.id,false,kid.id===id))
 sel.onchange=()=>{
  const next=sel.value
  history.replaceState(null,'','/start/?journal='+(pro?'pupil':'child')+'&id='+encodeURIComponent(next)+'#cab')
  if(pro)pupil18(next)
  else{const i=current().findIndex(p=>p.at(-1)?.id===next);if(i>=0)profilePage(i)}
 }
 if(choices.length>1)header.lastChild.append(sel)
 head.before(header);header.append(head)
 const entries=[...copy.querySelectorAll('article.entry10')]
 const cal=document.createElement('div')
 cal.className='week46'
 const status=document.createElement('button')
 status.type='button';status.className='all46';status.textContent='Все записи · '+dates.length
 const reset=()=>{entries.forEach(x=>x.hidden=false);cal.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));status.textContent='Все записи · '+dates.length}
 status.onclick=reset
 for(let j=6;j>=0;j--){
  const d=new Date();d.setDate(d.getDate()-j)
  const key=date(d),b=document.createElement('button')
  b.type='button';b.title=key;b.setAttribute('aria-label',key);b.disabled=!dates.includes(key)
  b.innerHTML=d.toLocaleDateString('ru',{weekday:'short'})+'<b>'+d.getDate()+'</b>'
  b.onclick=()=>{
   const off=b.getAttribute('aria-pressed')==='true';reset();if(off)return
   b.setAttribute('aria-pressed','true')
   entries.forEach((x,i)=>x.hidden=dates[i]!==key)
   status.textContent=key+' · Показать все записи'
   if(entries.length)entries.find(x=>!x.hidden)?.scrollIntoView({block:'nearest'})
  }
  cal.append(b)
 }
 header.after(cal,status)
 const summary=copy.querySelector('.journal10')
 if(summary){
  const fold=document.createElement('details')
  fold.innerHTML='<summary>Динамика и рекомендации</summary>'
  summary.before(fold);fold.append(summary)
 }
}
