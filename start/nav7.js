;(()=>{
if(!document.querySelector('header'))return
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
const c=read('igl_cab')||{},demo=false
const active=!!(c.token&&((c.access&&c.paidUntil>Date.now())||(c.full&&c.fullUntil>Date.now())))
if(!demo&&!active)return
const key='familyNotice18'+(demo?'Demo':'')
if(!demo&&read('iglFamily7')?.length)return
if(demo)for(const a of document.querySelectorAll('nav a[href="/games/kabinet/"]')){a.href='/start/?preview=update#cab';a.textContent='Кабинет'}
if(!document.querySelector('.front15')){let st=document.createElement('style');st.textContent='.update18{position:relative;display:grid;grid-template-columns:37% 1fr;gap:4%;align-items:center;width:min(92%,1130px);margin:38px auto 10px;padding:24px;border-radius:32px;background:#fff9ed;color:#17384b;box-shadow:0 12px 40px #53381314;border:1px solid #efdcc0;font:17px/1.5 Onest,Arial,sans-serif}.update18 .art18{background:url(/start/img/home-a.png) 100% 100%/200% 200%;aspect-ratio:3/2;border-radius:21px}.update18 h2{font-size:clamp(26px,3vw,38px);margin:8px 0;line-height:1.13}.update18 p{margin:8px 0 16px}.update18 small{color:#99501f;font-weight:650}.update18 .buttons18{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.update18 a,.update18 button{display:inline-block;background:none;border:0;color:#156d62;padding:11px 14px;cursor:pointer;font:650 16px Onest,Arial;text-decoration:none}.update18 a:first-child{background:#166f63;border-radius:26px;color:#fff;padding:14px 20px}.update18.compact18{display:flex;justify-content:space-between;flex-wrap:wrap;padding:10px 24px}@media(max-width:760px){.update18{display:block;padding:18px}.update18 .art18{margin-bottom:14px}.update18.compact18{margin-top:24px}}';document.head.append(st)}
const panel=document.createElement('section');panel.className='update18'
document.querySelector('header').after(panel)
const save=v=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
function compact(pro){
 panel.className='update18 compact18'
 panel.innerHTML='<b>Дневник и персональные занятия</b><div>'+(pro?'<a href="/start/#teacher">Мои ученики →</a>':'')+'<button type="button">Что нового?</button></div>'
 panel.querySelector('button').onclick=show
}
function show(){if(!demo)save('later');
 panel.className='update18'
 panel.innerHTML='<div class="art18"></div><div><small>'+(demo?'Предпросмотр для подписчика · ':'')+'Большое обновление</small><h2>Теперь у каждого ребёнка свой план и дневник</h2><p>За пять минут расскажите, как ребёнок общается. Вы получите подборку игр и сможете сравнивать, что получается с подсказкой и самостоятельно.</p><div class="buttons18"><a href="/start/'+(demo?'?preview=update':'')+'#family18">Пройти опрос</a><button type="button">Позже</button><a href="/start/#teacher">Я логопед →</a></div><small>Можно продолжить привычные занятия. Повторный вход не нужен.</small></div>'
 panel.querySelector('button').onclick=()=>{save('later');compact(false)}
 panel.querySelector('a:last-child').onclick=()=>save('pro')
 panel.querySelector('a:first-child').onclick=()=>save('later')
}
if(!demo&&read(key))compact(read(key)==='pro');else show()
})()
