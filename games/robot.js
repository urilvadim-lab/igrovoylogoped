/* Игры про робота: широкий кадр 16:9. Микрофон слышит только «есть голос / сколько / насколько громко».
   Какой звук или слово сказаны, решает взрослый. Звук не записывается. Подключается после xmas.js. */
(function(){
"use strict";
const S=window.ROBOT_SET, NG=window.NG, IMG=S.img;
window.ROBOT_LESSONS=[];
S.games.forEach(g=>{ const G=21+NG.groups.length;
  NG.groups.push({name:g.name}); NG.titles.push(g.title); NG.aims.push(g.aim); NG.plans.push(g.plan);
  g.levels.forEach(l=>NG.pics.push(Object.assign({kind:"ng",g:G,alpha:true,t:"robot",wide:true,info:{skill:l.skill,say:"Сначала скажите образец сами, потом пусть повторит ребёнок."}},l)));
  window.ROBOT_LESSONS.push(G+1); });

const ST={}; let timers=[], task=null;
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop,pos:NG.pos};
const mine=()=>PICS[cur]&&PICS[cur].t==="robot";

/* ---------- микрофон ---------- */
/* громкость меряется в долях шкалы 0..1 (от -60 до -10 дБ); черта th настраивается по голосу или ползунком */
let M=null, deafUntil=0, holdDeaf=false, setup=null;
const cfg={th:.42,gap:.34,done:false};
try{ Object.assign(cfg,JSON.parse(localStorage.getItem("rbmic")||"{}")); }catch(e){}
const save=()=>{ try{ localStorage.setItem("rbmic",JSON.stringify(cfg)); }catch(e){} };
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const scale=rms=>clamp((20*Math.log10(rms+1e-6)+60)/50,0,1);
const thr=()=>Math.max(cfg.th,(M&&M.noise||0)+.06);
const loudAt=()=>Math.min(.97,thr()+cfg.gap);
/* собственные звуки игры микрофон не должен принимать за голос */
const deaf=ms=>{ deafUntil=Math.max(deafUntil,performance.now()+ms); };
const snd=(n,ms)=>{ deaf(ms||650); fx(n); };
const yay=()=>{ deaf(1900); chime(); later(()=>fx("rb_happy"),450); };
const RB=["wake","happy","step","hit","move","stop","off","charge","morph","drive","horn","sneeze"];
const preload=()=>{ if(!muted) RB.forEach(n=>fxLoad("rb_"+n)); };
const steps=(count,gap)=>{ for(let i=0;i<count;i++) later(()=>snd("rb_step",500),i*gap); };
async function micOn(){
  if(M) return;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    const ac=new (window.AudioContext||window.webkitAudioContext)(), an=ac.createAnalyser(); an.fftSize=1024; ac.createMediaStreamSource(stream).connect(an);
    M={stream,ac,an,buf:new Float32Array(an.fftSize),cal:[],base:0,noise:0,voiced:false,on:0,off:0,lvl:0,last:performance.now()};
    requestAnimationFrame(tick);
  }catch(e){ micText("Микрофон не включился. Играйте кнопками."); return; }
  micUI();
  if(!cfg.done) openSetup(true);
}
function micOff(){ if(!M) return; try{ M.stream.getTracks().forEach(t=>t.stop()); M.ac.close(); }catch(e){} M=null; closeSetup(); }
function tick(now){
  if(!M) return; if(!mine()){ micOff(); return; }
  requestAnimationFrame(tick);
  const dt=Math.min(.06,(now-M.last)/1000); M.last=now;
  M.an.getFloatTimeDomainData(M.buf); let sum=0; for(let i=0;i<M.buf.length;i++) sum+=M.buf[i]*M.buf[i];
  const rms=Math.sqrt(sum/M.buf.length); M.rms=rms; M.frames=(M.frames||0)+1;
  if(M.cal.length<45){ M.cal.push(rms); if(M.cal.length===45){ const q=M.cal.slice().sort((a,b)=>a-b); M.base=q[22]; M.noise=Math.min(.6,scale(M.base)); micUI(); setupText(); paintMeters(); } return; }
  const quietNow=holdDeaf||now<deafUntil, raw=quietNow?0:scale(rms);
  M.lvl+=(raw-M.lvl)*Math.min(1,dt*25);
  paintMeters();
  if(setup){ listenSetup(raw,dt); return; }
  /* начало и конец одного «звучания»: так считаются слоги, сказанные с паузами; щелчок короче порога по времени */
  let onset=false;
  if(M.lvl>thr()){ M.off=0; M.on+=dt; if(!M.voiced&&M.on>.08){ M.voiced=true; onset=true; } }
  else if(M.lvl<thr()-.05){ M.on=0; M.off+=dt; if(M.voiced&&M.off>.12) M.voiced=false; }
  if(task) task(M.voiced&&!quietNow,M.lvl,dt,onset,!quietNow&&M.lvl>loudAt());
}
const ready=()=>M&&M.cal.length>=45;
window.RB_MIC=()=>M&&{lvl:+M.lvl.toFixed(3),noise:+M.noise.toFixed(3),th:+thr().toFixed(3),loud:+loudAt().toFixed(3),frames:M.frames||0,rms:+(M.rms||0).toFixed(4)};
function micText(t){ const e=document.querySelector(".slide.active .rb-mictext"); if(e) e.textContent=t; }
function micUI(){
  const box=document.querySelector(".slide.active .rb-mic"); if(!box) return;
  box.classList.toggle("on",!!M);
  box.querySelector(".rb-micbtn").hidden=!!M;
  micText(!M?"":!ready()?"Тишина секунду…":holdDeaf?"Не слушаю: говорит взрослый":"Слышит то, что правее черты");
  paintMeters();
}
const METER='<div class="rb-meter"><s></s><i></i><u></u></div>';
function paintMeters(){
  if(!M) return;
  document.querySelectorAll(".slide.active .rb-meter").forEach(m=>{ const s=m.children[0], i=m.children[1], u=m.children[2];
    i.style.width=M.lvl*100+"%"; u.style.left=thr()*100+"%"; s.style.left=loudAt()*100+"%";
    m.classList.toggle("rb-hear",M.lvl>thr()); m.classList.toggle("rb-loud",M.lvl>loudAt()); });
}
function micBox(R){
  const e=h(`<div class="rb-mic"><button type="button" class="rb-micbtn">🎤 Включить микрофон</button>
    <div class="rb-micon">${METER}<div class="rb-microw"><button type="button" data-a="setup">⚙ Настроить</button><button type="button" data-a="hold">${holdDeaf?"👂 Слушать":"🙊 Пауза"}</button></div><span class="rb-mictext"></span></div></div>`);
  R.appendChild(e);
  e.querySelector(".rb-micbtn").onclick=ev=>{ ev.stopPropagation(); micOn(); };
  e.querySelectorAll("[data-a]").forEach(b=>b.onclick=ev=>{ ev.stopPropagation();
    if(b.dataset.a==="hold"){ holdDeaf=!holdDeaf; b.textContent=holdDeaf?"👂 Слушать":"🙊 Пауза"; micUI(); return; }
    openSetup(false); });
  micUI();
}
/* окно настройки: auto = сразу подбирать черту по спокойному голосу */
function openSetup(auto){
  const R=document.querySelector(".slide.active .rb-root"); if(!R||!M) return;
  closeSetup();
  if(holdDeaf){ holdDeaf=false; const b=R.querySelector('[data-a="hold"]'); if(b) b.textContent="🙊 Пауза"; micUI(); }
  const el=h(`<div class="rb-setup"><div class="rb-sbox" role="dialog" aria-label="Настройка микрофона"><h4>Настроим микрофон</h4><p></p>${METER}
    <label><span>Слышит тихое</span><input type="range" min="0.12" max="0.85" step="0.01" aria-label="Черта чувствительности"><span>Только голос</span></label>
    <div class="rb-sbtns"><button type="button" data-a="again">Подобрать по голосу</button><button type="button" data-a="ok" class="main">Готово</button></div></div></div>`);
  R.appendChild(el);
  setup={el,phase:auto?"voice":"hand",got:[],t:0,wait:0};
  const range=el.querySelector("input"); range.value=cfg.th;
  range.oninput=()=>{ cfg.th=+range.value; cfg.done=true; save(); paintMeters(); };
  ["click","pointerdown","keydown"].forEach(n=>el.addEventListener(n,ev=>ev.stopPropagation()));
  el.querySelector('[data-a="again"]').onclick=()=>{ setup.phase="voice"; setup.got=[]; setup.t=0; setup.wait=0; setupText(); };
  el.querySelector('[data-a="ok"]').onclick=()=>{ cfg.done=true; save(); closeSetup(); deaf(500); };
  setupText(); paintMeters();
}
function closeSetup(){ if(!setup) return; setup.el.remove(); setup=null; }
function setupText(){
  if(!setup) return;
  setup.el.querySelector("p").innerHTML=!ready()?"Секунду тишины…":
    setup.phase==="voice"?"Скажите спокойно, обычным голосом: <b>«А-а-а»</b>":
    setup.phase==="done"?"<b>Готово!</b> Скажите ещё раз: полоска должна заходить за черту. А от шороха нет.":
    "Двигайте черту: от шороха полоска не должна до неё доходить, а от спокойного голоса должна.";
}
function setupHint(x){ const p=setup.el.querySelector("p"); if(p.textContent!==x) p.textContent=x; }
function listenSetup(raw,dt){
  if(setup.phase!=="voice"||!ready()) return;
  /* шорох тише голоса: сначала берём только уверенный звук, а если микрофон тихий и за 6 с его нет, то и слабее */
  setup.wait+=dt; if(setup.wait>6&&!setup.got.length) setupHint("Плохо слышу. Скажите чуть ближе к микрофону");
  if(raw<Math.max(M.noise+.12,setup.wait>6?.2:.34)) return;
  setup.got.push(raw); setup.t+=dt; if(setup.t<1.2) return;
  const q=setup.got.sort((a,b)=>a-b), voice=q[Math.floor(q.length/2)];
  cfg.th=+clamp(voice-.16,Math.max(.12,M.noise+.08),.85).toFixed(2);
  cfg.gap=+clamp(voice+.17-cfg.th,.22,.5).toFixed(2);            /* «громко» = заметно громче спокойного голоса */
  cfg.done=true; save(); setup.phase="done"; setup.el.querySelector("input").value=cfg.th; setupText();
}

