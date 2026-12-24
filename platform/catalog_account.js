/* Account favorites and public-only shared game links. No access grants. */
(function () {
  'use strict';
  var script = document.currentScript, api = script.dataset.api;
  var cards = Array.from(document.querySelectorAll('.gc'));
  if (!cards.length) return;
  var entries = cards.map(function (card) {
    var link = card.querySelector('.cv');
    return {card:card, slug:new URL(link.href, location.href).pathname.split('/').filter(Boolean).pop()};
  });
  var favorites = [], chosen = [], onlyFavorites = false, selecting = false, busy = false, loaded = false;
  var style = document.createElement('style');
  style.textContent = `
    .gc{position:relative;scroll-margin-top:145px}.igl-heart,.igl-select{position:absolute;top:14px;z-index:3;box-sizing:border-box}.igl-picking .gc .newb{right:68px}
    .igl-heart{left:14px;top:46px;width:44px;height:44px;padding:10px;border:1px solid #ffffffb3;border-radius:50%;background:#fffaf2f2;color:#42645e;display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 9px #193e361a} /* сердечко — ниже бейджа «Бесплатно/Можно попробовать», чтобы не перекрывать надпись */
    .igl-heart svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
    .igl-heart[aria-pressed=true]{color:#b14e59;background:#fff7f5}.igl-heart[aria-pressed=true] svg{fill:currentColor}.igl-heart:disabled{opacity:.55;cursor:wait}
    .igl-heart:focus-visible,.igl-select input:focus-visible,.igl-catalog-actions button:focus-visible{outline:3px solid #176e68;outline-offset:3px}
    .igl-select{right:14px;width:44px;height:44px;cursor:pointer}.igl-select input{appearance:none;-webkit-appearance:none;margin:0;width:44px;height:44px;border:2px solid #176e68;border-radius:50%;background:#fffaf2f2;cursor:pointer;display:grid;place-content:center}
    .igl-select input:checked{background:#176e68}.igl-select input:checked:after{content:attr(data-order);font:800 17px system-ui;color:white}
    .gc.igl-selected{outline:3px solid #247a70;outline-offset:2px}.igl-catalog-actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:24px 0 30px}
    .igl-catalog-actions .btn[aria-pressed=true]{background:#176e68;color:white;border-color:#176e68}.igl-fav-count{margin-left:7px;opacity:.75}
    .igl-empty{text-align:center;padding:44px 20px;margin:20px auto 36px;max-width:560px}.igl-empty p{line-height:1.6;color:var(--ink2,#586b67)}
    .igl-share-bar{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:1100;display:flex;align-items:center;justify-content:space-between;gap:16px;width:calc(100% - 32px);max-width:720px;box-sizing:border-box;padding:16px 20px;border:1px solid #b4d2cb;border-radius:22px;background:#fffdf7;box-shadow:0 8px 36px #193e362b;color:#194f52}
    .igl-share-bar>div{display:flex;gap:10px}.igl-share-bar[hidden],.igl-select[hidden],.igl-empty[hidden],.igl-notice[hidden]{display:none!important}
    body.igl-picking{padding-bottom:120px}.igl-notice{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:1200;max-width:calc(100% - 40px);width:max-content;box-sizing:border-box;background:#fffdf7;color:#194f52;padding:14px 20px;border:1px solid #b4d2cb;border-radius:16px;box-shadow:0 6px 24px #193e3624;font:600 15px system-ui}.igl-picking .igl-notice{bottom:112px}.igl-notice a{color:#176e68;margin-left:10px}
    .igl-recipient{max-width:1160px;margin:32px auto;padding:0 20px}.igl-recipient>p{max-width:700px;line-height:1.6}.igl-recipient .igl-recipient-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:30px}.igl-recipient .badge{display:block!important}
    @media(max-width:850px){.igl-recipient .igl-recipient-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:600px){.igl-catalog-actions{gap:10px;margin:20px 0}.igl-catalog-actions .btn{flex:1;padding:12px 14px;white-space:nowrap}.igl-share-bar{bottom:10px;padding:14px;gap:10px;flex-wrap:wrap}.igl-share-bar>div{width:100%}.igl-share-bar .btn{flex:1;padding:11px 12px}.igl-picking .igl-notice{bottom:150px}.igl-recipient .igl-recipient-grid{grid-template-columns:1fr}.igl-select{top:12px}.igl-heart{top:44px;left:12px}.igl-select{right:12px}}
  `;
  document.head.append(style);
  function account() {try {return JSON.parse(localStorage.getItem('igl_cab') || '{}') || {};} catch(e) {return {};}}
  function paid() {var c=account();return !!(c.token&&((c.access&&c.paidUntil>Date.now())||(c.full&&c.fullUntil>Date.now())));}
  function button(text, id) {var b=document.createElement('button');b.type='button';b.className='btn line';b.textContent=text;if(id)b.id=id;return b;}
  function scrollToList() {var el=document.getElementById('info')||cards[0];el.scrollIntoView({behavior:'smooth',block:'start'});}
  addEventListener('hashchange', function () {location.reload();});

  // The receiving page contains only the requested public games, in link order.
  var params = new URLSearchParams(location.hash.slice(1));
  if (params.has('collection')) {
    var ids=params.get('collection').split(',');
    var valid=ids.length>0&&ids.length<=entries.length&&new Set(ids).size===ids.length&&ids.every(function(id){return entries.some(function(e){return e.slug===id;});});
    var main=cards[0].closest('main')||document.querySelector('main');
    var section=document.createElement('section');section.className='igl-recipient';
    var h=document.createElement('h1');h.textContent=valid?'Игры для вас':'Не удалось открыть игры';section.append(h);
    var hint=document.createElement('p');hint.textContent=valid?'Открывайте игры по очереди и занимайтесь вместе с ребёнком. Дайте время ответить и помогите, если нужно.':'Проверьте ссылку или попросите отправить её ещё раз.';section.append(hint);
    if(valid){
      var info=document.createElement('p');info.textContent=paid()?'У вас есть доступ к полным версиям игр.':'Бесплатные игры открыты полностью. В остальных доступна проба; для полной версии нужен аккаунт с действующей подпиской.';section.append(info);
      var grid=document.createElement('div');grid.className='igl-recipient-grid';
      ids.forEach(function(id){var e=entries.find(function(e){return e.slug===id;});e.card.hidden=false;var cover=e.card.querySelector('.cv');var badge=e.card.querySelector('.badge')||document.createElement('span');badge.className='badge'+(e.card.dataset.free==='1'||paid()?'':' part');badge.textContent=e.card.dataset.free==='1'||paid()?'Открыто полностью':'Доступна проба';cover.append(badge);grid.append(e.card);});section.append(grid);
    }
    var back=document.createElement('a');back.href='/games/';back.className='btn line';back.textContent='Все занятия';section.append(back);main.replaceChildren(section);return;
  }

  var toolbar=document.createElement('div');toolbar.className='igl-catalog-actions';
  var favoriteFilter=button('♥ Избранное','favorites-filter');favoriteFilter.setAttribute('aria-pressed','false');
  var share=button('Поделиться играми','share-pick');share.setAttribute('aria-pressed','false');toolbar.append(favoriteFilter,share);
  var skills=document.querySelector('.sks');
  if(skills)skills.after(toolbar);else (cards[0].closest('.sec')||cards[0]).before(toolbar);
  var empty=document.createElement('section');empty.className='igl-empty';empty.hidden=true;
  empty.innerHTML='<h3>Пока нет избранных игр</h3><p>Нажмите на сердечко на картинке нужной игры, чтобы добавить её сюда.</p>';
  var all=button('Все занятия','favorites-all');empty.append(all);
  var existingEmpty=document.getElementById('empty');if(existingEmpty)existingEmpty.before(empty);else toolbar.after(empty);
  var notice=document.createElement('div');notice.className='igl-notice';notice.setAttribute('role','status');notice.hidden=true;document.body.append(notice);
  var noticeTimer;
  function say(text,login) {clearTimeout(noticeTimer);notice.replaceChildren(document.createTextNode(text));if(login){var a=document.createElement('a');a.href='/games/kabinet/';a.textContent='Войти';notice.append(a);}notice.hidden=false;noticeTimer=setTimeout(function(){notice.hidden=true;},login?10000:4000);}
  var bar=document.createElement('div');bar.className='igl-share-bar';bar.hidden=true;bar.setAttribute('aria-label','Выбранные игры');
  var count=document.createElement('b');count.setAttribute('aria-live','polite');
  var actions=document.createElement('div'),copy=button('Копировать ссылку','share-copy'),cancel=button('Отмена','share-cancel');copy.classList.add('main');copy.classList.remove('line');actions.append(copy,cancel);bar.append(count,actions);document.body.append(bar);
  var sections=Array.from(document.querySelectorAll('.sec'));
  function applyFavorites() {
    favoriteFilter.setAttribute('aria-pressed',String(onlyFavorites));favoriteFilter.textContent='♥ Избранное'+(loaded?' · '+favorites.length:'');
    if(!onlyFavorites){empty.hidden=true;return;}
    entries.forEach(function(e){e.card.hidden=!favorites.includes(e.slug);});
    sections.forEach(function(s){s.hidden=!s.querySelector('.gc:not([hidden])');});
    if(existingEmpty)existingEmpty.hidden=true;
    var has=favorites.some(function(id){return entries.some(function(e){return e.slug===id;});});empty.hidden=has;
    var total=document.getElementById('count');if(total)total.textContent='Избранное: '+favorites.length;
    ['nyc'].forEach(function(id){var e=document.getElementById(id);if(e)e.hidden=true;});
    document.querySelectorAll('.ad').forEach(function(e){e.hidden=true;});
  }
  function render() {
    entries.forEach(function(e){var on=favorites.includes(e.slug);e.heart.setAttribute('aria-pressed',String(on));e.heart.setAttribute('aria-label',(on?'Убрать из избранного: ':'В избранное: ')+e.card.querySelector('h3').textContent);e.heart.title=on?'Убрать из избранного':'В избранное';});
    applyFavorites();
  }
  async function request(extra) {
    var c=account(), identity=c.email+'|'+c.token;
    if(!c.email||!c.token)throw Error('Для избранного войдите в аккаунт.');
    if(!api||api==='__API__')throw Error('Сервер избранного ещё не подключён.');
    var response=await fetch(api,{method:'POST',body:JSON.stringify(Object.assign({action:'favorites',email:c.email,token:c.token},extra))});
    var data=await response.json();var current=account();if(identity!==current.email+'|'+current.token)return;
    if(!data.ok)throw Error(data.error==='auth'?'Войдите в аккаунт ещё раз.':'Не удалось сохранить. Повторите попытку.');
    favorites=Array.isArray(data.favorites)?data.favorites.filter(function(id){return entries.some(function(e){return e.slug===id;});}):[];loaded=true;render();
  }
  function updateSelection() {
    entries.forEach(function(e){var order=chosen.indexOf(e.slug);e.select.hidden=!selecting;e.check.checked=order>=0;e.check.dataset.order=order+1;e.card.classList.toggle('igl-selected',order>=0&&selecting);});
    count.textContent='Выбрано '+chosen.length+' '+(chosen.length%10===1&&chosen.length%100!==11?'игра':chosen.length%10>=2&&chosen.length%10<=4&&(chosen.length%100<12||chosen.length%100>14)?'игры':'игр');
    copy.disabled=!chosen.length;bar.hidden=!selecting;share.setAttribute('aria-pressed',String(selecting));document.body.classList.toggle('igl-picking',selecting);
  }
  function toggle(e){if(!selecting)return;var i=chosen.indexOf(e.slug);if(i<0)chosen.push(e.slug);else chosen.splice(i,1);updateSelection();}
  entries.forEach(function(e){
    var heart=document.createElement('button');heart.type='button';heart.className='igl-heart';heart.setAttribute('aria-pressed','false');heart.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>';e.heart=heart;e.card.append(heart);
    heart.onclick=async function(){if(busy)return;if(!account().token){say('Для избранного войдите в аккаунт.',true);return;}busy=true;heart.disabled=true;try{await request({op:favorites.includes(e.slug)?'remove':'add',slug:e.slug});}catch(err){say(err.message,/Войдите|войдите/.test(err.message));}finally{busy=false;heart.disabled=false;}};
    var label=document.createElement('label');label.className='igl-select';label.hidden=true;var check=document.createElement('input');check.type='checkbox';check.setAttribute('aria-label','Выбрать игру: '+e.card.querySelector('h3').textContent);label.append(check);e.select=label;e.check=check;e.card.append(label);check.onchange=function(){toggle(e);};
    e.card.addEventListener('click',function(event){if(!selecting||event.target.closest('.igl-heart,.igl-select'))return;event.preventDefault();toggle(e);});
  });
  function resetFilters(){var reset=document.getElementById('reset');if(reset)reset.click();else {entries.forEach(function(e){e.card.hidden=false;});sections.forEach(function(s){s.hidden=false;});}}
  function showAll(){onlyFavorites=false;resetFilters();render();}
  favoriteFilter.onclick=function(){var next=!onlyFavorites;onlyFavorites=false;resetFilters();onlyFavorites=next;applyFavorites();scrollToList();};all.onclick=function(){showAll();toolbar.scrollIntoView({behavior:'smooth',block:'center'});};
  // Standard filters leave the independent favorites view and keep their original behavior.
  document.addEventListener('click',function(e){if(e.target.closest('.sk,.age,.mini button,.chip,#reset')){onlyFavorites=false;empty.hidden=true;queueMicrotask(function(){render();});}});
  var search=document.querySelector('input[type="search"],#q');if(search)search.addEventListener('input',function(){onlyFavorites=false;render();});
  share.onclick=function(){selecting=!selecting;if(!selecting)chosen=[];updateSelection();if(selecting)scrollToList();};
  cancel.onclick=function(){selecting=false;chosen=[];updateSelection();share.focus();};
  copy.onclick=async function(){if(!chosen.length)return;var url=new URL('/games/',location.origin);url.hash='collection='+chosen.join(',');try{await navigator.clipboard.writeText(url.href);say('Ссылка скопирована. Отправьте её в любом мессенджере.');}catch(e){say('Не удалось скопировать автоматически.');var field=document.createElement('input');field.value=url.href;field.readOnly=true;field.setAttribute('aria-label','Ссылка на выбранные игры');notice.append(field);field.focus();field.select();clearTimeout(noticeTimer);}};
  render();updateSelection();if(account().token)request({}).catch(function(err){say(err.message,/Войдите|войдите/.test(err.message));});
  addEventListener('focus',function(){if(account().token)request({}).catch(function(err){say(err.message);});else{favorites=[];loaded=false;render();}});
})();
