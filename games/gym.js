/* «Разминка для язычка» (l=32, короткая, 5 упражнений) и «Артикуляционная гимнастика» (l=33, все 14).
   Кадры героев: assets/gym/<герой>_<n>.webp (собираются gym/build_frames.py из листов gym/art2).
   Подключается после games2.js и добавляет свои занятия в те же списки window.NG. */
(function(){
"use strict";
const NG=window.NG;
const SRC=(who,n)=>"assets/gym/"+who+"_"+n+".webp";

/* ---------- кадры девочки ---------- */
const G={rest:1,aaa:2,teeth:3,tube:4,open:5,left:6,right:7,up:8,down:9,happy:10,cheekL:11,cheekR:12,flat:13,narrow:14,cup:15,mushroom:16,palate:17,low:5 /* кадр 18 получился с сердитыми бровями, не используем */,lickL:19,lickR:20,c1:23,c2:24,c3:25,c4:26,c5:27,c6:28};

/* круг языком перед зубами: слева сверху, верх, справа сверху, справа снизу, низ, слева снизу */
const RING=[["c1",5],["c2",6],["c3",7],["c4",8],["c5",9],["c6",10]];
/* ---------- сценарии ----------
   hold: подготовка → движение → удержание (счёт задаёт взрослый) → отдых, reps раз
   alt:  подготовка → по очереди позы a/b, count движений */
const P=(g,a,who)=>({g:G[g],a,who});
const EX={
 hippo:{n:"Бегемотик",who:"hippo",bg:"pond",say:"Открывай широко рот, как большой бегемот!",how:"Широко открыть рот и держать. Потом спокойно закрыть.",skill:"Подвижность нижней челюсти: открываем широко и держим.",
   type:"hold",reps:3,rest:P("rest",1),ready:P("open",2),pose:P("aaa",3),joy:P("happy",4),word:"А-а-ам!",off:"Закрыли",snd:[220,330]},
 frog:{n:"Лягушка",who:"frog",bg:"meadow",say:"Улыбнись, как лягушка. Покажи зубки!",how:"Широко улыбнуться, показать сомкнутые зубки и держать. Потом расслабить губы.",skill:"Подвижность губ: широкая улыбка.",
   type:"hold",reps:3,rest:P("rest",1),pose:P("teeth",2),joy:P("teeth",3),word:"Улыбка!",off:"Отдыхаем",snd:[390,520]},
 elephant:{n:"Слоник",who:"elephant",bg:"savanna",say:"Тяни губки вперёд, как слоник хоботок!",how:"Сомкнутые губы вытянуть вперёд трубочкой и держать. Потом расслабить.",skill:"Подвижность губ: вытягиваем трубочкой.",
   type:"hold",reps:3,rest:P("rest",1),ready:P("rest",2),pose:P("tube",3),joy:P("happy",4),word:"У-у-у!",off:"Отдыхаем",snd:[300,250]},
 duo:{n:"Лягушка и слоник",who:"duo",bg:"meadow",say:"Лягушка! Слоник! Улыбаемся и тянем губки.",how:"Чередовать улыбку и трубочку. Следить, чтобы губы двигались до конца.",skill:"Переключение губ: улыбка и трубочка по очереди.",
   type:"alt",count:8,rest:P("rest",1,"frog"),ready:P("rest",1,"frog"),a:P("teeth",2,"frog"),b:P("tube",3,"elephant"),wa:"Лягушка!",wb:"Слоник!",sa:520,sb:300},
 hamster:{n:"Хомячок",who:"hamster",bg:"room",say:"Надуй щёчку, как хомячок. Теперь другую!",how:"Надуть одну щёку, сдуть. Потом другую. Губы закрыты.",skill:"Подвижность щёк: надуваем по очереди.",
   type:"alt",count:8,rest:P("rest",1),ready:P("rest",1),a:P("cheekL",2),mid:P("rest",1),b:P("cheekR",3),wa:"Пуф! Щёчка",wb:"Пуф! Другая",sa:260,sb:300,joy:P("happy",4)},
 pancake:{n:"Блинчик",who:"bear",bg:"kitchen",say:"Положи язычок на губу, как мягкий блинчик.",how:"Улыбнуться, положить широкий расслабленный язык на нижнюю губу и держать неподвижно.",skill:"Расслабление языка: широкий спокойный язык.",
   type:"hold",reps:3,rest:P("rest",1),ready:P("open",2),pose:P("flat",3),joy:P("flat",4),word:"Блинчик!",off:"Спрятали",snd:[330,390]},
 snake:{n:"Змейка",who:"snake",bg:"meadow",say:"Выглянул язычок, как у змейки, и спрятался!",how:"Рот открыт. Высунуть узкий язык вперёд и спрятать. Рот не закрывать.",skill:"Узкий язык: вперёд и назад.",
   type:"alt",count:8,half:true,rest:P("rest",1),ready:P("open",2),a:P("narrow",3),b:P("open",2),wa:"Выглянул!",wb:"Спрятался",sa:620,sb:420,joy:P("happy",4)},
 clock:{n:"Часики",who:"puppy",bg:"room",clock:true,say:"Тик-так, влево и вправо!",how:"Улыбнуться, открыть рот. Кончик языка тянется то в один уголок, то в другой. Подбородок не двигается.",skill:"Движения языка из стороны в сторону.",
   type:"alt",count:8,rest:P("rest",4),ready:P("open",1),a:P("left",2),mid:P("open",1),b:P("right",3),wa:"Тик",wb:"Так",sa:1250,sb:930,tick:true},
 swing:{n:"Качели",who:"squirrel",bg:"meadow",say:"Качаемся язычком: вверх и вниз!",how:"Улыбнуться, открыть рот. Тянуть язык то вверх к носу, то вниз к подбородку. Челюсть не двигается.",skill:"Движения языка вверх и вниз.",
   type:"alt",count:8,rest:P("rest",4),ready:P("open",1),a:P("up",2),mid:P("open",1),b:P("down",3),wa:"Вверх!",wb:"Вниз!",sa:660,sb:392,sway:true},
 jam:{n:"Котик и варенье",who:"cat",bg:"kitchen",say:"Слижи вкусное варенье с верхней губки!",how:"Рот открыт. Широким языком облизать верхнюю губу. Нижняя губа не помогает.",skill:"Язык вверх: облизываем верхнюю губу.",
   type:"alt",count:6,rest:P("rest",1),ready:P("open",1),a:P("lickL",2),mid:P("up",2),b:P("lickR",3),wa:"Ням!",wb:"Ещё!",sa:520,sb:600,joy:P("happy",4),endWord:"Чисто!"},
 brush:{n:"Чистим зубки",who:"beaver",bg:"bath",say:"Почистим зубки язычком: по кругу!",how:"Улыбнуться, приоткрыть рот. Языком вести по кругу перед зубами, под губами: вдоль верхней губы, потом вдоль нижней. Сначала в одну сторону, потом в другую.",skill:"Круговые движения языка перед зубами.",
   type:"circle",count:6,rest:P("rest",1),ready:P("open",1),ring:RING.map(r=>P(r[0],r[1])),joy:P("happy",4),endWord:"Блестят!"},
 cup:{n:"Чашечка",who:"mouse",bg:"kitchen",say:"Сделай из язычка чашечку для чая!",how:"Открыть рот, высунуть широкий язык, поднять его края и кончик вверх. Держать, нижней губой не помогать.",skill:"Форма языка «чашечка»: подготовка к шипящим звукам.",
   type:"hold",reps:3,rest:P("rest",1),ready:P("open",2),pose:P("cup",3),joy:P("cup",3),word:"Чашечка!",off:"Отдыхаем",snd:[440,580]},
 horse:{n:"Лошадка",who:"horse",bg:"meadow",say:"Поцокай язычком, как лошадка!",how:"Улыбнуться, открыть рот. Присасывать язык к нёбу и щёлкать. Нижняя челюсть не прыгает.",skill:"Сила и подвижность языка: щёлканье.",
   type:"alt",count:10,rest:P("rest",1),ready:P("open",1),a:P("palate",2),b:P("low",3),wa:"Цок!",wb:"Цок!",sa:1500,sb:760,tick:true,fast:true,joy:P("happy",4)},
 mushroom:{n:"Грибок",who:"hedgehog",bg:"forest",say:"Приклей язычок наверху, как шляпку грибка!",how:"Широко открыть рот и присосать весь язык к нёбу. Держать. Рот не закрывать.",skill:"Подъём языка: растягиваем подъязычную связку.",
   type:"hold",reps:3,rest:P("rest",1),ready:P("open",2),pose:P("mushroom",3),joy:P("mushroom",3),word:"Грибок!",off:"Отклеили",snd:[350,500]}
};
const ORDER=["hippo","frog","elephant","duo","hamster","pancake","snake","clock","swing","jam","brush","cup","horse","mushroom"];

/* короткая разминка: бегемотик, одно для губ и три для языка; набор меняется каждый день */
function daySet(){
  const d=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
  const lips=["frog","elephant","duo","hamster"], tongue=["pancake","snake","clock","swing","jam","brush","cup","horse","mushroom"];
  const pick=["hippo",lips[d%lips.length]];
  for(let i=0;i<3;i++) pick.push(tongue[(d*3+i)%tongue.length]);
  return ORDER.filter(k=>pick.includes(k));
}

const thumbOf=k=>{ const e=EX[k]; return k==="duo"?SRC("frog",2):SRC(e.who,k==="hippo"?3:(e.type==="hold"?e.pose.a:(e.ring?e.ring[0].a:e.a.a))); };
function lesson(gIdx,name,title,aim,plan,keys){
  NG.groups.push({name}); NG.titles.push(title); NG.aims.push(aim); NG.plans.push(plan);
  keys.forEach(k=>NG.pics.push({kind:"gym",g:gIdx,ex:k,alpha:true,thumb:thumbOf(k),title:EX[k].n,level:"Артикуляционная гимнастика",
    info:{skill:EX[k].skill,say:"Сядьте рядом, лучше перед зеркалом. Прочитайте фразу, покажите движение сами и только потом нажмите «Начать»."}}));
}
lesson(31,"Разминка для язычка","Разминка для язычка: 5 минут","подвижность губ и языка: короткая разминка перед играми",
  [["Пять упражнений","Набор меняется каждый день"],["Смотрим и повторяем","Зверёк и девочка показывают движение"],["Темп и удержание","Взрослый настраивает под ребёнка"]],daySet());
lesson(32,"Артикуляционная гимнастика","Артикуляционная гимнастика: 14 упражнений","подвижность губ и языка: все упражнения по порядку, от губ к языку",
  [["Губы и щёки","Бегемотик, лягушка, слоник, хомячок"],["Язык","Блинчик, змейка, часики, качели и другие"],["Темп и удержание","Взрослый настраивает под ребёнка"]],ORDER);

/* ---------- оформление ---------- */
const css=`
.gym{position:absolute;inset:0;container-type:size;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:1.2cqw;padding:1.2cqw;background:linear-gradient(160deg,#fff4dc,#ffe6bf)}
.gy-an,.gy-girl{position:relative;border-radius:2.4cqw;overflow:hidden;box-shadow:0 .8cqw 1.8cqw rgba(120,80,30,.16);container-type:size}
.gy-girl{background:linear-gradient(160deg,#fffaf0,#ffe9cc)}
.bg-pond{background:linear-gradient(#dff2fb 0 58%,#bfe3e6 58.3%,#8fcbd4)}
.bg-meadow{background:linear-gradient(#dff1fb 0 66%,#bfe3a4 66.3%,#8fc673)}
.bg-savanna{background:linear-gradient(#fdf0d2 0 66%,#efd08e 66.3%,#dcb264)}
.bg-room{background:linear-gradient(#fff3dc 0 72%,#e9c79a 72.3%,#dcb383)}
.bg-kitchen{background:linear-gradient(#fdeee4 0 70%,#d9a877 70.3%,#c38c58)}
.bg-bath{background:linear-gradient(#e3f3f5 0 70%,#a9d4d8 70.3%,#8cc0c6)}
.bg-forest{background:linear-gradient(#e6f2e6 0 66%,#a9cd8f 66.3%,#79a862)}
.gy-actor{position:absolute;left:3%;right:3%;top:9%;bottom:3%;transform-origin:50% 90%;animation:gybr 3.6s ease-in-out infinite}
.gy-girl .gy-actor{animation-duration:4.4s;animation-delay:-1.7s}
@keyframes gybr{0%,100%{transform:scale(1) rotate(-.5deg)}50%{transform:scale(1.014,.99) rotate(.5deg)}}
.gy-in{position:absolute;inset:0;transform-origin:50% 90%;transition:transform .28s cubic-bezier(.3,1.5,.5,1)}
.gy-actor{container-type:size}.gy-in.sq{inset:auto;left:50%;top:50%;width:min(100cqw,100.27cqh);aspect-ratio:366/365;translate:-50% -50%}
.gy-in.bounce{animation:gyb .38s cubic-bezier(.3,1.5,.5,1)}
@keyframes gyb{35%{transform:scale(1.025,.975)}}
.gy-in img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center;opacity:0;pointer-events:none;filter:drop-shadow(0 1cqh .9cqh rgba(80,45,10,.2))}
.gy-in img.eye{filter:none;z-index:99;opacity:0}
.gy-two{position:absolute;top:12%;bottom:3%;width:49%;transition:transform .45s cubic-bezier(.3,1.5,.5,1),opacity .35s,filter .35s}
.gy-two.l{left:1%}.gy-two.r{right:1%}.gy-two.idle{opacity:.55;transform:scale(.82);filter:saturate(.7)}
.gy-two .gy-actor{top:0;bottom:0}
.gy-tag{position:absolute;left:3%;top:3%;z-index:3;background:rgba(255,255,255,.86);border-radius:99px;padding:1cqh 3cqw;font-weight:800;font-size:clamp(11px,4cqw,18px);color:#7a5a38}
.gy-big{position:absolute;right:3%;top:3%;z-index:4;font-weight:900;font-size:clamp(20px,8.5cqw,54px);line-height:1;color:#c4561f;text-shadow:0 .6cqw 0 #fff,0 0 2cqw #fff;max-width:75%;text-align:right}
.gy-big.num{font-size:clamp(34px,17cqw,104px)}
.gy-big.pop{animation:gypop .4s cubic-bezier(.3,1.7,.5,1)}
@keyframes gypop{from{transform:scale(.4);opacity:0}}
.gy-bar{grid-column:1/-1;display:flex;align-items:center;gap:1.6cqw;background:#fffaf1;border-radius:2cqw;padding:1.1cqw 1.4cqw 1.1cqw 2cqw;box-shadow:0 .6cqw 1.4cqw rgba(120,80,30,.12)}
.gy-say{flex:1;min-width:0}.gy-say small{display:block;font-weight:800;font-size:1.5cqw;color:#1d726a}
.gy-say b{display:block;font-size:2.55cqw;line-height:1.2;color:#4a3b2e}
.gy-dots{display:flex;gap:.7cqw;flex-wrap:wrap;justify-content:flex-end;max-width:24cqw}
.gy-dots i{width:1.5cqw;height:1.5cqw;border-radius:50%;background:#e3d3ba;transition:.3s}.gy-dots i.on{background:#f0a62b;transform:scale(1.25)}
.gy-go{border:0;cursor:pointer;font:inherit;font-weight:800;font-size:2.4cqw;color:#fff;background:#f0a62b;border-radius:99px;padding:1.5cqw 2.8cqw;box-shadow:0 .5cqw 0 rgba(0,0,0,.12);white-space:nowrap}
.gy-go.free{background:#1d726a;animation:pulse2 1.8s ease-in-out infinite}
.gy-clock{position:absolute;left:3%;top:20%;width:22%;z-index:1;pointer-events:none}
.gy-an.has-clock .gy-actor{left:22%;right:0}
.gy-opts{display:flex;gap:8px;flex-wrap:wrap}
@media (max-width:900px) and (orientation:portrait){
 .gym{grid-template-columns:1fr 1fr;gap:2cqw;padding:2cqw}
 
 .gy-bar{flex-wrap:wrap;gap:2cqw}.gy-say{flex-basis:100%}.gy-say small{font-size:2.8cqw}.gy-say b{font-size:4cqw}
 .gy-dots{max-width:none;flex:1;justify-content:flex-start}.gy-dots i{width:2.6cqw;height:2.6cqw}.gy-go{font-size:4cqw;padding:2.2cqw 5cqw}
}`;
document.head.insertAdjacentHTML("beforeend","<style>"+css+"</style>");

const clockSvg=()=>{ let m=""; for(let i=0;i<12;i++){ const a=i*Math.PI/6; m+=`<circle cx="${205+Math.sin(a)*112}" cy="${235-Math.cos(a)*112}" r="${i%3?7:12}" fill="#8a5a34"/>`; }
  return `<svg class="gy-clock" viewBox="20 20 370 660"><defs><linearGradient id="gyw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d98a52"/><stop offset="1" stop-color="#a95c30"/></linearGradient><radialGradient id="gyg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#e09a1c"/></radialGradient></defs>
  <g style="filter:drop-shadow(0 10px 8px rgba(90,50,15,.28))"><g class="pend" style="transform-origin:205px 300px;transition:transform .55s cubic-bezier(.45,0,.55,1)"><rect x="196" y="360" width="18" height="250" rx="9" fill="url(#gyg)"/><circle cx="205" cy="618" r="50" fill="url(#gyg)"/></g>
  <path d="M45,150 Q205,-70 365,150 L365,370 Q365,410 325,410 L85,410 Q45,410 45,370 Z" fill="url(#gyw)"/><circle cx="205" cy="235" r="140" fill="#fff6e2" stroke="#7d4524" stroke-width="14"/>${m}
  <path d="M205,235 L205,158" stroke="#4b2a18" stroke-width="14" stroke-linecap="round"/><path d="M205,235 L262,262" stroke="#4b2a18" stroke-width="16" stroke-linecap="round"/><circle cx="205" cy="235" r="15" fill="url(#gyg)"/></g></svg>`; };

/* ---------- герой: стопка кадров с мягкой сменой ---------- */
function actor(box,who,frames,eyes){
  const a=document.createElement("div"); a.className="gy-actor"; a.innerHTML='<div class="gy-in"></div>'; box.appendChild(a);
  const inner=a.firstChild, img={}; let z=1, now=0, hide=null;
  if(eyes){ inner.classList.add("sq"); }
  frames.forEach(n=>{ const e=new Image(); e.src=SRC(who,n); e.alt=""; e.draggable=false; img[n]=e; inner.appendChild(e); });
  const eyeEls=(eyes||[]).map(clip=>{ const e=new Image(); e.src=SRC(who,G.happy); e.className="eye"; e.alt=""; e.style.clipPath=clip; inner.appendChild(e); return e; });
  return {
    el:a,
    show(n,ms){
      if(n===now||!img[n]) return; const nxt=img[n]; now=n; clearTimeout(hide);
      nxt.style.transition="none"; nxt.style.opacity=0; nxt.style.zIndex=++z; void nxt.offsetWidth;
      nxt.style.transition=`opacity ${ms||0}ms ease-in-out`; nxt.style.opacity=1;
      /* старый кадр остаётся под новым, пока тот не проявился: герой не «просвечивает» */
      hide=setTimeout(()=>{ for(const k in img) if(+k!==now) img[k].style.opacity=0; },(ms||0)+30);
      if(ms){ inner.classList.remove("bounce"); void inner.offsetWidth; inner.classList.add("bounce"); }
    },
    blink(){ if(now===G.happy) return; eyeEls.forEach(e=>e.style.opacity=1); setTimeout(()=>eyeEls.forEach(e=>e.style.opacity=0),150); },
    lean(deg){ inner.style.transform=deg?`rotate(${deg}deg)`:""; }
  };
}
/* области глаз девочки для моргания (проценты кадра), подбираются по assets/gym/girl_10.webp */
const GIRL_EYES=["ellipse(10.5% 10% at 35% 46%)","ellipse(10.5% 10% at 67% 46%)"];

/* ---------- состояние ---------- */
const ST={}; let tempo=1, holdN=5, timer=null, blinkT=null;
const frameSet=e=>[...new Set([e.rest,e.ready,e.pose,e.joy,e.a,e.b,e.mid].concat(e.ring||[]).filter(Boolean))];
function make(s,p){
  const e=EX[p.ex], idx=PICS.indexOf(p);
  s.innerHTML=`<div class="gym"><div class="gy-an bg-${e.bg}${e.clock?" has-clock":""}">${e.clock?clockSvg():""}<div class="gy-big"></div></div>
    <div class="gy-girl"><span class="gy-tag">Смотри на губы и повторяй</span></div>
    <div class="gy-bar"><div class="gy-say"><small>Взрослый говорит</small><b>«${e.say}»</b></div><div class="gy-dots"></div><button type="button" class="gy-go">▶ Начать</button></div></div>`;
  const root=s.firstChild;
  ST[idx]={p,e,root,built:false,state:"idle"};
  root.querySelector(".gy-go").onclick=ev=>{ ev.stopPropagation(); toggle(); };
}
/* картинки героев загружаются только при открытии упражнения */
function build(st){
  if(st.built) return; st.built=true;
  const e=st.e, box=st.root.querySelector(".gy-an"), gbox=st.root.querySelector(".gy-girl");
  const poses=frameSet(e);
  st.animals={};
  if(e.who==="duo"){
    [["frog","l"],["elephant","r"]].forEach(([who,side])=>{ const w=document.createElement("div"); w.className="gy-two "+side; box.appendChild(w);
      const frames=[...new Set([1].concat(poses.filter(q=>q.who===who).map(q=>q.a)))]; const ac=actor(w,who,frames); ac.wrap=w; ac.show(1,0); st.animals[who]=ac; });
  } else { const ac=actor(box,e.who,[...new Set(poses.map(q=>q.a))]); st.animals[e.who]=ac; }
  st.girl=actor(gbox,"girl",[...new Set(poses.map(q=>q.g).concat([G.rest,G.happy]))],GIRL_EYES);
  st.dotsN=e.type==="hold"?e.reps:e.count;
}
function pose(st,q,ms){
  st.girl.show(q.g,ms);
  if(st.e.who==="duo"){ for(const who in st.animals){ const ac=st.animals[who], on=q.who===who; ac.wrap.classList.toggle("idle",!on&&q.a!==1); ac.show(on?q.a:1,ms); } }
  else st.animals[st.e.who].show(q.a,ms);
}
function big(st,text,num){ const b=st.root.querySelector(".gy-big"); b.textContent=text; b.classList.toggle("num",!!num); b.classList.remove("pop"); void b.offsetWidth; if(text) b.classList.add("pop"); }
function dots(st,n){ st.root.querySelector(".gy-dots").innerHTML=Array.from({length:st.dotsN},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join(""); }
function lean(st,side){
  if(st.e.clock){ const pd=st.root.querySelector(".pend"); if(pd) pd.style.transform=`rotate(${-side*24}deg)`; }
  const d=st.e.clock?2.4:(st.e.sway?4.5:0);
  if(d){ st.animals[st.e.who].lean(side*d); st.girl.lean(side*(st.e.clock?1.4:1.2)); }
}
function beep(f,f2,dur,vol,type){ try{ tone(f,f2||f,dur||.18,vol||.05,type||"sine"); }catch(x){} }

/* план упражнения: список шагов {d: секунды, run()} */
function plan(st){
  const e=st.e, a=[], add=(d,run,fixed)=>a.push({d:fixed?d:d*tempo,run});
  const go=(q,ms)=>pose(st,q,Math.round(ms*Math.min(1.2,tempo)));
  if(e.type==="hold"){
    for(let r=0;r<e.reps;r++){
      if(e.ready) add(.55,()=>{ go(e.ready,260); big(st,""); });
      add(.8,()=>{ go(e.pose,320); big(st,e.word); beep(e.snd[0],e.snd[1],.35,.05); });
      if(holdN===0) a.push({d:Infinity,hold:true,run:()=>{ big(st,"1",true); st.count=1; }});
      else for(let n=1;n<=holdN;n++) add(.82,()=>{ big(st,String(n),true); fx("tick"); if(n===holdN&&e.joy) go(e.joy,240); });
      add(.9,()=>{ go(e.rest,320); big(st,e.off); dots(st,r+1); beep(e.snd[1],e.snd[0],.3,.035); });
      add(.55,()=>big(st,""));
    }
  } else if(e.type==="circle"){
    add(.8,()=>{ go(e.ready,260); big(st,"Приготовились"); });
    for(let r=0;r<e.count;r++){
      const back=r>=e.count/2;                      /* половина кругов в одну сторону, половина в другую */
      for(let i=0;i<6;i++){
        const n=back?(6-i)%6:i;
        add(.46,()=>{ go(e.ring[n],300); lean(st,0); if(i===0){ big(st,back?"Обратно":"По кругу"); beep(back?420:520,back?520:660,.16,.035,"triangle"); } });
      }
      add(.05,()=>dots(st,r+1));
    }
    add(.7,()=>{ go(e.ready,260); big(st,""); });
    add(.7,()=>{ go(e.rest,300); });
  } else {
    const k=e.fast?.62:1;
    add(.8,()=>{ go(e.ready,260); big(st,"Приготовились"); });
    const total=e.half?e.count*2:e.count;
    for(let i=0;i<total;i++){
      const first=i%2===0, q=first?e.a:e.b;
      if(e.mid&&i>0) add(.22*k,()=>{ go(e.mid,170); lean(st,0); });
      add((e.mid?.82:1)*k,()=>{ go(q,e.fast?110:230); lean(st,first?-1:1); big(st,first?e.wa:e.wb);
        const f=first?e.sa:e.sb; if(e.tick) fx("gymtick",first?1:.85); else beep(f,f*1.1,.18,.045,"triangle");
        dots(st,e.half?Math.floor(i/2)+1:i+1); });
    }
    add(.7,()=>{ go(e.mid||e.ready,220); lean(st,0); big(st,""); });
    add(.7,()=>{ go(e.rest,300); });
  }
  return a;
}
function label(st){
  const b=st.root.querySelector(".gy-go"), free=st.state==="run"&&st.steps[st.i]&&st.steps[st.i].hold;
  b.classList.toggle("free",!!free);
  b.textContent=free?"Отпустили ✓":st.state==="run"?"❚❚ Пауза":st.state==="pause"?"▶ Дальше":st.state==="done"?"↻ Ещё раз":"▶ Начать";
  const s=document.getElementById("gyGo"); if(s&&ST[cur]===st) s.textContent=b.textContent;
}
function step(st){
  clearTimeout(timer);
  if(ST[cur]!==st||st.state!=="run") return;
  const s=st.steps[st.i];
  if(!s){ finish(st); return; }
  s.run(); label(st);
  if(s.hold){ timer=setInterval(()=>{ st.count++; big(st,String(st.count),true); fx("tick"); },900*tempo); return; }
  st.began=performance.now(); st.left=s.d;
  timer=setTimeout(()=>{ st.i++; step(st); },s.d*1000);
}
function finish(st){
  st.state="done"; const e=st.e;
  if(e.joy&&e.who!=="duo"){ st.animals[e.who].show(e.joy.a,300); } else pose(st,e.rest,300);
  st.girl.show(G.happy,300); big(st,e.endWord||"Молодец!"); dots(st,st.dotsN); label(st);
  chime(); burst(frame);
}
function toggle(){
  const st=ST[cur]; if(!st) return;
  if(st.state==="idle"||st.state==="done"){ st.steps=plan(st); st.i=0; st.state="run"; dots(st,0); step(st); return; }
  if(st.state==="run"){
    if(st.steps[st.i]&&st.steps[st.i].hold){ clearInterval(timer); st.i++; step(st); return; }
    clearTimeout(timer); st.state="pause"; label(st); return;
  }
  st.state="run"; step(st);
}
function reset(st){
  clearTimeout(timer); clearInterval(timer); st.state="idle";
  if(!st.built) return;
  pose(st,st.e.rest,0); lean(st,0); big(st,""); dots(st,0); label(st);
}
function stop(){ clearTimeout(timer); clearInterval(timer); clearInterval(blinkT); }
function enter(){
  const st=ST[cur]; if(!st) return;
  stop(); build(st); reset(st);
  let wait=2;
  blinkT=setInterval(()=>{ if(--wait<=0){ st.girl.blink(); wait=3+Math.floor(Math.random()*4); } },900);
}
function side(){
  const p=PICS[cur], d=INFO[cur], st=ST[cur], e=EX[p.ex];
  const btn=(v,t,now,attr)=>`<button type="button" class="btn ${now===v?"on":""}" data-${attr}="${v}">${t}</button>`;
  $("side").innerHTML=`<h3>Отрабатываем</h3><p class="skill">${d.skill}</p><span class="chip where">Упражнение ${cur+1} из ${PICS.length}</span>
    <div class="tip"><b>Как выполнять</b>${e.how}</div>
    <button class="zbtn" id="gyGo">▶ Начать</button>
    <div class="ask">Темп</div><div class="gy-opts">${btn(1.35,"Медленно",tempo,"t")}${btn(1,"Средне",tempo,"t")}${btn(.72,"Быстро",tempo,"t")}</div>
    ${e.type==="hold"?`<div class="ask">Сколько держать</div><div class="gy-opts">${btn(3,"До 3",holdN,"h")}${btn(5,"До 5",holdN,"h")}${btn(10,"До 10",holdN,"h")}${btn(0,"По кнопке",holdN,"h")}</div><div class="tip">«По кнопке»: счёт идёт, пока вы не нажмёте «Отпустили».</div>`:""}
    <button class="zbtn" id="gyRe" style="margin-top:12px">🔁 Заново</button>${e.tick?`<details class="cred"><summary>Автор звука</summary><div>Щелчок: <a href="https://commons.wikimedia.org/wiki/File:Clicking_tongue.ogg" target="_blank" rel="noopener">Clicking tongue</a>, CC BY-SA 3.0, автор по данным Wikimedia: Denelson83. Wikimedia Commons. Фрагмент обрезан.</div></details>`:""}`;
  $("gyGo").onclick=toggle; $("gyRe").onclick=()=>{ reset(st); SFX.all(); };
  const again=()=>{ reset(st); side(); addNar(); };
  $("side").querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ tempo=+b.dataset.t; again(); });
  $("side").querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{ holdN=+b.dataset.h; again(); });
  $("side").scrollTop=0;
}
window.GYM={make,enter,stop,side,toggle,EX,ST};
})();
