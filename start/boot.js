import {connect} from './cache.js?v=day30'
const session=()=>JSON.parse(localStorage.getItem('igl_cab')||'null')
const status=document.createElement('div')
status.setAttribute('role','status')
status.style.cssText='text-align:center;padding:8px;color:#14675e'
document.querySelector('header').after(status)
async function boot(){
 const login=session()
 const daily=location.pathname.startsWith('/games/segodnya/')
 const free=()=>location.replace('/games/segodnya/free.html'+location.search+location.hash)
 if(daily&&!login?.token&&!location.search.includes('family=1'))return free()
 if(daily&&location.hash==='#go')return free()
 if(daily&&!location.hash)history.replaceState(null,'',location.pathname+location.search+'#today')
 window.diaryLogin=next=>{sessionStorage.setItem('iglReturn',next);location.assign('/games/kabinet/#diary-login')}
 if(!login?.token||!login.email){
  const next=location.hash.slice(1)
  if(['cab','today','resume','teacher'].includes(next))return diaryLogin(next)
  window.diaryStore={getItem:()=>null,setItem(){},removeItem(){}}
  window.diaryDraft={getItem:()=>sessionStorage.getItem('iglGuest'),setItem:(_,v)=>sessionStorage.setItem('iglGuest',v),removeItem:()=>sessionStorage.removeItem('iglGuest')}
  const s=document.createElement('script');s.src='/start/account.js?v=day29';document.body.append(s);return
 }
 const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(login.email.toLowerCase().trim())))).join('-')
 const key='diary:v1:'+id
 const first=daily&&location.hash==='#resume'&&!!sessionStorage.getItem('iglGuest')&&!localStorage.getItem(key)&&Math.abs(Date.now()-Number(login.checkedAt))<300000
 const remote=await connect(session,id,daily||location.hash==='#cab',first)
 if(session()?.token!==login.token||session()?.email!==login.email)throw Error('Смена пользователя')
 const previous=JSON.parse(localStorage.getItem(key)||'null')
 let data=remote.data||{}
 const valid=k=>['iglFamily7','iglTeacher10','iglFamily7Last','iglMode19'].includes(k)||/^pupil18:[a-z0-9_-]+$/i.test(k)
 let baseline=String(remote.revision),retry=0
 let busy=0,timer,version=0,saving=Promise.resolve(true)
 function flush(){
  timer=null
  const target=version
  busy++
  saving=remote.save(data).then(()=>{
   baseline=String(remote.revision)
   retry=0
   if(target!==version){if(localStorage.getItem(key)===JSON.stringify(data))localStorage.setItem(key+':base',baseline);return}
   localStorage.removeItem(key+':base')
   if(localStorage.getItem(key)===JSON.stringify(data))localStorage.removeItem(key)
   status.textContent='Дневники сохранены';return true
  }).catch(e=>{
   if(target!==version)return false
   if(e.status===429||[500,502,503,504,507].includes(e.status)||e.name==='TimeoutError'||e instanceof TypeError){
    if(retry<2)timer=setTimeout(flush,3000*++retry)
   }else retry=0
   status.textContent='Дневник сохранён только на этом устройстве. Можно продолжать занятие. '+e.message;return false}).finally(()=>busy--)
 }
 function changed(){
  version++
  localStorage.setItem(key,JSON.stringify(data))
  localStorage.setItem(key+":base",baseline)
  remote.rememberDraft(data)
  status.textContent='Сохраняем дневники…'
  clearTimeout(timer)
  timer=setTimeout(flush,450)
 }
 if(previous&&JSON.stringify(previous)!==JSON.stringify(data)&&localStorage.getItem(key+':base')===baseline&&Object.keys(data).length){data=previous;changed()}else if(previous&&JSON.stringify(previous)!==JSON.stringify(data)){
  status.textContent='На устройстве есть несохранённые изменения. Выберите версию для продолжения. Обе копии останутся на этом устройстве.'
  for(const [text,local] of [['С этого устройства',true],['С сервера',false]]){
   const b=document.createElement('button')
   b.style.cssText='margin:8px;padding:12px 17px;border-radius:20px;border:1px solid #14675e;color:#14675e;background:white;cursor:pointer'
   b.textContent=text+(!local&&!Object.keys(data).length?' (пусто)':'')
   b.onclick=()=>{
    if(session()?.token!==login.token||session()?.email!==login.email)return location.reload()
    localStorage.setItem(key+':conflict:'+Date.now(),JSON.stringify({previous,data}))
    if(local){data=previous;changed()}else localStorage.removeItem(key)
    start()
   }
   status.append(b)
  }
  return
 }
 if(previous&&!version){if(remote.offline)changed();else localStorage.removeItem(key)}
 if(!remote.offline&&!data.iglFamily7?.length&&!data.iglTeacher10?.length){
  const legacy=Object.fromEntries(Object.keys(localStorage).filter(valid).map(k=>[k,JSON.parse(localStorage.getItem(k))]))
  if((legacy.iglFamily7?.length||legacy.iglTeacher10?.length)&&confirm('Перенести прежние профили детей и учеников в этот аккаунт? Подтвердите, что все записи принадлежат вам.')){
   data=legacy
   changed()
  }
 }
 start()
 function start(){
  if(daily&&data.iglMode19==='teacher'&&!location.search.includes('family=1')&&location.hash!=='#resume')return free()
  if(daily&&!data.iglFamily7?.length&&location.hash!=='#resume'&&!location.search.includes('family=1'))return free()
  window.diaryUser=id
  if(location.hash==='#resume'&&sessionStorage.getItem('iglGuest')){
   sessionStorage.setItem(key,sessionStorage.getItem('iglGuest'));sessionStorage.removeItem('iglGuest')
  }
  window.diaryFlush=()=>{if(timer){clearTimeout(timer);flush()}return saving}
  if(!version)status.textContent=remote.offline?'Сервер временно недоступен. Открыта последняя копия на этом устройстве.':'Дневники синхронизированы'
  const retrySave=()=>{
   if(!busy&&!timer&&version&&localStorage.getItem(key)===JSON.stringify(data)&&session()?.token===login.token&&session()?.email===login.email)flush()
  }
  addEventListener('online',retrySave)
  setInterval(()=>{if(!document.hidden&&retry>0)retrySave()},60000)
  window.diaryStore={
   getItem(k){return valid(k)?JSON.stringify(data[k]??null):localStorage.getItem(k)},
   setItem(k,v){
    if(session()?.token!==login.token||session()?.email!==login.email)throw Error('Смена пользователя')
    if(!valid(k))return localStorage.setItem(k,v)
    if(k==='iglMode19'&&!data.iglMode19&&v===JSON.stringify('parent'))return
    if(JSON.stringify(data[k])===v)return
    data[k]=JSON.parse(v);changed()
   },
   removeItem(k){if(valid(k)){delete data[k];changed()}else localStorage.removeItem(k)}
  }
  window.diaryDraft={
   getItem:()=>sessionStorage.getItem(key),
   setItem:(_,v)=>sessionStorage.setItem(key,v),
   removeItem:()=>sessionStorage.removeItem(key)
  }
  addEventListener('storage',e=>{if(!e.key||session()?.token!==login.token||session()?.email!==login.email)location.reload()})
  addEventListener('pagehide',()=>{if(timer){clearTimeout(timer);flush()}})
  const s=document.createElement('script')
  s.src='/start/account.js?v=day29'
  document.body.append(s)
 }
}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
boot().catch(e=>{status.innerHTML='Не удалось открыть дневники. <a href="/games/kabinet/">Проверить вход</a> · <button type="button">Повторить</button>';if(e.status)status.prepend(e.message+'. ');status.querySelector('button').onclick=()=>location.reload()})

