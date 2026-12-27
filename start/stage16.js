(()=>{
const $=q=>document.querySelector(q)
document.querySelectorAll('.games15 a').forEach((a,i)=>{
 const label=a.querySelector('small')
 label.textContent=['Детские голоса','Узнаём звуки','С микрофоном или без','Оживляем машину'][i]+' · '+label.textContent
 const href=new URL(a.href);href.searchParams.set('from','home');a.href=href
 a.querySelector('b').textContent=a.querySelector('b').textContent.replace(' →','')
})
const groups=[...document.querySelectorAll('.set16')]
groups.forEach((el,i)=>{let b=document.createElement('button');b.textContent=el.dataset.label
 b.onclick=()=>groups.forEach((g,j)=>{g.hidden=j!==i;$('.filters16').children[j].setAttribute('aria-pressed',String(j===i))})
 $('.filters16').append(b)
})
$('.filters16').firstChild.click()
})()
;(()=>{
 const art=document.querySelector('.welcome15 .picture15')
 const rays=document.createElement('span');rays.className='rays18';rays.setAttribute('aria-hidden','true')
 for(let j=0;j<7;j++){const star=document.createElement('i');star.textContent='✦';star.style.setProperty('--x',(j-3)*1.25+'em');star.style.setProperty('--y',(-4+Math.abs(j)*.12+Math.abs(3-j)*.76)+'em');rays.append(star)}
 art.append(rays)
})()
