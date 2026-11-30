/* Механика «дорожки»: взрослый отмечает ответ, герой прыгает дальше, в конце оживает цель.
   Всё про праздник лежит в наборе (set_path.js). Подключается после games2.js и gym.js, до основного скрипта. */
(function(){
"use strict";
const S=window.PATH_SET, NG=window.NG, G=21+NG.groups.length;
NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
S.levels.forEach(l=>NG.pics.push(Object.assign({kind:"ng",g:G,alpha:true,t:"path",wide:true,info:{skill:l.skill,say:"Скажите образец сами, потом пусть повторит ребёнок. Отмечайте только то, что получилось."}},l)));
window.PATH_LESSON=G+1;                                  /* номер в адресе ?l= */

/* опорные точки дорожки: [слева %, снизу %, высота героя %] — от начала до цели */
const WAY=[[10,13,47],[17,24,40],[27,32,33],[41,35,29],[55,36,28],[65,39,28]];
function spot(k){ const t=Math.max(0,Math.min(1,k))*(WAY.length-1), i=Math.min(WAY.length-2,Math.floor(t)), f=t-i;
  return WAY[i].map((v,j)=>v+(WAY[i+1][j]-v)*f); }

const ST={}; let timers=[];
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop,pos:NG.pos};
const mine=()=>PICS[cur]&&PICS[cur].t==="path";
NG.make=(s,p)=>{ if(p.t!=="path") return base.make(s,p); s.innerHTML='<div class="ng"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; };
NG.pos=p=>base.pos(p);

function acts(R,list){ R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
  list.forEach(([text,cls,fn])=>{ const b=h(`<button type="button" class="ng-btn ${cls||""}">${text}</button>`); b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); }); R.appendChild(a); }
function top(R,text){ R.querySelectorAll(".ng-top").forEach(e=>e.remove()); R.appendChild(h(`<div class="ng-top">${text}</div>`)); }
function place(el,p){ el.style.left=p[0]+"%"; el.style.bottom=p[1]+"%"; el.style.height=p[2]+"%"; }

function render(){
  NG.stop(); const st=ST[cur]; if(!st) return;
  const R=st.root, p=st.p, n=p.steps.length, k=Math.max(1,sub)-1, s=p.steps[k];
  R.innerHTML=""; R.classList.add("pw-root");
  R.appendChild(h(`<img class="ng-bg" src="${S.bg}" alt="" draggable="false">`));
  const dusk=h('<i class="pw-dusk"></i>'); R.appendChild(dusk);
  /* цель */
  const goal=h(`<div class="pw-goal" style="left:${S.goal.x}%;bottom:${S.goal.b}%;height:${S.goal.h}%"><img src="${S.goal.img}" alt="" draggable="false">`+
    S.goal.lights.map((l,i)=>`<i class="pw-l c${i%4}" style="left:${l[0]}%;top:${l[1]}%;--d:${(i*.07).toFixed(2)}s"></i>`).join("")+
    `<i class="pw-star" style="left:${S.goal.star[0]}%;top:${S.goal.star[1]}%"></i></div>`);
  R.appendChild(goal);
  /* следы-кочки: пройденные светятся */
  const marks=[];
  for(let i=1;i<=n;i++){ const q=spot(i/n), m=h(`<i class="pw-step${i<=k?" on":""}" style="left:${q[0]}%;bottom:${q[1]-1.6}%;width:${q[2]*.13}%"></i>`); R.appendChild(m); marks.push(m); }
  const hero=h(`<div class="pw-hero"><img src="${S.hero.stand}" alt="${S.hero.alt}" draggable="false"></div>`); R.appendChild(hero); place(hero,spot(k/n));
  const img=hero.firstChild; [S.hero.jump,S.hero.joy].forEach(u=>{ new Image().src=u; });
  const card=h(`<div class="pw-card ${s.img.length?(s.img.length>1?"two":""):"pw-one"}">${s.img.length?s.img.map(u=>`<img src="${u}" alt="">`).join(""):`<span class="pw-syl">${s.say}</span>`}</div>`); R.appendChild(card);
  top(R,`Скажем: «${s.say}»`);
  let done=false;
  function good(){
    if(done) return; done=true; acts(R,[]);
    img.src=S.hero.jump; hero.classList.add("go"); place(hero,spot((k+1)/n)); whoosh(.45,.06);
    later(()=>{ hero.classList.remove("go"); img.src=S.hero.stand; marks[k].classList.add("on"); tone(520,880,.18,.08,"sine"); },750);
    if(k+1<n) later(()=>{ gxStars(R,spot((k+1)/n)[0],45,14); chime(); gxPraise(R); acts(R,[["Ещё раз","soft",()=>render()],["Дальше ›","green",()=>next()]]); },900);
    else later(()=>{ img.src=S.hero.joy; card.classList.add("away"); goal.classList.add("lit"); dusk.classList.add("on"); top(R,S.done); chime(); gxStars(R,S.goal.x,35,26); gxPraise(R);
      later(()=>acts(R,[["Пройти ещё раз","soft",()=>setSub(1)],[cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()]]),1400); },1000);
  }
  later(()=>{ const b=R.querySelector(".ng-act .ng-btn"); if(b&&!done) b.dataset.ok="1"; },0);
  acts(R,[["⭐ Получилось!","pulse",good],["🔁 Ещё разок","soft",()=>{ card.classList.remove("wig"); void card.offsetWidth; card.classList.add("wig"); top(R,`Послушай и повтори: «${s.say}»`); }]]);
}
NG.render=()=>mine()?render():base.render();

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur], d=INFO[cur], k=Math.max(1,sub)-1, s=p.steps[k];
  let t=`<h3>Отрабатываем</h3><p class="skill">${d.skill}</p><span class="chip where">Задание ${k+1} из ${p.steps.length}</span>`;
  t+=`<div class="tip"><b>Важно</b>Игра закрепляет звук Ш, который у ребёнка уже получается отдельно. Постановку звука она не заменяет.</div>`;
  t+=`<div class="tip"><b>Как играть</b>1) Скажите образец, звук Ш чуть протяжнее. 2) Пусть повторит ребёнок. 3) Звук получился: нажмите «Получилось!», герой прыгнет дальше. 4) Не получился: «Ещё разок», скажите образец снова. На занятии онлайн всё нажимает специалист, ребёнок только говорит.</div>`;
  const q=["Послушай: «"+s.say+"»","Теперь ты!","Отлично, прыгаем дальше!"];
  t+=`<div class="ask">Что говорить</div>`+q.map((x,i)=>`<button class="q" data-k="ng:${cur}:${sub}:${i}"><b>${i+1}</b><span>${x}</span></button>`).join("");
  t+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  $("side").innerHTML=t;
  $("ngAgain").onclick=()=>{ render(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
