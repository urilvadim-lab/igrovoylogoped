(()=>{
const $=q=>document.querySelector(q)
const shelf=$('.games15'),section=$('#free'),cards=[...shelf.querySelectorAll('a')]
const player=document.createElement('div')
player.className='inlinePlay'
player.hidden=true
shelf.after(player)
const cta=document.createElement('a')
cta.href='/start/#role';cta.className='meetHome';cta.textContent='Познакомиться с платформой →'
shelf.after(cta)
let frame,active,choice
const move=()=>{const y=(player.hidden?shelf:player).getBoundingClientRect().top+scrollY-(document.querySelector('body>header')?.offsetHeight||0)-16;scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
function stop(){if(frame){frame.src='about:blank';frame.remove();frame=null}}
function back(){$('#how').hidden=false;stop();section.classList.remove('inGame');player.hidden=true;shelf.hidden=cta.hidden=false;active.focus({preventScroll:true});move()}
function choices(){
 const box=document.createElement('div')
 box.className='otherGames'
 cards.forEach((card,i)=>{
  if(i===choice)return
  const b=document.createElement('button')
  b.type='button'
  const img=card.querySelector('img').cloneNode()
  img.alt=''
  const name=document.createElement('span')
  name.textContent=card.querySelector('b').textContent
  b.append(img,name);b.onclick=()=>play(i);box.append(b)
 })
 player.append(box)
}
function end(){
 stop();player.classList.add('ending')
 const how=$('#how')
 how.hidden=true
 player.innerHTML='<div class="trialEnd"><div class="storyScene" role="img" aria-label="Папа и сын играют с роботом"></div><div class="storyText"></div></div>'
 const text=player.querySelector('.storyText')
 text.innerHTML=how.lastElementChild.innerHTML
 const link=text.querySelector('a')
 link.className='meetHome';link.textContent='Подобрать занятия для вашего ребёнка →'
 const h=text.querySelector('h2');h.tabIndex=-1
 choices();h.focus({preventScroll:true});move()
}
function play(i){
 stop();player.classList.remove('ending','ready');player.dataset.game=i;choice=i;active=cards[i]
 const name=active.querySelector('b').textContent
 shelf.hidden=cta.hidden=true;player.hidden=false;section.classList.add('inGame')
 $('#how').hidden=false
 player.innerHTML='<div class="playField"></div>'
 frame=document.createElement('iframe');frame.title=name;frame.allow=i===2?'microphone':''
 frame.src='/games/home-demo.html?l='+new URL(active.href).searchParams.get('l')
 player.querySelector('.playField').append(frame)
 choices()
 player.insertAdjacentHTML('beforeend','<div class="playFoot"><button class="returnGames" type="button">Все четыре игры</button><a class="meetHome" href="/start/#role">Познакомиться с платформой →</a></div>')
 player.querySelector('.returnGames').onclick=back
 player.tabIndex=-1;player.focus({preventScroll:true});move()
}
cards.forEach((card,i)=>{
 card.removeAttribute('target')
 card.querySelector('b').textContent=card.querySelector('b').textContent.replace(' →','')
 card.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();play(i)},true)
})
window.addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return
 const d=e.data
 if(d?.type==='home-back')back()
 if(d?.type==='home-end')end()
 if(d?.type==='home-round'){
 player.classList.add('ready')
 }
})
addEventListener('keydown',e=>{if(e.key==='Escape'&&!player.hidden)back()})
addEventListener('pagehide',()=>{if(frame)stop()})
addEventListener('pageshow',e=>{if(e.persisted&&active)back()})



})()
;(()=>{
 const art=document.querySelector('.welcome15 .picture15')
 const rays=document.createElement('span');rays.className='rays18';rays.setAttribute('aria-hidden','true')
 for(let j=0;j<7;j++){const star=document.createElement('i');star.textContent='✦';star.style.setProperty('--x',(j-3)*1.25+'em');star.style.setProperty('--y',(-4+Math.abs(j)*.12+Math.abs(3-j)*.76)+'em');rays.append(star)}
 art.append(rays)
})()
