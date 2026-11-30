/* Механики игр l=36-39: «снежинка» (есть ли звук), «мешки» (обобщения), «великан и гном» (маленькие слова),
   «ёлка» (просьба). Всё праздничное лежит в set_xmas.js. Кадр 16:9. Играми управляет взрослый.
   data-ok помечает верное действие (по нему игры проверяются автоматически). */
(function(){
"use strict";
const NG=window.NG, SETS={}, ST={}; let timers=[];
window.XMAS_SETS.forEach(S=>{ SETS[S.id]=S; const G=21+NG.groups.length;
  NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
  S.levels.forEach(l=>NG.pics.push(Object.assign({kind:"ng",g:G,alpha:true,t:"xm-"+S.id,set:S.id,wide:true,info:{skill:l.skill,say:"Задайте вопрос и подождите ответа. Нажимайте то, что сказал или сделал ребёнок."}},l))); });
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop};
const isMine=p=>!!(p&&p.set&&SETS[p.set]);
NG.make=(s,p)=>{ if(!isMine(p)) return base.make(s,p); s.innerHTML='<div class="ng"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; };

function acts(R,list){ R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
  const out=list.map(([text,cls,fn,ok])=>{ const b=h(`<button type="button" class="ng-btn ${cls||""}">${text}</button>`); if(ok) b.dataset.ok="1"; b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); return b; }); R.appendChild(a); return out; }
function top(R,text){ R.querySelectorAll(".ng-top").forEach(e=>e.remove()); R.appendChild(h(`<div class="ng-top">${text}</div>`)); }
function word(R,text){ R.querySelectorAll(".ng-word").forEach(e=>e.remove()); if(text) R.appendChild(h(`<div class="ng-word pulse">${text}</div>`)); }
const soon=t=>`<small>${t}</small>`;
const cap=t=>t[0].toUpperCase()+t.slice(1);
/* картинка в точке: x, низ и высота в % кадра */
function img(R,src,x,b,hh,cls,z){ const e=h(`<img class="xm-s ${cls||""}" src="${src}" alt="" draggable="false">`); e.style.cssText=`left:${x}%;bottom:${b}%;height:${hh}%;z-index:${z||3}`; R.appendChild(e); return e; }
function pick(R,x,b,hh,inner,label,z){ const e=h(`<button type="button" class="xm-b" aria-label="${label}">${inner}</button>`); e.style.cssText=`left:${x}%;bottom:${b}%;height:${hh}%;z-index:${z||4}`; R.appendChild(e); return e; }
function shake(e){ e.classList.remove("wrong"); void e.offsetWidth; e.classList.add("wrong"); tone(300,240,.16,.05); }
function praise(R,x,y){ chime(); gxStars(R,x,y||45,16); gxPraise(R); }
function nextRow(R,k,n,again){ acts(R,[["Ещё раз","soft",again],["Дальше ›","green",()=>next()]]); }
function endRow(R){ acts(R,[["Пройти ещё раз","soft",()=>setSub(1)],[cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()]]); }
function confetti(R,cls,n){ for(let i=0;i<n;i++){ const f=h(`<i class="${cls}"></i>`); f.style.cssText=`left:${(i*97%100)}%;animation-delay:${(i%9)*.22}s;animation-duration:${3+(i%5)*.6}s;--s:${.8+(i%4)*.35}`; R.appendChild(f); } }

/* ---------- снежинка ---------- */
const FLAKE='<svg viewBox="-100 -100 200 200" aria-hidden="true"><g stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none">'+
  [0,60,120,180,240,300].map(a=>`<g transform="rotate(${a})"><path d="M0 -46V-92M0 -68L-17 -84M0 -68L17 -84"/></g>`).join("")+
  '</g><circle r="58" fill="#fffaf1" stroke="#bfe3ff" stroke-width="7"/></svg>';
function rSnow(R,S,p,s,k,n){
  const flake=h(`<div class="xm-flake">${FLAKE}${s.img?`<img src="${s.img}" alt="">`:`<b class="${s.say.length>3?"long":""}">${s.say}</b>`}</div>`); R.appendChild(flake);
  const jar=h('<div class="xm-jar"></div>'); for(let i=0;i<n;i++) jar.appendChild(h(`<i class="${i<k?"on":""}">❄</i>`)); R.appendChild(jar);
  top(R,`Скажите: «${s.say}»`+soon("Есть «ш» - ребёнок хлопает, нет - ждёт"));
  let done=false;
  const answer=clap=>b=>{ if(done) return;
    if(clap!==s.yes){ shake(b); flake.classList.remove("wob"); void flake.offsetWidth; flake.classList.add("wob"); top(R,`Послушаем ещё раз: «${s.say}»`+soon(s.yes?"Здесь «ш» есть":"Здесь «ш» нет")); return; }
    done=true; acts(R,[]); praise(R,50,50);
    if(s.yes){ flake.classList.add("catch"); jar.children[k].classList.add("on","new"); top(R,"Есть «ш»! Снежинка поймана"); }
    else { jar.children[k].classList.add("on","new"); flake.classList.add("fly"); top(R,"Верно, здесь «ш» нет"); }
    later(()=>{ if(k+1<n) nextRow(R,k,n,()=>render()); else finish(); },k+1<n?1100:1500);
  };
  acts(R,[["👏 Есть хлопок","pulse",answer(true),s.yes],["🤫 Без хлопка","soft xm-big",answer(false),!s.yes]]);
  function finish(){ flake.remove(); R.appendChild(h('<i class="xm-glow"></i>')); img(R,S.hero,50,13,60,"xm-in",4); confetti(R,"xm-fall",36); top(R,S.done); chime(); later(()=>endRow(R),1200); }
}

/* ---------- мешки ---------- */
function rSack(R,S,p,s,k,n){
  const santa=img(R,S.santa,16.5,12,61,"xm-in",3); new Image().src=S.santaJoy;
  let done=false;
  const finish=()=>{ santa.src=S.santaJoy; confetti(R,"xm-fall",30); top(R,S.done); chime(); gxStars(R,50,40,24); later(()=>endRow(R),1200); };
  const after=()=>later(()=>{ if(k+1<n) nextRow(R,k,n,()=>render()); else finish(); },k+1<n?1200:2200);
  if(s.kind==="put"){
    const m=s.groups.length, xs=m===2?[50,78]:[42,63,84];
    const item=img(R,s.item.img,m===2?63:61,52,27,"xm-pop",5);
    top(R,"Что это? Куда положим?"+soon(`${cap(s.item.n)} - в мешок «${S.groups[s.to].n}»`));
    s.groups.forEach((g,i)=>{ const G=S.groups[g];
      const e=pick(R,xs[i],13,31,`<img class="xm-sackimg" src="${S.sackImg}" alt=""><img class="xm-icon" src="${G.icon}" alt=""><b>${G.n}</b>`,G.n);
      if(g===s.to) e.dataset.ok="1";
      e.onclick=ev=>{ ev.stopPropagation(); if(done) return;
        if(g!==s.to){ shake(e); top(R,m===2?"Подумаем ещё. Это игрушка или еда?":"Подумаем ещё. Это игрушка, еда или одежда?"); return; }
        done=true; word(R,""); item.classList.remove("xm-pop"); item.style.left=xs[i]+"%"; item.style.bottom="22%"; item.style.height="9%"; item.style.opacity="0"; item.style.zIndex=3;
        e.classList.add("good"); santa.src=S.santaJoy; top(R,`${cap(s.item.n)} - это ${G.one}!`); praise(R,xs[i],55); after(); };
    });
  } else {
    const xs=[39.5,55,70.5,86];
    top(R,"Что здесь лишнее?"+soon(s.why));
    s.items.forEach((it,i)=>{ const e=pick(R,xs[i],24,26,`<img src="${it.img}" alt="">`,it.n); e.classList.add("xm-card");
      if(i===s.ok) e.dataset.ok="1";
      e.onclick=ev=>{ ev.stopPropagation(); if(done) return;
        if(i!==s.ok){ shake(e); top(R,`${cap(it.n)} подходит к остальным. Что лишнее?`); return; }
        done=true; e.classList.add("good"); R.querySelectorAll(".xm-card").forEach(c=>{ if(c!==e) c.classList.add("dim"); }); santa.src=S.santaJoy; top(R,s.why+soon("Спросите: «Почему?»")); praise(R,xs[i],50); after(); };
    });
  }
}

/* ---------- великан и гном ---------- */
function rGiant(R,S,p,s,k,n){
  const giant=img(R,S.giant,17.5,13,68,"xm-in",3), gnome=img(R,S.gnome,87,15,35,"xm-in",3);
  [S.giantJoy,S.gnomeJoy].forEach(u=>{ new Image().src=u; });
  const big=img(R,s.img,43,23,s.h*1.12,"xm-pop",4);
  const small=img(R,s.img,69,19,s.h*.42,"xm-ghost",4);
  top(R,(s.ask||`У великана ${s.big}. А у гнома?`)+soon(`Ответ: «${s.small}»`));
  let done=false;
  const good=()=>{ if(done) return; done=true; acts(R,[]); word(R,"");
    const fly=img(R,s.img,43,23,s.h*1.12,"xm-fly",5); big.classList.add("xm-stay");
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ fly.style.left="69%"; fly.style.bottom="19%"; fly.style.height=(s.h*.42)+"%"; }));
    later(()=>{ fly.remove(); small.classList.remove("xm-ghost"); small.classList.add("xm-pop"); gnome.src=S.gnomeJoy; giant.src=S.giantJoy; word(R,cap(s.small)+"!"); top(R,`У великана ${s.big}, а у гнома ${s.small}`); praise(R,76,40); },1100);
    later(()=>{ if(k+1<n) nextRow(R,k,n,()=>render()); else { word(R,""); confetti(R,"xm-fall",30); top(R,S.done); chime(); later(()=>endRow(R),900); } },k+1<n?2200:3000);
  };
  acts(R,[["⭐ Получилось!","pulse",good,true],["💬 Подсказать","soft",()=>{ word(R,s.small); top(R,`Скажем вместе: «${s.small}»`); SFX.panel(); }]]);
}

