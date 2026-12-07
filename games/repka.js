/* «Тянем-потянем» (репка): широкий кадр 16:9, приставка классов rp-.
   Ребёнок коротко говорит «Ух!» (любой короткий голосовой толчок), и вся цепочка дёргает репку. Помощники приходят сами.
   Микрофон слышит только «вспышки» голоса: громкость перешла черту, потом тишина. Длинный крик = один толчок.
   Взрослый может засчитать толчок кнопкой «Получилось» или пробелом. Звук не записывается. Данные в set_repka.js. */
(function(){
"use strict";
const S=window.RP_SET, NG=window.NG, G=21+NG.groups.length;
NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
window.RP_LESSON=G+1;
S.levels.forEach((l,i)=>NG.pics.push({kind:"ng",t:"repka",g:G,wide:true,alpha:true,title:l.title,level:l.level,thumb:l.thumb,lv:l,n:i+1,total:S.levels.length,steps:[{}],
  info:{skill:l.skill,say:"Ребёнок коротко говорит «Ух!», и все тянут репку. Между «Ух!» нужна пауза."}}));

const ST={}; let timers=[], anims=[], task=null;
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop,order:NG.order,pos:NG.pos};
const mine=()=>PICS[cur]&&PICS[cur].t==="repka";
NG.make=(s,p)=>{ if(p.t!=="repka") return base.make(s,p); s.innerHTML='<div class="ng rp-root"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; anims.forEach(a=>{ try{ a.cancel(); }catch(e){} }); anims=[]; task=null; deaf(600); };
NG.order=p=>p.t==="repka"?[0]:base.order(p);
NG.pos=p=>p.t==="repka"?`${p.level} · ${p.n} из ${p.total}`:base.pos(p);

/* ---------- микрофон (настройка общая с играми про робота: localStorage rbmic) ---------- */
let M=null, deafUntil=0, holdDeaf=false, setup=null;
const cfg={th:.42,gap:.34,done:false};
try{ Object.assign(cfg,JSON.parse(localStorage.getItem("rbmic")||"{}")); }catch(e){}
const save=()=>{ try{ localStorage.setItem("rbmic",JSON.stringify(cfg)); }catch(e){} };
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const scale=rms=>clamp((20*Math.log10(rms+1e-6)+60)/50,0,1);
const thr=()=>Math.max(cfg.th,(M&&M.noise||0)+.06);
const loudAt=()=>Math.min(.97,thr()+cfg.gap);
/* свои звуки игры микрофон не должен принимать за голос ребёнка */
function deaf(ms){ deafUntil=Math.max(deafUntil,performance.now()+ms); }
const snd=(n,ms)=>{ deaf(ms||500); fx(n); };
async function micOn(){
  if(M) return;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    const ac=new (window.AudioContext||window.webkitAudioContext)(), an=ac.createAnalyser(); an.fftSize=1024; ac.createMediaStreamSource(stream).connect(an);
    M={stream,ac,an,buf:new Float32Array(an.fftSize),cal:[],base:0,noise:0,voiced:false,on:0,off:0,lvl:0,loud:0,last:performance.now()};
    requestAnimationFrame(tick);
  }catch(e){ micText("Микрофон не включился. Нажимайте «Получилось»."); return; }
  micUI();
  if(!cfg.done) openSetup(true);
}
function micOff(){ if(!M) return; try{ M.stream.getTracks().forEach(t=>t.stop()); M.ac.close(); }catch(e){} M=null; closeSetup(); }
function tick(now){
  if(!M) return; if(!mine()){ micOff(); return; }
  requestAnimationFrame(tick);
  const dt=Math.min(.06,(now-M.last)/1000); M.last=now;
  M.an.getFloatTimeDomainData(M.buf); let sum=0; for(let i=0;i<M.buf.length;i++) sum+=M.buf[i]*M.buf[i];
  const rms=Math.sqrt(sum/M.buf.length);
  if(M.cal.length<45){ M.cal.push(rms); if(M.cal.length===45){ const q=M.cal.slice().sort((a,b)=>a-b); M.base=q[22]; M.noise=Math.min(.6,scale(M.base)); micUI(); setupText(); paintMeters(); } return; }
  const quiet=holdDeaf||now<deafUntil, raw=quiet?0:scale(rms);
  M.lvl+=(raw-M.lvl)*Math.min(1,dt*25);
  paintMeters();
  if(setup){ listenSetup(raw,dt); return; }
  /* одна «вспышка» голоса = громкость выше черты дольше 0,06 с; следующая считается только после паузы 0,15 с.
     Поэтому длинный крик даёт один толчок, а «Ух! Ух! Ух!» с паузами - три */
  let onset=false;
  if(M.lvl>thr()){ M.off=0; M.on+=dt; if(!M.voiced&&M.on>.06){ M.voiced=true; onset=true; } }
  else if(M.lvl<thr()-.05){ M.on=0; M.off+=dt; if(M.voiced&&M.off>.15) M.voiced=false; }
  M.loud=M.lvl>loudAt()?M.loud+dt:Math.max(0,M.loud-dt*.5);
  if(M.loud>.45){ M.loud=0; hush(); }
  if(task&&onset&&!quiet) task();
}
const ready=()=>M&&M.cal.length>=45;
window.RP_MIC=()=>M&&{lvl:+M.lvl.toFixed(3),noise:+M.noise.toFixed(3),th:+thr().toFixed(3),loud:+loudAt().toFixed(3)};
function micText(t){ const e=document.querySelector(".slide.active .rp-mictext"); if(e) e.textContent=t; }
function micUI(){
  const box=document.querySelector(".slide.active .rp-mic"); if(!box) return;
  box.classList.toggle("on",!!M);
  box.querySelector(".rp-micbtn").hidden=!!M;
  micText(!M?"":!ready()?"Тишина секунду…":holdDeaf?"Не слушаю: говорит взрослый":"Слышит то, что правее черты");
  paintMeters();
}
let hushT=0;
function hush(){ const now=performance.now(); if(now-hushT<6000) return; hushT=now; micText("Можно не кричать: хватит обычного голоса"); later(()=>micUI(),3500); }
const METER='<div class="rp-meter"><i></i><u></u></div>';
function paintMeters(){
  if(!M) return;
  document.querySelectorAll(".slide.active .rp-meter").forEach(m=>{ const i=m.children[0], u=m.children[1];
    i.style.width=M.lvl*100+"%"; u.style.left=thr()*100+"%"; m.classList.toggle("rp-hear",M.lvl>thr()); });
}
function micBox(R){
  const e=h(`<div class="rp-mic"><button type="button" class="rp-micbtn">🎤 Включить микрофон</button>
    <div class="rp-micon">${METER}<div class="rp-microw"><button type="button" data-a="setup">⚙ Настроить</button><button type="button" data-a="hold">${holdDeaf?"👂 Слушать":"🙊 Пауза"}</button></div><span class="rp-mictext"></span></div></div>`);
  R.appendChild(e);
  e.querySelector(".rp-micbtn").onclick=ev=>{ ev.stopPropagation(); micOn(); };
  e.querySelectorAll("[data-a]").forEach(b=>b.onclick=ev=>{ ev.stopPropagation();
    if(b.dataset.a==="hold"){ holdDeaf=!holdDeaf; b.textContent=holdDeaf?"👂 Слушать":"🙊 Пауза"; micUI(); return; }
    openSetup(false); });
  micUI();
}
/* окно настройки: auto = сразу подбирать черту по спокойному голосу (как в играх про робота) */
function openSetup(auto){
  const R=document.querySelector(".slide.active .rp-root"); if(!R||!M) return;
  closeSetup();
  if(holdDeaf){ holdDeaf=false; const b=R.querySelector('[data-a="hold"]'); if(b) b.textContent="🙊 Пауза"; micUI(); }
  const el=h(`<div class="rp-setup"><div class="rp-sbox" role="dialog" aria-label="Настройка микрофона"><h4>Настроим микрофон</h4><p></p>${METER}
    <label><span>Слышит тихое</span><input type="range" min="0.12" max="0.85" step="0.01" aria-label="Черта чувствительности"><span>Только голос</span></label>
    <div class="rp-sbtns"><button type="button" data-a="again">Подобрать по голосу</button><button type="button" data-a="ok" class="main">Готово</button></div></div></div>`);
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
    setup.phase==="done"?"<b>Готово!</b> Скажите «Ух!»: полоска должна заходить за черту. А от шороха нет.":
    "Двигайте черту: от шороха полоска не должна до неё доходить, а от «Ух!» должна.";
}
function setupHint(x){ const p=setup.el.querySelector("p"); if(p.textContent!==x) p.textContent=x; }
function listenSetup(raw,dt){
  if(setup.phase!=="voice"||!ready()) return;
  setup.wait+=dt; if(setup.wait>6&&!setup.got.length) setupHint("Плохо слышу. Скажите чуть ближе к микрофону");
  if(raw<Math.max(M.noise+.12,setup.wait>6?.2:.34)) return;
  setup.got.push(raw); setup.t+=dt; if(setup.t<1.2) return;
  const q=setup.got.sort((a,b)=>a-b), voice=q[Math.floor(q.length/2)];
  cfg.th=+clamp(voice-.16,Math.max(.12,M.noise+.08),.85).toFixed(2);
  cfg.gap=+clamp(voice+.17-cfg.th,.22,.5).toFixed(2);
  cfg.done=true; save(); setup.phase="done"; setup.el.querySelector("input").value=cfg.th; setupText();
}

/* ---------- сцена ---------- */
const HERO=S.heroes, GR=S.ground;
const wOf=k=>HERO[k].h*HERO[k].asp*9/16;            /* ширина картинки героя в % ширины кадра */
/* места в цепочке: руки каждого на том, за кого он держится; все стоят на земле */
function slots(lv){
  const out={}; let holdX=S.turnip.x+S.turnip.grab;
  lv.crew.forEach(([k])=>{ const H=HERO[k], w=wOf(k), left=holdX-H.hand*w; out[k]={left,w}; holdX=left+H.grip*w; });
  return out;
}
/* как приходят помощники: ключевые кадры положения (left/bottom в % кадра) */
const WAY={
  walk:to=>[{left:"104%"},{left:to+"%"}],
  trot:to=>[{left:"104%"},{left:to+"%"}],
  skip:to=>[{left:"104%"},{left:to+"%"}],
  gallop:to=>[{left:"104%"},{left:(to-2)+"%",offset:.85},{left:to+"%"}],
  /* кошка прыгает с забора */
  leap:to=>[{left:"96%",bottom:"47%"},{left:((96+to)/2)+"%",bottom:"60%",offset:.45},{left:to+"%",bottom:GR+"%",offset:.85},{left:to+"%",bottom:(GR+1)+"%",offset:.92},{left:to+"%",bottom:GR+"%"}],
  /* мышка выглядывает из норки и бежит */
  peek:to=>[{left:(to+9)+"%"},{left:(to+9)+"%",offset:.6},{left:to+"%"}]
};
function anim(e,c){ e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
function top(R,text,soon){ R.querySelectorAll(".ng-top").forEach(e=>e.remove()); R.appendChild(h(`<div class="ng-top rp-top">${text}${soon?`<small>Сейчас скажем: «${soon}»</small>`:""}</div>`)); }
function hero(R,k,pose,left,z){
  const e=h(`<div class="rp-h rp-${k}" data-pose="${pose}" style="left:${left}%;bottom:${GR}%;height:${HERO[k].h}%;z-index:${z}"><img src="${S.img(HERO[k].img[pose])}" alt="${HERO[k].name}" draggable="false"></div>`);
  R.appendChild(e); return e;
}
const pose=(e,k,p)=>{ e.firstChild.src=S.img(HERO[k].img[p]); e.dataset.pose=p; };
function bits(R,x,y,n){ for(let i=0;i<n;i++){ const e=h(`<i class="rp-bit" style="left:${x+(Math.random()-.5)*6}%;bottom:${y}%;--dx:${(Math.random()-.5)*14}cqw;--dy:${-5-Math.random()*9}cqh;--s:${.6+Math.random()*.8}"></i>`); R.appendChild(e); setTimeout(()=>e.remove(),900); } }
function popWord(R,text,x){ const e=h(`<div class="rp-pop" style="left:${x}%">${text}</div>`); R.appendChild(e); setTimeout(()=>e.remove(),1100); }
function acts(R,list){ R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
  list.filter(Boolean).forEach(([text,cls,fn,ok])=>{ const b=h(`<button type="button" class="ng-btn ${cls||""}">${text}</button>`); if(ok) b.dataset.ok="1"; b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); }); R.appendChild(a); }

function render(){
  closeSetup(); NG.stop(); const st=ST[cur]; if(!st) return;
  const R=st.root, lv=st.p.lv, T=S.turnip, th=lv.size, tw=th*T.asp*9/16;
  R.innerHTML=""; R.className="ng rp-root";
  R.appendChild(h(`<img class="ng-bg rp-bg" src="${S.bg}" alt="" draggable="false">`));
  /* репка в лунке: обёртка обрезает всё, что ниже земли; по толчкам репка поднимается */
  const pit=h(`<div class="rp-pit" style="left:${T.x-tw/2}%;bottom:${GR+T.pit}%;width:${tw}%"><img class="rp-tn" src="${T.img}" alt="Репка" draggable="false" style="height:${th}cqh"></div>`); R.appendChild(pit);
  /* земляной валик вокруг лунки: задний край за репкой, передний (ниже середины ямки) перед ней */
  const mw=tw*T.mw, mh=mw*16/9/T.masp, mcss=`left:${T.x-T.mcx*mw}%;bottom:${GR+T.pit-mh*(1-T.mid)}%;height:${mh}%;width:${mw}%`;
  R.insertBefore(h(`<img class="rp-mound back" src="${T.mound}" alt="" draggable="false" style="${mcss}">`),pit);
  R.appendChild(h(`<img class="rp-mound" src="${T.front}" alt="" draggable="false" style="${mcss}">`));
  const tn=pit.firstChild, lift=f=>{ tn.style.bottom=(-(lv.sink[0]+(lv.sink[1]-lv.sink[0])*f)*th)+"cqh"; };
  lift(0);
  const sl=slots(lv), crew=[], N=lv.n;
  const dots=h(`<div class="rp-dots${N>10?" many":""}">${"<i></i>".repeat(N)}</div>`); R.appendChild(dots);
  const mark=k=>dots.querySelectorAll("i").forEach((d,i)=>d.classList.toggle("on",i<k));
  const st2={k:0,busy:false,done:false,last:0,word:lv.crew[0][2]};
  const add=(i,instant)=>{ const [k,,word]=lv.crew[i], e=hero(R,k,instant?"pull":"walk",instant?sl[k].left:104,9-i)   /* слои: репка сверху, дед под ней, каждый следующий под предыдущим: руки уходят за спину впереди стоящего */; crew.push({k,e}); st2.word=word; return e; };
  add(0,true);
  top(R,lv.start,st2.word);
  micBox(R);
  const btns=()=>acts(R,[["✓ Получилось","rp-ok",()=>push(),1],["🔁 Сначала","soft",()=>render()]]);
  btns();

  function push(){
    if(st2.busy||st2.done) return;
    const now=performance.now(); if(now-st2.last<380) return; st2.last=now;
    st2.k++; mark(st2.k);
    crew.forEach(({e},i)=>{ e.style.setProperty("--d",(i*.035).toFixed(3)+"s"); anim(e,"rp-tug"); });
    anim(pit,"rp-wig"); lift(Math.min(1,st2.k/(N-1)));
    bits(R,T.x,GR+T.pit,7); popWord(R,st2.word,clamp(sl[crew[crew.length-1].k].left+sl[crew[crew.length-1].k].w/2,24,76));
    snd("step",450);
    if(st2.k>=N){ st2.done=true; later(pop,420); return; }
    const nxt=lv.crew.findIndex(c=>c[1]===st2.k);
    if(nxt>0){ st2.busy=true; R.classList.add("rp-wait"); later(()=>arrive(nxt),650); }
  }
  task=push; st.push=push;
  /* приход помощника: каждый по-своему, потом берётся за предыдущего */
  function arrive(i){
    const [k]=lv.crew[i], H=HERO[k], e=add(i,false), to=sl[k].left;
    top(R,H.come);
    const done=()=>{ pose(e,k,"pull"); e.style.left=to+"%"; anim(e,"rp-grab"); snd("drop",500); st2.busy=false; R.classList.remove("rp-wait");
      later(()=>{ if(!st2.done) top(R,lv.say||"Тянем-потянем!",st2.word); },700); };
    if(H.way==="peek"){ const hole=h(`<i class="rp-hole" style="left:${to+11}%;bottom:${GR-1.5}%"></i>`); R.appendChild(hole); later(()=>hole.remove(),(H.ms||1700)+400); }
    const A=e.animate((WAY[H.way]||WAY.walk)(to),{duration:H.ms||1700,easing:"linear",fill:"forwards"});
    e.classList.add("rp-way-"+H.way); anims.push(A);
    if(H.way==="leap") later(()=>snd("jump",700),150); else if(H.way==="peek") later(()=>snd("hint",600),300);
    A.onfinish=()=>{ e.classList.remove("rp-way-"+H.way); done(); A.cancel(); };
  }
  /* 16-й толчок: репка выскакивает, все падают друг на друга, праздник */
  function pop(){
    acts(R,[]); top(R,"Ух ты-ы!"); dots.classList.add("full"); pit.classList.add("out");   /* репка поверх земли */
    const from=parseFloat(tn.style.bottom);
    anims.push(tn.animate([{bottom:from+"cqh",transform:"rotate(0)"},{bottom:(th*.55)+"cqh",transform:"rotate(-14deg)",offset:.45},{bottom:(-T.rest*th)+"cqh",transform:"rotate(-4deg)",offset:.8},{bottom:(-T.rest*th+2)+"cqh",transform:"rotate(-6deg)",offset:.9},{bottom:(-T.rest*th)+"cqh",transform:"rotate(-5deg)"}],{duration:1100,easing:"cubic-bezier(.3,.6,.4,1)",fill:"forwards"}));
    bits(R,T.x,GR+T.pit,22); snd("pop",600);
    crew.forEach(({k,e},i)=>later(()=>{ pose(e,k,"fall"); const x=parseFloat(e.style.left)+2+i*2.2+(HERO[k].fdx||0); anims.push(e.animate([{left:e.style.left},{left:x+"%"}],{duration:380,easing:"ease-out",fill:"forwards"})); anim(e,"rp-plop"); if(i===0) snd("fall",900); },120+i*90));
    later(()=>{ top(R,lv.end); chime(); gxStars(R,T.x+6,40,20); gxPraise(R); burst(R); crew.forEach(({e},i)=>{ e.style.setProperty("--d",(i*.12)+"s"); e.classList.add("rp-joy"); }); tn.classList.add("rp-joy"); doneQ.add("rp:"+cur); },1250);
    later(()=>acts(R,[["Ещё раз","soft",()=>render()],[cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next(),1]]),2600);
  }
}
/* пробел = «Получилось» (до конца задания); после конца пробел листает дальше, как везде */
addEventListener("keydown",e=>{
  if(!mine()||e.key!==" "||e.ctrlKey||e.metaKey||e.altKey) return;
  if(document.querySelector("#modal.show")||setup||document.querySelector(".rp-intro")) return;
  const st=ST[cur]; if(!st||!st.push||document.querySelector(".slide.active .rp-root .ng-btn.green")) return;
  e.preventDefault(); e.stopImmediatePropagation(); st.push();
},true);

/* объяснение для взрослого: один раз перед игрой */
let seen=false;
function intro(){
  if(seen||document.querySelector(".rp-intro")) return;
  const e=h(`<div class="rp-intro" role="dialog" aria-modal="true" aria-label="Как играть"><div class="rp-intro-box">
    <h3>Как играть</h3>
    <p>Ребёнок коротко говорит <b>«Ух!»</b> (или «Эй!», «Тянем!»), и все тянут репку.</p>
    <p>Нужно много раз: <b>«Ух!» - пауза - «Ух!»</b>. Длинный крик считается за один раз. Кричать не нужно.</p>
    <p>С микрофоном игра слышит голос сама. Без микрофона после каждого «Ух!» нажимайте <b>«Получилось»</b> или пробел.</p>
    <button type="button" class="ng-btn green">Начать ›</button></div></div>`);
  e.querySelector("button").onclick=ev=>{ ev.stopPropagation(); seen=true; e.remove(); };
  e.onclick=ev=>ev.stopPropagation();
  document.body.appendChild(e);
}
NG.render=()=>{ if(mine()){ render(); intro(); return; } micOff(); const e=document.querySelector(".rp-intro"); if(e) e.remove(); return base.render(); };

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur];
  $("side").innerHTML=`<h3>Отрабатываем</h3><p class="skill">${INFO[cur].skill}</p><span class="chip where">${NG.pos(p)}</span>
   <div class="tip"><b>Как играть</b>Скажите «Ух!» сами, потом пусть скажет ребёнок. Каждое короткое «Ух!» - один рывок. Помощники приходят сами. Без микрофона нажимайте «Получилось» или пробел.</div>
   <div class="tip"><b>Реагирует на шорохи или не слышит</b>Нажмите «Настроить» у микрофона: скажите спокойно «А-а-а» или подвиньте черту. Чтобы игра не слышала вас, нажмите «Пауза».</div>
   <div class="tip"><b>Что слышит микрофон</b>Только есть ли голос и насколько он громкий. Звук не записывается и никуда не отправляется.</div>
   <div class="tip"><b>Берегите голос</b>Кричать не нужно: хватит короткого обычного «Ух!». Если ребёнок устал, сделайте паузу.</div>`;
  $("side").scrollTop=0;
};
})();
