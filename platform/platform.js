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

/* Единая шапка платформы. */
(function(){
  const daily = '/games/segodnya/';
  function session(){
    try { return JSON.parse(localStorage.getItem('igl_cab')) || {}; }
    catch { return {}; }
  }
  function paid(c){
    return !!(c.token && ((c.access && c.paidUntil > Date.now()) ||
      (c.full && c.fullUntil > Date.now())));
  }
  function render(nav, here = location.pathname){
    if(here === daily + 'free.html') here = daily;
    const c = session(), active = paid(c);
    const links = [['/games/','Все занятия'],[daily,'Занятие на сегодня'],['/test-rechi/','Тест речи']];
    if(!active && here !== '/games/kabinet/') links.push(['/#price','Тарифы']);
    links.push(['/games/kabinet/',c.token || here === '/games/kabinet/' ? 'Кабинет' : 'Войти']);
    if(active || here === '/games/kabinet/') links.push(['/games/pomosch/','Помощь']);
    const html = links.map(([href, label]) => {
      const current = here === href ? ' class="cur" aria-current="page"' : '';
      var cls = href === '/games/kabinet/' ? (here === href ? ' class="hr-login cur" aria-current="page"' : ' class="hr-login"') : current;
      return '<a href="' + href + '"' + cls + '>' + label + '</a>';
    }).join('');
    const cur = [...nav.querySelectorAll('a')].map(a => a.getAttribute('href') + '|' + a.textContent.trim() + '|' + (a.classList.contains('cur') ? '1' : ''));
    const want = links.map(([href, label]) => href + '|' + label + '|' + (here === href ? '1' : ''));
    if (cur.join(';') === want.join(';')) return;
    nav.innerHTML = html;
  }
  window.iglPlatformMenu = render;
  window.iglHasPaidAccess = () => paid(session());
  const nav = document.querySelector('header nav');
  if(!nav) return;
  if(nav.querySelector('a[href="' + daily + '"]') || paid(session())) render(nav);
  if(paid(session())){
    document.querySelectorAll('.ad,.sub,header .btn.small').forEach(node => node.remove());
  }
})();
