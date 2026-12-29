/* «Он или она?»: слева девочка, справа мальчик, в центре предмет. Ребёнок говорит «он» или «она»,
   взрослый нажимает на девочку или мальчика (просьба автора 07.12: «чьи вещи - её или его»).
   Верно - предмет летит в ладошки, неверно - предмет вздрагивает, ребёнок качает головой.
   Во втором уровне после передачи ребёнок говорит цвет: «Он оранжевый», взрослый нажимает «Получилось».
   Кадр 16:9, одно задание = один кадр. Данные в set_adj.js. Классы с приставкой pronoun-. */
(function(){
"use strict";
const S=window.ADJ_SET, NG=window.NG, G=21+NG.groups.length;
NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
window.ADJ_LESSON=G+1;
const SKILL=["Местоимения «он» и «она»: чей предмет - мальчика или девочки.",
  "Местоимение и прилагательное вместе: «он оранжевый», «она оранжевая». Окончание меняется вслед за словом."];
const total=S.levels.reduce((a,l)=>a+l.items.length,0);
let n=0;
S.levels.forEach((lv,li)=>lv.items.forEach(it=>{
  n++;
  NG.pics.push({kind:"ng",t:"adj",g:G,wide:true,alpha:true,title:"Задание "+n,level:lv.name,thumb:it.img,it,lv:li,color:!!lv.color,bg:lv.bg,n,total,steps:[{}],
    info:{skill:SKILL[li],say:"Спросите: «Он или она?». Ребёнок отвечает, вы нажимаете на девочку или мальчика."}});
}));

const ST={}; let timers=[]; let adjCur=null;
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const mine=()=>PICS[cur]&&PICS[cur].t==="adj";
function make(s,p){ s.innerHTML='<div class="ng pronoun-root"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p,stage:0,solved:false}; }
function stop(){ timers.forEach(clearTimeout); timers=[]; if(adjCur){ try{ adjCur.pause(); }catch(e){} adjCur=null; } document.querySelectorAll(".pronoun-kid.talking").forEach(x=>x.classList.remove("talking")); }
const pos=p=>`Задание ${p.n} из ${p.total}`;

/* наши Оля (слева) и Миша (справа): руки подняты, ладони пустые. asp - ширина/высота, palm - ладошки от верха картинки, x - центр в % кадра */
const KIDS={0:{img:"assets/adjkids/adj_olya.webp",imgOpen:"assets/adjkids/adj_olya_open.webp",asp:.453,palm:.52,x:15,name:"девочка",tag:"ОНА"},1:{img:"assets/adjkids/adj_misha.webp",imgOpen:"assets/adjkids/adj_misha_open.webp",asp:.370,palm:.52,x:85,name:"мальчик",tag:"ОН"}};
const KH=74, KB=3;            /* рост детей и отступ снизу, % кадра */
const TH=33, TB=36;           /* предмет в центре на столике: высота и низ, % кадра (ширина 26%, см. adj.css) */
const HH=15;                  /* предмет в руках: высота, % кадра */

const he=it=>it.he?"он":"она";
const cap=s=>s[0].toUpperCase()+s.slice(1);
const ask=p=>`${cap(p.it.name)} - он или она?`;
const given=p=>`${cap(p.it.name)} - <b class="pronoun-pr">${he(p.it)}</b>`;
const colorHTML=p=>`${p.it.col[0]}<em>${p.it.col[1]}</em>`;
const colorSay=p=>`${cap(he(p.it))} ${p.it.col.join("")}.`;
function palmY(k){ return 100-KB-KH+k.palm*KH; }
/* куда встаёт предмет: в ладошки нужного ребёнка */
function heldT(it){
  const k=KIDS[it.he], s=HH/TH, cy=palmY(k)-HH/2+2.2, dx=k.x-50, dy=cy-(100-TB-TH/2);
  return {s,dx,dy,end:`translate(calc(-50% + ${dx}cqw), ${dy}cqh) scale(${s})`,mid:`translate(calc(-50% + ${dx/2}cqw), ${dy/2-20}cqh) scale(${(1+s)/2})`};
}
const replay=(e,c)=>{ e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
/* голос ребёнка при правильном ответе + анимированный рот: чередующиеся фразы без названий карточек (решение владельца 19.12) */
let adjVoiceOff=false; try{ adjVoiceOff=localStorage.getItem("adjVoiceOff")==="1"; }catch(e){}
const AD_POOLS={0:["adj_olya_yes_she","adj_olya_molodec","adj_olya_pravilno"],1:["adj_misha_he","adj_misha_yes_he","adj_misha_molodec","adj_misha_pravilno"]};
const adjLast={0:-1,1:-1};
function adjPlayRandom(he,el){ const pool=AD_POOLS[he]; let i=Math.floor(Math.random()*pool.length); if(i===adjLast[he]) i=(i+1)%pool.length; adjLast[he]=i; adjPlay(pool[i],el); }
function adjPlay(name,el){
  if(adjVoiceOff||!el||(typeof muted!=="undefined"&&muted)) return;
  const a=new Audio("audio/adj/"+name+".mp3"); adjCur=a;
  let tm=null, step=0;
  const loop=()=>{ step++; if(step%4===0){ el.classList.remove("talking"); tm=setTimeout(loop,230); } else { el.classList.toggle("talking"); tm=setTimeout(loop,95+Math.random()*70); } };
  el.classList.add("talking"); tm=setTimeout(loop,120);
  const stop=()=>{ clearTimeout(tm); el.classList.remove("talking"); if(adjCur===a) adjCur=null; };
  a.onended=stop; a.onerror=stop;
  const pr=a.play(); if(pr&&pr.catch) pr.catch(()=>stop());
}

function renderScene(){
  stop(); const st=ST[cur]; if(!st) throw Error("Нет сцены");
  const R=st.root, p=st.p, it=p.it;
  R.innerHTML=""; R.classList.toggle("pronoun-l2",!!p.color); R.classList.remove("pronoun-given"); st.busy=false;
  R.appendChild(h(`<img class="pronoun-bg" src="${p.bg}" alt="" draggable="false">`));
  R.appendChild(h('<div class="pronoun-glow"></div>'));
  R.appendChild(h('<img class="pronoun-table" src="assets/sprite_m_table_1.png" alt="" draggable="false">'));
  const kids={};
  [0,1].forEach(g=>{ const k=KIDS[g];
    const e=h(`<button type="button" class="pronoun-kid pronoun-k${g}" aria-label="${k.name}" style="left:${k.x}%;bottom:${KB}%;height:${KH}%;width:${(KH*k.asp*9/16).toFixed(2)}%"><img src="${k.img}" alt="" draggable="false"><img class="pronoun-mouthopen" src="${k.imgOpen}" alt="" draggable="false"><span class="pronoun-tag">${k.tag}</span></button>`);
    e.onclick=ev=>{ ev.stopPropagation(); pick(g); };
    R.appendChild(e); kids[g]=e; });
  const top=h('<div class="pronoun-say"></div>'); R.appendChild(top);
  const vb=h(`<button type="button" class="pronoun-voice">${adjVoiceOff?"🔇 Речь выкл":"🔊 Речь вкл"}</button>`); R.appendChild(vb);
  vb.onclick=ev=>{ ev.stopPropagation(); adjVoiceOff=!adjVoiceOff; try{ localStorage.setItem("adjVoiceOff",adjVoiceOff?"1":"0"); }catch(e){} vb.textContent=adjVoiceOff?"🔇 Речь выкл":"🔊 Речь вкл"; if(adjVoiceOff){ R.querySelectorAll(".pronoun-kid.talking").forEach(x=>x.classList.remove("talking")); if(adjCur){ try{ adjCur.pause(); }catch(e){} adjCur=null; } } fx("tap"); };
  const thing=h(`<div class="pronoun-thing"><i class="pronoun-shade"></i><div class="pronoun-hop"><img src="${it.img}" alt="${it.name}" draggable="false"></div></div>`);
  R.appendChild(thing);
  const img=thing.querySelector("img"), T=heldT(it);
  thing.style.setProperty("--s",T.s);
  if(it.joy){ const pre=new Image(); pre.src=it.joy; }
  img.onclick=e=>{ e.stopPropagation(); if(st.stage===0) replay(thing,"joy"); };

  function sayTop(html){ top.innerHTML=html; replay(top,"pop"); }
  function cheer(){ const k=KIDS[it.he]; chime(); gxStars(R,k.x,palmY(k)-6,16); gxPraise(R); }
  function hop(){ replay(kids[it.he],"joy"); replay(thing,"joy"); }
  function hold(){ thing.style.transform=T.end; thing.classList.add("held"); R.classList.add("pronoun-given"); kids[it.he].classList.add("has"); if(it.joy) img.src=it.joy; }
  /* ребёнок ответил, взрослый нажал на девочку или мальчика */
  function pick(g){
    if(st.stage!==0||st.busy) return;
    if(g!==it.he){ replay(kids[g],"no"); replay(thing,"no"); fx("tap"); return; }
    st.busy=true; R.querySelectorAll(".ng-act").forEach(e=>e.remove()); kids[0].classList.remove("hint"); kids[1].classList.remove("hint");
    sayTop(given(p)); fx("slide");
    const a=thing.animate([{transform:"translateX(-50%)"},{transform:T.mid,offset:.45},{transform:T.end}],{duration:850,easing:"cubic-bezier(.45,0,.35,1)"});
    a.onfinish=()=>{ hold(); st.busy=false; st.stage=p.color?1:2; if(!p.color){ st.solved=true; doneQ.add("adj:"+cur); }
      adjPlayRandom(it.he,kids[it.he]);
      hop(); cheer(); later(()=>{ if(p.color) colorStage(); else acts("done"); },700); };
  }
  function colorStage(){ sayTop(`<b class="pronoun-pr">${cap(he(it))}</b> <span class="pronoun-gap">…</span>`); acts("color"); }
  function acts(mode){
    R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
    const btn=(text,cls,fn)=>{ const b=h(`<button type="button" class="ng-btn ${cls}">${text}</button>`); b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); return b; };
    if(mode==="done"){ btn("Ещё раз","soft",()=>{ st.stage=0; st.solved=false; render(); });
      btn(cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()); }
    else if(mode==="ask"){
      btn("👂 Образец","soft",()=>{ replay(kids[it.he],"hint"); gSay(`${cap(it.name)} - ${he(it)}.`); });
    } else {
      btn("👂 Образец","soft",()=>{ const g=top.querySelector(".pronoun-gap"); g.innerHTML=colorHTML(p); replay(g,"peek"); gSay(colorSay(p)); });
      btn("✓ Получилось","",b=>{ if(st.solved) return; st.solved=true; b.disabled=true; const g=top.querySelector(".pronoun-gap"); g.innerHTML=colorHTML(p); g.classList.remove("peek"); g.classList.add("on");
        adjPlayRandom(it.he,kids[it.he]); hop(); cheer(); doneQ.add("adj:"+cur); later(()=>acts("done"),650); }).dataset.ok="1";
    }
    R.appendChild(a);
  }
  if(st.stage===0){ top.innerHTML=ask(p); acts("ask"); }
  else { hold(); thing.classList.add("still");
    if(st.solved){ top.innerHTML=p.color?`<b class="pronoun-pr">${cap(he(it))}</b> <span class="pronoun-gap on">${colorHTML(p)}</span>`:given(p); acts("done"); }
    else colorStage(); }
}

function fail(root,label,detail){
  document.querySelector(".pronoun-intro")?.remove();
  stop();
  console.error("[Он или она?] "+label,detail||"");
  if(!root||!root.querySelector) root=ST[cur]&&ST[cur].root;
  if(root&&root.querySelector) root=root.querySelector(".pronoun-root")||root;
  if(!root) return;
  root.innerHTML="";
  const box=document.createElement("div"); box.setAttribute("role","alert");
  box.style.cssText="position:absolute;inset:0;z-index:30;display:grid;place-content:center;gap:12px;padding:24px;text-align:center;background:#fffaf1;color:#4a3b2e;font:700 clamp(16px,2.1cqw,24px)/1.4 system-ui,sans-serif";
  const title=document.createElement("strong"); title.textContent="Игра не загрузилась";
  const copy=document.createElement("span"); copy.textContent="Обновите игру. Если ошибка повторится, пришлите нам этот экран.";
  const info=document.createElement("small"); info.style.cssText="font:600 13px/1.4 system-ui,sans-serif;color:#796b5e;overflow-wrap:anywhere";
  info.textContent="Причина: "+String(label||"неизвестная ошибка")+(detail?" — "+String(detail):"");
  const button=document.createElement("button"); button.type="button"; button.textContent="Обновить игру";
  button.style.cssText="justify-self:center;border:0;border-radius:999px;padding:11px 20px;background:#26776d;color:white;font:800 16px system-ui,sans-serif;cursor:pointer";
  button.onclick=()=>location.reload(); box.append(title,copy,info,button); root.appendChild(box);
}
function watchImages(root){
  const imgs=Array.from(root.querySelectorAll(".pronoun-bg,.pronoun-table,.pronoun-kid img,.pronoun-thing img"));
  if(!imgs.length){ fail(root,"не найдены изображения сцены"); return; }
  const loading=document.createElement("div"); loading.className="pronoun-loading"; loading.setAttribute("role","status");
  loading.textContent="Загружаем задание…";
  loading.style.cssText="position:absolute;inset:0;z-index:20;display:grid;place-content:center;background:rgba(255,250,241,.94);color:#4a3b2e;font:800 clamp(16px,2cqw,23px)/1.4 system-ui,sans-serif";
  root.appendChild(loading);
  const pending=new Set(imgs); let timeout;
  const finish=()=>{ if(!pending.size){ clearTimeout(timeout); loading.remove(); } };
  const settle=img=>{
    if(!loading.isConnected||!root.contains(img)||!img.complete||!pending.has(img)) return;
    if(img.naturalWidth>0){ pending.delete(img); finish(); return; }
    if(img.dataset.adRetried!=="1"){
      img.dataset.adRetried="1";
      try{ const u=new URL(img.src,location.href); u.searchParams.set("adj_retry",String(Date.now())); watch(img,false); img.src=u.href; return; }catch(e){}
    }
    clearTimeout(timeout);
    let file=img.currentSrc||img.src; try{file=new URL(file,location.href).pathname.split("/").pop()}catch(e){}
    fail(root,"не загрузился файл игры",file);
  };
  const watch=(img,checkComplete)=>{
    img.addEventListener("load",()=>settle(img),{once:true});
    img.addEventListener("error",()=>settle(img),{once:true});
    if(checkComplete&&img.complete) setTimeout(()=>settle(img),0);
  };
  imgs.forEach(img=>watch(img,true));
  timeout=setTimeout(()=>{
    const files=Array.from(pending).map(img=>{try{return new URL(img.currentSrc||img.src,location.href).pathname.split("/").pop()}catch(e){return "изображение"}});
    if(!loading.isConnected) return;
    fail(root,"загрузка изображений заняла слишком долго",files.join(", "));
  },12000);
  timers.push(timeout);
}
function render(){
  try{ renderScene(); const st=ST[cur]; if(st) watchImages(st.root); }
  catch(err){ fail(ST[cur]&&ST[cur].root,"ошибка отрисовки",err&&err.message||err); }
}

/* объяснение для взрослого: один раз перед игрой */
let seen=false;
function intro(){
  if(seen||document.querySelector(".pronoun-intro")) return;
  const e=h(`<div class="pronoun-intro" role="dialog" aria-modal="true" aria-label="Как играть"><div class="pronoun-intro-box">
    <h3>Как играть</h3>
    <p>Спросите: <b>«Банан - он или она?»</b></p>
    <p>Ребёнок отвечает. <b class="ok">«Он»</b> - нажмите на мальчика, <b class="ok">«она»</b> - на девочку. Предмет полетит к ним в руки.</p>
    <p>Во второй части ещё и цвет: <b class="ok">«Он оранжевый»</b>. Сказал - нажмите <b>«Получилось»</b>.</p>
    <p>Трудно - нажмите «Образец» и повторите вместе.</p>
    <button type="button" class="ng-btn green">Начать ›</button></div></div>`);
  e.querySelector("button").onclick=ev=>{ ev.stopPropagation(); seen=true; e.remove(); };
  e.onclick=ev=>ev.stopPropagation();
  document.body.appendChild(e);
}
function side(){
  if(!mine()) return;
  const p=PICS[cur], st=ST[cur], nm=cap(p.it.name);
  const how=p.color?`Спросите: «${nm} - он или она?». Ребёнок отвечает, вы нажимаете на мальчика или девочку. Потом спросите: «Какой? Какая?» - пусть скажет цвет вместе со словом «он» или «она». Сказал - «Получилось».`
                   :`Спросите: «${nm} - он или она?». Ребёнок отвечает, вы нажимаете на мальчика («он») или девочку («она»). Ошибся - предмет останется на месте, спросите ещё раз или нажмите «Образец».`;
  const q=p.color?[`${nm} - он или она?`,"Какого цвета?",`Скажи всё вместе: «${nm} - …»`]:["Что это?",`${nm} - он или она?`,"Кому отдадим: мальчику или девочке?"];
  let t=`<h3>Отрабатываем</h3><p class="skill">${INFO[cur].skill}</p><span class="chip where">${pos(p)}</span><div class="tip"><b>Как играть</b>${how}</div>`;
  t+=`<div class="ask">Что говорить</div>`+q.map((x,i)=>`<button class="q" data-k="adj:${cur}:${i}"><b>${i+1}</b><span>${x}</span></button>`).join("");
  t+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  $("side").innerHTML=t;
  $("ngAgain").onclick=()=>{ st.stage=0; st.solved=false; render(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
window.ADJ_GAME={make,render:()=>{ if(window.__ADJ_DIAGNOSTICS&&window.__ADJ_DIAGNOSTICS.cssFailed){ fail(ST[cur]&&ST[cur].root,"не загрузился adj.css"); return; } if(mine()){ render(); if(!ST[cur].root.querySelector("[role=alert]")) intro(); } else document.querySelector(".pronoun-intro")?.remove(); },stop,pos,side,order:()=>[0],fail};
})();
