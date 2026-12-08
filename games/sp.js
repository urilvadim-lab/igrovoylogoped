/* «Составь предложение»: доска «кто → что делает → что».
   Взрослый выбирает «кто» и «что делает» (нажать на карточку - откроется выбор), три предмета появляются сами: 1, 2 и 3 слога.
   Ребёнок говорит всю фразу, взрослый нажимает на предмет, который ребёнок назвал, путь фразы подсвечивается, слова загораются по очереди, похвала.
   Данные в set_sp.js. Приставка классов sp-. Окно «Как играть» берёт стили gk-intro из gk.css. */
(function(){
"use strict";
const S=window.SP_SET, NG=window.NG, G=21+NG.groups.length;
NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
window.SP_LESSON=G+1;
const LEVEL={1:"Действие в 1 слог",2:"Действие в 2 слога",3:"Действие в 3 слога"};
const SKILL="Фраза из трёх слов: кто, что делает и что. Глагол и слова в 1, 2 и 3 слога.";
S.tasks.forEach((t,i)=>{
  const v=S.verb[t.verb];
  NG.pics.push({kind:"ng",t:"sp",g:G,wide:true,alpha:true,title:"Задание "+(i+1),level:LEVEL[v.s],thumb:v.img,task:t,n:i+1,total:S.tasks.length,steps:[{}],
    info:{skill:SKILL,say:"Ребёнок говорит всю фразу, взрослый нажимает на предмет, который он назвал."}});
});

const ST={}; let timers=[], anims=[];
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const wait=ms=>new Promise(r=>later(r,ms));
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop,order:NG.order,pos:NG.pos};
const mine=()=>PICS[cur]&&PICS[cur].t==="sp";
NG.make=(s,p)=>{ if(p.t!=="sp") return base.make(s,p);
  s.innerHTML='<div class="ng sp-root"></div>';
  ST[PICS.indexOf(p)]={root:s.firstChild,p,who:p.task.who,verb:p.task.verb,objs:null,said:new Set(),act:null,run:0}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; anims.forEach(a=>{ try{ a.cancel(); }catch(e){} }); anims=[]; };
NG.order=p=>p.t==="sp"?[0]:base.order(p);
NG.pos=p=>p.t==="sp"?`Задание ${p.n} из ${p.total}`:base.pos(p);

const cap=s=>s[0].toUpperCase()+s.slice(1);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dots=n=>"<i></i>".repeat(n);
/* три предмета: по одному на 1, 2 и 3 слога; если в каком-то числе слогов слов нет, берём из соседнего */
function choose(st,prev){
  const v=S.verb[st.verb], out=[];
  [0,1,2].forEach(i=>{
    let pool=v.o[i].filter(k=>out.indexOf(k)<0);
    if(!pool.length) pool=v.o[1].concat(v.o[2]).filter(k=>out.indexOf(k)<0);
    const fresh=pool.filter(k=>!prev||prev.indexOf(k)<0);
    out.push(pick(fresh.length?fresh:pool));
  });
  st.objs=out; st.said=new Set();
}
const phrase=(st,o)=>`${cap(S.who[st.who].n)} ${S.verb[st.verb].n} ${S.obj[o].w}`;
function line(R,st,o,cls){
  R.querySelectorAll(".sp-line").forEach(e=>e.remove());
  const w=S.who[st.who], v=S.verb[st.verb];
  R.appendChild(h(`<div class="sp-line ${cls||""}"><b class="a">${cap(w.n)}</b> <b class="b">${v.n}</b> <b class="c">${o?S.obj[o].w:"…"}</b></div>`));
}
function acts(R,list){
  R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
  list.forEach(([text,cls,fn,ok])=>{ const b=h(`<button type="button" class="ng-btn ${cls}">${text}</button>`); if(ok) b.dataset.ok="1";
    b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); });
  R.appendChild(a);
}

