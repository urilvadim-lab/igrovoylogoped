(function(){
"use strict";
const rows={
С:[
["сок|sp/juice|В стакане сок.","суп|sp/soup|Суп ещё горячий.","сыр|lib/food_cheese|На блюдце сыр."],
["носки|sp/socks|На ногах носки.","капуста|sp/cabbage|Капуста хрустит.","колесо|om/wheel|Крутится колесо."],
["автобус|sprite_bus|Вот едет автобус.","пёс|sp/dog|Пёс виляет хвостом.","арбуз|sp/watermelon|Какой большой арбуз!"]],
Ш:[
["шапка|ny/ny_hat|У меня тёплая шапка.","шар|om/balloon|Шар летит вверх.","шарф|sp/scarf|Надену шарф."],
["машина|lib/car|Едет машина.","груша|om/pear|На ветке груша.","кошка|sp/cat|Кошка спит."],
["карандаш|sprite_p_pencil|Вот мой карандаш.","мышь|ny/ny_mouse|В норке мышь.","малыш|sp/baby|Малыш улыбается."]],
Р:[
["радуга|sprite_mt_rainbow|В небе радуга.","ракета|lib/rocket|Ракета летит.","робот|sprite_mt_robot|Робот идёт."],
["корона|om/crown|На голове корона.","барабан|lib/drum_ready|У мишки барабан.","картошка|sp/potato|В кастрюле картошка."],
["шар|om/balloon|Шар летит.","сыр|lib/food_cheese|Я люблю сыр.","помидор|adj/tomato|Вот спелый помидор."]],
Л:[
["ложка|om/spoon|На столе ложка.","лук|sp/onion|В супе лук.","лошадь|gym/horse_1|Лошадь бежит."],
["кукла|sprite_m_doll_1|Кукла в платье.","яблоко|lib/food_apple|Я ем яблоко.","мыло|sprite_p_soap|Мыло пенится."],
["стол|sprite_m_table_1|Вот наш стол.","стул|sprite_m_chair_1|Тут стоит стул."]]
};
const path=id=>'assets/'+id+(id.startsWith('sprite_')?'.png':'.webp');
const img=(id,cl='')=>'<img draggable="false" alt="" class="'+cl+'" src="'+path(id)+'">';
window.SpeechGames.suitcase={title:"Секреты чемодана",aim:"Закрепляем звук в словах и коротких фразах",thumb:path("povt/bunny_joy"),
mount(root,api){
 let sound="С",pos=3,list=[],idx=0,timer,busy=false,flying=null;
 const positions=['Начало','Середина','Конец','Все'];
 const stage=document.createElement('div');stage.className='sc60';root.replaceChildren(stage);
 api.cleanup(()=>{clearTimeout(timer);flying?.cancel();stage.remove()});
 stage.innerHTML='<div class="scFriend">'+img("povt/bunny_calm")+img("povt/bunny_joy")+'</div><div class="scCase"><img class="scCaseOpen" src="assets/suitcase/travel-case-open.webp" alt=""><img class="scCaseClosed" src="assets/suitcase/travel-case-closed.webp" alt=""><div class="scGallery"></div></div><div class="scUi"></div>';
 const find=s=>stage.querySelector(s),ui=find('.scUi'),gallery=find('.scGallery');
 function menu(){
  stage.className='sc60 scMenu';gallery.innerHTML='';
  ui.innerHTML='<div class="scSettings"><strong>Секреты чемодана</strong><p>Какой звук закрепляем?</p><div>'+Object.keys(rows).map(s=>'<button data-s="'+s+'" aria-pressed="'+(s===sound)+'">'+s+'</button>').join('')+'</div><p>Где слышен звук?</p><div>'+positions.map((s,i)=>'<button data-p="'+i+'" aria-pressed="'+(pos===i)+'">'+s+'</button>').join('')+'</div><button class="scOK" data-start>Начать</button></div>';
 }
 function start(){
  list=(pos===3?rows[sound].flat():rows[sound][pos]).map(x=>x.split('|'));
  for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  list.forEach(item=>{new Image().src=path(item[1])});
  idx=0;stage.className='sc60';round()
 }
 function round(){
  busy=false;stage.classList.remove('scPacking','scLanding');api.progress(idx+1,list.length);if(idx)api.fx('slide');
  ui.innerHTML='<div class="scHead"><button data-menu aria-label="Выбрать звук и позицию">‹  ['+sound+'] · '+positions[pos]+'</button><strong>Спросите «Что это?»</strong><span>'+(idx+1)+' из '+list.length+'</span></div><div class="scCard">'+img(list[idx][1])+'</div><div class="scButtons"><button data-help="0">Подсказать</button><button data-help="2">Фраза</button><button class="scOK" data-ok>В чемодан</button></div>';
 }
 function pack(){
  busy=true;stage.classList.add('scPacking');api.fx('pop');
  const item=list[idx],card=find('.scCard'),art=card.querySelector('img');
  const slot=document.createElement('span');slot.className='scPackSlot';gallery.appendChild(slot);
  const a=art.getBoundingClientRect(),b=slot.getBoundingClientRect(),origin=stage.getBoundingClientRect();
  const ghost=art.cloneNode();ghost.className='scFlyingItem';ghost.style.left=(a.left-origin.left)+'px';ghost.style.top=(a.top-origin.top)+'px';ghost.style.width=a.width+'px';ghost.style.height=a.height+'px';stage.appendChild(ghost);
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
  const scale=Math.min(b.width/a.width,b.height/a.height)*.92;
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  card.animate([{transform:'scale(1)',opacity:1},{transform:'scale(.88)',opacity:0}],{duration:reduce?1:430,easing:'ease-in',fill:'forwards'});
  flying=ghost.animate([
   {transform:'translate3d(0,0,0) scale(1) rotate(0deg)',opacity:1,offset:0},
   {transform:`translate3d(${dx*.42}px,${dy*.42-22}px,0) scale(.84) rotate(-7deg)`,opacity:1,offset:.55},
   {transform:`translate3d(${dx}px,${dy}px,0) scale(${scale}) rotate(3deg)`,opacity:1,offset:1}
  ],{duration:reduce?1:820,easing:'cubic-bezier(.2,.78,.2,1)'});
  flying.onfinish=land;
  function land(){
   if(!stage.isConnected)return;
   const packed=art.cloneNode(false);packed.className='scPackedItem';slot.replaceChildren(packed);ghost.remove();flying=null;stage.classList.remove('scPacking');stage.classList.add('scLanding');api.fx('drop');idx++;
   if(idx===list.length){
    api.fx('win');timer=setTimeout(()=>{stage.classList.add('scClosing');
    timer=setTimeout(()=>{stage.classList.add('scClosed');timer=setTimeout(()=>api.finish(),850)},560)},1250)
   }else timer=setTimeout(round,480)
  }
 } stage.onclick=e=>{
  const btn=e.target.closest('button');if(!btn||busy)return;
  const d=btn.dataset;
  if('ok' in d){pack();return}
  api.fx('help' in d?'hint':'tap');
  if('help' in d){
   const h=find('.scHead strong'),on=btn.getAttribute('aria-pressed')!=='true';
   ui.querySelectorAll('[data-help]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn&&on)));
   h.innerHTML=on?'<small>Скажите вместе</small>'+list[idx][Number(d.help)]:'Спросите «Что это?»';return
  }
  if('start' in d){start();return}
  if(d.s)sound=d.s;if('p' in d)pos=Number(d.p);menu()
 };
 if(api.expert)menu();else start()
}};
})();
