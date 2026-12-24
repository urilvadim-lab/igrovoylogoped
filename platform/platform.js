(function(){
var head=document.querySelector('header .w'),nav=head&&head.querySelector('nav');
if(nav){
  var b=document.createElement('button');b.type='button';b.className='burger';b.setAttribute('aria-label','Меню');b.setAttribute('aria-expanded','false');b.textContent='☰';head.appendChild(b);
  b.addEventListener('click',function(){var o=nav.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'✕':'☰'});
  nav.addEventListener('click',function(){nav.classList.remove('open');b.textContent='☰'});
}
document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('.promo .x');if(x)x.parentNode.remove()});
/* Ссылка блогера ведёт на главную. Сохраняем её код, чтобы кабинет подставил его при оплате. */
try{var ref=new URLSearchParams(location.search).get('ref');if(ref&&/^[a-z0-9_-]{3,32}$/i.test(ref))localStorage.setItem('igl_blogger_ref',JSON.stringify({code:ref.trim().toUpperCase(),at:Date.now()}));}catch(e){}
})();

/* кто уже вошёл или подписан: своё меню, без рекламы подписки */
(function(){
var c={};try{c=JSON.parse(localStorage.getItem('igl_cab')||'{}')||{}}catch(e){}
if(!c.token)return;
var nav=document.querySelector('header nav');if(!nav)return;
var paid=(c.access&&c.paidUntil>Date.now())||(c.full&&c.fullUntil>Date.now());
if(!paid){[].forEach.call(nav.querySelectorAll('a'),function(a){if(a.textContent.trim()==='Войти')a.textContent='Кабинет'});return}
var here=location.pathname;
nav.innerHTML=[['/games/','Все занятия'],['/games/segodnya/','Занятие на сегодня'],['/test-rechi/','Тест речи'],['/games/kabinet/','Кабинет'],['/games/pomosch/','Помощь']].map(function(x){return '<a href="'+x[0]+'"'+(here===x[0]?' class="cur"':'')+'>'+x[1]+'</a>'}).join('');
[].forEach.call(document.querySelectorAll('.ad,.sub,header .btn.small'),function(x){x.remove()});
})();
