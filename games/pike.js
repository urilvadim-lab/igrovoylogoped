/* «Щука просыпается» — бит 0 игры про щуку (запуск речи). Подключается после games2.js.
   Сцена: глиняные спрайты, волна хвоста полосками, голосовые mp3 (audio/pike1..4.mp3),
   рот говорящей морды пульсирует в такт аудио. Общие функции lesson.html: micLevel(), startMic(). */
(function(){
"use strict";
var GREET=["Ой, спасибо, что ты меня разбудил!","Ну ты меня и разбудил!","Бульбуль! Я проснулась!","Что будем делать? Разомнём хвост?",
"Смотри! Цветок!","Говори: бум-бум-бум!","Я буду бить хвостом и поплыву к нему!","Ой, гирлянда запуталась на коряге.","Молодец!","Молодец! Переплыла корягу!","Ух ты, грот! Слушай эхо: о-о-о! Повторяй за мной!","Тяни длинный звук — поднимемся к лилии!","Ухуууу!","Сегодня у друзей праздник! Поможешь мне всё приготовить?","По щучьему велению — праздник начинается!","Он нам пригодится!","Говори: бум-бум-бум — я буду рвать цветы!","Ооооооо!","Смотри, кит. Погуди. Он подплывёт к нам.","Молодец! Кит с нами!","Тяни длинный звук. Я подплыву и соберу её.","Готово. Гирлянда у меня.","Ух ты. Пещера!","Слушай: ооооооо!","Сегодня у друзей праздник!","Поможешь мне всё приготовить?","И плыть к ним!","Ура! Спасибо, что меня разбудил!","У друзей скоро праздник — надо успеть всё подготовить!","Нам нужны цветы для праздника. Поможешь собрать?","Привет! Мы здесь! Мы тебя уже заждались!","Помоги нам станцевать! Говори: оп, оп, оп — и мы будем двигаться!","Ура! Все друзья здесь! Помоги нам украсить полянку — говори: оп, оп, оп!","Здравствуй, кит! Проводи меня к друзьям!","Ой, как хорошо мы поиграли. Спасибо тебе за помощь!","Ой, смотрите, что я здесь нашла. Я оставила здесь торт для праздника.","Ура! Ура! Дискотека!","Говори бум. И я буду плыть к ним.","Кажется, я слышу кита. Поплыли!","Ооооооо! Молодец! Помогаешь нам танцевать!","Малыш, давай дальше: бум, бум. Будем танцевать по очереди.","А теперь ты. Скажи: ооооо!","Ещё раз!"];
/* регистрация — тем же способом, что path.js/room.js: следующая свободная группа в NG */
var NG=window.NG, G=21+NG.groups.length;
NG.groups.push({name:"По щучьему велению"});
NG.titles.push("Запуск речи для малышей: по щучьему велению");
NG.aims.push("голос: любой звук ребёнка будит щуку — она говорит, радуется и плывёт дальше");
NG.plans.push([["Просыпаемся","Любой звук — щука открывает глаз"],["Говорим со щукой","Повторяем её звуки: «буль-буль»"],["Плывём дальше","Хвост оживает от голоса"]]);
NG.pics.push({kind:"pike",g:G,wide:true,title:"По щучьему велению",level:"Любой звук",thumb:"assets/sprite_pike_awake.png",alpha:true,
  info:{skill:"Голосовая активность и запуск речи: любой звук ребёнка — вокализация, слог или слово — оживляет героиню и ведёт сюжет. Короткие звуки «бум» — толчки хвостом к цветам; длинный плавный «а-а-а» — подъём над корягой: развиваем силу и длительность выдоха, слуховое внимание (эхо и ответы друзей), подражание и очерёдность «слушаю — звучу». Светящиеся края экрана подсказывают, когда ход малыша. Звук нигде не записывается: микрофон только измеряет громкость. Нет микрофона — есть запасные кнопки и касания.",
        say:"Взрослый включает микрофон (кнопка на экране), ждёт 2–3 секунды тишины для настройки и гудит вместе с малышом. Дальше щука сама ведёт игру: малыш будит её любым звуком, короткими «бум» помогает собрать цветы, длинным «а-а-а» — перелететь корягу, криком в пещеру зовёт друзей. Синенькие края экрана светятся, когда ход малыша звучать; погасли — слушаем. В конце — украшение полянки, танцы по очереди для каждого друга и общее пение. Игра получается даже с одним звуком."}});
var PK=window.PK={groups:[],titles:[],aims:[],plans:[],pics:[],st:null,raf:0,lastTS:0};
var pendingImages=[];
window.lessonWarmups.set(G,()=>{pendingImages.forEach(start=>start());return Object.values(IMG)});
function loadImg(src){ var im=new Image(); pendingImages.push(()=>{ im.src=src; }); return im; }
var IMG={
  bg:loadImg("img/new/bg_pike_world.jpg?v=12"),
  sleep:loadImg("assets/sprite_pike_sleep.webp"),
  awake:loadImg("assets/sprite_pike_awake.webp"),
  talk:loadImg("assets/sprite_pike_talk.webp"),
  flower:loadImg("assets/sprite_pike_flower.webp"),
  log:loadImg("assets/sprite_pike_log.webp"),
  arch:loadImg("assets/sprite_pike_arch.webp?v=2"),
  cavefront:loadImg("assets/sprite_pike_codexwall.webp?v=1"),
  whale:loadImg("assets/sprite_pike_whale.webp?v=2"),
  frog:loadImg("assets/sprite_pike_frog.webp?v=2"),
  turtle:loadImg("assets/sprite_pike_turtle.webp?v=3"),
  frogB:loadImg("assets/sprite_pike_frogB.webp?v=2"),
  clownB:loadImg("assets/sprite_pike_clownB.webp?v=2"),
  turtleB:loadImg("assets/sprite_pike_turtleB.webp?v=3"),
  whaleB:loadImg("assets/sprite_pike_whaleB.webp?v=2"),
  whaleOpen:loadImg("assets/sprite_pike_whaleOpen.webp"),
  frogOpen:loadImg("assets/sprite_pike_frogOpen.webp"),
  clownClosed:loadImg("assets/sprite_pike_clownClosed.webp"),
  turtleClosed:loadImg("assets/sprite_pike_turtleClosed.webp"),
  frogDance:loadImg("assets/sprite_pike_frogDance.webp"),
  clownDance:loadImg("assets/sprite_pike_clownDance.webp"),
  turtleDance:loadImg("assets/sprite_pike_turtleDance.webp"),
  party:loadImg("assets/sprite_pike_party.webp?v=2"),
  clown:loadImg("assets/sprite_pike_clown.webp?v=2"),
  cake:loadImg("assets/sprite_pike_cake.webp"),
  garland:loadImg("assets/sprite_pike_garland.webp"),
  leaf:loadImg("assets/sprite_pike_lily.png?v=1"),
  leafnew:loadImg("assets/sprite_pike_leafnew.webp")
};
var PIKE={w:565,cx:445,cy:365};
var SLICES=80, WAVE_K=4.4;
function rnd(s){ var x=Math.sin(s*127.1+311.7)*43758.5453; return x-Math.floor(x); }
function freshState(){
  var b=[];
  for(var i=0;i<24;i++)b.push({x:rnd(i*3)*1280,y:rnd(i*3+1)*720,r:2+rnd(i*3+2)*6,sp:9+rnd(i*5)*20,wob:rnd(i*7)*6.28});
  return {t:0,phase:0,swimPhase:0,awake:false,wakeT:-1,lvl:0,prevLvl:0,loudT:0,lastSound:-9,lastBlip:-9,hop:0,
    line:0,lineT:0,leafFlip:0,wSleep:1,wAwake:0,wTalk:0,ampCur:6,camX:0,nextBlink:3,blinkT:0,speakUntil:0,
    bubbles:b,sparks:[],zzz:[],zzzAcc:0,lastSpeak:-99,nextLineAt:0,spoken0:false,
    beat:0,pushes:0,ampBoost:0,lastPush:-9,leaf:null,gateOpen:0,flowerX:1120,liftCur:0,dashX:0,fishX:445,autoSwim:false,fishVel:0,ripples:[],flowerBoost:0,rewardT:0,endPraised:false,echoes:0,autoSwim2:false,friendA:[0,0,0],whaleX:4550,whaleNear:false};
}
function sliceSource(img){
  // уменьшенный спрайт на холсте с прозрачными полями по краям — для нахлёста без швов
  if(img._sc)return img._sc;
  var c=document.createElement("canvas");
  c.width=PIKE.w+40; c.height=Math.round(PIKE.w*img.naturalHeight/img.naturalWidth);
  var g=c.getContext("2d"); g.imageSmoothingEnabled=true;
  g.drawImage(img,20,0,PIKE.w,c.height);
  img._sc=c; return c;
}
function waveY(S,u,amp){ return Math.sin(S.phase-u*WAVE_K)*amp*Math.pow(u,1.25); }
function setStatus(t){ var e=document.getElementById("pkStatus")||document.getElementById("blowStatus"); if(e)e.textContent=t; }

/* ---------- речь щуки: mp3, рот пульсирует в такт ---------- */
function playSfx(file,vol){
  // настоящие записанные звуки из библиотеки сайта (Mixkit и др.), без синтезатора
  try{ var a=new Audio(file); a.volume=(vol||0.8)*0.7; a.play().catch(function(){}); }catch(e){} // все библиотечные звуки (фанфары/награды/поп) на 30% тише: не выбивают из игры
}
function lineEnded(i){
  var S=PK.st; if(!S)return;
  S.speakUntil=0; S.lastLineEndedAt=S.t; S.chainArmed=false;
  if(i===0){ setTimeout(function(){ if(PK.st&&PK.st.line===0)speak(29); },150); }
  else if(i===27&&S.beat===0){ setTimeout(function(){ if(PK.st&&PK.st.line===27)speak(28); },250); }
  else if(i===28&&S.beat===0){ setTimeout(function(){ if(PK.st&&PK.st.line===28)speak(29); },300); }
  else if(i===37){ setTimeout(function(){ if(PK.st&&PK.st.line===37)startBeat1(); },200); }
  else if(i===29&&S.beat===0){ setTimeout(function(){ if(PK.st&&PK.st.line===29)speak(37); },200); }
  else if(i===38){ startBeat5(); }
  else if(i===39){ setTimeout(function(){ if(PK.st&&PK.st.line===39)speak(40); },200); }
  else if(i===36){ playVoice("audio/friends/whale3.mp3","whale",function(){ if(PK.st&&PK.st.beat===11)PK.st.discoStep=1; }); } // после «Ура! Дискотека!» — кит «Теперь танцуем! Говори: бум!», потом слушание
  else if(i===40){ S.instrDone=true; }
  else if(i===8&&(S.beat===9||S.beat===10)){ setTimeout(function(){ if(PK.st&&PK.st.line===8)speak(14); },900); }
  else if(i===7){ setTimeout(function(){ if(PK.st&&PK.st.line===7)speak(20); },200); }
  else if(i===4){ /* «Смотри! Цветок!» — дальше сразу игра, инструкция про бум уже была в начале */ }
  else if(i===15){ setTimeout(function(){ if(PK.st&&PK.st.line===15)speak(16); },300); }
  else if(i===16){ setTimeout(function(){ if(PK.st&&PK.st.line===16)speak(26); },300); }
  else if(i===21){ setTimeout(function(){ if(PK.st&&PK.st.line===21)speak(9); },300); } // «Готово» только после сборки -> похвала
  else if(i===22){ setTimeout(function(){ if(PK.st&&PK.st.line===22)speak(23); },300); }
  else if(i===23){ setTimeout(function(){ if(PK.st&&PK.st.line===23)speak(41); },250); } // «Слушай: ооооо!» -> «А теперь ты. Скажи: ооооо!»
  else if(i===17&&S.beat===4){
    if((S.echoes||0)>=3){
      // последнее эхо щуки закончилось — ТЕПЕРЬ отвечает кит, и только после него щука: «Кажется, я слышу кита»
      playVoice("audio/friends/whale9.mp3","whale",function(){ setTimeout(function(){ if(PK.st&&PK.st.beat===4)speak(38); },200); });
    } else {
      setTimeout(function(){ if(PK.st&&PK.st.line===17&&(PK.st.echoes||0)<3)speak(42); },250); // эхо прозвучало -> «Ещё раз!» (пока криков < 3)
    }
  }
  else if(i===30){ setTimeout(function(){ if(PK.st&&PK.st.line===30)speak(18); },300); }
  else if(i===31&&S.beat===10){ S.danceReady=true; setStatus("Танцуем! Каждый твой «оп» — прыжок друзей и салют!"); }
}
var pkAC=null;
var bufCache={}, bufLoading={};
function ensureBuf(i,cb){
  if(bufCache[i]){ cb(bufCache[i]); return; }
  if(bufLoading[i]){ bufLoading[i].push(cb); return; }
  bufLoading[i]=[cb];
  fetch("audio/pike"+(i+1)+".mp3?v=17").then(function(r){ if(!r.ok)throw new Error(r.status); return r.arrayBuffer(); }).then(function(ab){
    if(!pkAC)throw new Error("no ac");
    return pkAC.decodeAudioData(ab);
  }).then(function(buf){
    bufCache[i]=buf;
    var cbs=bufLoading[i]||[]; delete bufLoading[i];
    cbs.forEach(function(c){ try{ c(buf); }catch(e){} });
  }).catch(function(){
    var cbs=bufLoading[i]||[]; delete bufLoading[i];
    cbs.forEach(function(c){ try{ c(null); }catch(e){} });
  });
}
function speak(i){
  // Речь идёт из WebAudio-буферов (декодируются по первому клику): цепочка play() без
  // ограничений автоплея HTMLAudio — события ended нод надёжны, фраза не может зависнуть.
  var S=PK.st; if(!S||!GREET[i])return;
  S.line=i; S.lastSpeak=S.t;
  S.speakSeq=(S.speakSeq||0)+1;
  var mySeq=S.speakSeq;
  if(S.srcNode){ try{ S.srcNode.onended=null; S.srcNode.stop(); }catch(e){} S.srcNode=null; }
  S.speakUntil=S.t+Math.max(1.8,GREET[i].length*0.11);
  S.chainArmed=true;
  // гарантированный переход по РЕАЛЬНОМУ таймеру: даже если аудио заблокировано/подвисло,
  // цепочка фраз не встанет (дубль от onended отсекается флагом chainArmed)
  if(S.chainTimer)clearTimeout(S.chainTimer);
  S.chainTimer=setTimeout(function(){ if(S.speakSeq===mySeq&&S.chainArmed)lineEnded(i); },Math.max(1400,(S.speakUntil-S.t)*1000)+150);
  ensureBuf(i,function(buf){
    if(!PK.st||PK.st.speakSeq!==mySeq)return;
    if(buf&&pkAC){
      try{
        if(pkAC.state==="suspended")pkAC.resume();
        var src=pkAC.createBufferSource(); src.buffer=buf;
        var g=pkAC.createGain(); g.gain.value=(i===8||i===9||i===19)?0.66:0.95; // похвалы «Молодец!» на 30% тише остальных реплик
        src.connect(g); g.connect(pkAC.destination);
        S.speakUntil=Math.max(S.speakUntil,S.t+buf.duration+0.2);
        if(S.chainTimer)clearTimeout(S.chainTimer);
        S.chainTimer=setTimeout(function(){ if(S.speakSeq===mySeq&&S.chainArmed)lineEnded(i); },(buf.duration+0.35)*1000);
        src.onended=function(){ if(S.speakSeq===mySeq){ S.srcNode=null; if(S.chainArmed)lineEnded(i); } };
        S.srcNode=src;
        src.start();
        return;
      }catch(e){}
    }
    // буфер не готов: цепочка идёт по таймеру длительности реплики (субтитры и рот — как обычно)
    setTimeout(function(){ if(S.speakSeq===mySeq&&S.chainArmed)lineEnded(i); },Math.max(1200,(S.speakUntil-S.t)*1000));
  });
}
function fallbackSpeak(text,done){
  try{
    var u=new SpeechSynthesisUtterance(text); u.lang="ru-RU"; u.rate=0.85; u.pitch=1.3;
    var vs=speechSynthesis.getVoices();
    var v=vs.filter(function(x){return /ru[-_]/i.test(x.lang);})[0];
    if(v)u.voice=v;
    var fired=false;
    var finish=function(){ if(!fired){ fired=true; if(done)done(); } };
    u.onend=finish; u.onerror=finish;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    setTimeout(finish,Math.max(1800,text.length*90));
  }catch(e){ if(done)done(); }
}

/* ---------- биты сюжета ---------- */
function startBeat1(){
  var S=PK.st; if(!S||S.beat!==0)return;
  S.beat=1; S.pushes=0; S.flowerX=1120; S.beat1At=S.t;
  setStatus("Смотрите, цветок справа! Короткие звуки «бум-бум-бум» — щука рывками плывёт к нему. Рывков: 0 из 5.");
  speak(4);
}
function startReward(){
  // награда у цветка: вспышка, цветок раскрылся больше, перезвон и «Молодец!»
  var S=PK.st; if(!S||S.beat!==1)return;
  S.beat=15; S.rewardT=0; S.flowerBoost=1;
  var fx=1180-S.camX;
  spawnBurst(S,fx,296,26,190);
  spawnBurst(S,S.fishX-S.camX+250,PIKE.cy-20,18,150);
  for(var i=0;i<10;i++)spawnBubble(S,fx+(Math.random()-0.5)*130,330+Math.random()*40,4+Math.random()*4);
  playSfx("audio/ui/bigwin.mp3",0.9); // настоящие фанфары из библиотеки сайта
  setStatus("Молодец! Доплала до цветка!");
  setTimeout(function(){
    if(!PK.st)return;
    spawnBurst(PK.st,1180-PK.st.camX,296,22,170);
    for(var i2=0;i2<8;i2++)spawnBubble(PK.st,1180-PK.st.camX+(Math.random()-0.5)*140,330+Math.random()*40,4+Math.random()*4);
    playSfx("audio/ui/star.mp3",0.8);
  },420);
  setTimeout(function(){
    if(!PK.st)return;
    spawnBurst(PK.st,PK.st.fishX-PK.st.camX+200,PIKE.cy-60,24,180);
    spawnBurst(PK.st,1180-PK.st.camX,296,18,150);
    playSfx("audio/ui/ok.mp3",0.8);
  },850);
  speak(8);
}
function startBeat2(){
  var S=PK.st; if(!S)return;
  S.beat=2; S.autoSwim=true; S.wheeeDone=false;
  setStatus("Цветок нашёлся! Щука сама плывёт дальше — к коряге, украсит её гирляндой из собранных цветов.");
  setTimeout(function(){ if(PK.st&&PK.st.beat===2)speak(7); },600);
}
function startBeat4(){
  var S=PK.st; if(!S||S.beat!==3)return;
  S.beat=4; S.autoSwim2=true; S.echoes=0;
  setStatus("Плывём в пещеру — звать друзей с той стороны!");
  speak(22);
}
function startBeat5(){
  var S=PK.st; if(!S)return;
  S.beat=5;
  setStatus("Эхо помогло! Плывём через грот к выходу!");
  setTimeout(function(){ if(PK.st&&PK.st.beat===5)speak(8); },600);
}
function drawLily(ctx,S){
  // большая лилия у грота (мир x=3520): цель подъёма в бите 5, вокруг неё стрекоза в финале
  var fx=3520-S.camX, fy=285+Math.sin(S.t*1.1)*4;
  if(fx<-320||fx>1600)return;
  ctx.save();
  ctx.strokeStyle="#5d8f43"; ctx.lineWidth=10; ctx.lineCap="round";
  ctx.beginPath(); ctx.moveTo(fx+24,705);
  ctx.quadraticCurveTo(fx-6,520,fx-4,fy+78); ctx.stroke();
  var img=IMG.flower;
  if(img.complete&&img.naturalWidth){
    var wdt=310*(1+(S.flowerBoost||0)*0.15), hgt=wdt*img.naturalHeight/img.naturalWidth;
    ctx.translate(fx,fy); ctx.rotate(Math.sin(S.t*0.7)*0.04);
    ctx.drawImage(img,-wdt/2,-hgt/2,wdt,hgt);
    ctx.setTransform(1,0,0,1,0,0);
  }
  if(S.beat>=6){
    var a=S.t*1.25, dx=fx+Math.cos(a)*165, dy=fy-84+Math.sin(a)*48;
    var tang=Math.atan2(Math.cos(a)*48,-Math.sin(a)*165);
    ctx.save(); ctx.translate(dx,dy); ctx.rotate(tang);
    ctx.fillStyle="rgba(230,250,255,0.75)";
    var flap=Math.sin(S.t*36)*0.5;
    ctx.beginPath(); ctx.ellipse(-4,-13,26,8,-0.5-flap,0,6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-4,13,26,8,0.5+flap,0,6.29); ctx.fill();
    ctx.fillStyle="#14524e";
    ctx.beginPath(); ctx.ellipse(4,0,17,5.5,0,0,6.29); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function drawFlower(ctx,S){
  // пять цветов в МИРЕ (x=980..1260): каждый рывок срывает один цветок для гирлянды
  var img=IMG.flower;
  for(var i=0;i<5;i++){
    if(i<S.pushes)continue; // уже сорван — уехал в гирлянду
    var fx=980+i*70-S.camX, fy=298+Math.sin(S.t*1.2+i*1.3)*4;
    if(fx<-180||fx>1460)continue;
    ctx.save();
    ctx.strokeStyle="#5d8f43"; ctx.lineWidth=8; ctx.lineCap="round";
    ctx.beginPath(); ctx.moveTo(fx+14,705);
    ctx.quadraticCurveTo(fx-6,520,fx-3,fy+44); ctx.stroke();
    if(img.complete&&img.naturalWidth){
      var wdt=150, hgt=wdt*img.naturalHeight/img.naturalWidth;
      ctx.translate(fx,fy); ctx.rotate(Math.sin(S.t*0.8+i)*0.05);
      ctx.drawImage(img,-wdt/2,-hgt/2,wdt,hgt);
    }
    ctx.restore();
  }
}
function drawWhale(ctx,S){
  // кит-остров: покой на полянке — только поза А; поза Б — акценты по событиям (S.acc.whale)
  // и чередование только в пути (бит < 9). В пути (бит 8) смотрит ПО ХОДУ, на празднике — к щуке.
  var imgA=IMG.whale, imgB=IMG.whaleB;
  if(!imgA.complete||!imgA.naturalWidth)return;
  var frozenWhale=(S.voiceSpeaking&&S.voiceWho==="whale")||(S.beat>=9&&S.beat<=14&&S.beat!==11&&S.beat!==13&&S.beat!==14);
  var x=(S.whaleX||4550)-S.camX, y=frozenWhale?295:295+Math.sin(S.t*0.9)*9;
  if(!S.whaleScale)S.whaleScale=1;
  var wTarget=(S.beat===13&&S.activeHero&&S.activeHero!=="whale")?0.78:1;
  S.whaleScale+=(wTarget-S.whaleScale)*Math.min(1,(S.dtLast||0.016)*3);
  var wdt=500*S.whaleScale, hgt=wdt*imgA.naturalHeight/imgA.naturalWidth;
  if(x+wdt/2<-80||x-wdt/2>1360)return;
  if(!S.hsPos)S.hsPos={};
  S.hsPos.whale={x:x,y:y};
  var accOn=S.acc&&S.t<(S.acc.whale||0);
  var speakingWhale=S.voiceSpeaking&&S.voiceWho==="whale";
  // ПОКА КИТ ГОВОРИТ — только обычная поза с открывающимся ртом, хвост вверх запрещён
  var useB=!speakingWhale&&(accOn||(S.beat<9&&((S.t*0.45)%2>=1)))&&imgB.complete&&imgB.naturalWidth;
  var img=useB?imgB:imgA;
  var mirror=S.beat===8;
  ctx.save(); ctx.translate(x,y);
  if(mirror)ctx.scale(-1,1);
  ctx.rotate(frozenWhale?0:Math.sin(S.t*0.7)*0.03+(S.beat===11&&S.activeHero==="whale"?Math.sin(S.t*5)*0.10:0));
  // речь кита: смена кадра открытый/закрытый рот (настоящие спрайты, без оверлеев)
  if(speakingWhale&&IMG.whaleOpen.complete&&IMG.whaleOpen.naturalWidth)
    img=Math.sin(S.t*10)>0?IMG.whaleOpen:IMG.whale;
  ctx.drawImage(img,-wdt/2,-hgt/2,wdt,hgt);
  ctx.restore();
}
function drawCaveFront(ctx,S){
  // Передний слой — ТОЛЬКО стена между двумя проёмами (без арки сверху), вырезана из ТОГО ЖЕ фона.
  // Щука плывёт МЕЖДУ фоном и этой стеной: у проёмов видна, за стеной скрыта, дальше снова видна.
  var img=IMG.cavefront; if(!img.complete||!img.naturalWidth)return;
  var sx=S.camX-2080;
  if(sx+1280<0||sx>3040)return;
  ctx.save();
  if(S.fishX>2620&&S.fishX<3980){
    ctx.fillStyle="rgba(8,42,52,0.18)";
    ctx.beginPath(); ctx.ellipse(3070-S.camX,365,330,210,0,0,6.29); ctx.fill();
  }
  var sw=Math.min(1280,3040-Math.max(0,sx));
  if(sw>0)ctx.drawImage(img,Math.max(0,sx),0,sw,720,Math.max(0,-sx),0,sw,720);
  ctx.restore();
}
function drawFriends(ctx,S,cx,cy){
  // Друзья ждут ТОЛЬКО на полянке (мир): у пещеры их нет. Покой на полянке — поза А;
  // поза Б — только акценты по событиям (S.acc) и прыжки лягушки (S.frogJumps).
  // Холсты пар одинаковые — центр тела не скачет при смене кадра.
  var defs=[[IMG.frog,IMG.frogB,5120,470,150,"frog"],[IMG.clown,IMG.clownB,5750,245,175,"clown"],[IMG.turtle,IMG.turtleB,6085,545,230,"turtle"]];
  var rotAmp=[0.04,0.09,0.12], swimF=[1.1,5.2,2.3];
  var mouths=[[0.065,0.41,0.95],[0.05,0.665,1.25],[0.085,0.365,1.1]]; // измерены по сетке на спрайтах
  if(!S.hsPos)S.hsPos={};
  if(!S.heroScale)S.heroScale=[1,1,1];
  var names=["frog","clown","turtle"];
  for(var i=0;i<3;i++){
    var imgA=defs[i][0], imgB=defs[i][1], who=defs[i][5];
    if(!imgA.complete||!imgA.naturalWidth)continue;
    var jumping=false, jumpLift=0, squash=1;
    if(i===0&&S.frogJumps){
      for(var ji=0;ji<S.frogJumps.length;ji++){
        var jp=(S.t-S.frogJumps[ji])/0.5;
        if(jp>=0&&jp<=1){ jumping=true; jumpLift=Math.sin(jp*Math.PI)*52; if(jp>0.74)squash=1-0.14*Math.sin((jp-0.74)/0.26*Math.PI); break; }
      }
    }
    var accOn=S.acc&&S.t<(S.acc[who]||0);
    var useB=false;
    if(i===0)useB=jumping;
    else if(i===1)useB=accOn||(S.beat<9&&((S.t*1.6)%2>=1));
    else useB=accOn;
    if(useB&&!(imgB.complete&&imgB.naturalWidth))useB=false;
    // танцевальная поза: активный в танце (бит 11) и ВСЕ в финале (бит 14)
    var dancePose=(S.beat===14)||S.beat===11||(S.beat===13&&S.activeHero===who);
    var danceImg=null;
    if(dancePose){
      var dm2=(who==="frog"?IMG.frogDance:(who==="clown"?IMG.clownDance:IMG.turtleDance));
      if(dm2&&dm2.complete&&dm2.naturalWidth)danceImg=dm2;
    }
    // черепаха в прятках до выхода: только лист и глаза
    if(i===2&&S.beat>=8&&!S.turtleOut){
      var hx=defs[i][2]-S.camX, hy=defs[i][3]-6+Math.sin(S.t*1.1+2)*3;
      if(hx<-260||hx>1540)continue;
      S.hsPos.turtle={x:hx,y:hy};
      ctx.save(); ctx.translate(hx,hy); ctx.rotate(Math.sin(S.t*0.9)*0.05);
      var leaf=(IMG.leafnew&&IMG.leafnew.complete&&IMG.leafnew.naturalWidth)?IMG.leafnew:IMG.leaf;
      if(leaf.complete&&leaf.naturalWidth){
        ctx.drawImage(leaf,-145,-62,290,121);
      } else {
        ctx.fillStyle="#5da244"; ctx.beginPath(); ctx.ellipse(0,0,110,85,0,0,6.29); ctx.fill();
      }
      ctx.fillStyle="#14343a";
      ctx.beginPath(); ctx.arc(-16,-34,7,0,6.29); ctx.arc(20,-38,7,0,6.29); ctx.fill();
      ctx.restore();
      continue;
    }
    var x=defs[i][2]-S.camX, y=defs[i][3]+Math.sin(S.t*1.1+i)*3-jumpLift;
    if((S.beat===11||S.beat===13)&&S.activeHero===who)y-=Math.abs(Math.sin((S.danceT||0)*Math.PI))*38; // большой прыжок танцующего
    if(S.beat===13&&S.activeHero===who)x+=(640-x)*0.95; // соло — в самом центре экрана, вплотную к нему
    if(S.beat===13&&S.activeHero&&S.activeHero!==who){
      x+=((x<640)?-1:1)*110; // остальные расходятся от центра и смотрят
      y+=26;
      y-=Math.abs(Math.sin(S.t*3+i*1.9))*9; // покачивание наблюдателей в ритм
    }
    else if(S.beat===11)y-=Math.abs(Math.sin(S.t*6+i*1.7))*14; // остальные подтанцовывают в ритм
    if(S.beat===14)y-=Math.abs(Math.sin(S.t*5+i*1.9))*16; // финал: все в танце
    if(x<-260||x>1540)continue;
    S.hsPos[who]={x:x,y:y};
    // активный герой чуть крупнее (плавно за ~180мс), остальные в задании приглушены
    var hTarget=((S.activeHero===who)||(S.voiceSpeaking&&S.voiceWho===who))?1.22:((S.beat===13&&S.activeHero)?0.78:1); // на соло остальные отступили и уменьшились
    S.heroScale[i]+= (hTarget-S.heroScale[i])*Math.min(1,(S.dtLast||0.016)*9);
    var dimmed=1; // все персонажи всегда полностью непрозрачные
    var sc=(1+Math.sin(S.t*swimF[i]+i*2)*0.015)*S.heroScale[i];
    var wdt=defs[i][4]*sc, hgt=wdt*imgA.naturalHeight/imgA.naturalWidth;
    if((i===0||i===2)&&S.beat>=9&&S.beat<=14){
      // собственный камень у лягушки (слева) и черепахи (справа, под китом) — точка опоры
      var srx=i===0?78:98;
      ctx.save();
      ctx.fillStyle="#5f7f99";
      ctx.beginPath(); ctx.ellipse(x,y+hgt/2+2,srx,32,0,0,6.29); ctx.fill();
      ctx.fillStyle="#7fa3bd";
      ctx.beginPath(); ctx.ellipse(x-30,y+hgt/2-8,50,24,0,0,6.29); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x+38,y+hgt/2-4,42,20,0,0,6.29); ctx.fill();
      ctx.fillStyle="#a8c6da";
      ctx.beginPath(); ctx.ellipse(x-16,y+hgt/2-18,28,10,0,0,6.29); ctx.fill();
      ctx.strokeStyle="rgba(70,100,125,0.55)"; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.ellipse(x,y+hgt/2+2,srx,32,0,0,6.29); ctx.stroke();
      ctx.restore();
    }
    if(S.voiceSpeaking&&S.voiceWho===who){
      ctx.save(); ctx.globalAlpha=0.35+0.12*Math.sin(S.t*6);
      ctx.drawImage(glowSprite("#ffe9a8"),x-wdt*0.95,y-hgt*0.85,wdt*1.9,hgt*1.7);
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha=dimmed;
    ctx.translate(x,y+(i===0?hgt/2*(1-squash):0));
    if(i===0)ctx.scale(-1,squash); // лягушка всегда зеркально: смотрит на щуку/центр, и в танце тоже
    ctx.rotate(Math.sin(S.t*swimF[i]*0.7+i*1.7)*rotAmp[i]*(S.beat>=9&&S.activeHero&&S.activeHero!==who?0.3:1)
      +(S.beat===11&&S.activeHero===who?Math.sin(S.t*7)*0.18:0));
    // речь: смена настоящих кадров открытый/закрытый рот (без оверлеев)
    var drawImg=useB?imgB:imgA;
    var danceActive=false;
    if(danceImg){ drawImg=danceImg; danceActive=true; }
    if(!danceActive&&S.voiceSpeaking&&S.voiceWho===who){ // речь важнее акцентной позы: рот открывается всегда, когда говорит
      var openPh=Math.sin(S.t*10)>0;
      if(who==="frog"&&IMG.frogOpen.complete&&IMG.frogOpen.naturalWidth)drawImg=openPh?IMG.frogOpen:IMG.frog;
      else if(who==="clown"&&IMG.clownClosed.complete&&IMG.clownClosed.naturalWidth)drawImg=openPh?IMG.clown:IMG.clownClosed;
      else if(who==="turtle"&&IMG.turtleClosed.complete&&IMG.turtleClosed.naturalWidth)drawImg=openPh?IMG.turtle:IMG.turtleClosed;
    }
    var dwf=danceActive?(who==="clown"?2.0:(who==="turtle"?1.9:1.15)):1; // узкие танцевальные позы — крупнее в кадре
    ctx.drawImage(drawImg,-wdt*dwf/2,-hgt*dwf/2,wdt*dwf,hgt*dwf);
    ctx.restore();
    // черепаха выходит из-под листа плавно: лист сдвигается влево и растворяется за 0,5с поверх уже видимой черепахи
    if(i===2&&S.turtleOut&&S.turtleOutT&&(S.t-S.turtleOutT)<0.5){
      var rp=(S.t-S.turtleOutT)/0.5;
      var leaf2=(IMG.leafnew&&IMG.leafnew.complete&&IMG.leafnew.naturalWidth)?IMG.leafnew:IMG.leaf;
      if(leaf2.complete&&leaf2.naturalWidth){
        ctx.save(); ctx.globalAlpha=1-rp; ctx.translate(x-rp*230,y-6); ctx.rotate(-0.12*rp);
        ctx.drawImage(leaf2,-145,-62,290,121);
        ctx.restore();
      }
    }
  }
}
var glowCache={};
function glowSprite(color){
  if(glowCache[color])return glowCache[color];
  var c=document.createElement("canvas"); c.width=c.height=96;
  var g=c.getContext("2d");
  var gr=g.createRadialGradient(48,48,2,48,48,48);
  gr.addColorStop(0,color); gr.addColorStop(0.35,color+"99"); gr.addColorStop(1,color+"00");
  g.fillStyle=gr; g.fillRect(0,0,96,96);
  glowCache[color]=c; return c;
}
function drawPartyGarland(ctx,S){
  // гирлянда по сегментам: лягушка (0–4), клоун-пузыри (5–9), черепаха-цветы (10–14).
  // С бита танцев — полная. Пульс свечения квантован ~9 раз/сек (не каждый кадр).
  var full=S.beat>=11;
  var lf=full?5:Math.round(((S.frogN||0)/3)*5);
  var lc=full?5:Math.round(((S.clownFill||0))*5);
  var lt=full?5:Math.round(((S.turtleN||0)/3)*5);
  var litCount=[lf,lc,lt];
  var flash=(S.garlandFlash&&S.t<S.garlandFlash)?2.2:1;
  var pulse=(0.82+0.18*Math.sin(Math.floor(S.t*9)*1.7))*flash;
  ctx.save(); ctx.lineWidth=4; ctx.strokeStyle="rgba(90,60,30,0.75)";
  ctx.beginPath(); ctx.moveTo(60,44); ctx.quadraticCurveTo(640,150,1220,44); ctx.stroke();
  var cols=["#ffd23f","#ff8fab","#7ed957","#5aa9ff","#ffb35a"];
  for(var i=0;i<=14;i++){
    var seg=i<5?0:(i<10?1:2);
    var idxInSeg=i-seg*5;
    var lit=idxInSeg<litCount[seg];
    var bp=garlandBulb(i);
    // формы по сегментам: лягушка — фонарь-овал, клоун — кольцо-пузырь, черепаха — цветок
    ctx.save();
    var bcol=S.beat>=11?cols[(i+Math.floor(S.t*3))%5]:cols[i%5];
    if(lit){
      // ПЛАЗМА: большой аддитивный цветной ореол + белое горячее ядро + мерцание
      var fl=0.75+0.45*Math.sin(S.t*9+i*1.7);
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=Math.min(1,0.85*fl*pulse);
      ctx.drawImage(glowSprite(bcol),bp.x-78,bp.y+8-78,156,156);
      ctx.globalAlpha=Math.min(1,0.9*fl*pulse);
      ctx.drawImage(glowSprite("#ffffff"),bp.x-20,bp.y+8-20,40,40);
      ctx.globalCompositeOperation="source-over";
      ctx.globalAlpha=Math.min(1,pulse);
    } else ctx.globalAlpha=0.28;
    ctx.fillStyle=bcol; // светомузыка: цвета бегут в ритм
    ctx.strokeStyle=bcol;
    if(seg===0){
      ctx.beginPath(); ctx.ellipse(bp.x,bp.y+8,lit?11:5,lit?16:8,0,0,6.29); ctx.fill();
    } else if(seg===1){
      ctx.lineWidth=lit?4:3;
      ctx.beginPath(); ctx.arc(bp.x,bp.y+8,lit?13:6,0,6.29); ctx.stroke();
      if(lit){ ctx.globalAlpha*=0.7; ctx.beginPath(); ctx.arc(bp.x,bp.y+8,6,0,6.29); ctx.fill(); }
    } else {
      var pr=lit?6.5:3;
      for(var pi=0;pi<5;pi++){
        var pa=pi/5*6.283;
        ctx.beginPath(); ctx.arc(bp.x+Math.cos(pa)*(lit?10:5),bp.y+8+Math.sin(pa)*(lit?10:5),pr,0,6.29); ctx.fill();
      }
      ctx.fillStyle="#fff6d8";
      ctx.beginPath(); ctx.arc(bp.x,bp.y+8,lit?6:2.6,0,6.29); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
function drawPearlGlow(ctx,S){
  // свет жемчужины в глубине грота: виден издалека, ярче с каждым кругом эха
  var px=3300-S.camX, py=430;
  if(px<-220||px>1500)return;
  var base=S.beat>=4?0.30+S.echoes*0.22:0.16;
  var pulse=0.75+0.25*Math.sin(S.t*2.2);
  var r=70*(0.7+S.echoes*0.18)*pulse;
  var g=ctx.createRadialGradient(px,py,2,px,py,r);
  g.addColorStop(0,"rgba(255,240,170,"+(base+0.25)+")");
  g.addColorStop(0.35,"rgba(255,210,90,"+base+")");
  g.addColorStop(1,"rgba(255,210,90,0)");
  ctx.save(); ctx.fillStyle=g;
  ctx.beginPath(); ctx.arc(px,py,r,0,6.29); ctx.fill();
  ctx.fillStyle="rgba(255,248,210,"+Math.min(1,base+0.45)+")";
  ctx.beginPath(); ctx.arc(px,py,13,0,6.29); ctx.fill();
  ctx.restore();
}
function drawLog(ctx,S){
  // коряга в МИРЕ (центр x=2030): длинный звук поднимает щуку НАД ней
  var img=IMG.log; if(!img.complete||!img.naturalWidth)return;
  var x=2030-S.camX, y=508;
  var wdt=560, hgt=wdt*img.naturalHeight/img.naturalWidth;
  if(x+wdt/2<-60||x-wdt/2>1340)return;
  ctx.save(); ctx.translate(x,y);
  ctx.drawImage(img,-wdt/2,-hgt/2,wdt,hgt);
  // гирлянда ЗАПУТАНА на коряге (тускло, не светится): по мере пролёта лампочки гаснут с коряги — собрала её
  var gp=S.beat>=3?1:(S.beat===2?Math.max(0,Math.min(1,(S.fishX-1850)/250)):0);
  if(gp<1){
    var cols2=["#ffd23f","#ff8fab","#7ed957","#5aa9ff","#ffb35a"];
    ctx.save();
    ctx.lineWidth=4; ctx.strokeStyle="rgba(90,60,30,0.6)";
    ctx.beginPath(); ctx.moveTo(-230,-105);
    ctx.quadraticCurveTo(0,-35,230,-105); ctx.stroke();
    ctx.globalAlpha=0.55;
    for(var gi=0;gi<=10;gi++){
      var gt=gi/10;
      if(gt<gp)continue;
      var gx2=(1-gt)*(1-gt)*(-230)+gt*gt*230;
      var gy2=(1-gt)*(1-gt)*(-105)+2*(1-gt)*gt*(-35)+gt*gt*(-105);
      ctx.fillStyle=cols2[gi%5];
      ctx.beginPath(); ctx.arc(gx2,gy2+6,8,0,6.29); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}
function drawSeamReeds(ctx,S){
  // пучки камышей на стыках зон мира — прячут шов фоновых пластин
  ctx.save(); ctx.lineCap="round";
  var cols=["#4e7d38","#5d8f43","#6fae52"];
  [1040,2080].forEach(function(wx){
    var bx0=wx-S.camX;
    if(bx0<-170||bx0>1450)return;
    for(var i=0;i<6;i++){
      var bx=bx0-30+i*13, hh=250+((i*41)%90), sway=Math.sin(S.t*0.9+i*1.4+wx)*7;
      ctx.strokeStyle=cols[i%3]; ctx.lineWidth=7-(i%3);
      ctx.beginPath(); ctx.moveTo(bx,720);
      ctx.quadraticCurveTo(bx+sway*0.4,720-hh*0.55,bx+sway,720-hh);
      ctx.stroke();
    }
  });
  ctx.restore();
}

/* ---------- пробуждение ---------- */
PK.wake=function(){
  var S=PK.st; if(!S)return;
  if(S.awake){ S.hop=1; spawnBurst(S,PIKE.cx+250,PIKE.cy-30,12,120); setStatus("Щука уже проснулась и рада звуку!"); return; }
  S.awake=true; S.wakeT=0;
  try{ var bp=new Audio("audio/ui/pop.mp3"); bp.volume=0.49; bp.play().catch(function(){}); }catch(e){} // -30% к похвалам
  setStatus("Щука проснулась! Она потягивается и поворачивается к вам…");
};
function spawnBurst(S,x,y,n,spread){
  if(S.sparks.length>=100)return;
  for(var i=0;i<n;i++)S.sparks.push({x:x,y:y,vx:(Math.random()-0.5)*spread*2,vy:(Math.random()-0.7)*spread*1.4,life:1,r:2+Math.random()*4,gold:Math.random()<0.5});
}
function spawnBubble(S,x,y,r){ if(S.bubbles.length>=44)return; S.bubbles.push({x:x,y:y,r:r||4,sp:26+Math.random()*30,wob:Math.random()*6.28,burst:true}); }
/* ---------- голоса друзей (WebAudio-буферы, как у щуки) + рот-оверлей ---------- */
var friendCache={}, friendLoading={};
function ensureFriendBuf(file,cb){
  if(friendCache[file]){ cb(friendCache[file]); return; }
  if(friendLoading[file]){ friendLoading[file].push(cb); return; }
  friendLoading[file]=[cb];
  fetch(file+(file.indexOf("?")>=0?"":"?v=4")).then(function(r){ if(!r.ok)throw new Error(r.status); return r.arrayBuffer(); }).then(function(ab){
    if(!pkAC)throw new Error("no ac");
    return pkAC.decodeAudioData(ab);
  }).then(function(buf){
    friendCache[file]=buf;
    var cbs=friendLoading[file]||[]; delete friendLoading[file];
    cbs.forEach(function(c){ try{ c(buf); }catch(e){} });
  }).catch(function(){
    var cbs=friendLoading[file]||[]; delete friendLoading[file];
    cbs.forEach(function(c){ try{ c(null); }catch(e){} });
  });
}
function playVoice(file,who,done){
  var S=PK.st; if(!S){ if(done)done(); return; }
  var mySeq=(S.voiceSeq=(S.voiceSeq||0)+1);
  S.voiceWho=who; S.voiceSpeaking=false;
  var finished=false;
  function fin(){
    if(finished)return; finished=true;
    if(PK.st&&PK.st.voiceSeq===mySeq){ PK.st.voiceWho=null; PK.st.voiceSpeaking=false; }
    if(done&&PK.st&&PK.st.voiceSeq===mySeq)done();
  }
  ensureFriendBuf(file,function(buf){
    if(PK.st!==S||S.voiceSeq!==mySeq)return;
    if(!buf||!pkAC){ setTimeout(fin,650); return; }
    try{
      var src=pkAC.createBufferSource(); src.buffer=buf; src.connect(pkAC.destination);
      S.voiceSrc=src; S.voiceSpeaking=true;
      src.onended=function(){ fin(); };
      src.start();
      setTimeout(fin,(buf.duration+0.45)*1000);
    }catch(e){ setTimeout(fin,650); }
  });
  setTimeout(fin,9500); // абсолютная страховка: цепочка не встанет никогда
}
function garlandBulb(i){
  var t=i/14;
  return {x:(1-t)*(1-t)*60+2*(1-t)*t*640+t*t*1220, y:(1-t)*(1-t)*44+2*(1-t)*t*150+t*t*44};
}
function pikeReact(S,x,y){
  // реакция щуки на успех ребёнка: подпрыгивание + вспышка у головы
  S.hop=1; S.ampBoost=Math.max(S.ampBoost||0,0.7);
  spawnBurst(S,x||(S.fishX-S.camX+160),y||(PIKE.cy-70),10,130);
}
function accent(S,who,dur){ if(!S.acc)S.acc={}; S.acc[who]=S.t+(dur||1.2); }
/* ---------- задания финала: короткий звук, длинный звук, музыка, фолбэк-тап ---------- */
function boomNow(S){ return S.prevRaw<0.3&&S.rawLvl>=0.3&&S.t-S.lastPush>0.5; }
function tapNow(S,since){
  // засчитывается только касание НЕ РАНЬШЕ since (момент показа фолбэк-подсказки); старые касания сбрасываются
  if(!S.tapQueued)return false;
  var ok=(S.tapAt||0)>=(since||0);
  S.tapQueued=false;
  return ok;
}
function startLong(S){ S.longFill=0; S.longWait=0; S.longGap=0; S.holdArmed=false; S.longActive=true; }
function longTick(S,dt){
  // 1 = готово, 0 = ещё ждём. Полоса: звук > порога растит (dt/4), удержание героя после 5с — быстро (dt/1,2);
  // паузы <=0,3с не сбрасывают; на 8с успех только при заполнении >=30%.
  S.longWait+=dt;
  if(S.longWait>=3)S.holdArmed=true;
  var holding=S.ptrDown&&S.holdArmed;
  var sounding=S.rawLvl>=0.3;
  if(holding){ S.longFill=Math.min(1,S.longFill+dt/0.75); S.longGap=0; }
  else if(sounding){ S.longFill=Math.min(1,S.longFill+dt/2.4); S.longGap=0; } // на 40% короче: полоса за ~2,4с звука
  else { S.longGap+=dt; if(S.longGap>0.3)S.longFill=Math.max(0,S.longFill-dt*0.12); }
  if(S.longFill>=1)return 1;
  if(S.longWait>=4.8&&S.longFill>=0.3)return 1; // окно задачи сокращено на 40%
  return 0;
}
function musicPlay(S){
  if(!S.partyMusic){ S.partyMusic=new Audio("audio/ui/disco.mp3"); S.partyMusic.loop=true; }
  S.partyMusic.volume=0.68; // вся дискотека на 20% тише
  try{ S.partyMusic.play().catch(function(){}); }catch(e){}
}
function musicDuck(S){ // мелодия тихо продолжается на слушании танца (без паузы-тишины)
  if(!S.partyMusic){ S.partyMusic=new Audio("audio/ui/disco.mp3"); S.partyMusic.loop=true; }
  S.partyMusic.volume=0.4;
  try{ S.partyMusic.play().catch(function(){}); }catch(e){}
}
function musicPause(S){ if(S.partyMusic){ try{ S.partyMusic.pause(); }catch(e){} } }

/* ---------- отрисовка (как в пробе pike0, адаптировано под слайд) ---------- */
/* WebGL-меш рыбы: текстура тянется треугольной сеткой 28x8, вершины смещает CPU.
   Настоящая деформация без разрезания: швов нет физически, глина тянется непрерывно. */
var GLP={};
function glInit(cv){
  try{
    var gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true});
    if(!gl)return false;
    function sh(type,src){ var s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); return s; }
    var vs=sh(gl.VERTEX_SHADER,"attribute vec2 p;attribute vec2 uv;uniform vec2 res;varying vec2 vUv;void main(){vUv=uv;vec2 c=(p/res)*2.0-1.0;gl_Position=vec4(c.x,-c.y,0.0,1.0);}");
    var fs=sh(gl.FRAGMENT_SHADER,"precision mediump float;varying vec2 vUv;uniform sampler2D tex0;uniform sampler2D tex1;uniform sampler2D tex2;uniform float w0;uniform float w1;uniform float w2;void main(){vec4 c0=texture2D(tex0,vUv);vec4 c1=texture2D(tex1,vUv);vec4 c2=texture2D(tex2,vUv);vec4 m=c0*w0+c1*w1+c2*w2;gl_FragColor=vec4(m.rgb,clamp(m.a,0.0,1.0));}");
    var pr=gl.createProgram(); gl.attachShader(pr,vs); gl.attachShader(pr,fs); gl.linkProgram(pr); gl.useProgram(pr);
    var NX=28, NY=8, verts=(NX+1)*(NY+1);
    var pos=new Float32Array(verts*2), uv=new Float32Array(verts*2);
    for(var iy=0;iy<=NY;iy++)for(var ix=0;ix<=NX;ix++){
      var k=iy*(NX+1)+ix; uv[k*2]=ix/NX; uv[k*2+1]=1-iy/NY;
    }
    var idx=[];
    for(var y=0;y<NY;y++)for(var x=0;x<NX;x++){
      var a=y*(NX+1)+x, b=a+1, c=a+NX+1, d=c+1; idx.push(a,c,b,b,c,d);
    }
    var pb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,pb); gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);
    var ub=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,ub); gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);
    var ib=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
    var ap=gl.getAttribLocation(pr,"p"), au=gl.getAttribLocation(pr,"uv");
    gl.enableVertexAttribArray(ap); gl.bindBuffer(gl.ARRAY_BUFFER,pb); gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
    gl.enableVertexAttribArray(au); gl.bindBuffer(gl.ARRAY_BUFFER,ub); gl.vertexAttribPointer(au,2,gl.FLOAT,false,0,0);
    gl.uniform2f(gl.getUniformLocation(pr,"res"),1280,720);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    var dummy=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,dummy);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
    GLP={gl:gl,prog:pr,pos:pos,pb:pb,ib:ib,idxCount:idx.length,NX:NX,NY:NY,dummy:dummy,
      tLoc:[gl.getUniformLocation(pr,"tex0"),gl.getUniformLocation(pr,"tex1"),gl.getUniformLocation(pr,"tex2")],
      wLoc:[gl.getUniformLocation(pr,"w0"),gl.getUniformLocation(pr,"w1"),gl.getUniformLocation(pr,"w2")]};
    return true;
  }catch(e){ return false; }
}
function glTex(img){
  if(img._tex)return img._tex;
  var gl=GLP.gl, t=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  img._tex=t; return t;
}
function drawFishGL(S,cx,cy,amp,ctxTop){
  var partyOn=(S.beat>=9&&S.beat<=14&&IMG.party.complete&&IMG.party.naturalWidth); // праздничная поза — только на празднике (биты 9–14), в пути обычная щука с артикуляцией; бит 15 — награда в пути
  var awakeImg=partyOn?IMG.party:IMG.awake;
  var layers=[[IMG.sleep,S.wSleep],[awakeImg,S.wAwake],[partyOn?awakeImg:IMG.talk,S.wTalk]];
  if(!S.pikeScale)S.pikeScale=1;
  var pkTgt=(S.beat===13&&S.activeHero)?0.86:1; // на соло-танцах щука уходит влево и уменьшается: смотрит на выступающего
  S.pikeScale+=(pkTgt-S.pikeScale)*Math.min(1,(S.dtLast||0.016)*3);
  var gl=GLP.gl;
  if(!gl){ // запасной путь: целый спрайт на верхнем канвасе
    for(var f=0;f<3;f++){
      var im2=layers[f][0], al2=layers[f][1];
      if(al2<0.01||!im2.complete||!im2.naturalWidth)continue;
      var tw2=PIKE.w*S.pikeScale, th2=tw2*im2.naturalHeight/im2.naturalWidth;
      ctxTop.save(); ctxTop.globalAlpha=al2;
      ctxTop.translate(cx,cy); ctxTop.rotate(Math.sin(S.t*1.3)*0.03);
      ctxTop.drawImage(im2,-tw2/2,-th2/2,tw2,th2); ctxTop.restore();
    }
    return;
  }
  var NX=GLP.NX, NY=GLP.NY, pos=GLP.pos;
  var tw=PIKE.w*S.pikeScale;
  var ref=IMG.awake.naturalWidth?IMG.awake:IMG.sleep;
  var th=tw*(ref.naturalHeight/ref.naturalWidth);
  var awakeAmt=S.awake?1:0;
  var speaking=S.speakUntil>S.t?0.35:1; // во время речи голова спокойнее — лицо не «мажется»
  var nod=(Math.sin(S.t*0.8)*3*awakeAmt + Math.sin(S.t*0.45)*1.2)*speaking;
  for(var iy=0;iy<=NY;iy++){
    for(var ix=0;ix<=NX;ix++){
      var u=ix/NX, uh=1-u, k=(iy*(NX+1)+ix)*2;
      var dy=waveY(S,uh,amp);
      if(uh<0.35) dy -= nod*(1-uh/0.35);
      if(uh<0.35) dy += (0.35-uh)*Math.sin(S.t*0.55)*4*awakeAmt*speaking;
      pos[k]=cx-tw/2+u*tw;
      pos[k+1]=cy-th/2+(iy/NY)*th+dy;
    }
  }
  gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindBuffer(gl.ARRAY_BUFFER,GLP.pb);
  gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,GLP.ib);
  // смешивание морд внутри шейдера одним проходом: рыба всегда непрозрачная,
  // меняется только картинка (сон/бодрая/говорящая), без «стекла» на переходах
  var ws=[layers[0][1],layers[1][1],layers[2][1]];
  var wsum=ws[0]+ws[1]+ws[2]||1;
  for(var li=0;li<3;li++){
    var im=layers[li][0];
    gl.activeTexture(gl.TEXTURE0+li);
    gl.bindTexture(gl.TEXTURE_2D,(im.complete&&im.naturalWidth)?glTex(im):GLP.dummy);
    gl.uniform1i(GLP.tLoc[li],li);
    gl.uniform1f(GLP.wLoc[li],ws[li]/wsum);
  }
  gl.activeTexture(gl.TEXTURE0);
  gl.drawElements(gl.TRIANGLES,GLP.idxCount,gl.UNSIGNED_SHORT,0);
}
function drawLeaf(ctx,S){
  var img=IMG.leaf; if(!img.complete||!img.naturalWidth)return;
  var f=S.leafFlip, e=f<1?(1-Math.pow(1-f,3)):1;
  var x=410-215*e, y=338+215*e+Math.sin(S.t*1.1)*(1-e)*3;
  var rot=-0.06+0.65*e, wdt=400*(1-0.08*e), hgt=wdt*img.naturalHeight/img.naturalWidth;
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(1,1-0.04*e);
  ctx.drawImage(img,-wdt/2,-hgt/2,wdt,hgt);
  ctx.restore();
}
function drawBubbles(ctx,S,dt){
  var W=1280,H=720;
  ctx.save();
  for(var i=S.bubbles.length-1;i>=0;i--){
    var b=S.bubbles[i];
    b.y-=b.sp*dt; b.x+=Math.sin(S.t*2.2+b.wob)*0.35;
    if(b.vx){ b.x+=b.vx*dt; b.vx*=Math.pow(0.3,dt); }
    if(b.y<-16){ S.bubbles.splice(i,1); if(!b.burst||S.bubbles.length<28)S.bubbles.push({x:rnd(S.t*13+i)*W,y:H+12,r:2+rnd(i*7+S.t)*6,sp:9+rnd(i*5)*20,wob:rnd(i)*6.28}); continue; }
    ctx.strokeStyle="rgba(230,250,255,0.6)"; ctx.lineWidth=1.4;
    ctx.fillStyle="rgba(200,240,255,0.10)";
    ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle="rgba(255,255,255,0.7)";
    ctx.beginPath(); ctx.arc(b.x-b.r*0.3,b.y-b.r*0.3,Math.max(1,b.r*0.22),0,6.29); ctx.fill();
  }
  ctx.restore();
}
function drawSparks(ctx,S,dt){
  for(var i=S.sparks.length-1;i>=0;i--){
    var s=S.sparks[i]; s.life-=dt*0.8; if(s.life<=0){S.sparks.splice(i,1);continue;}
    s.x+=s.vx*dt; s.y+=s.vy*dt; s.vy-=14*dt;
    ctx.save(); ctx.globalAlpha=Math.max(0,s.life);
    ctx.fillStyle=s.gold?"#ffd94d":"#bff3ff";
    var r=s.r*(0.6+s.life*0.7);
    ctx.beginPath();
    for(var k=0;k<8;k++){ var a=k*Math.PI/4+S.t*2, rr2=k%2?r*0.35:r*1.7;
      var px=s.x+Math.cos(a)*rr2, py=s.y+Math.sin(a)*rr2; k?ctx.lineTo(px,py):ctx.moveTo(px,py); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
}
function drawRipples(ctx,S,dt){
  // расходящиеся кольца от удара хвостом
  for(var i=S.ripples.length-1;i>=0;i--){
    var r=S.ripples[i];
    r.r+=95*dt; r.life-=dt*1.5;
    if(r.life<=0){ S.ripples.splice(i,1); continue; }
    ctx.save(); ctx.globalAlpha=Math.max(0,r.life)*0.75;
    ctx.strokeStyle="#dff6ff"; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(r.x,r.y,r.r,r.r*0.42,0,0,6.29); ctx.stroke();
    ctx.globalAlpha*=0.55;
    ctx.beginPath(); ctx.ellipse(r.x,r.y,r.r*0.62,r.r*0.26,0,0,6.29); ctx.stroke();
    ctx.restore();
  }
}
function rr(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function drawSpeech(ctx,S,headX,headY){
  // субтитры живут только пока она говорит и всегда рядом с головой (хвостик — в рот)
  if(!S.awake||S.wakeT<1.1||S.t>S.speakUntil+0.4)return;
  var pop=S.wakeT<1.8? 1+Math.sin((S.wakeT-1.1)/0.7*Math.PI)*0.08 : 1;
  var txt=GREET[S.line];
  ctx.save();
  var fs=34;
  ctx.font="700 "+fs+"px 'Segoe UI',sans-serif";
  var tw=ctx.measureText(txt).width;
  if(tw>880){ fs=27; ctx.font="700 "+fs+"px 'Segoe UI',sans-serif"; tw=ctx.measureText(txt).width; }
  var bw=tw+52, bh=68, W=1280;
  var bx=Math.max(16,Math.min(headX-bw*0.45,W-bw-16));
  var by=Math.max(14,Math.min(430,(headY||300)-196));
  var tailX=Math.max(46,Math.min(bw-86,headX-bx));
  ctx.translate(bx+bw/2,by+bh/2); ctx.scale(pop,pop); ctx.translate(-bw/2,-bh/2);
  ctx.fillStyle="rgba(255,255,255,0.96)";
  rr(ctx,0,0,bw,bh,24); ctx.fill();
  ctx.beginPath(); ctx.moveTo(tailX-34,bh-4); ctx.lineTo(tailX,bh+30); ctx.lineTo(tailX+34,bh-4); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#14524e"; ctx.textAlign="center"; ctx.textBaseline="middle";
  ctx.fillText(txt,bw/2,bh/2+2);
  ctx.restore();
}
function drawZzz(ctx,S,dt){
  if(S.awake)return;
  S.zzzAcc+=dt;
  if(S.zzzAcc>0.8){ S.zzzAcc=0; S.zzz.push({x:705,y:302,life:1}); }
  ctx.save(); ctx.textAlign="center";
  for(var i=S.zzz.length-1;i>=0;i--){
    var z=S.zzz[i]; z.life-=dt*0.3; z.y-=22*dt; z.x+=Math.sin(S.t*2+i)*0.4;
    if(z.life<=0){S.zzz.splice(i,1);continue;}
    ctx.globalAlpha=z.life*0.85; ctx.fillStyle="#eafaff";
    ctx.font="700 "+(15+(1-z.life)*22)+"px 'Segoe UI',sans-serif";
    ctx.fillText("z",z.x,z.y);
  }
  ctx.restore();
}

/* ---------- жизненный цикл слайда ---------- */
PK.make=function(s,p){
  PK.st=freshState();
  s.innerHTML='<div class="pike"><canvas class="pkLayer" width="1280" height="720"></canvas><canvas class="pkLayer pkGl" width="1280" height="720"></canvas><canvas class="pkLayer" width="1280" height="720"></canvas><button class="pkMicBtn" type="button">🎤 Взрослый, включите микрофон</button>'+
  '<div class="pkStart" id="pkStart"><div class="pkStartCard"><h3>Взрослый, настройте микрофон</h3>'+
  '<ol><li>Нажмите «Включить микрофон» и разрешите доступ.</li><li>Подождите 2–3 секунды в тишине — микрофон настроится по комнате.</li><li>Потом гудите вместе с малышом: любой звук разбудит щуку.</li></ol>'+
  '<p class="pkStartHint">Когда края экрана светятся <b>синеньким</b> — ход малыша звучать. Погасло — слушаем героиню.</p>'+
  '<label class="pkSens">Чувствительность микрофона<input type="range" id="pkSens" min="0.4" max="4" step="0.1" value="1.6"></label>'+
  '<p class="pkSensHint">Реагирует на телевизор и шум — двигайте влево (меньше). Не слышит тихий голос — вправо (больше). Проверка: погудите «бум» — полоска в боковой панели должна прыгать.</p>'+
  '<p class="pkStartStep" id="pkStartStep"></p>'+
  '<div class="pkStartBtns"><button type="button" class="pkStartMic" id="pkStartMic">🎤 Включить микрофон</button><button type="button" class="pkStartGo" id="pkStartGo">Понятно, играть</button></div>'+
  '</div></div></div>';
  var cvs=s.querySelectorAll("canvas");
  PK.st.cv=cvs[0];
  PK.st.ctx=cvs[0].getContext("2d");
  PK.st.ctxT=cvs[2].getContext("2d");
  if(!GLP.gl)glInit(cvs[1]);
  PK.st.micBtn=s.querySelector(".pkMicBtn");
  if(PK.st.micBtn)PK.st.micBtn.onclick=function(){ try{startMic();}catch(e){} };
  // стартовый экран настройки микрофона: виден при входе, скрывается по кнопке или сам после пробуждения
  PK.st.startPop=s.querySelector(".pkStart");
  if(PK.st.startPop&&PK.st.startPop.parentNode)document.body.appendChild(PK.st.startPop); // поверх кадра: fixed внутри наклонённого .tilt не работает
  if(PK.st.startPop){
    if(/[?&]pikeDemo=/.test(location.search))PK.st.startPop.style.display="none";
    var psm=PK.st.startPop.querySelector("#pkStartMic");
    if(psm)psm.onclick=function(){ try{startMic();}catch(e){} var stp=PK.st.startPop.querySelector("#pkStartStep"); if(stp)stp.textContent="Микрофон включён. Подождите 2–3 секунды в тишине…"; };
    var psg=PK.st.startPop.querySelector("#pkStartGo");
    if(psg)psg.onclick=function(){ PK.st.startPopClosed=true; PK.st.startPop.style.display="none"; };
    var pss=PK.st.startPop.querySelector("#pkSens");
    if(pss)pss.oninput=function(){ try{ eval("sens="+parseFloat(this.value)); }catch(e){} var bs9=document.getElementById("bSens"); if(bs9)bs9.value=this.value; };
  }
  // разблокировка звука по первому жесту (клик/клавиша): иначе браузер режет play() реплик
  var unlock=function(){
    try{
      if(!pkAC)pkAC=new (window.AudioContext||window.webkitAudioContext)();
      if(pkAC.state==="suspended")pkAC.resume();
    }catch(e){}
    try{
      if(!PK.st.au)PK.st.au=new Audio();
      var a=PK.st.au; a.volume=0.01; a.src="audio/ui/pop.mp3";
      a.play().catch(function(){}); a.volume=1;
    }catch(e){}
    // префетч реплик в буферы очередью по 3 файла (не душит слабый телефон разом)
    var preloadQ=[];
    for(var bi=0;bi<GREET.length;bi++)(function(k){ preloadQ.push(function(cb){ ensureBuf(k,cb); }); })(bi);
    var ffiles=["whale1","whale2","whale3","whale4","whale5","whale6","frog1","frog2","frog3","frog4","frog5","clown1","clown2","clown3","clown4","clown5","turtle1","turtle2","turtle3","turtle4","turtle5"];
    for(var fi2=0;fi2<ffiles.length;fi2++)(function(fn){ preloadQ.push(function(cb){ ensureFriendBuf("audio/friends/"+fn+".mp3",cb); }); })(ffiles[fi2]);
    var pInFlight=0;
    var pumpPreload=function(){
      while(pInFlight<3&&preloadQ.length){
        var fn2=preloadQ.shift(); pInFlight++;
        try{ fn2(function(){ pInFlight--; pumpPreload(); }); }catch(e){ pInFlight--; }
      }
    };
    pumpPreload();
  };
  if(!window.__pkPtrBound){
    window.__pkPtrBound=1;
    var bindPtr=function(cv){
      if(!cv)return;
      cv.addEventListener("pointerdown",function(){ if(PK.st){ PK.st.tapQueued=true; PK.st.tapAt=PK.st.t||0; PK.st.ptrDown=true; } });
    };
    bindPtr(cvs[2]); bindPtr(cvs[0]);
    document.addEventListener("pointerup",function(){ if(PK.st)PK.st.ptrDown=false; });
    document.addEventListener("pointercancel",function(){ if(PK.st)PK.st.ptrDown=false; });
  }
  document.addEventListener("pointerdown",unlock,{once:true});
  document.addEventListener("keydown",unlock,{once:true});
  // страховка звука: каждое нажатие возвращает аудиоконтекст из suspended (молчание цепочки по таймерам не должно быть нормой)
  document.addEventListener("pointerdown",function(){
    try{ if(pkAC&&pkAC.state==="suspended")pkAC.resume(); }catch(e){}
    try{ if(PK.active&&PK.st&&PK.st.partyMusic&&PK.st.beat>=11&&PK.st.beat!==12)PK.st.partyMusic.play().catch(function(){}); }catch(e){} // только пока игра активна: вне игры эти клики не должны оживлять дискотеку
  });
  document.addEventListener("keydown",function(){
    try{ if(pkAC&&pkAC.state==="suspended")pkAC.resume(); }catch(e){}
    try{ if(PK.active&&PK.st&&PK.st.partyMusic&&PK.st.beat>=11&&PK.st.beat!==12)PK.st.partyMusic.play().catch(function(){}); }catch(e){}
  });
  if(!window.__pkVisBound){
    window.__pkVisBound=1;
    document.addEventListener("visibilitychange",function(){ if(document.hidden&&PK.st&&PK.st.partyMusic)PK.st.partyMusic.pause(); });
    window.addEventListener("pagehide",function(){ if(PK.st&&PK.st.partyMusic)PK.st.partyMusic.pause(); });
  }
};
PK.enter=function(){
  PK.active=true;
  if(PK.st&&PK.st.startPop&&!PK.st.startPopClosed)PK.st.startPop.style.display="";
  // wide даёт кадр 16:9, но панель с микрофоном нам нужна — возвращаем её и пересчитываем кадр
  document.body.classList.remove("noside");
  try{ fit(); }catch(e){}
  try{
    var bm0=document.getElementById("bMic");
    var micReady=false;
    try{ micReady=typeof MIC!=="undefined"&&!!MIC; }catch(e2){}
    if(bm0&&!micReady)bm0.classList.add("pkPulse");
  }catch(e){}
  if(PK.raf)return;
  PK.lastTS=0;
  PK.raf=requestAnimationFrame(PK.loop);
  if(/[?&]pikeDemo=1/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },900);
  }
  if(/[?&]pikeDemo=2/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },400);
    setTimeout(function(){ startBeat1(); },1100);
  }
  if(/[?&]pikeDemo=3/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ startBeat1(); PK.st.beat=2; PK.st.fishX=1950; PK.st.camX=1505; PK.st.liftCur=-115; PK.st.pushes=5; },800);
  }
  if(/[?&]pikeDemo=4/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ startBeat1(); PK.st.beat=4; PK.st.fishX=2450; PK.st.camX=2005; PK.st.autoSwim2=false; PK.st.anchorX=2450; PK.st.echoes=0; PK.st.pushes=5; },800);
  }
  if(/[?&]pikeDemo=5/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ startBeat1(); PK.st.beat=6; PK.st.fishX=3850; PK.st.camX=3405; PK.st.whaleX=4780; PK.st.whaleBooms=1; PK.st.b6t0=PK.st.t; PK.st.pushes=5; },800);
  }
  if(/[?&]pikeDemo=6/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var fxm=/[?&]fx=(\d+)/.exec(location.search); var fxv=fxm?+fxm[1]:3200; startBeat1(); PK.st.beat=5; PK.st.fishX=fxv; PK.st.camX=fxv-445; PK.st.freezeX=true; PK.st.pushes=5; PK.st.echoes=3; },800);
  }
  if(/[?&]pikeDemo=15/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var st=PK.st; startBeat1(); st.beat=4; st.fishX=2450; st.camX=2425; st.autoSwim2=false; st.anchorX=2450; st.freezeX=true; st.surgeT=st.t-0.3; st.fishX=2450+Math.sin(0.3/0.95*Math.PI)*320; st.echoes=1; st.pushes=5; },800);
  }
  if(/[?&]pikeDemo=8/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ startBeat1(); PK.st.beat=8; PK.st.fishX=4700; PK.st.camX=4255; PK.st.whaleX=5220; PK.st.pushes=5; PK.st.echoes=3; },800);
  }
  if(/[?&]pikeDemo=7/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var st=PK.st; startBeat1(); st.beat=11; st.fishX=5450; st.camX=5005; st.whaleX=6070; st.pushes=5; st.echoes=3; st.frogN=3; st.clownFill=1; st.turtleN=3; st.turtleOut=true; st.danceIdx=1; st.listening=true; st.listenT0=st.t-1; st.activeHero="clown"; st.frogJumps=[st.t]; },800);
  }
  if(/[?&]pikeDemo=9/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var st=PK.st; startBeat1(); st.beat=10; st.fishX=5450; st.camX=5005; st.whaleX=6070; st.pushes=5; st.echoes=3; st.turtleOut=true; st.decorSub=0; st.decorPhase="listen"; st.frogN=1; st.taskGot=1; st.listening=true; st.listenT0=st.t-1; st.activeHero="frog"; st.frogJumps=[st.t]; },800);
  }
  if(/[?&]pikeDemo=10/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var st=PK.st; startBeat1(); st.beat=12; st.fishX=5450; st.camX=5005; st.whaleX=6070; st.pushes=5; st.echoes=3; st.turtleOut=true; st.frogN=3; st.clownFill=1; st.turtleN=3; st.rewardStep=-1; st.listening=true; st.activeHero="whale"; st.longFill=0.45; st.longWait=2; st.longGap=0; st.longActive=true; },800);
  }
  if(/[?&]pikeDemo=11/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var st=PK.st; startBeat1(); st.beat=13; st.fishX=5450; st.camX=5005; st.whaleX=6070; st.pushes=5; st.echoes=3; st.turtleOut=true; st.frogN=3; st.clownFill=1; st.turtleN=3; st.soloIdx=0; st.soloGot=1; st.instrDone=true; st.listening=true; st.listenT0=st.t-1; st.activeHero="frog"; st.frogJumps=[st.t]; },800);
  }
  if(/[?&]pikeDemo=13/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var st=PK.st; startBeat1(); st.beat=12; st.fishX=5450; st.camX=5005; st.whaleX=6070; st.pushes=5; st.echoes=3; st.turtleOut=true; st.frogN=3; st.clownFill=1; st.turtleN=3; st.rewardStep=2; st.listening=false; st.longActive=false; st.activeHero="frog"; st.voiceWho="frog"; st.voiceSpeaking=true; },800);
  }
  if(/[?&]pikeDemo=14/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var st=PK.st; startBeat1(); st.beat=12; st.fishX=5450; st.camX=5005; st.whaleX=6070; st.pushes=5; st.echoes=3; st.turtleOut=true; st.frogN=3; st.clownFill=1; st.turtleN=3; st.rewardStep=0; st.listening=false; st.longActive=false; st.activeHero="whale"; st.voiceWho="whale"; st.voiceSpeaking=true; },800);
  }
  if(/[?&]pikeDemo=12/.test(location.search)&&PK.st&&!PK.st.awake){
    setTimeout(function(){ PK.wake(); },300);
    setTimeout(function(){ var st=PK.st; startBeat1(); st.beat=14; st.fishX=5450; st.camX=5005; st.whaleX=6070; st.pushes=5; st.echoes=3; st.turtleOut=true; st.frogN=3; st.clownFill=1; st.turtleN=3; st.thanksStep=3; st.thanksStarted=true; st.thanksT0=st.t; st.activeHero="whale"; if(!st.acc)st.acc={}; st.acc.whale=st.t+30; },800);
  }
};
PK.stop=function(){
  PK.active=false;
  if(PK.st&&PK.st.startPop)PK.st.startPop.style.display="none"; // карточка настройки не висит над другими играми
  if(PK.raf)cancelAnimationFrame(PK.raf);
  PK.raf=0;
  if(PK.st&&PK.st.au)PK.st.au.pause();
  if(PK.st&&PK.st.chainTimer)clearTimeout(PK.st.chainTimer);
  if(PK.st&&PK.st.srcNode){ try{ PK.st.srcNode.onended=null; PK.st.srcNode.stop(); }catch(e){} }
  if(PK.st&&PK.st.voiceSrc){ try{ PK.st.voiceSrc.onended=null; PK.st.voiceSrc.stop(); }catch(e){} }
  if(PK.st&&PK.st.partyMusic)PK.st.partyMusic.pause();
  try{speechSynthesis.cancel();}catch(e){}
};
PK.order=function(){ return [0]; };
PK.pos=function(){ return "Поговорите — щука проснётся"; };
PK.reset=function(){
  var st=PK.st; if(!st)return;
  if(st.chainTimer)clearTimeout(st.chainTimer);
  if(st.srcNode){ try{ st.srcNode.onended=null; st.srcNode.stop(); }catch(e){} }
  if(st.voiceSrc){ try{ st.voiceSrc.onended=null; st.voiceSrc.stop(); }catch(e){} }
  if(st.partyMusic){ try{ st.partyMusic.pause(); }catch(e){} }
  var au=st.au, cv=st.cv, ctx=st.ctx, ctxT=st.ctxT;
  PK.st=freshState(); PK.st.cv=cv; PK.st.ctx=ctx; PK.st.ctxT=ctxT; PK.st.au=au;
  setStatus("Щука снова спит. Включите микрофон — или нажмите «Разбудить щуку».");
};
PK.side=function(){
  var d=(window.INFO&&INFO[window.cur])||{};
  var side=document.getElementById("side"); if(!side)return;
  side.innerHTML=
    '<h3>Отрабатываем</h3><p class="skill">Голос и запуск речи: любой звук ребёнка оживляет щуку и ведёт сюжет. Короткие «бум» — к цветам, длинный плавный «а-а-а» — над корягой: сила и длительность выдоха, слуховое внимание, подражание, очерёдность «слушаю — звучу». Синенькие края экрана светятся, когда ход малыша звучать.</p>'+
    '<details class="cred"><summary>Как играть</summary><div class="tip">Взрослый включает микрофон, ждёт 2–3 секунды тишины для настройки и гудит вместе с малышом. 1) Любой звук — щука просыпается. 2) Короткие «бум» — щука рывками плывёт за цветами (всего 5). 3) Длинный «а-а-а» — перелетает корягу и собирает гирлянду. 4) В пещере кричим в эхо (3 раза), друзья отвечают с той стороны. 5) Торт берётся сам, навстречу плывёт кит. 6) Украшаем полянку, танцуем по очереди, поём все вместе. Чувствительность микрофона регулируется ползунком ниже: реагирует на шум — влево, не слышит тихий голос — вправо. Нет микрофона — кнопка «Сказать» и касания.</div></details>'+
    '<button class="zbtn" id="bMic">🎤 Включить микрофон</button>'+
    '<button class="zbtn" id="bHold">🗣 Сказать (удерживать, клавиша B)</button>'+
    '<button class="zbtn" id="bWake">Разбудить щуку</button>'+
    '<button class="zbtn" id="bVoice">🔊 Послушать щуку ещё раз</button>'+
    '<div class="meter"><i id="meterFill"></i></div>'+
    '<label class="sens">Чувствительность <input type="range" id="bSens" min="0.4" max="4" step="0.1" value="1.6"></label>'+
    '<div class="tip" id="blowStatus">Сначала включите микрофон (кнопка выше) и разрешите доступ — потом погудите, и щука проснётся.</div>'+
    '<div class="tip"><b>Для взрослого</b>Звук нигде не записывается и не отправляется: микрофон только измеряет громкость голоса. Голос щуки и друзей — заранее записанные реплики.</div>'+
    '<details class="cred"><summary>Спросите у ребёнка</summary><ul><li>Кто проснулся от твоего звука?</li><li>Кого щука позвала в пещере?</li><li>Что черепаха повесила на гирлянду?</li><li>Чей торт мы нашли в пещере?</li></ul></details>';
  var bm=document.getElementById("bMic");
  if(bm)bm.onclick=function(){ try{startMic();}catch(e){} var t=this; setTimeout(function(){ try{ if(typeof MIC!=="undefined"&&MIC)t.textContent="🎤 Микрофон включён"; }catch(e){} },800); };
  var bs=document.getElementById("bSens");
  if(bs)bs.oninput=function(){ try{ eval("sens="+parseFloat(this.value)); }catch(e){} };
  var bh=document.getElementById("bHold");
  if(bh){ bh.onpointerdown=function(){ try{eval("manual=true");}catch(e){} }; var off=function(){ try{eval("manual=false");}catch(e){} }; bh.onpointerup=off; bh.onpointerleave=off; bh.onpointercancel=off; }
  var bw=document.getElementById("bWake");
  if(bw)bw.onclick=function(){
    var on=false;
    try{ on=typeof MIC!=="undefined"&&!!MIC; }catch(e){}
    if(!on){
      try{ startMic(); }catch(e){}
      setStatus("Сначала включите микрофон и разрешите доступ — потом погудите с малышом, и щука проснётся.");
    } else PK.wake();
  };
  var bv=document.getElementById("bVoice"); if(bv)bv.onclick=function(){ if(PK.st)speak(PK.st.line); };
  side.scrollTop=0;
};
function micLvl(){
  var v=0;
  try{ v=micLevel(); }catch(e){}
  try{ if(typeof manual!=="undefined"&&manual)v=Math.max(v,0.7); }catch(e){}
  return v;
}
PK.loop=function(ts){
  PK.raf=requestAnimationFrame(PK.loop);
  var S=PK.st; if(!S||!S.cv)return;
  var dt=Math.min(0.05,PK.lastTS?((ts-PK.lastTS)/1000):0.016); PK.lastTS=ts;
  S.t+=dt; S.dtLast=dt;
  var ctx=S.ctx, W=1280, H=720;
  var ctxT=S.ctxT||ctx;
  // голос ребёнка
  var raw=micLvl();
  S.prevRaw=S.rawLvl||0; S.rawLvl=raw;
  S.prevLvl=S.lvl;
  S.lvl+=(raw-S.lvl)*Math.min(1,dt*9);
  var mf=document.getElementById("meterFill"); if(mf)mf.style.width=Math.round(S.lvl*100)+"%";
  if(S.lvl>0.26){
    S.loudT+=dt; S.lastSound=S.t;
    if(!S.awake&&S.loudT>0.12){
      // старт игры: сначала включение микрофона, потом настройка по звуку (2,5с тишины), только потом пробуждение
      var mOn=false; try{ mOn=typeof MIC!=="undefined"&&!!MIC; }catch(e){}
      var mMan=false; try{ mMan=typeof manual!=="undefined"&&manual; }catch(e){}
      if(mMan||!mOn||S.t-(S.micOnT||S.t)>=2.5){ S.loudT=0; PK.wake(); }
    }
    else if(S.awake){
      if(S.t-S.lastBlip>0.28&&!S.listening&&!S.voiceSpeaking&&S.t>=S.speakUntil){ S.lastBlip=S.t; playSfx("audio/ui/pop.mp3",0.12+S.lvl*0.15); }
      if(S.prevLvl<=0.5&&S.lvl>0.5&&S.t>=S.speakUntil+0.25&&S.beat!==1&&S.beat!==2&&S.beat!==15){
        S.hop=Math.max(S.hop,0.7); spawnBubble(S,S.fishX-S.camX+262,PIKE.cy+(S.liftCur||0)+22,4+S.lvl*5);
      }
    }
  } else S.loudT=0;
  // таймлайн пробуждения
  if(S.awake&&S.wakeT>=0){
    S.wakeT+=dt;
    if(S.wakeT>0.55&&S.leafFlip<1)S.leafFlip=Math.min(1,S.leafFlip+dt/1.4);
    if(S.wakeT>1.25&&!S.spoken0){ S.spoken0=true; speak(0); }
  }
  // реплики НЕ крутятся по таймеру: только цепочка приветствия и задания битов
  // страховка цепочки: если браузер не сыграл/не закончил mp3, двигаемся дальше по таймеру субтитров
  if(S.chainArmed&&S.awake&&S.t>S.speakUntil+0.15&&!S.srcNode){
    lineEnded(S.line);
  }
  // веса морд; говорящая — в такт аудио (пульс ~2,6 слога/с)
  var talkTarget=0;
  if(S.speakUntil>S.t){
    // рот открывается/закрывается ЧЁТКО и не спеша: ~1,6 открытия в секунду, цель 0 или 1
    var pulse=Math.sin(S.t*10.5);
    talkTarget=pulse>0.25?1:0.08;
  } else if(S.awake&&S.lvl>0.3) talkTarget=Math.min(0.6,S.lvl);
  var k=Math.min(1,dt*6);
  S.wTalk+=(talkTarget-S.wTalk)*k;
  var awakeTarget=S.awake?1-S.wTalk:0;
  S.wAwake+=(awakeTarget-S.wAwake)*k;
  S.wSleep=Math.max(0,1-S.wAwake-S.wTalk);
  // моргание: короткое подмешивание спящей морды (тело то же — меняется только глаз)
  S.nextBlink-=dt;
  if(S.nextBlink<=0&&S.awake){ S.blinkT=0.0001; S.nextBlink=2.6+Math.random()*2.2; }
  if(S.blinkT>0){
    S.blinkT+=dt;
    var bp=Math.sin(Math.min(1,S.blinkT/0.22)*Math.PI);
    S.wSleep=Math.max(S.wSleep,bp*0.92);
    S.wAwake*=(1-bp*0.92); S.wTalk*=(1-bp*0.92);
    if(S.blinkT>=0.22)S.blinkT=0;
  }
  // волна хвоста с гладкой амплитудой
  var wt=S.wakeT>=0?S.wakeT:99;
  var ampTarget;
  if(!S.awake)ampTarget=6;
  else if(wt<0.45)ampTarget=3;
  else if(wt<1.3)ampTarget=3+(17-3)*((wt-0.45)/0.85);
  else ampTarget=17;
  ampTarget*=(1+S.lvl*0.55);
  ampTarget*=(1+(S.ampBoost||0)*0.9);
  S.ampCur+=(ampTarget-S.ampCur)*Math.min(1,dt*3.2);
  var amp=S.ampCur;
  S.phase+=dt*((S.awake?1.55:0.7)+S.lvl*4.0+(S.fishVel||0)*0.045); // хвост бьёт чаще, когда рыба разогналась
  S.swimPhase+=dt*((S.awake?4.2:1.0)+S.lvl*5.0);
  S.hop=Math.max(0,S.hop-dt*1.6);
  S.ampBoost=Math.max(0,(S.ampBoost||0)-dt*0.9);
  // бит 1: короткие звуки — рывки к цветку; бит 2: длинный звук — подъём НАД корягой
  S.dashX=Math.max(0,(S.dashX||0)-dt*55);
  if(S.beat===1){
    if(S.prevRaw<0.3&&S.rawLvl>=0.3&&S.t-S.lastPush>0.6&&S.pushes<5&&(S.t>=S.speakUntil+0.25||S.rawLvl>0.65)){ // свой голос не считается; громкий «бум» вплотную — считается даже во время её речи
      // толчок хвостом: не телепорт, а импульс скорости — рыба плавно разгоняется и скользит
      S.lastPush=S.t; S.pushes++; S.ampBoost=1;
      S.fishVel=Math.min((S.fishVel||0)+150,320);
      var tailX=S.fishX-S.camX-250, tailY=PIKE.cy+(S.liftCur||0)+26;
      spawnBurst(S,tailX,tailY,8,110);
      for(var bi=0;bi<7;bi++)S.bubbles.push({x:tailX,y:tailY+(Math.random()-0.5)*36,r:3+Math.random()*5,sp:18+Math.random()*22,wob:Math.random()*6.28,burst:true,vx:-60-Math.random()*90});
      S.ripples.push({x:tailX,y:tailY+8,r:8,life:1});
      spawnBurst(S,980+(S.pushes-1)*70-S.camX,298,12,120); // сорвала цветок для гирлянды
      try{ var bp2=new Audio("audio/ui/pop.mp3"); bp2.volume=0.35; bp2.play().catch(function(){}); }catch(e){} // -30% к похвалам
      setStatus("Рывок хвостом! Рывков: "+S.pushes+" из 5.");
    }
    S.fishVel=(S.fishVel||0)*Math.pow(0.22,dt); // трение воды: скольжение затухает плавно
    if(S.fishVel>1)S.fishX+=S.fishVel*dt;
    if(S.fishX>880){ S.fishVel=(S.fishVel||0)*Math.pow(0.02,dt); } // мягкое торможение у цветка, без жёсткой стенки
    if(S.pushes>=5&&S.fishX>=855&&(S.fishVel||0)<35&&S.t-(S.beat1At||0)>4&&S.t-(S.lastLineEndedAt||0)>1.5)startReward();
  }
  if(S.beat===2){
    if(S.autoSwim){
      // сначала она САМА доплывает до коряги — ребёнок нужен только на пролёте над ней
      S.fishVel+=((235-(S.fishVel||0))*Math.min(1,dt*1.5)); S.fishX+=S.fishVel*dt; // разгон плавно, без рывка на старте бита
      if(S.fishX>=1520){
        S.autoSwim=false;
        setStatus("Вот коряга! Тяни длинный звук «а-а-а» — я проплыву над ней.");
      }
    } else {
      var liftTarget=S.lvl>0.3?-115:0;
      S.liftCur+=(liftTarget-S.liftCur)*Math.min(1,dt*(liftTarget<S.liftCur?1.8:1.1));
      if(S.liftCur<-70){
        S.fishX+=165*dt; // поднялась — плывёт вперёд над корягой (быстрее на ~40%: малышу не устать)
        if(!S.wheeeDone){ S.wheeeDone=true; speak(12); } // радостное «Уху-у-у!» в полёте
      }
    }
    if(S.fishX>=2080){
      S.beat=3; S.endPraised=true; S.garlandGot=true; // гирлянда распутана и собрана — иконка в инвентарь
      setStatus("Молодец! Переплыла корягу! Она сама плывёт дальше, к гроту.");
      spawnBurst(S,S.fishX-S.camX+80,PIKE.cy-60,26,180);
      playSfx("audio/ui/bigwin.mp3",0.8);
      speak(21); // сначала «Готово. Гирлянда у меня.» (собрала только сейчас), потом похвала (цепочка lineEnded)
    }
  }
  if(S.beat===15){
    // награда у цветка: рыба спокойно скользит дальше с затуханием (без отброса и без резкой остановки)
    S.fishVel=(S.fishVel||0)*Math.pow(0.22,dt);
    if(S.fishVel>1)S.fishX+=S.fishVel*dt;
    S.rewardT+=dt;
    S.flowerBoost=Math.max(0,1-S.rewardT/2.2);
    if(S.rewardT>1.2&&S.t>=S.speakUntil+0.3)startBeat2();
  }
  if(S.beat===3){
    // после коряги: она сама быстро доплывает до грота (похвала уже прозвучала), там начинается эхо
    S.liftCur+=(0-S.liftCur)*Math.min(1,dt*1.2);
    if(S.fishX<2450){
      S.fishX+=150*dt;
      if(Math.random()<0.25)spawnBubble(S,S.fishX-S.camX-180,PIKE.cy+(S.liftCur||0)+40,3+Math.random()*3);
    } else if(S.t>=S.speakUntil+1.0){
      startBeat4();
    }
  }
  if(S.beat===4){
    for(var fi=0;fi<3;fi++){
      // ещё спящие друзья видны тускло в темноте; разбуженные проявляются полностью
      var ftgt=fi<S.echoes?1:(S.autoSwim2?0:0.35);
      S.friendA[fi]+=(ftgt-S.friendA[fi])*Math.min(1,dt*2);
    }
    if(S.pendingEchoSfx&&S.t>=(S.pendingEchoAt||0)+0.5&&S.t>=S.speakUntil+0.15){
      var ps=S.pendingEchoSfx; S.pendingEchoSfx=null;
      playSfx(ps,0.32); // друг отвечает только после конца голоса щуки
    }
    if(S.autoSwim2){
      S.fishX+=170*Math.max(0.18,Math.min(1,(2450-S.fishX)/350))*dt; // плавное торможение к точке остановки у арки
      if(S.fishX>=2450){ // остановка БЛИЖЕ к арке: нос почти у камней арки (по стрелочке), щука целиком видна
        S.autoSwim2=false;
        S.fishX=2450; S.anchorX=2450;
        setStatus("В пещере темно... Позови друзей: повтори любой звук — они могут услышать нас с той стороны!");
        S.ripples.push({x:S.fishX-S.camX+360,y:PIKE.cy,r:10,life:1});
      }
    } else if(S.surgeT&&!S.freezeX){
      // порыв на крик: щука уходит вперёд почти до кита и возвращается к месту остановки
      var sp2=(S.t-S.surgeT)/1.4;
      if(sp2>=1){ S.surgeT=0; S.fishX=S.anchorX||2450; }
      else S.fishX=(S.anchorX||2450)+Math.sin(sp2*Math.PI)*240; // плавный порыв без рывков
    }
    if(!S.autoSwim2&&S.t>=S.speakUntil+0.25){
      if(S.prevRaw<0.3&&S.rawLvl>=0.3&&S.t-S.lastPush>0.5&&S.echoes<3){
        S.lastPush=S.t; S.echoes++; S.ampBoost=0.8;
        S.surgeT=S.t; // каждый крик ребёнка — порыв вперёд и обратно (камера следует за рыбой)
        var ex=S.fishX-S.camX;
        S.ripples.push({x:ex+360,y:PIKE.cy,r:12,life:1});
        S.ripples.push({x:ex-300,y:PIKE.cy+10,r:8,life:1});
        for(var ei=0;ei<12;ei++)S.bubbles.push({x:ex+300,y:PIKE.cy+(Math.random()-0.5)*160,r:3+Math.random()*5,sp:20+Math.random()*26,wob:Math.random()*6.28,burst:true,vx:(Math.random()-0.5)*60});
        speak(17); // эхо — её собственным голосом «О-о-о!»
        S.friendTalk={i:S.echoes-1,until:S.t+1.8};
        S.pendingEchoSfx=["audio/ui/pop.mp3","audio/ui/pop.mp3","audio/ui/drop.mp3"][S.echoes-1]; // без кваканья лягушки
        S.pendingEchoAt=S.t; // проиграется в цикле только после конца реплики щуки
        // эхо звучит только её голосом (speak выше) — синтезаторных нот больше нет
        try{ var bp3=new Audio("audio/ui/pop.mp3"); bp3.volume=0.32; bp3.play().catch(function(){}); }catch(e){} // -30% к похвалам
        if(S.echoes>=3){
          S.pendingEchoSfx=null;
          setStatus("Третий крик! Слушаем эхо…");
          // КИТА НЕ ЗАПУСКАЕМ ЗДЕСЬ: сначала до конца прозвучит последнее «Ооооооо!» щуки (speak17),
          // и только потом, в lineEnded(17), кит ответит «Ау! Мы тут!», а после него щука скажет, что слышит кита.
        }
        else setStatus(["Лягушка услышала нас!","Рыбка-клоун услышала нас!","Черепаха услышала нас!"][S.echoes-1]+" Кругов эха: "+S.echoes+" из 3.");
      }
    }
  }
  if(S.beat===5){
    // сквозь грот БЫСТРО: на середине находка торта (действие ребёнка), дальше к выходу в тоннель
    S.liftCur+=(0-S.liftCur)*Math.min(1,dt*1.2);
    if(!S.cakePhase&&S.fishX>=3050){
      S.cakePhase="found"; S.cakeT0=S.t;
      speak(35); // «Ой, смотрите, что я здесь нашла. Я оставила здесь торт для праздника.»
      setStatus("Щука нашла торт! Взрослый, погудите вместе с малышом или нажмите на торт!");
    }
    if(S.cakePhase==="found"){
      var cakeBoom=S.t>=S.speakUntil+0.2&&(boomNow(S)||tapNow(S,S.cakeT0||0));
      if(S.t>=S.speakUntil+0.3){ // торт берётся АВТОМАТИЧЕСКИ в конце фразы и плывём дальше, без задания
        S.cakeGot=true; S.cakePhase="done";
        S.lastPush=S.t; S.hop=1;
        spawnBurst(S,3520-S.camX,455,20,160);
        playSfx("audio/ui/star.mp3",0.7);
        setStatus("Торт взят! Плывём дальше!");
      }
    } else {
      if(!S.freezeX){
        var stopX5=!S.cakeGot?3350:3850;
        S.fishX+=260*Math.max(0.15,Math.min(1,(stopX5-S.fishX)/400))*dt; // плавное замедление к торту и к выходу
      }
      if(Math.random()<0.4)spawnBubble(S,S.fishX-S.camX-120,PIKE.cy+(S.liftCur||0)+90,3+Math.random()*3);
      if(!S.voiceSpeaking&&S.t-(S.lastSplash||0)>0.8){ S.lastSplash=S.t; playSfx("audio/ui/drop.mp3",0.14); }
    }
    if(S.cakePhase!=="found"&&S.fishX>=3850){ // проплыла арку целиком и вышла в тоннель — здесь она снова видна вся
      S.beat=6;
      S.whaleX=4780; S.whaleTargetX=4780; S.whaleBooms=0; S.b6t0=S.t; // кит вдалеке у правого края — подплывёт на звуки ребёнка
      setStatus("Молодец! Проплыла пещеру насквозь! Смотри, кто это впереди?");
      spawnBurst(S,S.fishX-S.camX+200,PIKE.cy-40,24,170);
      playSfx("audio/ui/bigwin.mp3",0.85);
      speak(18); // у пещеры только кит встречает щуку — остальные друзья ждут на полянке
    }
  }
  if(S.beat===6){
    // кит вдалеке: 3 «бума» (или фолбэк-тап после 6с тишины) — подплывает; потом диалог кита и щуки (бит 7)
    S.liftCur+=(-20-S.liftCur)*Math.min(1,dt*0.8);
    var boom6=(S.t>=S.speakUntil+0.25)&&boomNow(S);
    var tap6=false;
    if(S.t-(S.b6t0||S.t)>=6)tap6=tapNow(S,(S.b6t0||0)+6);
    // кит ПЛЫВЁТ к цели плавно (не телепортируется по шагам звука)
    S.whaleX+=((S.whaleTargetX||4780)-S.whaleX)*Math.min(1,dt*1.8);
    if(boom6||tap6){
      S.lastPush=S.t; S.whaleBooms=(S.whaleBooms||0)+1;
      S.whaleTargetX=Math.max(S.fishX+540,(S.whaleTargetX||4780)-115);
      spawnBurst(S,S.whaleX-S.camX-130,215,10,120);
      playSfx("audio/ui/pop.mp3",0.5);
      S.hop=Math.max(S.hop,0.7);
      setStatus("Кит слышит! Он подплывает ближе... ("+S.whaleBooms+" из 3)");
      if(S.t-(S.b6t0||S.t)>=6)S.b6t0=S.t;
    } else if(S.t-(S.b6t0||S.t)>=6){
      setStatus("Тишина? Взрослый, погудите вместе с малышом — или нажмите на кита!");
    }
    if(S.whaleBooms>=3&&S.whaleX<=S.fishX+560){
      S.beat=7; S.dlgStep=0; S.dlgDone=false;
      // без акцента хвостом при встрече: смена позы в упор воспринималась как отброс кита
      spawnBurst(S,S.whaleX-S.camX-150,200,16,150);
      setStatus("Кит подплыл! Слушаем кита…");
      playVoice("audio/friends/whale1.mp3","whale",function(){ if(PK.st&&PK.st.beat===7)PK.st.dlgDone=true; });
    }
  }
  if(S.beat===7){
    // Диалог у выхода: кит «Я здесь!» -> щука «Проводи меня к друзьям!» -> кит «Плывём за мной!»
    S.liftCur+=(-20-S.liftCur)*Math.min(1,dt*0.8);
    S.whaleX+=((S.fishX+540)-S.whaleX)*Math.min(1,dt*1.5);
    if(Math.random()<0.06)spawnBubble(S,S.fishX-S.camX-40,PIKE.cy+(S.liftCur||0)+90,3);
    if(S.dlgStep===0&&S.dlgDone){
      S.dlgStep=1; S.dlgDone=false;
      speak(33);
    } else if(S.dlgStep===1&&S.t>=S.speakUntil+0.3){
      S.dlgStep=2; S.dlgDone=false;
      playVoice("audio/friends/whale2.mp3","whale",function(){ if(PK.st&&PK.st.beat===7)PK.st.dlgDone=true; });
    } else if(S.dlgStep===2&&S.dlgDone){
      S.beat=8;
      setStatus("Плывём за китом к полянке!");
    }
  }
  if(S.beat===8){
    // Быстрый переход к полянке (~4с): кит впереди ведёт, щука следом; друзья на местах полянки въезжают в кадр
    S.liftCur+=(-10-S.liftCur)*Math.min(1,dt*1.2);
    S.fishVel+=((430)-(S.fishVel||0))*Math.min(1,dt*2); // разгон как в бите коряги — без рывка
    S.fishX+=S.fishVel*(S.fishX>5000?Math.max(0.15,(5450-S.fishX)/450):1)*dt; // плавное торможение к полянке
    S.whaleX+=((S.fishX+560)-S.whaleX)*Math.min(1,dt*1.8);
    if(Math.random()<0.4)spawnBubble(S,S.fishX-S.camX-160,PIKE.cy+(S.liftCur||0)+60,3+Math.random()*3);
    if(!S.voiceSpeaking&&S.t-(S.lastSplash||0)>0.8){ S.lastSplash=S.t; playSfx("audio/ui/drop.mp3",0.14); }
    if(S.fishX>=5450){
      S.beat=9; // приветствия друзей (без реплики щуки — она подпрыгивает от радости)
      S.frogN=0; S.clownFill=0; S.turtleN=0; S.frogJumps=[]; S.turtleOut=false;
      S.greetStep=0; S.greetStarted=false; S.dlgDone=false; S.activeHero=null;
      setStatus("Полянка! Друзья ждут щуку!");
      spawnBurst(S,S.fishX-S.camX+200,PIKE.cy-60,26,190);
      playSfx("audio/ui/bigwin.mp3",0.9);
    }
  }
  if(S.beat===9){
    // ПРИВЕТСТВИЯ: каждый друг говорит свою фразу и анимируется; щука подпрыгивает от радости (без реплики)
    S.liftCur+=(-20-S.liftCur)*Math.min(1,dt*0.8);
    S.whaleX+=((S.fishX+620)-S.whaleX)*Math.min(1,dt*1.5);
    if(!S.greetStarted){
      S.greetStarted=true;
      if(S.greetStep===0){
        S.activeHero="frog";
        S.frogJumps=[S.t,S.t+0.65,S.t+1.3];
        playVoice("audio/friends/frog1.mp3","frog",function(){ if(PK.st&&PK.st.beat===9){ setTimeout(function(){ try{var a=new Audio("audio/frog.mp3"); a.volume=0.3; a.play().catch(function(){});}catch(e){} },300); setTimeout(function(){ if(PK.st&&PK.st.beat===9)PK.st.dlgDone=true; },1050); } });
        setStatus("Лягушка приветствует щуку!");
      } else if(S.greetStep===1){
        S.activeHero="clown"; accent(S,"clown",1.7);
        playVoice("audio/friends/clown1.mp3","clown",function(){ if(PK.st&&PK.st.beat===9)PK.st.dlgDone=true; });
        setStatus("Клоун приветствует щуку!");
      } else if(S.greetStep===2){
        S.activeHero="turtle"; S.turtleOut=true; S.turtleOutT=S.t; accent(S,"turtle",2.2);
        playVoice("audio/friends/turtle1.mp3","turtle",function(){ if(PK.st&&PK.st.beat===9)PK.st.dlgDone=true; });
        setStatus("Черепаха вышла из-за листа!");
      }
    }
    if(S.dlgDone){
      S.dlgDone=false; S.greetStarted=false;
      S.hop=1;
      if(S.greetStep<2){ S.greetStep++; }
      else {
        // приветствия кончились — УКРАШЕНИЕ (бит 10), первое задание лягушки
        S.beat=10; S.decorSub=0; S.decorPhase="invite"; S.activeHero="frog";
        S.frogJumps=[S.t];
        playVoice("audio/friends/frog2.mp3","frog",function(){ var st=PK.st; if(st&&st.beat===10&&st.decorSub===0){ st.decorPhase="listen"; st.listenT0=st.t; st.taskGot=0; st.fallbackShown=false; st.listening=true; setStatus("Взрослый, повторите вместе с малышом: бум-бум-бум! Фонарики: 0 из 3"); } });
        setStatus("Лягушка просит помощи!");
      }
    }
    if(Math.random()<0.06)spawnBubble(S,S.fishX-S.camX+(Math.random()-0.5)*260,PIKE.cy-60-Math.random()*60,3+Math.random()*3);
  }
  if(S.beat===10){
    // УКРАШЕНИЕ тремя заданиями: лягушка (бум x3) -> клоун (длинный о-о-о) -> черепаха (бум x3)
    S.liftCur+=(-20-S.liftCur)*Math.min(1,dt*0.8);
    S.whaleX+=((S.fishX+620)-S.whaleX)*Math.min(1,dt*1.5);
    S.danceT=(S.danceT||0)+dt*1.8;
    var sub=S.decorSub||0;
    if(S.decorPhase==="listen"&&!S.voiceSpeaking){
      var heard=false;
      if(sub===1){
        // длинный звук клоуна: полоса + фолбэк удержанием героя
        S.activeHero="clown";
        if(longTick(S,dt)===1){
          heard=true;
        } else {
          S.clownFill=S.longFill||0;
          if(S.rawLvl>=0.3&&Math.random()<0.18&&S.hsPos.clown)spawnBubble(S,S.hsPos.clown.x-75,S.hsPos.clown.y+25,3+Math.random()*3);
          if(S.longWait>=3&&!S.holdPromptShown){ S.holdPromptShown=true; setStatus("Не получается твой звук? Взрослый, УДЕРЖИВАЙТЕ клоуна пальцем и тяните: о-о-о!"); }
        }
        if(heard){
          S.listening=false; S.longActive=false; S.clownFill=1;
          S.decorPhase="result"; accent(S,"clown",1.2);
          pikeReact(S);
          playVoice("audio/friends/clown3.mp3","clown",function(){ var st=PK.st; if(st&&st.beat===10){ st.decorSub=2; st.decorPhase="invite"; st.activeHero="turtle"; accent(st,"turtle",2.0);
            playVoice("audio/friends/turtle2.mp3","turtle",function(){ var s2=PK.st; if(s2&&s2.beat===10&&s2.decorSub===2){ s2.decorPhase="listen"; s2.listenT0=s2.t; s2.taskGot=0; s2.fallbackShown=false; s2.listening=true; setStatus("Взрослый, повторите вместе с малышом: бум-бум-бум! Цветы: 0 из 3"); } });
            setStatus("Черепаха просит помощи!"); } });
          setStatus("Пузырьки готовы! Слушаем дальше…");
        }
      } else {
        // короткие «бум»: лягушка (0) и черепаха (2), фолбэк один тап на 5-й секунде
        var whoS=sub===0?"frog":"turtle";
        S.activeHero=whoS;
        var bNow=boomNow(S);
        var tapB=false;
        if(S.t-(S.listenT0||S.t)>=5)tapB=tapNow(S,(S.listenT0||0)+5);
        if((bNow||tapB)&&!S.voiceSpeaking){
          heard=true;
          S.lastPush=S.t; S.taskGot=(S.taskGot||0)+1;
          if(sub===0){
            S.frogN=S.taskGot; S.frogJumps=[S.t];
            var fb=garlandBulb(Math.max(0,Math.round((S.taskGot/3)*5)-1));
            spawnBurst(S,fb.x,fb.y+8,14,140);
          } else {
            S.turtleN=S.taskGot; accent(S,"turtle",1.2);
            var tb=garlandBulb(10+Math.max(0,Math.round((S.taskGot/3)*5)-1));
            spawnBurst(S,tb.x,tb.y+8,14,140);
          }
          playSfx("audio/ui/pop.mp3",0.6);
          pikeReact(S);
          setStatus((sub===0?"Фонарики: ":"Цветы: ")+S.taskGot+" из 3. Ещё «бум»!");
          if(S.taskGot>=3){
            S.listening=false;
            if(sub===0){
              S.decorPhase="result"; accent(S,"frog",1.0); S.frogJumps=[S.t];
              playVoice("audio/friends/frog3.mp3","frog",function(){ var st=PK.st; if(st&&st.beat===10){ st.decorSub=1; st.decorPhase="invite"; st.activeHero="clown"; accent(st,"clown",1.2);
                playVoice("audio/friends/clown2.mp3","clown",function(){ var s2=PK.st; if(s2&&s2.beat===10&&s2.decorSub===1){ s2.decorPhase="listen"; s2.listening=true; s2.holdPromptShown=false; startLong(s2); setStatus("Взрослый, тяните вместе с малышом: о-о-о! Пузырьки…"); } });
                setStatus("Клоун просит помощи!"); } });
            } else {
              S.decorPhase="result";
              playVoice("audio/friends/turtle3.mp3","turtle",function(){ var st=PK.st; if(st&&st.beat===10){
                // украшение готово -> ТАНЕЦ ПО ОЧЕРЕДИ (бит 11)
                st.beat=11; st.danceIdx=0; st.activeHero="frog"; st.listening=false;
                musicDuck(st); // мелодия тихо уже на приглашении, на слушании не глушим полностью
                speak(36); // сначала щука: «Ура! Дискотека!», ПОСЛЕ неё кит скажет «Говори: бум!» (цепочка в lineEnded36)
                setStatus("Полянка украшена! Теперь танцуем!");
              } });
              accent(S,"turtle",1.2);
            }
          }
        } else if(S.t-(S.listenT0||S.t)>=5&&!S.fallbackShown){
          S.fallbackShown=true;
          setStatus("Тишина? Взрослый, нажмите на героя — это тоже засчитается!");
        }
      }
    }
    if(S.decorPhase==="invite"&&sub===1&&S.voiceSpeaking&&S.hsPos.clown&&Math.random()<0.18){
      spawnBubble(S,S.hsPos.clown.x-78,S.hsPos.clown.y+26,3+Math.random()*3); // пример пузырей от рта клоуна (исчезнет до слушания)
    }
    if(Math.random()<0.06)spawnBubble(S,S.fishX-S.camX+(Math.random()-0.5)*260,PIKE.cy-60-Math.random()*60,3+Math.random()*3);
  }
  if(S.beat===11){
    // ДИСКОТЕКА: сначала ВСЕ вместе танцуют на 3 бумa, потом кит приглашает петь (бит 12)
    S.liftCur+=(-20-S.liftCur)*Math.min(1,dt*0.8);
    S.whaleX+=((S.fishX+620)-S.whaleX)*Math.min(1,dt*1.5);
    S.danceT=(S.danceT||0)+dt*1.8;
    if(S.fountainUntil&&S.t<S.fountainUntil&&!(S.acc&&S.t<(S.acc.whale||0))){
      if(Math.random()<0.55)spawnBubble(S,(S.whaleX||6070)-S.camX-150,185,3+Math.random()*4);
    }
    if(S.discoStep===1&&S.t>=S.speakUntil+0.25){
      S.discoStep=2; S.groupGot=0; S.listenT0=S.t; S.fallbackShown=false; S.listening=true; S.activeHero=null;
      musicDuck(S);
      setStatus("Взрослый, повторите вместе с малышом: бум! Танцуем все вместе!");
    }
    if(S.groupLockUntil&&S.t>=S.groupLockUntil&&!S.listening){
      S.groupLockUntil=0; S.listenT0=S.t; S.fallbackShown=false; S.listening=true;
      musicDuck(S);
      setStatus("Взрослый, повторите вместе с малышом: бум! Танцуем все вместе!");
    }
    if(S.listening&&!S.voiceSpeaking){
      var bD=boomNow(S);
      var tapD=false;
      if(S.t-(S.listenT0||S.t)>=5)tapD=tapNow(S,(S.listenT0||0)+5);
      if(bD||tapD){
        S.lastPush=S.t;
        musicPlay(S);
        S.frogJumps=[S.t]; accent(S,"clown",1.3); accent(S,"turtle",1.3); accent(S,"whale",0.7); S.fountainUntil=S.t+1.7;
        playSfx("audio/ui/pop.mp3",0.55);
        playSfx("audio/ui/jump.mp3",0.5); // ритм-удар дискотеки на каждый ход танца
        var gb2=garlandBulb(2+(S.groupGot||0)*3);
        spawnBurst(S,gb2.x,gb2.y+8,18,170);
        pikeReact(S);
        S.groupGot=(S.groupGot||0)+1;
        S.listening=false;
        if(S.groupGot>=3){
          // приглашение петь -> ПЕНИЕ (бит 12)
          S.beat=12; S.rewardStep=-1;
          musicDuck(S);
          playVoice("audio/friends/whale8.mp3","whale",function(){ var st=PK.st; if(st&&st.beat===12){ st.listening=true; st.activeHero="whale"; st.singGot=0; st.singT0=st.t; st.longActive=true; st.longFill=0; setStatus("Взрослый, повторите вместе с малышом: бум, бум, бум! Поём все вместе!"); } });
          setStatus("Теперь поём все вместе!");
        } else {
          S.groupLockUntil=S.t+1.1;
          setStatus("Танцуем все вместе! Ещё бум!");
        }
      } else if(S.t-(S.listenT0||S.t)>=5){
        setStatus("Тишина? Взрослый, погудите вместе с малышом!");
      }
    }
    if(Math.random()<0.07)spawnBubble(S,S.fishX-S.camX+(Math.random()-0.5)*280,PIKE.cy-70-Math.random()*70,3+Math.random()*3);
  }
  if(S.beat===12){
    // ПЕНИЕ: три коротких звука ребёнка -> награда по очереди (поза А + рот), каждый вокал <=~1с. Подсказки ребёнку: кольцо у кита + полоса прогресса 0/3 сверху
    S.liftCur+=(-20-S.liftCur)*Math.min(1,dt*0.8);
    S.whaleX+=((S.fishX+620)-S.whaleX)*Math.min(1,dt*1.5);
    if(S.listening&&S.rewardStep===-1){
      // на дискотеке только КОРОТКИЕ звуки: три «бум» запускают общее пение
      S.activeHero="whale";
      var bSg=boomNow(S)&&S.t>=S.speakUntil+0.25;
      var tapSg=false;
      if(S.t-(S.singT0||S.t)>=5)tapSg=tapNow(S,(S.singT0||0)+5);
      if(bSg||tapSg){
        S.lastPush=S.t; S.singGot=(S.singGot||0)+1; S.singT0=S.t; S.longFill=S.singGot/3; // полоса прогресса на экране: видно, сколько бумов осталось
        playSfx("audio/ui/pop.mp3",0.5);
        setStatus("Поём! Звуков: "+S.singGot+" из 3. Ещё бум!");
        if(S.singGot>=3){
          S.listening=false; S.longActive=false; S.rewardStep=0; S.dlgDone=false;
          setStatus("Как красиво поём! Слушаем друзей…");
        }
      } else if(S.t-(S.singT0||S.t)>=5){
        setStatus("Тишина? Взрослый, погудите вместе с малышом: бум, бум, бум!");
      }
    }
    if(S.rewardStep===0&&!S.voiceSpeaking&&!S.dlgDone){
      S.rewardStep=0.5; S.activeHero="whale";
      playVoice("audio/friends/whale5.mp3","whale",function(){ var st=PK.st; if(st&&st.beat===12){ st.dlgDone=true; accent(st,"whale",0.55); } });
    } else if(S.rewardStep===0.5&&S.dlgDone){
      S.dlgDone=false; S.rewardStep=1; S.activeHero=null;
      speak(12); // щука «Ухуууу!» — существующая реплика как вокал
    } else if(S.rewardStep===1&&S.t>=S.speakUntil+0.3){
      S.rewardStep=2; S.dlgDone=false; S.activeHero="frog";
      playVoice("audio/friends/frog5.mp3","frog",function(){ var st=PK.st; if(st&&st.beat===12){ st.dlgDone=true; accent(st,"frog",0.55); st.frogJumps=[st.t]; } });
    } else if(S.rewardStep===2&&S.dlgDone){
      S.dlgDone=false; S.rewardStep=3; S.activeHero="clown";
      playVoice("audio/friends/clown5.mp3","clown",function(){ var st=PK.st; if(st&&st.beat===12){ st.dlgDone=true; accent(st,"clown",0.55); } });
    } else if(S.rewardStep===3&&S.dlgDone){
      S.dlgDone=false; S.rewardStep=4; S.activeHero="turtle";
      playVoice("audio/friends/turtle5.mp3","turtle",function(){ var st=PK.st; if(st&&st.beat===12){ st.dlgDone=true; accent(st,"turtle",0.55); } });
    } else if(S.rewardStep===4&&S.dlgDone){
      S.garlandFlash=S.t+1.4;
      var gb3=garlandBulb(7);
      spawnBurst(S,gb3.x,gb3.y,24,200);
      spawnBurst(S,300,90,20,190);
      pikeReact(S);
      S.beat=13; S.soloIdx=0; S.soloGot=0; S.listening=false; S.dlgDone=false; S.activeHero=null;
      speak(39); // «Ооооооо! Молодец! Помогаешь нам танцевать!»
      setStatus("Теперь каждый танцует по очереди в центре!");
    }
    if(Math.random()<0.07)spawnBubble(S,S.fishX-S.camX+(Math.random()-0.5)*280,PIKE.cy-70-Math.random()*70,3+Math.random()*3);
  }
  if(S.beat===13){
    // СОЛО ПО ОЧЕРЕДИ в центре экрана: на каждого 3 любых звука ребёнка, достаточно долго
    S.liftCur+=(-20-S.liftCur)*Math.min(1,dt*0.8);
    S.danceT=(S.danceT||0)+dt*1.8;
    var sOrder=["frog","clown","turtle","whale"];
    var sIdx=S.soloIdx||0;
    var whaleTgt13=(sIdx===3)?(S.camX+640):(S.fishX+740); // свой ход — кит в самом центре; пока танцует другой — подальше вправо и меньше
    S.whaleX+=(whaleTgt13-S.whaleX)*Math.min(1,dt*1.8);
    if(S.fountainUntil&&S.t<S.fountainUntil&&!(S.acc&&S.t<(S.acc.whale||0))){
      if(Math.random()<0.55)spawnBubble(S,(S.whaleX||6070)-S.camX-150,185,3+Math.random()*4);
    }
    if(S.soloLockUntil&&S.t>=S.soloLockUntil&&!S.listening){
      S.soloLockUntil=0;
    }
    if(S.instrDone&&!S.listening&&!S.soloLockUntil&&!S.voiceSpeaking&&S.t>=S.speakUntil+0.25){
      S.listening=true; S.listenT0=S.t; S.fallbackShown=false; S.activeHero=sOrder[sIdx];
      musicDuck(S);
      setStatus("Взрослый, повторите вместе с малышом: бум! Танцует "+["лягушка","клоун","черепаха","кит"][sIdx]+" в центре! ("+(S.soloGot||0)+" из 3)");
    }
    if(S.listening&&!S.voiceSpeaking){
      S.activeHero=sOrder[sIdx];
      var bS=boomNow(S)&&S.t>=S.speakUntil+0.25;
      var tapS=false;
      if(S.t-(S.listenT0||S.t)>=5)tapS=tapNow(S,(S.listenT0||0)+5);
      if(bS||tapS){
        S.lastPush=S.t;
        musicPlay(S);
        if(sIdx===0)S.frogJumps=[S.t];
        else if(sIdx===1)accent(S,"clown",1.4);
        else if(sIdx===2)accent(S,"turtle",1.4);
        else { accent(S,"whale",0.7); S.fountainUntil=S.t+1.7; playSfx("audio/ui/bigwin.mp3",0.45); }
        playSfx("audio/ui/pop.mp3",0.55);
        playSfx("audio/ui/jump.mp3",0.5);
        playSfx(sIdx===0?"audio/frog.mp3":(sIdx===2?"audio/ui/drop.mp3":"audio/ui/star.mp3"),0.3); // голосовой звук танцующего
        var gb4=garlandBulb(2+sIdx*3);
        spawnBurst(S,gb4.x,gb4.y+8,18,170);
        pikeReact(S);
        S.soloGot=(S.soloGot||0)+1;
        S.listening=false;
        if(S.soloGot>=3){
          S.soloIdx=sIdx+1; S.soloGot=0;
          if(S.soloIdx>=4){
            // благодарим малыша по очереди (бит 14, шаги в самом бите), потом финал
            S.beat=14; S.thanksStep=0; S.thanksStarted=false; S.dlgDone=false; S.activeHero=null;
            setStatus("Спасибо, малыш! Слушаем друзей…");
          } else {
            S.soloLockUntil=S.t+1.6;
            setStatus("Танцует "+["лягушка","клоун","черепаха","кит"][sIdx]+"!");
          }
        } else {
          S.soloLockUntil=S.t+1.2;
          setStatus("Танцует "+["лягушка","клоун","черепаха","кит"][sIdx]+"! Ещё бум: "+S.soloGot+" из 3");
        }
      } else if(S.t-(S.listenT0||S.t)>=5&&!S.fallbackShown){
        S.fallbackShown=true;
        setStatus("Тишина? Взрослый, нажмите на героя!");
      }
    }
    if(Math.random()<0.07)spawnBubble(S,S.fishX-S.camX+(Math.random()-0.5)*280,PIKE.cy-70-Math.random()*70,3+Math.random()*3);
  }
  if(S.beat===14){
    // Сначала каждый друг благодарит малыша за СВОЁ задание, потом синхронный финал и финальная фраза щуки
    if(S.musicStopAt&&S.t>=S.musicStopAt){ musicPause(S); S.musicStopAt=0; }
    S.liftCur+=(-20-S.liftCur)*Math.min(1,dt*0.8);
    S.whaleX+=((S.fishX+620)-S.whaleX)*Math.min(1,dt*1.5);
    var tw2=[["frog","audio/friends/frog6.mp3"],["clown","audio/friends/clown6.mp3"],["turtle","audio/friends/turtle6.mp3"],["whale","audio/friends/whale7.mp3"]];
    var tsx=S.thanksStep||0;
    if(!S.finaleSpoken&&tsx<4){
      if(!S.thanksStarted){
        S.thanksStarted=true; S.thanksT0=S.t; S.dlgDone=false;
        S.activeHero=tw2[tsx][0];
        if(tw2[tsx][0]==="frog")S.frogJumps=[S.t]; else accent(S,tw2[tsx][0],1.0);
        if(tw2[tsx][0]==="whale")S.fountainUntil=S.t+1.7;
        if(S.partyMusic)S.partyMusic.volume=0.12; // на благодарностях музыка намного тише, голоса вперёд
        playVoice(tw2[tsx][1],tw2[tsx][0],function(){ if(PK.st&&PK.st.beat===14)PK.st.dlgDone=true; });
      }
      if((S.dlgDone&&S.t-S.thanksT0>=1.2)||S.t-S.thanksT0>=2.5){
        S.thanksStarted=false; S.dlgDone=false; S.thanksStep=tsx+1;
        if(S.thanksStep>=4){
          S.activeHero=null; S.finalSyncT=S.t;
          accent(S,"frog",0.5); accent(S,"clown",0.5); accent(S,"turtle",0.5); accent(S,"whale",0.5);
          S.frogJumps=[S.t];
          spawnBurst(S,640,120,30,230); spawnBurst(S,300,80,20,200); spawnBurst(S,980,80,20,200);
          playSfx("audio/ui/bigwin.mp3",0.8);
          musicPlay(S); S.musicStopAt=S.t+3.4;
          setStatus("Финал! Слушаем щуку!");
        }
      }
    }
    if(S.finalSyncT&&!S.finaleSpoken&&S.t>=S.finalSyncT+0.55){
      S.finaleSpoken=true;
      speak(34);
    }
    if(S.finaleSpoken&&!S.endCalled&&S.t>=S.speakUntil+1.4){
      S.endCalled=true; // обычный переход сайта: кнопка «Завершить» -> финальное меню
      try{ var nb=document.getElementById("next"); if(nb&&/Завершить/.test(nb.textContent)&&typeof next==="function")next(); }catch(e){}
    }
    if(Math.random()<0.1)spawnBubble(S,S.fishX-S.camX+(Math.random()-0.5)*320,PIKE.cy-80-Math.random()*80,3+Math.random()*3);
  }
  if(S.awake&&S.lvl>0.35&&Math.random()<0.35)spawnBubble(S,S.fishX-S.camX+262,PIKE.cy+(S.liftCur||0)+24,3+S.lvl*5);
  // камера
  // ДИСКОТЕКА: пока кто-то говорит (щука или друг) — музыка на 25% тише, плавно; кончилась речь — вернулась.
  // Бит 14 не трогаем: на благодарностях она специально намного тише (0.12).
  if(S.partyMusic&&S.beat>=11&&S.beat<=13){
    var musBase=S.listening?0.40:0.68;
    var musTgt=(S.voiceSpeaking||S.t<S.speakUntil)?musBase*0.75:musBase;
    S.partyMusic.volume+=(musTgt-S.partyMusic.volume)*Math.min(1,dt*4);
  }
  // камера следует за рыбой по длинному миру (3840px): якорь рыбы в кадре — x=445
  var camTarget=Math.max(0,Math.min(4960,S.fishX-445));
  // (камера следует за рыбой: на порыве вперёд кадр продвигается к киту и возвращается следом)
  S.camX=camTarget; // камера ВСЕГДА жёстко за рыбой: никакой инерции и догоняющих откатов назад ни на одной остановке
  // --- отрисовка ---
  ctx.clearRect(0,0,W,H);
  // длинный мир: одна склеенная панорама 3360px, камера едет по ней (source-rect по camX)
  if(IMG.bg.complete&&IMG.bg.naturalWidth){
    ctx.drawImage(IMG.bg,Math.max(0,S.camX),0,1280,720,0,0,1280,720);
  } else { ctx.fillStyle="#2e8b96"; ctx.fillRect(0,0,W,H); }
  // золотое мерцание вдалеке справа вверху
  var gx=1240-S.camX+Math.sin(S.t*0.3)*26, gy=118+Math.sin(S.t*0.9)*7;
  var pulse2=0.5+0.5*Math.sin(S.t*1.7);
  var gl=ctx.createRadialGradient(gx,gy,2,gx,gy,66);
  gl.addColorStop(0,"rgba(255,214,90,"+(0.3+0.18*pulse2)+")"); gl.addColorStop(1,"rgba(255,214,90,0)");
  ctx.fillStyle=gl; ctx.fillRect(gx-70,gy-70,140,140);
  if(Math.random()<0.03)S.sparks.push({x:gx+(Math.random()-0.5)*56,y:gy+(Math.random()-0.5)*22,vx:0,vy:-9,life:1,r:2.2,gold:true});
  var bobY=Math.sin(S.t*(S.awake?1.0:0.7))*(S.awake?5:3)-Math.sin(Math.min(1,S.hop)*Math.PI)*16;
  var cx=S.fishX-S.camX+Math.sin(S.t*0.5)*8+(S.dashX||0);
  var cy=PIKE.cy+bobY+(S.liftCur||0);
  if(S.beat>=9&&S.beat<=14){ cx-=130; cy-=45; } // в финале щука выше и левее — хвост не закрывает лягушку (бит 15 — награда за цветы, НЕ финал!)
  var soloTgt=(S.beat===13&&S.activeHero)?-55:0; // на соло-танцах щука ещё уходит влево (плавно), центр — выступающему
  S.soloShift=(S.soloShift||0)+(soloTgt-(S.soloShift||0))*Math.min(1,dt*3);
  cx+=S.soloShift;
  if(S.fishX>1740&&S.fishX<2310&&cy>382)cy=382; // села на корягу — спокойно ждёт, без провала
  ctx.save(); ctx.fillStyle="rgba(10,50,54,0.20)";
  ctx.beginPath(); ctx.ellipse(cx,655,230,18,0,0,6.29); ctx.fill(); ctx.restore();
  drawFlower(ctx,S);
  drawLog(ctx,S);
  // (жемчужины больше нет — в гроте она зовёт друзей эхом, свет убрали)
  drawWhale(ctx,S);
  // (лилии больше нет — вместо неё проход сквозь грот, см. drawCaveFront на верхнем слое)
  drawSeamReeds(ctx,S);
  drawFriends(ctx,S,cx,cy);
  drawBubbles(ctx,S,dt);
  ctxT.clearRect(0,0,W,H);
  drawFishGL(S,cx,cy,amp,ctxT);
  drawCaveFront(ctxT,S);
  // торт: в пещере на камне до взятия (поверх переднего слоя — стоит на его камнях); в финале — на полянке
  if(IMG.cake&&IMG.cake.complete&&IMG.cake.naturalWidth){
    if(S.beat===5&&!S.cakeGot){
      var ckx=3520-S.camX-55;
      if(ckx>-140&&ckx<1420)ctxT.drawImage(IMG.cake,ckx,398,110,105);
    }
    if(S.beat===14){
      var ckx2=5780-S.camX-65;
      if(ckx2>-160&&ckx2<1440){
        ctxT.drawImage(IMG.cake,ckx2,556,130,124);
        // свечи торта реально светятся в финале: три мерцающих ореола над свечами
        var fl=0.55+0.3*Math.sin(S.t*9);
        ctxT.save(); ctxT.globalAlpha=fl;
        ctxT.drawImage(glowSprite("#ffd23f"),ckx2+32,540,30,30);
        ctxT.drawImage(glowSprite("#ffb35a"),ckx2+52,532,30,30);
        ctxT.drawImage(glowSprite("#ffd23f"),ckx2+72,540,30,30);
        ctxT.restore();
        if(Math.random()<0.12)spawnBurst(S,ckx2+65,575,3,55);
      }
    }
  }
  if(S.beat>=9&&S.beat<=14)drawPartyGarland(ctxT,S); // гирлянда по сегментам с бита приветствий; с танцев — полная (бит 15 — награда за цветы, гирлянды там НЕТ)
  // светомузыка танцев/пения/финала: вращающиеся лучи от гирлянды
  if(S.beat>=11&&S.beat<=14){
    ctxT.save();
    var rayCols=["#ffd23f","#ff8fab","#5aa9ff"];
    for(var ri=0;ri<3;ri++){
      var ang=S.t*0.7+ri*2.094;
      ctxT.globalAlpha=0.05+0.025*Math.sin(S.t*3+ri*2);
      ctxT.fillStyle=rayCols[ri];
      ctxT.beginPath(); ctxT.moveTo(640,110);
      ctxT.lineTo(640+Math.cos(ang-0.14)*950,110+Math.sin(ang-0.14)*950);
      ctxT.lineTo(640+Math.cos(ang+0.14)*950,110+Math.sin(ang+0.14)*950);
      ctxT.closePath(); ctxT.fill();
    }
    ctxT.restore();
  }
  // дискотека: цветные пятна света бродят по всему фону в такт танцу/пению/финалу
  if(S.beat>=11&&S.beat<=14){
    ctxT.save();
    ctxT.globalCompositeOperation="lighter";
    var discoCols=["#ff8fab","#5aa9ff","#ffd23f","#7ed957"];
    for(var di2=0;di2<4;di2++){
      var dcx=640+Math.cos(S.t*0.9+di2*1.7)*520;
      var dcy=300+Math.sin(S.t*1.3+di2*2.3)*220;
      ctxT.globalAlpha=0.10+0.05*Math.sin(S.t*4+di2*1.9);
      ctxT.drawImage(glowSprite(discoCols[di2]),dcx-280,dcy-280,560,560);
    }
    ctxT.restore();
  }
  // инвентарь иконками слева внизу (без слов): цветы по мере сбора, гирлянда, торт
  if(S.beat>=1){
    ctxT.save();
    var invX=14, invY=634;
    // иконки без плашки: мягкая тень под каждой, никаких острых углов
    ctxT.fillStyle="rgba(10,35,40,0.20)";
    var usedF=Math.round(((S.turtleN||0)/3)*5); // собранные цветы уходят в гирлянду черепахи по одному
    var nf=Math.max(0,Math.min(5,(S.pushes||0)-usedF));
    if(IMG.flower.complete&&IMG.flower.naturalWidth){
      for(var iv=0;iv<nf;iv++){
        ctxT.beginPath(); ctxT.ellipse(invX+iv*44+20,invY+42,20,6,0,0,6.29); ctxT.fill();
        ctxT.drawImage(IMG.flower,invX+iv*44,invY+2,40,40);
      }
    }
    var slotX=invX+228;
    if(S.garlandGot&&!(S.frogN>=3)&&IMG.garland.complete&&IMG.garland.naturalWidth){
      ctxT.drawImage(IMG.garland,slotX,invY+20,86,19); // лягушка повесила её — иконка исчезает
      slotX+=96;
    }
    if(S.cakeGot&&S.beat<14&&IMG.cake.complete&&IMG.cake.naturalWidth){
      ctxT.drawImage(IMG.cake,slotX,invY+4,42,40); // в финале торт поставлен на полянку — иконка исчезает
    }
    ctxT.restore();
  }
  // ПОДСКАЗКА «ТВОЙ ХОД» на всю игру: когда игра ждёт звук ребёнка — края экрана мягко
  // светятся синеньким и спокойно «дышат»; когда говорят персонажи или идёт само действие —
  // свечение плавно гаснет. Ребёнку видно: светится — теперь твой звук, погасло — слушаем.
  var wantCue=S.awake&&!S.voiceSpeaking&&S.t>=S.speakUntil&&(
    S.listening||S.beat===1||(S.beat===2&&!S.autoSwim)||
    (S.beat===4&&!S.autoSwim2&&(S.echoes||0)<3)||S.beat===6);
  S.cueAmt=(S.cueAmt||0)+((wantCue?1:0)-(S.cueAmt||0))*Math.min(1,dt*3);
  if(S.cueAmt>0.02){
    var ca=S.cueAmt*(0.31+0.09*Math.sin(S.t*2.4));
    var vg=ctxT.createRadialGradient(640,360,280,640,360,760);
    vg.addColorStop(0,"rgba(130,210,255,0)");
    vg.addColorStop(0.55,"rgba(130,210,255,0)");
    vg.addColorStop(1,"rgba(110,190,255,"+ca.toFixed(3)+")");
    ctxT.save(); ctxT.fillStyle=vg; ctxT.fillRect(0,0,W,H);
    // мягкие световые пятна в углах: на бирюзовой воде видно, что экран «ждёт» звук
    ctxT.globalCompositeOperation="lighter";
    ctxT.globalAlpha=Math.min(1,S.cueAmt*0.40*(0.82+0.18*Math.sin(S.t*2.4)));
    var cs=430;
    ctxT.drawImage(glowSprite("#6db9ff"),-cs*0.55,-cs*0.55,cs,cs);
    ctxT.drawImage(glowSprite("#6db9ff"),1280-cs*0.45,-cs*0.55,cs,cs);
    ctxT.drawImage(glowSprite("#6db9ff"),-cs*0.55,720-cs*0.45,cs,cs);
    ctxT.drawImage(glowSprite("#6db9ff"),1280-cs*0.45,720-cs*0.45,cs,cs);
    ctxT.restore();
  }
  // кольцо вокруг активного/говорящего героя (на слушании и когда кто-то говорит) + полоса длинного звука
  var ringWho=(S.voiceSpeaking&&S.voiceWho)?S.voiceWho:S.activeHero;
  if((S.listening||S.voiceSpeaking)&&ringWho&&S.hsPos&&S.hsPos[ringWho]&&S.beat>=10){
    var hp=S.hsPos[ringWho];
    var fbOn=(S.longWait>=3)||((S.listenT0||0)>0&&S.t-S.listenT0>=5);
    var rr2=(ringWho==="whale"?118:92)+Math.sin(S.t*5)*7+(fbOn?14:0);
    var ringX=ringWho==="whale"?hp.x-150:hp.x;
    ctxT.save();
    ctxT.lineWidth=fbOn?9:6;
    ctxT.strokeStyle=fbOn?"rgba(255,210,63,0.98)":"rgba(255,255,255,0.9)";
    ctxT.shadowColor="rgba(255,210,63,0.9)"; ctxT.shadowBlur=fbOn?22:10;
    ctxT.beginPath(); ctxT.arc(ringX,hp.y,rr2,0,6.29); ctxT.stroke();
    ctxT.shadowBlur=0;
    ctxT.restore();
  }
  if(S.longActive&&(S.beat===10||S.beat===12)&&S.listening){
    ctxT.save();
    ctxT.fillStyle="rgba(10,35,40,0.72)";
    ctxT.beginPath(); ctxT.rect(430,185,420,24); ctxT.fill();
    ctxT.fillStyle="#ffd23f";
    ctxT.fillRect(434,189,412*Math.max(0,Math.min(1,S.longFill||0)),16);
    ctxT.strokeStyle="rgba(255,255,255,0.9)"; ctxT.lineWidth=2;
    ctxT.beginPath(); ctxT.rect(430,185,420,24); ctxT.stroke();
    ctxT.restore();
  }
  drawRipples(ctxT,S,dt);
  if(S.beat>=1&&S.beat<=2){
    ctxT.save(); ctxT.font="30px 'Segoe UI',sans-serif"; ctxT.textAlign="left";
    for(var si=0;si<5;si++){
      ctxT.fillStyle=si<S.pushes?"#ffd23f":"rgba(255,255,255,0.4)";
      ctxT.fillText("★",22+si*36,46);
    }
    ctxT.restore();
  }
  // листа больше нет: она просто спала в камышах (буквы «z» у носа)
  drawSparks(ctxT,S,dt);
  drawSpeech(ctxT,S,cx+240,cy-96);
  drawZzz(ctxT,S,dt);
  if(/[?&]pikeDebug=1/.test(location.search)){
    var micD=false; try{ micD=typeof MIC!=="undefined"&&!!MIC; }catch(e){}
    var dbg=["beat="+S.beat,"line="+S.line,"t="+S.t.toFixed(1),"speakUntil="+S.speakUntil.toFixed(1),
      "lvl="+S.lvl.toFixed(2),"raw="+(S.rawLvl||0).toFixed(2),"pushes="+S.pushes,
      "chainArmed="+(S.chainArmed?1:0),"mic="+(micD?"ON":"off"),
      "pkAC="+(pkAC?(pkAC.state||"?"):"none"),"bufs="+Object.keys(bufCache).length,
      "fishX="+Math.round(S.fishX),"camX="+Math.round(S.camX)];
    ctxT.save();
    ctxT.fillStyle="rgba(10,30,35,0.82)";
    ctxT.fillRect(14,560,330,150);
    ctxT.fillStyle="#ffe9a8"; ctxT.font="700 19px monospace"; ctxT.textAlign="left"; ctxT.textBaseline="top";
    for(var di=0;di<dbg.length;di++)ctxT.fillText(dbg[di],26,568+di*18);
    ctxT.restore();
  }
  // стартовая настройка микрофона: пока микрофон не включён — подсказка прямо в кадре
  var micOn=false;
  try{ micOn=typeof MIC!=="undefined"&&!!MIC; }catch(e){}
  if(S.micBtn)S.micBtn.style.display=micOn?"none":"";
  if(micOn&&!S.micOnT)S.micOnT=S.t;
  if(S.startPop&&S.startPop.style.display!=="none"){
    if(S.awake){ S.startPopClosed=true; S.startPop.style.display="none"; }
    else if(micOn&&S.t-(S.micOnT||S.t)>=2.5&&!S.startPopDone){
      S.startPopDone=true;
      var stp9=S.startPop.querySelector("#pkStartStep");
      if(stp9)stp9.textContent="Готово! Теперь погудите вместе с малышом — щука проснётся.";
    }
  }
  if(!S.awake&&S.beat===0){
    var manNow2=false; try{ manNow2=typeof manual!=="undefined"&&manual; }catch(e){}
    var stg=(!micOn&&!manNow2)?0:((micOn&&!manNow2&&S.t-(S.micOnT||S.t)<2.5)?1:2);
    ctxT.save();
    ctxT.font="700 27px 'Segoe UI',sans-serif";
    var ht=stg===0?"Взрослый, включите микрофон и разрешите доступ":(stg===1?"Настраиваю микрофон по звуку… Помолчите секунду":"Теперь погудите вместе с малышом!");
    var hw=ctxT.measureText(ht).width+44, hx=(1280-hw)/2, hy=16;
    ctxT.fillStyle="rgba(20,70,78,0.9)";
    rr(ctxT,hx,hy,hw,54,18); ctxT.fill();
    ctxT.fillStyle="#ffe9a8"; ctxT.textAlign="center"; ctxT.textBaseline="middle";
    ctxT.fillText(ht,hx+hw/2,hy+28);
    ctxT.restore();
  }
};
})();
