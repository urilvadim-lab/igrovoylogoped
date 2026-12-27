;(()=>{
if(!document.querySelector('header'))return
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
const c=read('igl_cab')||{},demo=false
const active=!!(c.token&&((c.access&&c.paidUntil>Date.now())||(c.full&&c.fullUntil>Date.now())))
if(!demo&&!active)return
const key='familyNotice18'+(demo?'Demo':'')
if(!demo&&read('iglFamily7')?.length)return
if(demo)for(const a of document.querySelectorAll('nav a[href="/games/kabinet/"]')){a.href='/start/?preview=update#cab';a.textContent='Кабинет'}
if(!document.querySelector('.front15')){let css=document.createElement('link');css.rel='stylesheet';css.href='/start/front.css';document.head.append(css)}
const panel=document.createElement('section');panel.className='update18'
document.querySelector('header').after(panel)
const save=v=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
function compact(pro){
 panel.className='update18 compact18'
 panel.innerHTML='<b>Дневник и персональные занятия</b><div>'+(pro?'<a href="/start/#teacher">Мои ученики →</a>':'')+'<button type="button">Что нового?</button></div>'
 panel.querySelector('button').onclick=show
}
function show(){
 panel.className='update18'
 panel.innerHTML='<div class="art18"></div><div><small>'+(demo?'Предпросмотр для подписчика · ':'')+'Большое обновление</small><h2>Теперь у каждого ребёнка свой план и дневник</h2><p>За пять минут расскажите, как ребёнок общается. Вы получите подборку игр и сможете сравнивать, что получается с подсказкой и самостоятельно.</p><div class="buttons18"><a href="/start/'+(demo?'?preview=update':'')+'#family18">Пройти опрос</a><button type="button">Позже</button><a href="/start/#teacher">Я логопед →</a></div><small>Можно продолжить привычные занятия. Повторный вход не нужен.</small></div>'
 panel.querySelector('button').onclick=()=>{save('later');compact(false)}
 panel.querySelector('a:last-child').onclick=()=>save('pro')
 panel.querySelector('a:first-child').onclick=()=>save('later')
}
if(!demo&&read(key))compact(read(key)==='pro');else show()
})()
