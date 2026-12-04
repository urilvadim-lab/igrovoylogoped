/* «Котёнок-шалун»: ребёнок только говорит, что и где; взрослый спрашивает и листает.
   Кадр 16:9, одно задание = один кадр. Данные в set_gk.js. Использует стили om.css (плашка, кнопки ответов). */
(function(){
"use strict";
const S=window.GK_SET, NG=window.NG, G=21+NG.groups.length;
NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
window.GK_LESSON=G+1;
const LEVEL={find:"Один и много",say:"Что и где"};
const SKILL={find:"Одинаковые предметы в разных местах: своя фраза с единственным или множественным числом и предлогом.",
  say:"Своя фраза «что и где» с разными предметами: «куклы на стуле», «мяч под диваном»."};
S.tasks.forEach((t,i)=>{
  const o=S.obj[t.items[t.kind==="find"?t.ok:t.ask].o];
  NG.pics.push({kind:"ng",t:"gk",g:G,wide:true,alpha:true,title:"Задание "+(i+1),level:LEVEL[t.kind],thumb:o.img,task:t,n:i+1,total:S.tasks.length,steps:[{}],
    info:{skill:SKILL[t.kind],say:"Прочитайте вопрос и подождите. Ждём фразу ребёнка: что и где. Считать не нужно."}});
});

const ST={}; let timers=[];
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop,order:NG.order,pos:NG.pos};
const mine=()=>PICS[cur]&&PICS[cur].t==="gk";
NG.make=(s,p)=>{ if(p.t!=="gk") return base.make(s,p); s.innerHTML='<div class="ng om-root gk-root"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p,solved:false,stage:0,q:0,ask:""}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; };
NG.order=p=>p.t==="gk"?[0]:base.order(p);
NG.pos=p=>p.t==="gk"?`Задание ${p.n} из ${p.total}`:base.pos(p);

const cap=s=>s[0].toUpperCase()+s.slice(1);
const XS={1:[48],2:[28,72]}, FLOOR=21;
const HEAP=[[-.86,0,-8],[.04,-.04,4],[.92,.03,9],[-.42,.44,6],[.5,.48,-6]];

function geo(t,i){ const F=S.furn[t.furn[i]], w=F.h*.5625*F.asp, x=XS[t.furn.length][i]; return {F,w,x}; }
/* точка опоры в % кадра: x слева, b снизу */
function spot(t,f,at){
  const g=geo(t,f), pl=g.F.places[at];
  if(pl.near){ const side=(t.furn.length>1&&f===0)?-1:1; return {x:g.x+side*(g.w/2+6.5),b:FLOOR-1,pl,at}; }
  return {x:g.x+(pl.x-.5)*g.w,b:FLOOR+(1-pl.y)*g.F.h,pl,at};
}
const phrase=(t,o,many,f,at)=>`${cap(many?S.obj[o].many:S.obj[o].one)} ${S.furn[t.furn[f]].places[at].loc}`;

const ROW=[[-1.23,0,-5],[-.41,.07,3],[.41,0,-3],[1.23,.07,5]], NARROW=[[-.68,0,-5],[0,.1,2],[.68,0,5]];
function layout(o,many,at,furn){ if(!many) return [[0,0,0]]; if(S.obj[o].asp>2.5||at==="in"||at==="near") return HEAP; return furn==="chair"?NARROW:ROW; }
function heapHTML(o,list){
  const O=S.obj[o], oh=O.w*(16/9)/O.asp, rise=O.asp>2.5?.75:.42;
  return list.map((k,i)=>`<img src="${O.img}" alt="" draggable="false" style="left:calc(50% + ${((k[0]-.5)*O.w).toFixed(2)}cqw);bottom:${(k[1]*(k[1]>.2?rise/.44:1)*oh).toFixed(2)}cqh;width:${O.w}cqw;--r:${k[2]}deg;--d:${(i*.07).toFixed(2)}s">`).join("");
}
function size(o,list){ const O=S.obj[o], oh=O.w*(16/9)/O.asp, xs=list.map(k=>k[0]), top=Math.max(...list.map(k=>k[1])); return {w:O.w*(Math.max(...xs)-Math.min(...xs)+1.15),h:oh*(top>.2?(O.asp>2.5?2:1.55):1.18)}; }
function cluster(t,it,tag){
  const s=spot(t,it.f,it.at), list=layout(it.o,it.many,it.at,t.furn[it.f]), z=size(it.o,list), el=document.createElement(tag||"div"); s.x=Math.min(Math.max(s.x,z.w/2+3),96-z.w/2);
  if(tag==="button"){ el.type="button"; el.setAttribute("aria-label",phrase(t,it.o,it.many,it.f,it.at)); }
  el.className="gk-item"+(s.at==="in"?" in":"")+(s.pl.near?" near":"");
  el.style.cssText=`left:${s.x}%;bottom:${s.b}%;width:${z.w}cqw;height:${z.h}cqh`;
  el.innerHTML=heapHTML(it.o,list); return el;
}
function scene(R,t){
  R.appendChild(h(`<img class="om-bg gk-bg" src="${S.loc[t.loc].bg}" alt="" draggable="false">`));
  t.furn.forEach((k,i)=>{ const g=geo(t,i);
    const css=`left:${g.x}%;bottom:${FLOOR}%;height:${g.F.h}%;width:${g.w}%`;
    R.appendChild(h(`<img class="gk-furn" src="${g.F.img}" alt="" draggable="false" style="${css}">`));
    if(g.F.front) R.appendChild(h(`<img class="gk-furn front" src="${g.F.img}" alt="" draggable="false" style="${css};clip-path:inset(${g.F.front*100}% 0 0 0)">`));
  });
}
/* Шкода: сидит по-своему в каждом кадре, дышит и шевелится; на нажатие мяукает, на успех подпрыгивает */
function shkoda(R,k){
  const [pose,x,b,hh]=k, e=h(`<div class="gk-sh p-${pose}" style="left:${x}%;bottom:${b}%;height:${hh}%"><div class="gk-sh-j"><img src="assets/gk/cat_${pose}.webp" alt="котёнок" draggable="false"></div>${pose==="sleep"?"<i>z</i><i>z</i><i>z</i>":""}</div>`);
  e.querySelector("img").onclick=ev=>{ ev.stopPropagation(); jump(e); if(!muted){ const a=new Audio("audio/cat.mp3"); a.volume=.8; a.play().catch(()=>{}); timers.push(setTimeout(()=>a.pause(),2200)); } };
  R.appendChild(e); return e;
}
function jump(e){ if(!e) return; e.classList.remove("joy"); void e.offsetWidth; e.classList.add("joy"); }
function say(R,html){ R.querySelectorAll(".om-say").forEach(e=>e.remove()); R.appendChild(h(`<div class="om-say">${html}</div>`)); }
function cheerAt(R,x,b){ chime(); gxStars(R,x,100-b-8,16); gxPraise(R); }
function acts(R,st,o){
  R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
  const btn=(text,cls,fn)=>{ const b=h(`<button type="button" class="ng-btn ${cls}">${text}</button>`); b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); };
  btn("🔊 Послушать","soft om-sp",()=>gSay(st.ask));
  if(o.done){ btn("Ещё раз","soft",()=>{ st.solved=false; st.stage=0; st.q=0; render(); }); btn(cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()); }
  else if(o.more){ btn("Следующий вопрос ›","om-more",o.more); a.lastChild.dataset.more="1"; }
  else if(o.yes){ btn("👂 Образец","soft",o.sample); btn("✓ Получилось","",o.yes); a.lastChild.dataset.ok="1"; }
  R.appendChild(a);
}
/* на одном кадре спрашиваем по очереди про все группы: первой ту, что указана в задании */
const order=(t,first)=>[first].concat(t.items.map((x,i)=>i).filter(i=>i!==first));
const tick=e=>{ if(!e.querySelector(".gk-ok")) e.appendChild(h('<b class="gk-ok">✓</b>')); };
function nextQ(st){ st.q++; render(); }
function part(st,x,b,go){ jump(st.root.querySelector(".gk-sh")); cheerAt(st.root,x,b); later(()=>acts(st.root,st,{more:go||(()=>nextQ(st))}),600); }
function finish(st,x,b){ jump(st.root.querySelector(".gk-sh")); st.solved=true; doneQ.add("gk:"+cur); cheerAt(st.root,x,b); later(()=>acts(st.root,st,{done:true}),700); }

/* ---------- ребёнок говорит сам ----------
   На экране до ответа нет ни названия предмета, ни предлога: иначе взрослый прочитает подсказку, а ребёнок только ткнёт пальцем.
   Правильная фраза появляется после «Получилось» или по «Образец». Считать предметы не нужно, ждём множественное число. */
const ASK="Что в кружке? И где?";
function count(k,seq){ return seq.length>1?`<small>${k+1} из ${seq.length}</small>`:""; }
function question(R,st,text,extra){ st.ask=text; say(R,text+(extra||"")); }
function speak(R,st,t,o,many,f,at,onYes){
  const O=S.obj[o], loc=S.furn[t.furn[f]].places[at].loc, i=loc.indexOf(" "), word=cap(many?O.many:O.one);
  const want=`${word} ${loc}`, shown=`${many?word.slice(0,-1)+"<u>"+word.slice(-1)+"</u>":word} <u>${loc.slice(0,i)}</u> ${loc.slice(i+1)}`;
  const show=cls=>{ R.querySelectorAll(".gk-line").forEach(e=>e.remove()); R.appendChild(h(`<div class="gk-line ${cls}">${shown}</div>`)); };
  if(st.solved){ show("yes"); acts(R,st,{done:true}); return; }
  acts(R,st,{sample:()=>{ show("peek"); gSay(want); }, yes:()=>{ if(st.solved) return; show("yes"); onYes(); }});
}
/* все группы кадра по очереди, нужная в кольце; на экран нажимать не нужно, ребёнок только говорит */
function tell(st,t){
  if(t.cat&&(st.stage===1||st.solved)){ moved(st,t); return; }
  const R=st.root, seq=order(t,t.kind==="find"?t.ok:t.ask), k=st.q, last=seq.length-1;
  if(st.solved){ done(st,t,seq); return; }
  const now=seq[k], it=t.items[now];
  question(R,st,ASK,count(k,seq.concat(t.cat?[0]:[])));
  const els=t.items.map(x=>{ const e=cluster(t,x); R.appendChild(e); return e; });
  els.forEach((e,i)=>{ if(seq.indexOf(i)<k) tick(e); e.classList.add(i===now?"look":"rest"); });
  speak(R,st,t,it.o,it.many,it.f,it.at,()=>{ els[now].classList.remove("look"); tick(els[now]); const s=spot(t,it.f,it.at);
    if(k<last) part(st,s.x,s.b); else if(t.cat) part(st,s.x,s.b,()=>{ st.stage=1; render(); }); else finish(st,s.x,s.b); });
}
function done(st,t,seq){     /* уже пройденное задание: всё с галочками */
  const R=st.root, it=t.items[seq[seq.length-1]];
  question(R,st,ASK);
  t.items.forEach(x=>{ const e=cluster(t,x); R.appendChild(e); tick(e); });
  speak(R,st,t,it.o,it.many,it.f,it.at);
}
/* котёнок сам переставляет первую кучку, и ребёнок говорит, что теперь где */
function moved(st,t){
  const R=st.root, was=t.items[0], now={o:was.o,many:was.many,f:t.cat[0],at:t.cat[1]};
  const rest=t.items.slice(1).map(x=>{ const e=cluster(t,x); R.appendChild(e); tick(e); e.classList.add("rest"); return e; });
  const show=()=>{ R.querySelectorAll(".gk-cat").forEach(e=>e.remove()); const sh=R.querySelector(".gk-sh"); if(sh) sh.classList.remove("gone");   /* убежавший котёнок не должен закрывать предметы */
    question(R,st,"Ой, котёнок! Что теперь в кружке? И где?");
    const c=cluster(t,now); R.appendChild(c); if(st.solved) tick(c); else c.classList.add("look");
    speak(R,st,t,now.o,now.many,now.f,now.at,()=>{ c.classList.remove("look"); tick(c); const s=spot(t,now.f,now.at); finish(st,s.x,s.b); }); };
  if(st.solved){ rest.forEach(e=>e.classList.remove("rest")); show(); return; }
  say(R,"Ой, котёнок!");
  const old=cluster(t,was); R.appendChild(old);
  const own=R.querySelector(".gk-sh"); if(own) own.classList.add("gone");
  const s=spot(t,now.f,now.at); R.appendChild(h(`<img class="gk-cat run" src="assets/gk/kitten.webp" alt="" draggable="false" style="--to:${s.x}%">`)); fx("hint");
  later(()=>old.classList.add("gone"),800);
  later(show,1700);
}

function render(){
  NG.stop(); const st=ST[cur]; if(!st) return;
  const R=st.root, t=st.p.task; R.innerHTML=""; 
  document.body.classList.toggle("noru",!hasRu());
  scene(R,t);
  shkoda(R,S.cat[st.p.n-1]);
  tell(st,t);
}
/* объяснение для взрослого: один раз перед игрой, дальше на экране только картинка и вопрос */
let seen=false;
function intro(){
  if(seen||document.querySelector(".gk-intro")) return;
  const e=h(`<div class="gk-intro" role="dialog" aria-modal="true" aria-label="Как играть"><div class="gk-intro-box">
    <h3>Как играть</h3>
    <p>Спросите ребёнка: <b>«Что в кружке?»</b> и <b>«Где?»</b></p>
    <p>Пусть ответит так: <b class="ok">«Куклы под кроватью»</b></p>
    <p>Если ошибся, например сказал <s>«кукла под кровать»</s>, скажите правильно и попросите повторить.</p>
    <p>Получилось - нажмите <b>«Получилось»</b>.</p>
    <button type="button" class="ng-btn green">Начать ›</button></div></div>`);
  e.querySelector("button").onclick=ev=>{ ev.stopPropagation(); seen=true; e.remove(); };
  e.onclick=ev=>ev.stopPropagation();
  document.body.appendChild(e);
}
NG.render=()=>{ if(mine()){ render(); intro(); return; } const e=document.querySelector(".gk-intro"); if(e) e.remove(); return base.render(); };

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur], t=p.task, st=ST[cur];
  const how="Спросите: «Что в кружке? И где?» Ребёнок отвечает фразой сам, на картинку нажимать не нужно. Сказал верно - нажмите «Получилось», не так - «Образец» и повторите вместе.";
  const q=[st.ask||"Что и где?","Там один или много? Как скажем?","Где: на, под, в или около?"];
  let s=`<h3>Отрабатываем</h3><p class="skill">${INFO[cur].skill}</p><span class="chip where">${NG.pos(p)}</span><div class="tip"><b>Как играть</b>${how}</div>`;
  s+=`<div class="ask">Что говорить</div>`+q.map((x,i)=>`<button class="q" data-k="gk:${cur}:${i}"><b>${i+1}</b><span>${x}</span></button>`).join("");
  s+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  $("side").innerHTML=s;
  $("ngAgain").onclick=()=>{ st.solved=false; st.stage=0; st.q=0; render(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