/* ---------- ёлка ---------- */
const TB={x:71,b:12,h:72};                       /* ёлка: центр, низ, высота в % кадра */
const TW=TB.h*(635/788)*(9/16);                  /* ширина ёлки в % ширины кадра */
const at=sp=>({left:TB.x-TW/2+TW*sp[0]/100, top:(100-TB.b-TB.h)+TB.h*sp[1]/100});
function hangOn(R,toy,sp){ const q=at(sp); const e=h(`<img class="xm-orn" src="${toy.img}" alt="">`); e.style.left=q.left+"%"; e.style.top=q.top+"%"; R.appendChild(e); return e; }
function rDecor(R,S,p,s,k,n){
  const st=ST[cur]; if(!st.hung||k===0) st.hung=[];
  while(st.hung.length<k){ const q=p.steps[st.hung.length]; st.hung.push(q.toy||q.toys[0]); }
  img(R,S.tree,TB.x,TB.b,TB.h,"",2);
  st.hung.slice(0,k).forEach((t,i)=>hangOn(R,t,S.spots[i]));
  const hero=img(R,S.hero,11.5,12,54,"",3); new Image().src=S.heroJoy;
  let done=false;
  function hang(toy,from){
    done=true; acts(R,[]); word(R,""); R.querySelectorAll(".xm-b").forEach(e=>e.remove());
    st.hung[k]=toy;
    const f=h(`<img class="xm-orn xm-travel" src="${toy.img}" alt="">`); f.style.left=from[0]+"%"; f.style.top=from[1]+"%"; f.style.height=from[2]+"%"; R.appendChild(f);
    const q=at(S.spots[k]);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ f.style.left=q.left+"%"; f.style.top=q.top+"%"; f.style.height=""; }));
    hero.src=S.heroJoy; whoosh(.5,.05); later(()=>{ tone(660,990,.25,.07,"sine"); praise(R,q.left,q.top); },850);
    later(()=>{ if(k+1<n) nextRow(R,k,n,()=>{ st.hung.length=k; render(); }); else finish(); },k+1<n?1600:1900);
  }
  function finish(){ const dusk=h('<i class="xm-dusk"></i>'); R.appendChild(dusk);
    const marks=S.spots.slice(0,n).map((sp,i)=>{ const q=at(sp); const g=h(`<i class="xm-light c${i%4}"></i>`); g.style.cssText=`left:${q.left}%;top:${q.top}%;animation-delay:${i*.12}s`; R.appendChild(g); return g; });
    const star=h('<i class="xm-star"></i>'); star.style.left=TB.x+"%"; star.style.top=(100-TB.b-TB.h+1.5)+"%"; R.appendChild(star);
    requestAnimationFrame(()=>dusk.classList.add("on")); top(R,S.done); chime(); gxStars(R,TB.x,30,24); later(()=>endRow(R),1500); }
  if(s.kind==="ask"){
    const toy=img(R,s.toy.img,34,40,27,"xm-pop xm-float",5);
    top(R,`Ждём просьбу ребёнка`+soon(`Скажем: «${cap(s.say)}!»`));
    acts(R,[["⭐ Получилось!","pulse",()=>{ if(done) return; toy.remove(); word(R,""); hang(s.toy,[34,46,27]); },true],["💬 Подсказать","soft",()=>{ word(R,cap(s.say)+"!"); top(R,`Скажем вместе: «${cap(s.say)}!»`); SFX.panel(); }]]);
  } else {
    const xs=[26.5,37.5,48.5];
    top(R,"Что повесим на ёлку?"+soon(s.toys.map(t=>t.n).join(", ")));
    s.toys.forEach((t,i)=>{ const e=pick(R,xs[i],27,18.5,`<img src="${t.img}" alt="">`,t.n,5); e.classList.add("xm-card"); if(i===0) e.dataset.ok="1";
      e.onclick=ev=>{ ev.stopPropagation(); if(done) return; hang(t,[xs[i],62,16]); top(R,cap(t.n)+"!"); }; });
  }
}

