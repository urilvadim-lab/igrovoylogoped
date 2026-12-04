/* Механика «один - много» в кадре 16:9: слева один предмет, справа много, ребёнок называет, взрослый нажимает слово.
   Слова и картинки в set_om.js. Подключается после остальных игр, до основного скрипта. */
(function(){
"use strict";
const S=window.OM_SET, NG=window.NG;
const EASY=17;                       /* «Один - много», lesson.html?l=18 */
const HARD=21+NG.groups.length;      /* «Много чего?», новое занятие в конце списка */
const H=S.hard;
NG.groups.push({name:H.name}); NG.titles.push(H.title); NG.aims.push(H.aim); NG.plans.push(H.plan);

const one=w=>w.fresh?`assets/om/${w.k}.webp`:"assets/sprite_m_"+w.k+"_1.png";
function add(g,set){
  let n=0; const total=set.parts.reduce((a,p)=>a+p.words.length,0);
  set.parts.forEach(part=>part.words.forEach(w=>{
    n++;
    const full=w.stem+w.end;
    NG.pics.push({kind:"ng",t:"om",g,wide:true,alpha:true,title:"Задание "+n,level:part.name,thumb:one(w),w,full,gen:!!part.gen,bg:set.bg,n,total,steps:[{}],
      info:{skill:part.gen?"Родительный падеж множественного числа: «много чего?» - стульев, деревьев, окон."
              :set===H?"Особые формы множественного числа: стулья, деревья, дома, окна."
              :"Единственное и множественное число существительных: бант - банты, сумка - сумки.",
            say:"Прочитайте начало фразы и подождите: ребёнок договаривает сам. Поправьте, если нужно, и нажмите «Получилось»."}});
  }));
}
add(EASY,S.easy); add(HARD,H);
window.OM_LESSON=HARD+1;

const ST={}; let timers=[];
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop,order:NG.order,pos:NG.pos};
const mine=()=>PICS[cur]&&PICS[cur].t==="om";
NG.make=(s,p)=>{ if(p.t!=="om") return base.make(s,p); s.innerHTML='<div class="ng om-root"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p,solved:false}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; };
NG.order=p=>p.t==="om"?[0]:base.order(p);                 /* одно задание = один кадр */
NG.pos=p=>p.t==="om"?`Задание ${p.n} из ${p.total}`:base.pos(p);

const mix=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const lead=p=>p.gen?`${p.w.one}, а тут много`:`${p.w.one}, а тут`;
const phrase=p=>`<span>${lead(p)}${p.gen?"":" -"}</span> `;
const mark=p=>`${p.w.stem}<em>${p.w.end}</em>`;
const COPIES=[[2,3,-5],[35,0,3],[68,4,-2],[17,50,4],[52,52,-4]];     /* left %, top %, поворот */

function render(){
  NG.stop(); const st=ST[cur]; if(!st) return;
  const R=st.root, p=st.p, w=p.w;
  R.innerHTML=""; document.body.classList.toggle("noru",!hasRu());
  R.appendChild(h(`<img class="om-bg" src="${p.bg}" alt="" draggable="false">`));
  const top=h(`<div class="om-say">${phrase(p)}<b class="om-gap">…</b></div>`); R.appendChild(top);
  R.appendChild(h(`<div class="om-card om-one"><img src="${one(w)}" alt="" draggable="false"></div>`));
  const many=w.fresh?COPIES.map((c,i)=>`<img class="om-cp" src="${one(w)}" alt="" draggable="false" style="left:${c[0]}%;top:${c[1]}%;--r:${c[2]}deg;--d:${(i*.09+.15).toFixed(2)}s">`).join("")
                    :`<img class="om-row" src="assets/sprite_m_${w.k}_n.png" alt="" draggable="false">`;
  R.appendChild(h(`<div class="om-card om-many"><div class="om-in">${many}</div></div>`));
  const gap=top.querySelector(".om-gap");
  function solvedView(){ gap.innerHTML=mark(p); gap.classList.remove("peek"); gap.classList.add("on"); R.querySelector(".om-many").classList.add("yes"); }
  function acts(done){
    R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
    const btn=(text,cls,fn)=>{ const b=h(`<button type="button" class="ng-btn ${cls}">${text}</button>`); b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); return b; };
    if(done){ btn("Ещё раз","soft",()=>{ st.solved=false; render(); });
      btn(cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()); }
    else {
      btn("👂 Образец","soft",()=>{ gap.innerHTML=mark(p); gap.classList.add("peek"); gSay(`${lead(p)} ${p.full}.`); });
      btn("✓ Получилось","",()=>{ if(st.solved) return; st.solved=true; solvedView(); chime(); gxStars(R,66,45,14); gxPraise(R); doneQ.add("om:"+cur); acts(true); }).dataset.ok="1";
    }
    R.appendChild(a);
  }
  if(st.solved){ solvedView(); acts(true); } else acts(false);
}
NG.render=()=>mine()?render():base.render();

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur], d=INFO[cur];
  const q=p.gen?["Тут один предмет. А тут чего много?","Покажи, где много.","Скажи всё вместе: «много …»."]
               :["Тут один. А тут что?","Покажи, где один, а где много.","Скажи всё вместе."];
  let t=`<h3>Отрабатываем</h3><p class="skill">${d.skill}</p><span class="chip where">${NG.pos(p)}</span>`;
  t+=`<div class="tip"><b>Как играть</b>1) Прочитайте начало фразы и подождите. 2) Ребёнок договаривает сам. 3) Если трудно или ошибся, нажмите «Образец» и повторите вместе. 4) Нажмите «Получилось».</div>`;
  t+=`<div class="ask">Что говорить</div>`+q.map((x,i)=>`<button class="q" data-k="om:${cur}:${i}"><b>${i+1}</b><span>${x}</span></button>`).join("");
  t+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  $("side").innerHTML=t;
  $("ngAgain").onclick=()=>{ ST[cur].solved=false; render(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
