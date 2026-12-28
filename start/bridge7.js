(()=>{const q=new URLSearchParams(location.search),id=Number(q.get('l')),token=q.get('familyTask')
if(!token&&q.get('from')==='home'&&[46,11,54,53].includes(id)){
const css=document.createElement('style')
css.textContent=`
body>header .brand>div,body>header #fxb,body>header #fs,body>header #help,body>.lesson,body>.bar .dots,#good,#hints,#promo,body>.cab-btn,body>#author{display:none!important}
body>header{display:flex!important;justify-content:space-between!important;align-items:center;padding:4px 14px!important;min-height:0!important;height:auto!important}
body>header .brand{display:flex!important}
body>header .brand a{font-size:15px!important;line-height:1.1!important}
body>.work{padding:0!important;gap:0!important}
body>.bar{padding:4px 8px!important}
body #frame{box-shadow:none!important;border-radius:0!important}
body #side{display:none!important}
@media(max-width:740px) and (orientation:portrait){body #side{display:block!important;max-height:28vh;overflow:auto}body>.work{padding-top:12px!important}body>.bar{padding-bottom:12px!important}}
`
document.head.append(css)
const link=document.querySelector('header .brand a')
if(link){link.href='/#free';link.title='Вернуться к играм';link.textContent='‹ К играм'}
const refresh=()=>window.dispatchEvent(new Event('resize'))
window.addEventListener('load',refresh);requestAnimationFrame(refresh)
return
}
if(!token){
 window.familyDone=n=>{
 if(n!==id||document.querySelector('#invite7'))return
 try{if(JSON.parse(localStorage.getItem('iglFamily7')||'[]').length)return}catch{}
 const box=document.createElement('aside')
 box.id='invite7'
 box.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483645;background:#fff9ef;color:#17384b;border-radius:20px;box-shadow:0 6px 26px #17384b33;padding:14px 18px;font:600 16px/1.5 Arial;width:max-content;max-width:85vw;text-align:center'
 box.innerHTML='Подобрать следующее занятие для ребёнка? <a href="/start/#role" style="color:#136e63;text-decoration:underline">Познакомиться</a> <button aria-label="Закрыть" style="background:none;color:#17384b;border:0;font:inherit;cursor:pointer;padding:5px 10px">×</button>'
 box.querySelector('button').onclick=()=>box.hidden=true
 document.body.append(box)
 }
 return
}
if(!/^[a-z0-9]{1,80}$/.test(token))return
const pending=JSON.parse(localStorage.getItem('iglPending:'+token)||'null')
if(!pending||pending.id!==id)return
let a=document.createElement('a');a.textContent='← К плану';a.href='/games/segodnya/?family=1'
a.style.cssText='position:fixed;bottom:7px;left:8px;z-index:2147483645;background:#176d62;color:white;border:2px solid #fff9;border-radius:20px;padding:8px 14px;font:600 14px Arial;text-decoration:none;box-shadow:0 2px 6px #0001'
document.body.appendChild(a)
if(![2,11,26,32,50,51,52,53,54].includes(id)){
 const done=document.createElement('button')
 done.style.cssText=a.style.cssText+';left:auto;right:8px;cursor:pointer'
 done.textContent='Задание выполнено'
 done.onclick=()=>{window.familyDone(id);done.remove()}
 document.body.append(done)
}
window.familyDone=(n)=>{if(n!==id||a.dataset.done)return
localStorage.setItem('iglOutcome:'+token,JSON.stringify({id,stamp:Date.now(),kind:'task'}))
a.textContent='✓ Шаг выполнен · К плану';a.dataset.done='1'
const sent=import('/start/game-sync.js?v=day30').then(m=>m.saveStep(pending,Date.now())).catch(()=>false)
a.onclick=async e=>{e.preventDefault();a.textContent='Сохраняем шаг…';await Promise.race([sent,new Promise(resolve=>setTimeout(resolve,3000))]);location.assign(a.href)}
sent.then(ok=>{if(ok)a.textContent='✓ Шаг сохранён · К плану'})
}
})()
