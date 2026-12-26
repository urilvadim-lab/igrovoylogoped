/* Короткий спектакль. Озвучка и движения работают только в примере. */
const pressLabels={boy_echo:'Получилось',boy_orbit:'Летим!',boy_suitcase:'В чемодан',boy_short:'Мишка',boy_fire:'Зажечь огонёк',boy_train:'Ребёнок повторил',boy_mama:'Ребёнок повторил'};
const stories={
 echo:[['bear_echo','Смотри, как прыгают друзья! Повтори за мной. Па. Ба.'],['boy_echo','Па. Ба.'],['bear_flower','Смотри, кувшинка расцвела!']],
 suitcase:[['bear_suitcase','Поможем зайке собрать чемодан! Что это?'],['boy_suitcase','Это сыр!'],['bear_packed','Сыр в чемодане!']],
 post:[['bear_post','Если услышишь «са», покажи на зайку. Если «ша» — покажи на Мишку.'],['bear_letter','Слушай внимательно. Ша!'],['boy_short','Я услышал «ша»!'],['bear_delivered','Письмо пришло!']],
 orbit:[['bear_orbit','Чтобы ракета полетела, повтори за мной. Са!'],['boy_orbit','Са!'],['bear_launch','Полетели!']],
 fire:[['bear_fire','Зажжём фонарики! Скажи коротко «а»!'],['bear_fire2','Теперь два раза. С короткой паузой.'],['boy_fire','А! А!'],['bear_lights','Два огонька! Теперь твоя очередь.']],
 train:[['bear_train','Соберём слово из вагончиков. Скажи «ма».'],['boy_train','Ма!'],['bear_wagon','Добавим ещё вагончик. Теперь скажи «мама».'],['boy_mama','Мама!'],['bear_go','Вот и поезд готов. Поехали!']]
};
const lessonTalk={
 echo:['Вы говорите','Ребёнок повторяет','Вы нажимаете «Получилось»'],
 suitcase:['Спросите «Что это?»','Ребёнок называет предмет','Вы нажимаете «В чемодан»'],
 post:['Взрослый смотрит слог','Прячет его и говорит вслух','Ребёнок показывает, взрослый нажимает'],
 orbit:['Вы произносите слог','Ребёнок повторяет','Вы нажимаете «Летим!»'],
 fire:['Покажите короткий звук','Дождитесь ответа','Один звук зажигает один огонёк'],
 train:['Скажите конец слова','Ребёнок повторяет','Добавьте вагон и скажите всё вместе']
};
function demoArt(key){
 const im=(f,cls)=>'<img draggable="false" alt="" class="'+cls+'" src="assets/'+f+'">';
 if(key==='echo')return ['frog','turtleClosed'].map((name,i)=>'<div class="exIsle exIsle'+i+'">'+im('sprite_pike_leaf.png','exLeaf')+im('sprite_pike_'+name+'.webp','exPet')+'<b>'+(i?'БА':'ПА')+'</b></div>').join('')+im('sprite_pike_flower.webp','exFlower');
 if(key==='suitcase')return '<div class="sc60 exCase"><div class="scCase"><img class="scCaseOpen" src="assets/suitcase/travel-case-open.webp" alt=""><img class="scCaseClosed" src="assets/suitcase/travel-case-closed.webp" alt=""><div class="scGallery"></div></div></div>'+im('lib/food_cheese.webp','exCheese');
 if(key==='orbit')return im('lib/rocket.webp','exRocket')+im('sprite_mt_star.png','exStar')+'<b class="exSound">СА</b>';
 if(key==='post')return '<div class="exRabbit">'+im('sprite_rabbit.png','')+'<b>СА</b></div><b class="exSha">ША</b><div class="exMail"><i></i></div>';
 if(key==='fire')return '<div class="fire63 exBugs">'+SpeechGames.fire.bug(0)+SpeechGames.fire.bug(1)+'</div>';
 if(key==='train')return '<div class="exRail tr64"><div class="exCars"><b class="exCar">МА</b><b class="exCar">МА</b></div>'+im('an_train.png','exLoco')+'</div>'
}
function playScene(root,guide,action,api){
 const key=guide.key,x=document.createElement('div'),arr=stories[key],timers=new Set();
 let player=null,playing=false,disposed=false,sequence=0,raf=0,paused=false,phase=0;
 x.className='exStage ex-'+key;
 const demoBackground={echo:'echo.jpg',suitcase:'suitcase.jpg',post:'post.jpg',orbit:'orbit.jpg',train:'assets/train-meadow.webp'};
 x.style.backgroundImage=demoBackground[key]?'url('+demoBackground[key]+')':'none';
 const actor=(cls,a,b)=>'<div class="exActor '+cls+'"><img alt="" src="assets/'+a+'.webp"><img alt="" src="assets/'+b+'.webp"></div>';
 x.innerHTML='<div class="exScene">'+demoArt(key)+'</div>'+actor('exBoy','adjkids/adj_misha','adjkids/adj_misha_open')+actor('exBear','lib/bear_calm','lib/bear_open')+'<div class="exWords" aria-live="polite"></div><div class="exTools"></div>';
 root.append(x);
 const q=s=>x.querySelector(s),words=q('.exWords'),buttons=q('.exTools');
 const button=(act,txt,cls='')=>'<button class="'+cls+'" data-demo="'+act+'">'+txt+'</button>';
 function after(ms,f){
  let spent=0,then=performance.now(),id;
  function update(){timers.delete(id);if(disposed)return;const now=performance.now();if(!paused)spent+=now-then;then=now;
   if(spent>=ms){f();return}id=setTimeout(update,Math.min(70,ms-spent));timers.add(id)}
  id=setTimeout(update,Math.min(70,ms));timers.add(id)
 }
 function silent(){if(player){player.pause();player.onended=player.onerror=null;player=null}cancelAnimationFrame(raf);q('.exBoy').classList.remove('speaking','open');q('.exBear').classList.remove('speaking','open')}
 function reset(){paused=false;sequence++;timers.forEach(clearTimeout);timers.clear();silent();playing=false}
 function stop(){reset();disposed=true;x.remove()}
 function hop(i){
  const obj=q('.exIsle'+i);obj.animate([{translate:'0 0'},{translate:'0 -3.2cqw',offset:.41},{translate:'0 0'}],{duration:480,easing:'ease-out'});
  obj.querySelector('b').animate([{scale:1},{scale:1.28,background:'#ffda7c'},{scale:1}],550)
 }
 function beat(id){
  const scene=q('.exScene'),sound=api.fx;
  if(id==='bear_echo'){after(3130,()=>hop(0));after(3850,()=>hop(1))}
  if(id==='boy_echo'){hop(0);after(765,()=>hop(1))}
  if(id==='bear_flower'){scene.classList.add('exWin');sound('star')}
  if(id==='boy_suitcase')q('.exCheese').animate([{scale:1},{scale:1.2},{scale:1}],850);
  if(id==='bear_packed'){scene.classList.add('exWin','scClosing');sound('card');after(560,()=>scene.classList.add('scClosed'));after(620,()=>sound('drop'))}
  if(id==='boy_orbit')q('.exSound').animate([{scale:1},{scale:1.3},{scale:1}],610);
  if(id==='bear_launch'){scene.classList.add('exWin');sound('go');after(1200,()=>sound('star'))}
  if(id==='bear_post'){after(1220,()=>q('.exRabbit').animate([{scale:1},{scale:1.18},{scale:1}],900));after(3300,()=>q('.exSha').animate([{scale:1},{scale:1.25},{scale:1}],920))}
  if(id==='boy_short')q('.exSha').animate([{scale:1},{scale:1.27,background:'#ffc84f'},{scale:1}],1240)
  if(id==='bear_delivered'){scene.classList.add('exWin');sound('slide');after(850,()=>sound('drop'))}
  if(id==='bear_fire')after(2530,()=>q('.f63-fly').classList.add('lit'));
  if(id==='bear_fire2')q('.f63-fly').classList.remove('lit');
  if(id==='boy_fire'){q('.f63-fly').classList.add('lit');after(780,()=>q('.f63-fly:last-child').classList.add('lit'))}
  if(id==='bear_lights')sound('star');
  if(id==='boy_train')q('.exCar').animate([{scale:1},{scale:1.16},{scale:1}],630);
  if(id==='bear_wagon'){scene.classList.add('two');after(600,()=>sound('step'))}
  if(id==='bear_go'){scene.classList.add('exWin');sound('go')}
 }
 function line(i){
  if(disposed)return;
  phase=i;silent();let token=++sequence;
  if(i>=arr.length){
   playing=false;
   words.className='exWords';words.innerHTML='<small>Теперь ваша очередь</small>'+guide.cue;
   buttons.innerHTML=button('watch','Повторить пример')+button('play','Играть','exMain');return
  }
  const [id,text]=arr[i],boy=id.startsWith('boy'),speaker=q(boy?'.exBoy':'.exBear');
  words.className='exWords '+(boy?'exLeft':'exRight');words.innerHTML='<small>'+(boy?'Миша':'Мишка')+'</small>'+text;
  speaker.classList.add('speaking');
  const duration=Math.max(1500,Math.min(5200,text.length*75+500)),startTime=performance.now();
  let finished=false;
  const complete=()=>{if(finished||disposed||token!==sequence)return;finished=true;silent();
   if(pressLabels[id]){
    const label=pressLabels[id],mail=id==='boy_short';
    const note=mail?'Миша показывает на Мишку':id==='boy_fire'?'Без микрофона взрослый нажимает дважды':'После ответа взрослый нажимает';
    words.className='exWords exPress';
    words.innerHTML='<small>'+note+'</small><span class="exClick">'+label+'<i></i></span>';
    if(mail)q('.exBear').classList.add('exSelected');
    after(620,()=>api.fx('tap'));
    if(id==='boy_fire'){words.classList.add('exTwice');after(1270,()=>api.fx('tap'))}
    after(id==='boy_fire'?1960:1560,()=>{q('.exBear').classList.remove('exSelected');line(i+1)});
   }else after(Math.max(320,1300-(performance.now()-startTime)),()=>line(i+1))};
  const tick=()=>{if(finished||disposed||token!==sequence)return;
   const t=player?.currentTime||0;
   speaker.classList.toggle('open',!!player&&!player.paused&&t>.05&&window.SPEECH_LIPS[id]?.[Math.floor(t*20)]==='1'&&Math.floor(t*7.7)%2===0);
   raf=requestAnimationFrame(tick)
  };
  if(api.voice()&&!muted){
   player=new Audio('audio/guide/'+id+'.mp3?v=20261226c');
   player.onended=complete;
   player.onerror=()=>{if(token===sequence)after(duration,complete)};
   player.play().catch(()=>{if(token===sequence)after(duration,complete)});tick();
   after(Math.max(duration+3000,7200),complete)
  }else after(duration,complete);
  beat(id)
 }
 function watch(){
  reset();playing=true;q('.exScene').className='exScene';q('.exScene').innerHTML=demoArt(key);
  buttons.innerHTML=button('play','Пропустить пример');line(0)
 }
 function start(){
  words.innerHTML='<small>Как играть</small>'+guide.cue;
  buttons.innerHTML=button('watch','▶ Смотреть пример','exMain')+button('play','Сразу играть');
 }
 x.onclick=e=>{let b=e.target.closest('[data-demo]');if(!b)return;
  if(b.dataset.demo==='watch')watch();else action()};
 start();
 return {stop,watch,playing:()=>playing,mute:()=>{if(player){silent();const i=phase,token=++sequence;after(750,()=>{if(token===sequence)line(i+1)})}},pause:()=>{paused=true;x.classList.add('paused');if(player)player.pause()},resume:()=>{paused=false;x.classList.remove('paused');if(player&&api.voice()&&!muted)player.play().catch(()=>{})}};
}
