/* Механика «покажи, где»: взрослый спрашивает, ребёнок показывает или называет, взрослый нажимает его выбор.
   Всё праздничное лежит в наборе set_room.js. Финал использует огоньки из path.css. Кадр 16:9. */
(function(){
"use strict";
const S=window.ROOM_SET, NG=window.NG, G=21+NG.groups.length;
NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
S.levels.forEach(l=>NG.pics.push(Object.assign({kind:"ng",g:G,alpha:true,t:"room",wide:true,info:{skill:l.skill,say:"Спросите и подождите. Нажмите то, что показал или назвал ребёнок."}},l)));
window.ROOM_LESSON=G+1;

const ST={}; let timers=[], numbers=false;
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop};
const mine=()=>PICS[cur]&&PICS[cur].t==="room";
NG.make=(s,p)=>{ if(p.t!=="room") return base.make(s,p); s.innerHTML='<div class="ng"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; };

function acts(R,list){ R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
  list.forEach(([text,cls,fn])=>{ const b=h(`<button type="button" class="ng-btn ${cls||""}">${text}</button>`); b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); }); R.appendChild(a); }
function top(R,text){ R.querySelectorAll(".ng-top").forEach(e=>e.remove()); R.appendChild(h(`<div class="ng-top">${text}</div>`)); }
function word(R,text){ R.querySelectorAll(".ng-word").forEach(e=>e.remove()); if(text) R.appendChild(h(`<div class="ng-word pulse">${text}</div>`)); }
const COLORS=["#c4473a","#2f6fc4","#2f8f5b","#d99412"];

function render(){
  NG.stop(); const st=ST[cur]; if(!st) return;
  const R=st.root, p=st.p, n=p.steps.length, k=Math.max(1,sub)-1, s=p.steps[k];
  R.innerHTML=""; R.classList.add("pw-root","rm-root"); R.classList.toggle("rm-nums",numbers);
  R.appendChild(h(`<img class="ng-bg" src="${S.bg}" alt="" draggable="false">`));
  const choices=[];                      /* {el, is} в порядке слева направо */
  function choice(i,x,b,hh,inner,label,z){
    const e=h(`<button type="button" class="rm-item" aria-label="${label}" style="left:${x}%;bottom:${b}%;height:${hh}%;z-index:${z||3};--d:${(i*.12).toFixed(2)}s">${inner}</button>`);
    R.appendChild(e); return e; }
  const badge=(i,x,b)=>R.appendChild(h(`<i class="rm-num" style="left:${x}%;bottom:${b}%;background:${COLORS[i]}">${i+1}</i>`));
  if(s.tables){
    const m=s.tables.length, xs=m===2?[29,71]:[16,47.5,79], th=S.table.h, tb=19;
    s.tables.forEach((t,i)=>{
      const x=xs[i];
      const table=h(`<img class="rm-table" src="${S.table.img}" alt="" draggable="false" style="left:${x}%;bottom:${tb}%;height:${th}%">`); R.appendChild(table);
      const toy=t.place==="on"?{x,b:tb+th*.84,z:5}:t.place==="under"?{x,b:tb+.4,z:2}:{x:x+15.2,b:tb-3,z:5};
      const e=choice(i,toy.x,toy.b,15.6/* один размер на всех местах: отличается только «на / под / около» */,`<img src="${s.toy.img}" alt="" draggable="false">`,t.is,toy.z);
      choices.push({el:e,is:t.is}); badge(i,x,6.5+9);
    });
  } else {
    const m=s.items.length, xs=m===2?[31,69]:m===3?[21,50,79]:[15,38.5,61.5,85];
    s.items.forEach((it,i)=>{ const e=choice(i,xs[i],18,it.h,`<img src="${it.img}" alt="" draggable="false">`,it.is,3); choices.push({el:e,is:it.is}); badge(i,xs[i],15); });
  }
  top(R,s.ask);
  let done=false;
  const hint=()=>{ const e=choices[s.ok].el; e.classList.remove("hint"); void e.offsetWidth; e.classList.add("hint"); tone(660,990,.2,.05,"sine"); };
  const controls=()=>acts(R,[["💡 Подсказать","soft",hint],[numbers?"Убрать номера":"1·2·3 Для видеосвязи","soft",b=>{ numbers=!numbers; R.classList.toggle("rm-nums",numbers); b.textContent=numbers?"Убрать номера":"1·2·3 Для видеосвязи"; }]]);
  choices.forEach((c,i)=>{ c.el.onclick=ev=>{ ev.stopPropagation(); if(done) return;
    if(i!==s.ok){ c.el.classList.remove("wrong"); void c.el.offsetWidth; c.el.classList.add("wrong"); tone(300,240,.16,.05); top(R,`Это ${c.is}. ${s.ask}`); return; }
    done=true; acts(R,[]); c.el.classList.remove("hint"); c.el.classList.add("good");
    choices.forEach((x,j)=>{ if(j!==i) x.el.classList.add("dim"); });
    top(R,s.answer); chime(); gxStars(R,parseFloat(c.el.style.left),45,16); gxPraise(R);
    later(()=>{ if(k+1<n) acts(R,[["Ещё раз","soft",()=>render()],["Дальше ›","green",()=>next()]]); else finale(); },k+1<n?900:1900);
  }; });
  choices[s.ok].el.dataset.ok="1";
  controls();
  function finale(){
    const F=S.finale;
    R.querySelectorAll(".rm-item,.rm-table,.rm-num,.gx-praise").forEach(e=>{ e.classList.add("rm-away"); });
    const dusk=h('<i class="pw-dusk"></i>'); R.appendChild(dusk);
    const goal=h(`<div class="pw-goal rm-tree"><img src="${F.tree}" alt="">`+F.lights.map((l,i)=>`<i class="pw-l c${i%4}" style="left:${l[0]}%;top:${l[1]}%;--d:${(i*.07+.5).toFixed(2)}s"></i>`).join("")+`<i class="pw-star" style="left:${F.star[0]}%;top:${F.star[1]}%"></i></div>`); R.appendChild(goal);
    R.appendChild(h(`<img class="rm-hero" src="${F.hero}" alt="Тёма">`));
    later(()=>{ dusk.classList.add("on"); goal.classList.add("lit"); top(R,F.text); chime(); gxStars(R,64,35,26); },700);
    later(()=>acts(R,[["Пройти ещё раз","soft",()=>setSub(1)],[cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()]]),2400);
  }
}
NG.render=()=>mine()?render():base.render();

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur], d=INFO[cur], k=Math.max(1,sub)-1, s=p.steps[k];
  let t=`<h3>Отрабатываем</h3><p class="skill">${d.skill}</p><span class="chip where">Задание ${k+1} из ${p.steps.length}</span>`;
  t+=`<div class="tip"><b>Как играть</b>1) Задайте вопрос и подождите 3–5 секунд. 2) Ребёнок показывает пальцем, смотрит или называет. 3) Нажмите то, что он выбрал. 4) Если трудно, нажмите «Подсказать» и покажите сами.</div>`;
  t+=`<div class="tip"><b>На занятии онлайн</b>Всё нажимает специалист. Взрослый рядом с ребёнком может сказать, куда тот показал. Если ребёнок говорит или показывает на пальцах, включите номера.</div>`;
  const q=[s.ask,"Покажи пальчиком.","Что это? (если ребёнок говорит)"];
  t+=`<div class="ask">Что говорить</div>`+q.map((x,i)=>`<button class="q" data-k="ng:${cur}:${sub}:${i}"><b>${i+1}</b><span>${x}</span></button>`).join("");
  t+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  $("side").innerHTML=t;
  $("ngAgain").onclick=()=>{ render(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