/* ---------- общие детали кадра ---------- */
NG.make=(s,p)=>{ if(p.t!=="robot") return base.make(s,p); s.innerHTML='<div class="ng"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; task=null; deaf(700); };
NG.pos=p=>p.t!=="robot"?base.pos(p):(p.steps.length>1?`Задание ${Math.max(1,sub)} из ${p.steps.length}`:p.level);

function acts(R,list){ R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
  list.filter(Boolean).forEach(([text,cls,fn])=>{ const b=h(`<button type="button" class="ng-btn ${cls||""}">${text}</button>`); if(cls==="pulse"||cls==="green") b.dataset.ok="1"; b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); }); R.appendChild(a); }
function top(R,text){ R.querySelectorAll(".ng-top").forEach(e=>e.remove()); R.appendChild(h(`<div class="ng-top">${text}</div>`)); }
function wordCard(R,text){ R.querySelectorAll(".rb-say").forEach(e=>e.remove()); if(text) R.appendChild(h(`<div class="rb-say${text.length>8?" long":""}">${text}</div>`)); }
const bg=(R,src)=>R.appendChild(h(`<img class="ng-bg" src="${src}" alt="" draggable="false">`));
/* спрайт: x центр (%), b низ (%), ht высота (%) */
function spr(R,name,x,b,ht,cls){ const e=h(`<div class="rb-s ${cls||""}" style="left:${x}%;bottom:${b}%;height:${ht}%"><img src="${IMG(name)}" alt="" draggable="false"></div>`); R.appendChild(e); return e; }
function hero(R,pose,x,b){ const e=spr(R,S.pose[pose],x,b===undefined?13:b,S.H1,"rb-hero"); setPose(e,pose); return e; }
function setPose(e,pose){ e.dataset.pose=pose; e.firstChild.src=IMG(S.pose[pose]); e.style.height=(S.sheet1.includes(pose)?S.H1:S.H2)+"%"; }
/* разовые движения не должны копиться: иначе старое (например кручение) запускается второй раз */
const ONCE=["pop","hop","jolt","lunge","bigjump","swish","spin","drop"];
function anim(e,c){ if(ONCE.includes(c)) e.classList.remove(...ONCE); else e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
function move(e,x,ms){ e.style.transition=`left ${ms}ms cubic-bezier(.45,.05,.55,.95)`; void e.offsetWidth; e.style.left=x+"%"; }
const stars=(R,x,y,n)=>gxStars(R,x,y,n||14);
function bits(R,x,y,color,n){ for(let i=0;i<(n||10);i++){ const e=h(`<i class="rb-bit" style="left:${x}%;top:${y}%;background:${color};--dx:${(Math.random()-.5)*22}cqw;--dy:${-4-Math.random()*13}cqw;--r:${Math.random()*500-250}deg"></i>`); R.appendChild(e); setTimeout(()=>e.remove(),950); } }

/* преграда: картинка из 9 кусков, чтобы разлетаться по-настоящему; от ударов растут трещины */
const OBJ={ice:{h:42,c:"#bfe4f7",crack:"#fff"},snow:{h:34,c:"#fff",crack:"#a9c6e2"},cookie:{h:44,c:"#f4a9bd",crack:"#8a5436"},trash:{h:30,c:"#c9a674",crack:null}};
function obstacle(R,kind,x,b){
  const o=OBJ[kind], e=h(`<div class="rb-obs" style="left:${x}%;bottom:${b}%;height:${o.h}%"><img class="rb-size" src="${IMG(kind)}" alt=""></div>`);
  for(let r=0;r<3;r++) for(let c=0;c<3;c++){
    const p=h(`<img class="rb-piece" src="${IMG(kind)}" alt="" draggable="false" style="clip-path:inset(${r*33.33}% ${(2-c)*33.33}% ${(2-r)*33.33}% ${c*33.33}%);--dx:${(c-1)*9+(Math.random()-.5)*6}cqw;--dy:${(r-1.6)*6+(Math.random()-.5)*4}cqw;--r:${(c-1)*40+(Math.random()-.5)*60}deg;--d:${(Math.random()*.12).toFixed(2)}s">`); e.appendChild(p); }
  if(o.crack) e.appendChild(h(`<svg class="rb-cracks" viewBox="0 0 100 100" preserveAspectRatio="none" style="stroke:${o.crack}"><path d="M50 22L44 38L53 46L46 60"/><path d="M53 46L68 50L72 64L82 68"/><path d="M44 38L30 44L24 58L28 72"/></svg>`));
  R.appendChild(e); return {el:e,kind,x,
    hit(k,n){ anim(e,"jolt"); e.querySelectorAll(".rb-cracks path").forEach((p,i)=>{ if(i<Math.ceil(3*k/n)) p.classList.add("on"); }); bits(R,x,100-b-o.h*.6,o.c,8); },
    burst(mode){ e.classList.add(mode==="clean"?"toBin":"gone"); bits(R,x,100-b-o.h*.5,o.c,22); }};
}

/* кнопки взрослого, общие для речевых заданий */
function speech(R,s,good,retry){
  let list=[s.say].concat(s.alts||[]), at=0;
  const show=w=>{ wordCard(R,w); anim(R.querySelector(".rb-say"),"in"); };
  show(s.say);
  const draw=()=>acts(R,[["⭐ Получилось!","pulse",good],["🔁 Ещё разок","soft",()=>{ if(retry) retry(); show(R.querySelector(".rb-say").textContent); }],
    s.easy&&["Проще","soft",()=>{ if(retry) retry(); show(s.easy); }],
    list.length>1&&["Другое слово","soft",()=>{ at=(at+1)%list.length; if(retry) retry(); show(list[at]); }]]);
  draw(); return draw;
}
function after(R,k,n,delay){
  later(()=>acts(R,[["Ещё раз","soft",()=>render()],[(k+1<n)?"Дальше ›":(cur===PICS.length-1?"Завершить ✓":"Следующий уровень ›"),"green",()=>next()]]),delay||900);
}
function cheer(R,text){ top(R,text||"Получилось!"); wordCard(R,""); yay(); stars(R,50,42,18); gxPraise(R); }

/* ---------- задания ---------- */
const TYPES={};

/* пробуждение по шагам: нужен тянущийся звук; шорох и короткий выкрик не в счёт, в тишине робот снова задрёмывает */
TYPES.wake=(R,st,s,k,n)=>{
  const room=!!s.light, bed=s.from!=="w_stretch"&&s.from!=="w_stand";
  const morning=room?R.appendChild(h(`<img class="ng-bg rb-morning" src="${S.bg("bg_room_morning")}" alt="">`)):null;
  const night=room?R.appendChild(h('<div class="rb-night"></div>')):null;
  const ring=R.appendChild(h('<i class="rb-ring"></i>'));
  const e=spr(R,s.from,50,bed?13:12,bed?58:s.from==="w_stand"?56:57,bed?"rb-bedr":"rb-up");
  const img=e.firstChild, pic=x=>{ img.src=IMG(x); };
  [s.to].forEach(x=>{ new Image().src=IMG(x); });
  const z=s.zz?R.appendChild(h('<div class="rb-zz rb-zbed"><i>z</i><i>z</i><i>z</i></div>')):null;
  const bar=R.appendChild(h('<div class="rb-bar"><i></i><b>☀️</b></div>'));
  let t=0, run=0, idle=0, bitT=0, peeked=false, done=false;
  const paint=()=>{ const f=Math.min(1,t/s.sec); bar.firstChild.style.height=f*100+"%"; ring.style.setProperty("--g",f*.85);
    if(room){ const l=s.light[0]+(s.light[1]-s.light[0])*f; morning.style.opacity=l; night.style.opacity=1-l; e.style.setProperty("--l",l); }
    if(z) z.style.opacity=1-f*1.3; };
  function good(){ if(done) return; done=true; task=null; t=s.sec; paint(); acts(R,[]); wordCard(R,""); if(z) z.remove(); e.classList.remove("stir");
    pic(s.to); if(s.to==="p_jump") e.style.height="56%"; anim(e,s.to==="p_jump"?"bigjump":"pop");
    snd(k+1<n?"rb_wake":"rb_charge",1900); bits(R,50,45,"#ffd653",20); cheer(R,s.done); if(k+1===n) burst(R); after(R,k,n,1500); }
  paint(); speech(R,s,good,()=>{ t=0; run=0; peeked=false; pic(s.from); paint(); });
  task=(v,l,dt,onset)=>{
    if(v){ idle=0; const was=run; run+=dt;
      if(run>=.35){ t+=was<.35?run:dt; e.classList.add("stir"); bitT+=dt; if(bitT>.22){ bitT=0; bits(R,50,52,"#ffd653",2); } } }
    else { run=0; idle+=dt; e.classList.remove("stir"); if(idle>2.5&&t>0){ t=Math.max(0,t-dt*.35); if(t<s.sec*.3) peeked=false; } }
    paint();
    /* на середине робот на миг «почти проснулся»: видно, что надо тянуть дальше */
    if(!peeked&&t>s.sec*.55){ peeked=true; pic(s.to==="p_jump"?"w_stretch":s.to); anim(e,"jolt"); later(()=>{ if(!done) pic(s.from); },420); }
    if(t>=s.sec) good();
  };
};

TYPES.hold=(R,st,s,k,n)=>{
  const e=hero(R,"sleep",50); setPose(e,"listen"); e.classList.add("cold");
  const ring=h('<i class="rb-ring"></i>'); R.insertBefore(ring,e);
  const bar=h('<div class="rb-bar"><i></i><b>⚡</b></div>'); R.appendChild(bar);
  let t=0, done=false, bitT=0;
  const paint=()=>{ const g=Math.min(1,t/s.sec); bar.firstChild.style.height=g*100+"%"; ring.style.setProperty("--g",g); e.style.setProperty("--cold",1-g); };
  function good(){ if(done) return; done=true; task=null; t=s.sec; paint(); acts(R,[]); e.classList.remove("cold","hum"); setPose(e,"happy"); anim(e,"hop"); snd("rb_charge",2300); cheer(R,"Согрелся! Заряд полный!"); after(R,k,n); }
  paint(); speech(R,s,good,()=>{ t=0; paint(); });
  task=(v,l,dt)=>{ e.classList.toggle("hum",v); if(v){ t+=dt; bitT+=dt; if(bitT>.18){ bitT=0; bits(R,50,55,"#ffd653",2); } paint(); if(t>=s.sec) good(); } };
};

TYPES.quiet=(R,st,s,k,n)=>{
  const e=hero(R,"tiptoe",14,13); const hush=h('<div class="rb-hush"></div>'); R.appendChild(hush);
  /* глаза поверх спящих совят на фоне bg_owls (координаты картинки 1672x941) */
  const eye=(x,y)=>`<g><circle cx="${x}" cy="${y}" r="17" fill="#fffdf6" stroke="#6b4331" stroke-width="3"/><circle cx="${x}" cy="${y+1}" r="9.5" fill="#2e1c14"/><circle cx="${x+3.5}" cy="${y-3}" r="3.2" fill="#fff"/></g>`;
  const owls=h(`<svg class="rb-owls" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${[[1139,148],[1188,159],[1242,167],[1294,167],[1343,165],[1390,154]].map(p=>eye(p[0],p[1])).join("")}<text x="1250" y="68">У-ху!</text></svg>`); R.insertBefore(owls,e);
  let t=0, loud=0, done=false, awake=false, calm=0, since=0;
  const paint=()=>{ e.style.left=(14+Math.min(1,t/s.sec)*42)+"%"; };
  const say=x=>{ hush.textContent=x; if(x) anim(hush,"in"); };
  const sleepOwls=()=>{ awake=false; loud=0; owls.classList.remove("on"); };
  function good(){ if(done) return; done=true; task=null; t=s.sec; sleepOwls(); e.style.transition="left .8s"; paint(); acts(R,[]); say(""); e.classList.remove("rb-tiptoe"); cheer(R,"Прошли тихо. Совята спят!"); after(R,k,n); }
  speech(R,s,good,()=>{ t=0; sleepOwls(); say(""); paint(); });
  task=(v,l,dt,onset,isLoud)=>{
    if(awake){ since+=dt; calm=v?0:calm+dt; if(since>2&&calm>1.2){ sleepOwls(); say("Уснули. Теперь потише"); } return; }
    loud=isLoud?loud+dt:Math.max(0,loud-dt);
    if(loud>.25){ awake=true; since=0; calm=0; owls.classList.add("on"); e.classList.remove("rb-tiptoe"); t=Math.max(0,t-.6); paint(); say("Ой, совята проснулись! Тс-с…"); snd("hint",500); return; }
    e.classList.toggle("rb-tiptoe",v&&!isLoud);
    if(v&&!isLoud){ say(""); t+=dt; paint(); if(t>=s.sec) good(); } };
};
TYPES.call=(R,st,s,k,n)=>{
  const e=hero(R,"listen",34); let done=false;
  function good(){ if(done) return; done=true; task=null; acts(R,[]); const dog=spr(R,"puppy",112,12,27,"rb-run"); snd("jump"); later(()=>snd("rb_move",1300),1200);
    later(()=>move(dog,62,1100),60); later(()=>{ dog.classList.remove("rb-run"); setPose(e,"happy"); cheer(R,s.done); },1250); after(R,k,n,2200); }
  speech(R,s,good);
  task=(v,l,dt,onset)=>{ if(onset) good(); };
};

TYPES.hit=(R,st,s,k,n)=>{
  const ob=obstacle(R,s.obj,66,10), e=hero(R,"stop",30);
  const dots=h(`<div class="rb-dots">${"<i></i>".repeat(s.n)}</div>`); R.appendChild(dots);
  let hits=0, done=false, lastHit=0;
  function mark(){ dots.querySelectorAll("i").forEach((d,i)=>d.classList.toggle("on",i<hits)); }
  function punch(){ setPose(e,"tap"); e.style.left="42%"; anim(e,"lunge"); later(()=>{ if(!done){ setPose(e,"stop"); e.style.left="30%"; } },420); }
  function good(){ if(done) return; done=true; task=null; hits=s.n; mark(); later(()=>dots.remove(),400); acts(R,[]); punch(); snd("fall",900); snd("rb_move",1300);
    later(()=>ob.burst(),180); later(()=>{ setPose(e,"jump"); e.style.left="48%"; anim(e,"hop"); cheer(R,"Дорога свободна!"); },850); after(R,k,n,1900); }
  speech(R,s,good,()=>{ hits=0; mark(); ob.el.querySelectorAll(".rb-cracks path").forEach(p=>p.classList.remove("on")); });
  /* голос даёт трещины, а убирает преграду только взрослый: он слышит, тот ли слог */
  task=(v,l,dt,onset)=>{ const now=performance.now(); if(onset&&hits<s.n&&now-lastHit>260){ lastHit=now; hits++; mark(); punch(); ob.hit(hits,s.n); snd("rb_hit",230); if(hits===s.n){ const b=R.querySelector(".ng-btn"); if(b) anim(b,"ready"); top(R,"Верно? Жмите «Получилось!»"); } } };
};

/* мост (вид сбоку) собирается из 6 частей одной картинки; границы частей совпадают с досками настила */
const CUT=[0,.184,.343,.502,.659,.819,1];
const piece=i=>h(`<img class="rb-seg" src="${IMG("bridge")}" alt="" draggable="false" style="clip-path:inset(-2% ${((1-CUT[i+1])*100).toFixed(1)}% -2% ${(CUT[i]*100).toFixed(1)}%)">`);
const FLOOR=33.5;                                         /* высота дорожки на берегах фона */
TYPES.bridge=(R,st,s,k,n)=>{
  R.classList.add("rb-bridge");
  const put=i=>{ const e=piece(i); R.appendChild(e); return e; };
  for(let i=0;i<s.plank;i++) put(i);
  const e=hero(R,"offer",17,FLOOR), size=()=>{ e.style.height="44%"; }; size();
  const pose=x=>{ setPose(e,x); size(); };
  let hits=0, done=false, part=null, lastHit=0;
  const dots=h('<div class="rb-dots"><i></i><i></i></div>'); R.appendChild(dots);
  const mark=()=>dots.querySelectorAll("i").forEach((d,i)=>d.classList.toggle("on",i<hits));
  function good(){ if(done) return; done=true; task=null; hits=2; mark(); later(()=>dots.remove(),400); acts(R,[]);
    if(!part) part=put(s.plank); part.classList.remove("air"); part.classList.add("land"); snd("drop"); later(()=>snd("rb_hit",300),420);
    if(k+1<n){ later(()=>cheer(R,"Часть моста на месте!"),650); after(R,k,n,1600); }
    else{ later(()=>{ pose("walk"); e.classList.add("stroll"); move(e,84,3200); steps(6,520); top(R,"Мост готов!"); wordCard(R,""); },900); later(()=>{ e.classList.remove("stroll"); pose("jump"); anim(e,"hop"); cheer(R,"Ты починил мост!"); },4200); after(R,k,n,5200); } }
  speech(R,s,good,()=>{ hits=0; mark(); if(part){ part.remove(); part=null; } });
  /* первый слог: часть моста прилетает и ждёт в воздухе; второй: можно ставить на место */
  task=(v,l,dt,onset)=>{ const now=performance.now(); if(onset&&hits<2&&now-lastHit>260){ lastHit=now; hits++; mark(); snd("rb_hit",230);
    if(hits===1){ part=put(s.plank); part.classList.add("air"); } else { if(part) part.classList.add("ready"); const b=R.querySelector(".ng-btn"); if(b) anim(b,"ready"); top(R,"Верно? Жмите «Получилось!»"); } } };
};

TYPES.cmd=(R,st,s,k,n)=>{
  const friendX=s.obj?77:76;
  let friend=null; if(s.friend) friend=spr(R,s.friend,friendX,12,24,s.obj?"rb-hidden":"breathe");
  const ob=s.obj?obstacle(R,s.obj,66,9):null;
  const bin=s.act==="clean"?spr(R,"bin",87,11,31):null;
  let gift=null; if(s.gift) gift=spr(R,s.gift,43,34,13,"rb-gift");
  const e=hero(R,s.pre==="asleep"?"sleep":s.pre==="walking"?"walk":"listen",s.pre==="walking"?20:27);
  if(s.pre==="walking") e.classList.add("march"); if(s.pre==="asleep") anim(e,"snore");
  let done=false;
  const A={
    walk(){ setPose(e,"walk"); e.classList.add("stroll"); move(e,friend?55:68,2200); steps(4,520); later(()=>{ e.classList.remove("stroll"); setPose(e,"happy"); },2250); return 2400; },
    stop(){ e.classList.remove("march"); setPose(e,"stop"); anim(e,"jolt"); snd("rb_stop",900); return 500; },
    jump(){ setPose(e,"jump"); anim(e,"bigjump"); snd("jump",1200); snd("rb_move",1300); return 1500; },
    sleep(){ setPose(e,"sleep"); anim(e,"snore"); R.appendChild(h('<div class="rb-zz"><i>z</i><i>z</i><i>z</i></div>')); snd("rb_off",1100); later(()=>snd("lullaby",2000),1000); return 900; },
    wake(){ e.classList.remove("snore"); setPose(e,"happy"); anim(e,"hop"); snd("rb_wake",1800); return 700; },
    give(){ setPose(e,"offer"); if(gift){ anim(gift,"toKid"); } snd("rb_move",1300); return 1200; },
    clean(){ setPose(e,"offer"); e.style.left="42%"; snd("rb_move",1300); later(()=>{ ob.burst("clean"); snd("pop",900); },350); later(()=>{ anim(bin,"jolt"); setPose(e,"happy"); },1250); return 1600; },
    smash(){ setPose(e,"tap"); e.style.left="44%"; anim(e,"lunge"); ob.hit(1,3); snd("rb_hit",300);
      later(()=>{ anim(e,"lunge"); ob.hit(2,3); snd("rb_hit",300); },520); later(()=>{ anim(e,"lunge"); ob.burst(); snd("fall",900); if(friend){ friend.classList.remove("rb-hidden"); anim(friend,"hop"); } },1040); later(()=>setPose(e,"happy"),1700); return 1900; },
    sweep(){ setPose(e,"broom"); e.style.left="38%"; anim(e,"swish"); ob.el.classList.add("swept"); snd("rb_move",1300); snd("slide",900); later(()=>bits(R,66,70,"#fff",18),500); later(()=>setPose(e,"happy"),1600); return 1800; },
    dig(){ setPose(e,"offer"); e.style.left="44%"; [0,450,900].forEach((ms,i)=>later(()=>{ anim(e,"lunge"); ob.hit(i+1,3); snd("rb_hit",300); },ms));
      later(()=>{ ob.burst(); if(friend){ friend.classList.remove("rb-hidden"); anim(friend,"hop"); } setPose(e,"happy"); },1400); return 2100; }
  };
  function good(){ if(done) return; done=true; task=null; acts(R,[]); wordCard(R,""); R.querySelectorAll(".rb-zz").forEach(x=>x.remove());
    const ms=A[s.act](); later(()=>cheer(R,s.done||"Робот выполнил команду!"),ms); after(R,k,n,ms+900); }
  speech(R,s,good);
  /* пока ребёнок говорит, робот слушает и светится; выполняет после подтверждения взрослого */
  task=(v,l,dt,onset)=>{ e.classList.toggle("rb-listening",v); if(onset){ if(!s.pre) setPose(e,"listen"); if(ob) anim(ob.el,"jolt"); const b=R.querySelector(".ng-btn"); if(b) anim(b,"ready"); } };
};

TYPES.rescue=(R,st,s,k,n)=>{
  const e=hero(R,"listen",24);
  const bubble=h(`<div class="rb-secret"><img src="${IMG(s.item)}" alt=""></div>`); R.appendChild(bubble);
  let done=false;
  function good(){ if(done) return; done=true; task=null; acts(R,[]); wordCard(R,""); anim(e,"lunge"); setPose(e,"tap"); bubble.classList.add("open"); bits(R,64,52,"#bfe4f7",24); snd("fall",900); snd("rb_move",1300);
    const tall={house:46,car:27,mamadog:36,ball:20}[s.item]||30; later(()=>{ const it=spr(R,s.item,64,13,tall); anim(it,"hop"); setPose(e,"happy"); cheer(R,s.done); },500);
    if(k+1<n) after(R,k,n,1700); else later(()=>drive(R,k,n),2600); }
  speech(R,s,good);
  task=(v,l,dt,onset)=>{ bubble.classList.toggle("rb-listening",v); if(onset){ const b=R.querySelector(".ng-btn"); if(b) anim(b,"ready"); } };
};
/* финал: робот превращается в машинку и везёт щенка домой */
function drive(R,k,n){
  R.innerHTML=""; bg(R,S.bg("bg_home"));
  const e=hero(R,"happy",16,10); const dog=spr(R,"puppy",34,10,22,"breathe");
  top(R,"Пора домой! Смотри на робота"); anim(e,"spin"); snd("rb_morph",2000);
  later(()=>{ e.classList.remove("spin"); setPose(e,"car"); later(()=>snd("rb_horn",600),700); bits(R,16,60,"#ffd653",26); dog.style.transition="all .6s"; dog.style.left="17%"; dog.style.bottom="31%"; dog.style.height="17%"; dog.style.zIndex=3; },750);
  later(()=>{ move(e,60,3000); dog.style.transition="left 3000ms cubic-bezier(.45,.05,.55,.95)"; dog.style.left="61%"; snd("rb_drive",1300); later(()=>snd("rb_drive",1300),1100); later(()=>snd("rb_drive",1300),2200); e.classList.add("rolling"); },1900);
  later(()=>{ e.classList.remove("rolling"); dog.style.transition="all .7s cubic-bezier(.3,1.6,.5,1)"; dog.style.left="78%"; dog.style.bottom="10%"; dog.style.height="22%"; snd("rb_horn",600); const mum=spr(R,"mamadog",90,10,32); anim(mum,"hop"); cheer(R,"Все дома! Ты настоящий командир робота!"); burst(R); },5100);
  after(R,k,n,6600);
}

TYPES.tell=(R,st,s,k,n)=>{
  const q=S.story[s.i]; R.classList.add("rb-storyroot");
  R.appendChild(h(`<img class="rb-pic" src="${q.img}" alt="Картинка ${s.i+1}" draggable="false">`)); top(R,q.ask);
  let done=false;
  const draw=()=>acts(R,[["⭐ Рассказал!","pulse",()=>{ if(done) return; done=true; wordCard(R,""); cheer(R,q.sample); acts(R,[]); after(R,k,n,700); }],
    ["💬 Образец","soft",()=>{ wordCard(R,q.sample); }],["Начни: «Робот…»","soft",()=>wordCard(R,"Робот…")]]);
  draw();
};

TYPES.order=(R,st,s,k,n)=>{
  R.classList.add("rb-storyroot");
  const ids=[]; for(let i=s.from;i<s.to;i++) ids.push(i);
  let mix=ids.slice(); do{ mix.sort(()=>Math.random()-.5); }while(mix.every((v,i)=>v===ids[i]));
  const wide=ids.length>4;
  const slots=h(`<div class="rb-row slots${wide?" many":""}">${ids.map((x,i)=>`<div class="rb-slot"><b>${s.from+i+1}</b></div>`).join("")}</div>`);
  const pool=h(`<div class="rb-row pool${wide?" many":""}"></div>`);
  R.appendChild(slots); R.appendChild(pool); top(R,s.top);
  let at=0;
  const need=()=>pool.querySelector(`[data-i="${ids[at]}"]`);
  const flag=()=>{ pool.querySelectorAll("[data-ok]").forEach(c=>c.removeAttribute("data-ok")); const c=need(); if(c) c.dataset.ok="1"; };
  mix.forEach(i=>{ const c=h(`<button type="button" class="rb-card" data-i="${i}"><img src="${S.story[i].img}" alt="" draggable="false"></button>`);
    c.onclick=ev=>{ ev.stopPropagation();
      if(i!==ids[at]){ anim(c,"wrong"); snd("bad"); top(R,at?"Посмотри на последнюю картинку. Что было потом?":"С чего началась история?"); return; }
      const slot=slots.children[at]; slot.appendChild(c); c.disabled=true; c.removeAttribute("data-ok"); at++; snd("step"); top(R,at<ids.length?"Верно! А что было потом?":"История по порядку!");
      if(at===ids.length){ cheer(R,"История по порядку!"); acts(R,[]); after(R,k,n,900); } else flag(); };
    pool.appendChild(c); });
  flag();
  acts(R,[["💡 Подсказать","soft",()=>{ const c=need(); if(c) anim(c,"hint"); }]]);
};

TYPES.retell=(R,st,s,k,n)=>{
  R.classList.add("rb-storyroot");
  const grid=h(`<div class="rb-grid">${S.story.map((q,i)=>`<button type="button" class="rb-card" aria-label="Картинка ${i+1}"><img src="${q.img}" alt=""><b>${i+1}</b></button>`).join("")}</div>`);
  R.appendChild(grid); top(R,"Расскажи всю историю. Нажимай картинки по порядку");
  const big=h('<div class="rb-big" hidden><img alt=""></div>'); R.appendChild(big); big.onclick=ev=>{ ev.stopPropagation(); big.hidden=true; };
  [...grid.children].forEach((c,i)=>c.onclick=ev=>{ ev.stopPropagation(); c.classList.add("told"); big.querySelector("img").src=S.story[i].img; big.hidden=false; });
  /* «мультик»: картинки по очереди с мягким наездом, взрослый или ребёнок рассказывает вместе с ними */
  function movie(){ acts(R,[]); let i=0; (function show(){ if(i>=8){ big.hidden=true; cheer(R,"Это твоя история про робота!"); burst(R); controls(); return; }
    big.hidden=false; const im=big.querySelector("img"); im.src=S.story[i].img; anim(im,"film"); top(R,`Кадр ${i+1} из 8. Что тут происходит?`); i++; later(show,4200); })(); }
  const controls=()=>acts(R,[["⭐ Рассказал!","pulse",()=>{ big.hidden=true; cheer(R,"Вот это рассказ!"); acts(R,[]); after(R,k,n,800); }],["▶ Мультик по картинкам","soft",movie]]);
  controls();
};

function render(){
  closeSetup(); NG.stop(); const st=ST[cur]; if(!st) return; preload();
  const R=st.root, p=st.p, n=p.steps.length, k=Math.max(1,sub)-1, s=p.steps[k];
  R.innerHTML=""; R.className="ng rb-root";
  const voice=!["tell","order","retell"].includes(s.type);
  if(voice){ bg(R,s.bg?S.bg(s.bg):p.bg); }
  top(R,s.top); TYPES[s.type](R,st,s,k,n); if(voice) micBox(R);
}
NG.render=()=>{ if(mine()) return render(); micOff(); return base.render(); };

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur], d=INFO[cur];
  $("side").innerHTML=`<h3>Отрабатываем</h3><p class="skill">${d.skill}</p>
   <div class="tip"><b>Как играть</b>1) Скажите образец сами (можно нажать «Пауза», чтобы игра не слушала вас). 2) Дайте ребёнку сказать. 3) Получилось: нажмите «Получилось!». 4) Трудно: «Проще» или «Другое слово». Без микрофона всё работает кнопками.</div>
   <div class="tip"><b>Реагирует на шорохи или не слышит</b>Нажмите «Настроить» у микрофона: скажите спокойно «А-а-а» или подвиньте черту.</div>
   <div class="tip"><b>Что слышит микрофон</b>Только есть ли голос, сколько он длится и насколько он громкий. Тот ли звук или слово, решаете вы. Звук не записывается и никуда не отправляется.</div>
   <div class="tip"><b>Берегите голос</b>Кричать не нужно. Занимайтесь недолго и делайте паузы. Игра не ставит звуки и не заменяет специалиста.</div>`;
  $("side").scrollTop=0;
};
})();