/* ---------- доска ---------- */
const OY=[19.5,44,68.5];                    /* центры трёх карточек «что», % высоты кадра */
function board(st){
  const R=st.root, w=S.who[st.who], v=S.verb[st.verb];
  R.innerHTML="";
  R.appendChild(h(`<img class="sp-bg dim" src="${S.room[v.room]}" alt="" draggable="false">`));
  const B=h(`<div class="sp-board"><div class="sp-title">Составь предложение</div>
    <svg class="sp-arrows" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
      <defs><marker id="spHead" markerWidth="6" markerHeight="6" refX="4.6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#7a5545"/></marker></defs>
      <line x1="438" y1="392" x2="512" y2="392"/>
      ${OY.map(y=>`<line class="to" x1="876" y1="${392+(y*9-392)*.12}" x2="${1150}" y2="${y*9}"/>`).join("")}
    </svg></div>`);
  R.appendChild(B);
  const who=h(`<button type="button" class="sp-card big who" aria-label="Кто: ${w.n}. Нажмите, чтобы выбрать"><span class="sp-lab">${w.n}</span><img src="${w.img}" alt="" draggable="false"><em class="sp-ch">сменить</em></button>`);
  const verb=h(`<button type="button" class="sp-card big verb" aria-label="Что делает: ${v.n}. Нажмите, чтобы выбрать"><img src="${v.img}" alt="" draggable="false"><span class="sp-lab">${v.n}</span><em class="sp-ch">сменить</em></button>`);
  who.onclick=e=>{ e.stopPropagation(); picker(st,"who"); };
  verb.onclick=e=>{ e.stopPropagation(); picker(st,"verb"); };
  R.appendChild(who); R.appendChild(verb);
  st.objs.forEach((k,i)=>{
    const o=S.obj[k], c=h(`<button type="button" class="sp-card obj" style="top:calc(${OY[i]}% - 10.5cqh);--d:${(.15+i*.12).toFixed(2)}s" aria-label="Ребёнок сказал: ${phrase(st,k)}"><img src="${o.img}" alt="" draggable="false"><span class="sp-syl" title="слогов: ${o.s}">${dots(o.s)}</span></button>`);
    if(st.said.has(k)) c.appendChild(h('<b class="sp-ok">✓</b>'));
    c.onclick=e=>{ e.stopPropagation(); if(st.busy) return; said(st,k,c,i); };
    R.appendChild(c);
  });
  acts(R,[["👂 Образец","soft",()=>{ const k=pick(st.objs); line(R,st,k,"peek"); gSay(phrase(st,k)); }],
          ["↻ Другие картинки","soft",()=>{ choose(st,st.objs); board(st); SFX.all(); }]]);
}
/* ребёнок сказал фразу, взрослый нажал на предмет: путь кто -> что делает -> что подсвечивается, слова фразы загораются по очереди */
function said(st,k,c,i){
  const R=st.root; st.busy=true; NG.stop();
  R.querySelectorAll(".sp-card.obj").forEach(e=>{ if(e!==c) e.classList.add("dim"); });
  const ls=R.querySelectorAll(".sp-arrows line"); ls[0].classList.add("on"); if(ls[i+1]) ls[i+1].classList.add("on");
  R.querySelector(".sp-card.who").classList.add("lit"); later(()=>R.querySelector(".sp-card.verb").classList.add("lit"),300); later(()=>c.classList.add("lit"),600);
  line(R,st,k,"yes seq"); fx("hint");
  later(()=>{ chime(); const b=c.getBoundingClientRect(), r=R.getBoundingClientRect();
    gxStars(R,(b.left+b.width/2-r.left)/r.width*100,(b.top+b.height/2-r.top)/r.height*100,14); gxPraise(R);
    if(!c.querySelector(".sp-ok")) c.appendChild(h('<b class="sp-ok">✓</b>'));
    st.said.add(k); doneQ.add("sp:"+cur); },900);
  later(()=>{ st.busy=false;
    R.querySelectorAll(".dim,.lit,.on").forEach(e=>e.classList.remove("dim","lit","on"));
    acts(R,[["👂 Образец","soft",()=>{ const q=pick(st.objs); line(R,st,q,"peek"); gSay(phrase(st,q)); }],
            ["↻ Другие картинки","soft",()=>{ choose(st,st.objs); board(st); SFX.all(); }],
            [cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()]]); },2600);
}/* выбор «кто» или «что делает»: выбирает взрослый, окно закрывается само */
function picker(st,kind){
  const R=st.root; R.querySelectorAll(".sp-pick").forEach(e=>e.remove()); SFX.panel();
  const P=h(`<div class="sp-pick" role="dialog" aria-label="${kind==="who"?"Кто?":"Что делает?"}"><div class="sp-pbox"><div class="sp-phead"><b>${kind==="who"?"Кто?":"Что делает?"}</b><button type="button" class="sp-x" aria-label="Закрыть">✕</button></div><div class="sp-pbody"></div></div></div>`);
  const body=P.querySelector(".sp-pbody");
  const item=(img,name,on,fn)=>{ const b=h(`<button type="button" class="sp-pi${on?" on":""}"><img src="${img}" alt="" draggable="false"><span>${name}</span></button>`); b.onclick=e=>{ e.stopPropagation(); fn(); }; return b; };
  if(kind==="who"){
    const g=h('<div class="sp-pgrid w4"></div>'); body.appendChild(g);
    Object.keys(S.who).forEach(k=>g.appendChild(item(S.who[k].img,S.who[k].n,k===st.who,()=>{ st.who=k; P.remove(); board(st); popCard(st,".who"); NG.side(); })));
  } else {
    [1,2,3].forEach(n=>{
      const row=h(`<div class="sp-prow"><small>${n} ${n===1?"слог":"слога"}</small><div class="sp-pgrid"></div></div>`); body.appendChild(row);
      Object.keys(S.verb).filter(k=>S.verb[k].s===n).forEach(k=>row.lastChild.appendChild(item(S.verb[k].img,S.verb[k].n,k===st.verb,()=>{
        if(k!==st.verb){ st.verb=k; choose(st); } P.remove(); board(st); popCard(st,".verb"); NG.side(); })));
    });
  }
  P.onclick=e=>{ e.stopPropagation(); if(e.target===P) P.remove(); };
  P.querySelector(".sp-x").onclick=e=>{ e.stopPropagation(); P.remove(); };
  R.appendChild(P);
}
function popCard(st,sel){ const c=st.root.querySelector(".sp-card"+sel); if(c){ c.classList.add("pop"); } SFX.all(); }