const RENDER={snow:rSnow,sack:rSack,giant:rGiant,decor:rDecor};
function render(){
  NG.stop(); const st=ST[cur]; if(!st) return;
  const R=st.root, p=st.p, S=SETS[p.set], n=p.steps.length, k=Math.max(1,sub)-1, s=p.steps[k];
  R.innerHTML=""; R.classList.add("pw-root","xm-root","xm-"+p.set);
  R.appendChild(h(`<img class="ng-bg" src="${S.bg}" alt="" draggable="false">`));
  RENDER[p.set](R,S,p,s,k,n);
}
NG.render=()=>isMine(PICS[cur])?render():base.render();

const HOW={
 snow:"1) Скажите звук, слог или слово из строки сверху. 2) Ребёнок хлопает, если услышал «ш», и ждёт, если нет. 3) Нажмите то, что сделал ребёнок. Звуки произносите сами: голос по видеосвязи слышно лучше, чем звук с экрана.",
 sack:"1) Спросите, что это. 2) Подождите, пока ребёнок назовёт или покажет. 3) Спросите, куда положить, и нажмите мешок, который он выбрал. В «Что лишнее?» спросите «почему?».",
 giant:"1) Назовите предмет великана. 2) Спросите про маленький у гнома и подождите. 3) Получилось: нажмите «Получилось!». Трудно: «Подсказать» и скажите вместе.",
 decor:"1) Покажите на игрушку и подождите. 2) Любую посильную просьбу принимайте: слово, слог или жест. 3) Нажмите кнопку, и игрушка полетит на ёлку. В «Что повесим?» нажимайте ту игрушку, которую выбрал ребёнок: неправильных ответов нет."
};
const ASK={
 snow:s=>["Слушай внимательно.","«"+s.say+"»","Слышишь «ш»? Хлопни!"],
 sack:s=>s.kind==="put"?["Что это?","Куда положим?","Это игрушка, еда или одежда?"]:["Назови всё по очереди.","Что лишнее?","Почему?"],
 giant:s=>["Что у великана?",s.ask||"А у гнома какой, маленький?","Скажем вместе."],
 decor:s=>s.kind==="ask"?["Смотри, какая игрушка!","(молчите и ждите)","Скажи: «"+s.say+"»"]:["Что повесим?","Покажи или назови.","Куда повесим ещё?"]
};
NG.side=()=>{
  if(!isMine(PICS[cur])) return base.side();
  const p=PICS[cur], d=INFO[cur], k=Math.max(1,sub)-1, s=p.steps[k];
  let t=`<h3>Отрабатываем</h3><p class="skill">${d.skill}</p><span class="chip where">Задание ${k+1} из ${p.steps.length}</span>`;
  t+=`<div class="tip"><b>Как играть</b>${HOW[p.set]}</div>`;
  const q=ASK[p.set](s);
  t+=`<div class="ask">Что говорить</div>`+q.map((x,i)=>`<button class="q" data-k="ng:${cur}:${sub}:${i}"><b>${i+1}</b><span>${x}</span></button>`).join("");
  t+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  $("side").innerHTML=t;
  $("ngAgain").onclick=()=>{ render(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