function render(){
  NG.stop(); const st=ST[cur]; if(!st) return;
  document.body.classList.toggle("noru",!hasRu());
  if(!st.objs) choose(st);
  st.act=null; st.busy=false; board(st);
}
let seen=false;
function intro(){
  if(seen||document.querySelector(".sp-intro")) return;
  const e=h(`<div class="gk-intro sp-intro" role="dialog" aria-modal="true" aria-label="Как играть"><div class="gk-intro-box">
    <h3>Как играть</h3>
    <p>Кто и что делает, выбираете <b>вы</b>: нажмите на карточку, и откроется выбор.</p>
    <p>Ребёнок говорит всю фразу: <b class="ok">«Мама пьёт сок»</b></p>
    <p>Нажмите на ту картинку, которую он назвал: фраза загорится, и ребёнок получит звёздочки.</p>
    <p>Если трудно, нажмите <b>«Образец»</b> и скажите вместе.</p>
    <button type="button" class="ng-btn green">Начать ›</button></div></div>`);
  e.querySelector("button").onclick=ev=>{ ev.stopPropagation(); seen=true; e.remove(); };
  e.onclick=ev=>ev.stopPropagation();
  document.body.appendChild(e);
}
NG.render=()=>{ if(mine()){ render(); intro(); return; } const e=document.querySelector(".sp-intro"); if(e) e.remove(); return base.render(); };

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur], st=ST[cur]; if(!st.objs) choose(st);
  const w=S.who[st.who], v=S.verb[st.verb];
  const how="Кто и что делает, выбирает взрослый: нажмите на карточку. Три картинки справа появляются сами: слово в 1, 2 и 3 слога (точки в углу). Ребёнок говорит всю фразу, вы нажимаете на картинку, которую он назвал.";
  const q=["Кто это?","Что делает?",`Что ${v.n} ${w.n}?`,"Скажи всё вместе."];
  let s=`<h3>Отрабатываем</h3><p class="skill">${INFO[cur].skill}</p><span class="chip where">${NG.pos(p)}</span><div class="tip"><b>Как играть</b>${how}</div>`;
  s+=`<div class="ask">Что говорить</div>`+q.map((x,i)=>`<button class="q" data-k="sp:${cur}:${i}"><b>${i+1}</b><span>${x}</span></button>`).join("");
  s+=`<div class="ask">Образцы</div><p class="skill">${st.objs.map(k=>phrase(st,k)+".").join("<br>")}</p>`;
  s+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  $("side").innerHTML=s;
  $("ngAgain").onclick=()=>{ st.who=p.task.who; st.verb=p.task.verb; choose(st); render(); NG.side(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
