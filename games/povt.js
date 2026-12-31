/* «Повторюшка» (запуск речи): ребёнок говорит что угодно, герой тут же повторяет ЕГО голосом, только смешнее
   (Зайка - быстрее и выше, Мишка - медленнее и ниже). Кадр 16:9. Данные в set_povt.js.
   Запись живёт только в памяти браузера (последняя реплика), никуда не отправляется и не сохраняется.
   Пока герой говорит или звучат звуки игры, микрофон не слушает: иначе герой повторял бы сам себя. */
(function(){
"use strict";
const S=window.PV_SET, NG=window.NG; if(!S||!NG) return;
const G=21+NG.groups.length;
NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
window.PV_LESSON=G+1;
S.levels.forEach((l,i)=>NG.pics.push({kind:"ng",g:G,alpha:true,wide:true,t:"povt",lv:i,title:l.title,level:l.level,thumb:[S.heroes.bunny.img.calm,S.heroes.bear.img.calm,S.heroes.bunny.img.joy][i%3],steps:l.steps,
  info:{skill:l.skill,say:"Ребёнок говорит, герой повторяет его голосом. Без микрофона нажимайте «Сказал»."}}));

const ST={}; let timers=[];
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop};
const mine=()=>PICS[cur]&&PICS[cur].t==="povt";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const active=()=>document.querySelector(".slide.active .pv-root");

/* ---------- герой: выбор сохраняется ---------- */
let mode="bunny", picked=false, turn=0;
try{ const m=localStorage.getItem("pvhero"); if(m&&(S.heroes[m]||m==="both")) mode=m; }catch(e){}
const setMode=m=>{ mode=m; try{ localStorage.setItem("pvhero",m); }catch(e){} };
window.lessonWarmups.set(G,()=>{
return Object.values(S.heroes).flatMap(H=>Object.values(H.img).map(src=>{const img=new Image();img.src=src;return img}));
});

/* ---------- микрофон ---------- */
/* громкость в долях шкалы 0..1 (от -60 до -10 дБ); черта th настраивается по голосу или ползунком */
const cfg={th:.4,done:false};
try{ Object.assign(cfg,JSON.parse(localStorage.getItem("pvmic")||"{}")); }catch(e){}
const save=()=>{ try{ localStorage.setItem("pvmic",JSON.stringify(cfg)); }catch(e){} };
const scale=rms=>clamp((20*Math.log10(rms+1e-6)+60)/50,0,1);
const TAIL=.6, MAXLEN=4, PRE=.3, MINV=.15;           /* тишина в конце реплики, самая длинная реплика, запас перед началом, самый короткий голос (с) */
let M=null, micFail=false, hold=false, deafUntil=0, setup=null;
const thr=()=>Math.max(cfg.th,(M&&M.noise||0)+.08);
const deaf=ms=>{ deafUntil=Math.max(deafUntil,performance.now()+ms); };
const ttsBusy=()=>{ try{ return !!(window.speechSynthesis&&speechSynthesis.speaking); }catch(e){ return false; } };
const isDeaf=()=>hold||!!PL||!!setup||performance.now()<deafUntil||ttsBusy()||!mine()||!ST[cur]||!picked;

async function micOn(){
  if(M) return;
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    const ac=new (window.AudioContext||window.webkitAudioContext)(), src=ac.createMediaStreamSource(stream);
    const proc=ac.createScriptProcessor(1024,1,1), zero=ac.createGain(); zero.gain.value=0;
    src.connect(proc); proc.connect(zero); zero.connect(ac.destination);
    M={stream,ac,src,proc,zero,sr:ac.sampleRate,cal:[],noise:0,lvl:0,raw:0,state:"idle",on:0,pre:[],rec:null,dur:0,voiced:0,silence:0,frames:0};
    proc.onaudioprocess=e=>listen(e.inputBuffer.getChannelData(0));
    micFail=false; requestAnimationFrame(paintLoop);
  }catch(e){ micFail=true; M=null; micUI(); return; }
  micUI(); if(!cfg.done) openSetup(true);
}
function micOff(){ if(!M) return; try{ M.proc.onaudioprocess=null; M.stream.getTracks().forEach(t=>t.stop()); M.ac.close(); }catch(e){} M=null; closeSetup(); }
/* один кусок звука (~20 мс): уровень, начало и конец реплики */
function listen(ch){
  if(!M) return;
  const n=ch.length, dt=n/M.sr; M.frames++;
  let sum=0; for(let i=0;i<n;i++) sum+=ch[i]*ch[i];
  const rms=Math.sqrt(sum/n);
  if(M.cal.length<40){ M.cal.push(rms); if(M.cal.length===40){ const q=M.cal.slice().sort((a,b)=>a-b); M.noise=Math.min(.6,scale(q[20])); } return; }
  const shut=isDeaf(), raw=shut?0:scale(rms); M.raw=raw;
  M.lvl+=(raw-M.lvl)*Math.min(1,dt*20);
  if(setup){ listenSetup(raw,dt); return; }
  if(shut){ M.state="idle"; M.rec=null; M.pre=[]; M.on=0; return; }
  const copy=new Float32Array(ch);
  if(M.state==="idle"){
    M.pre.push(copy); while(M.pre.length*dt>PRE) M.pre.shift();
    if(raw>thr()){ M.on+=dt; if(M.on>=.06){ M.state="rec"; M.rec=M.pre.slice(); M.pre=[]; M.dur=M.rec.length*dt; M.voiced=M.on; M.silence=0; hearing(true); } }
    else M.on=0;
    return;
  }
  M.rec.push(copy); M.dur+=dt;
  if(raw>thr()-.04){ M.silence=0; M.voiced+=dt; } else M.silence+=dt;
  if(M.silence>=TAIL||M.dur>=MAXLEN){
    const chunks=M.rec, keep=Math.max(0,chunks.length-Math.floor(Math.max(0,M.silence-.15)/dt)), ok=M.voiced>=MINV;
    M.state="idle"; M.rec=null; M.on=0; hearing(false);
    if(!ok) return;
    const out=new Float32Array(keep*n); for(let i=0;i<keep;i++) out.set(chunks[i],i*n);
    heard({data:out,sr:M.sr,at:performance.now(),used:false});
  }
}
function paintLoop(){
  if(!M) return; if(!mine()){ micOff(); return; }
  requestAnimationFrame(paintLoop);
  document.querySelectorAll(".slide.active .pv-meter").forEach(m=>{ m.children[0].style.width=M.lvl*100+"%"; m.children[1].style.left=thr()*100+"%"; m.classList.toggle("on",M.lvl>thr()); });
  const R=active(); if(R) R.style.setProperty("--g",clamp((M.lvl-thr()+.12)/.4,0,1).toFixed(3));
}
window.PV_MIC=()=>M&&{lvl:+M.lvl.toFixed(3),th:+thr().toFixed(3),noise:+M.noise.toFixed(3),state:M.state,frames:M.frames,deaf:isDeaf()};

/* ---------- голос героя ---------- */
let PL=null, lastClip=null;
function stopVoice(){
  if(PL){ try{ PL.src.onended=null; PL.src.stop(); }catch(e){} cancelAnimationFrame(PL.raf); PL=null; deaf(300); }   /* ход прерван (переход): без звёзд */
  try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
}
/* запись ребёнка: выравниваем громкость, мягкие края, играем быстрее (Зайка) или медленнее (Мишка) */
function playClip(clip,H,el,done){
  const ac=M?M.ac:ctx(); if(!ac){ done(); return; }
  const d=clip.data; let peak=0; for(let i=0;i<d.length;i++){ const a=Math.abs(d[i]); if(a>peak) peak=a; }
  const gain=Math.min(8,.85/(peak||1)), fade=Math.floor(clip.sr*.015);
  const b=ac.createBuffer(1,d.length,clip.sr), o=b.getChannelData(0);
  for(let i=0;i<d.length;i++){ const f=Math.min(1,i/fade,(d.length-1-i)/fade); o[i]=d[i]*gain*f; }
  const src=ac.createBufferSource(), an=ac.createAnalyser(), g=ac.createGain(); an.fftSize=512;
  src.buffer=b; src.playbackRate.value=H.rate; g.gain.value=muted?0:1;
  src.connect(an); an.connect(g); g.connect(ac.destination);
  const buf=new Float32Array(an.fftSize); let open=false, flip=0;
  PL={src,raf:0,fin:()=>{ mouth(el,false); done(); }};
  const step=t=>{ if(!PL) return; an.getFloatTimeDomainData(buf); let s=0; for(let i=0;i<buf.length;i++) s+=buf[i]*buf[i];
    const r=Math.sqrt(s/buf.length), want=open?r>.025:r>.045; if(want!==open&&t-flip>70){ open=want; flip=t; mouth(el,open); } PL.raf=requestAnimationFrame(step); };
  src.onended=()=>{ if(!PL||PL.src!==src) return; cancelAnimationFrame(PL.raf); const f=PL.fin; PL=null; deaf(350); f(); };
  if(ac.state==="suspended") ac.resume();
  src.start(); PL.raf=requestAnimationFrame(step);
}
/* без записи (нет микрофона): герой говорит синтезом своим голосом; если русского голоса нет, просто шевелит ртом */
function speakText(text,H,el,done){
  let fin=false; const t0=performance.now(); let iv=0;
  const end=()=>{ if(fin) return; fin=true; clearInterval(iv); mouth(el,false); deaf(400); done(); };
  iv=setInterval(()=>{ mouth(el,!el.classList.contains("talk")); if(performance.now()-t0>5000) end(); },150); timers.push(iv);
  if(muted||!hasRu()){ later(end,900); return; }
  try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang="ru-RU"; const v=speechSynthesis.getVoices().find(x=>/^ru/i.test(x.lang)); if(v) u.voice=v;
    u.pitch=H.pitch; u.rate=H.trate; u.onend=end; u.onerror=end; speechSynthesis.speak(u); }catch(e){ later(end,900); }
}
function mouth(el,open){ if(!el) return; el.classList.toggle("talk",open); const H=S.heroes[el.dataset.h]; el.querySelector("img").src=open?H.img.talk:H.img.calm; }
function pose(el,p){ if(!el) return; el.classList.remove("talk"); const H=S.heroes[el.dataset.h]; el.querySelector("img").src=H.img[p]; }
function anim(e,c){ if(!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }

/* ---------- сцена ---------- */
const PLACE={one:[[50,15]],both:[[40,15.5],[58.5,15.5]]};          /* сидят на пеньке фона bg_povt */
function heroes(){ return mode==="both"?["bunny","bear"]:[mode]; }
function speaker(R){ const list=[...R.querySelectorAll(".pv-hero")]; if(list.length<2) return list[0]; return list[turn%2]; }
function stage(R){
  R.querySelectorAll(".pv-hero,.pv-bub").forEach(e=>e.remove());
  const keys=heroes(), pl=keys.length>1?PLACE.both:PLACE.one;
  keys.forEach((k,i)=>{ const H=S.heroes[k], ht=H.h*(keys.length>1?.76:1);
    const e=h(`<div class="pv-hero" data-h="${k}" style="left:${pl[i][0]}%;bottom:${pl[i][1]}%;height:${ht}%"><i class="pv-halo"></i><img src="${H.img.calm}" alt="${H.name}" draggable="false"></div>`);
    e.querySelector("img").onclick=ev=>{ ev.stopPropagation(); if(!PL&&!ST[cur].busy) anim(e,"hop"); };
    R.appendChild(e); });
  mark(R);
}
/* кто сейчас повторяет: светлый кружок под ним */
function mark(R){ const s=speaker(R); R.querySelectorAll(".pv-hero").forEach(e=>e.classList.toggle("next",e===s&&mode==="both")); }
function bubble(R,el,html){
  R.querySelectorAll(".pv-bub").forEach(e=>e.remove()); if(!el) return;
  const x=parseFloat(el.style.left), b=parseFloat(el.style.bottom), ht=parseFloat(el.style.height), left=x<50&&mode==="both";
  const e=h(`<div class="pv-bub ${left?"l":"r"}" style="${left?"right":"left"}:${left?100-x+ht*.33:x+ht*.33}%;bottom:${b+ht*.78}%">${html}</div>`);
  R.appendChild(e); return e;
}
const WAVE='<span class="pv-wave"><i></i><i></i><i></i><i></i><i></i></span>';
function top(R,s){ R.querySelectorAll(".ng-top").forEach(e=>e.remove()); R.appendChild(h(`<div class="ng-top">${s.top}${s.say?`<small>Сейчас скажем: «${s.say}»</small>`:""}</div>`)); }
function stars(R,st){
  let e=R.querySelector(".pv-stars"); if(!e){ e=h(`<div class="pv-stars">${"<i></i>".repeat(S.need)}</div>`); R.appendChild(e); }
  [...e.children].forEach((x,i)=>x.classList.toggle("on",i<st.got));
}
function acts(R,st){
  R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>'), s=step(st);
  const btn=(text,cls,fn,ok)=>{ const b=h(`<button type="button" class="ng-btn ${cls}">${text}</button>`); if(ok) b.dataset.ok="1"; b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); };
  if(s.say&&st.p.lv>0) btn("👂 Образец","soft",()=>{ if(st.busy) return; deaf(600); gSay(s.say); });
  if(lastClip) btn("🔁 Ещё раз","soft",()=>{ if(!st.busy) reply(st,lastClip,false); });
  if(st.got>=S.need) btn(cur===PICS.length-1&&sub===st.p.steps.length?"Завершить ✓":"Дальше ›","green",()=>next(),true);
  else btn("✓ Сказал","pulse",()=>said(st),true);
  R.appendChild(a);
}
const step=st=>st.p.steps[Math.max(1,sub)-1];

/* ---------- ход: ребёнок сказал - герой повторил ---------- */
function hearing(on){
  const R=active(); if(!R) return; const st=ST[cur]; if(!st||st.busy) return;
  const el=speaker(R); if(el) el.classList.toggle("ear",on);
  micText(on?"Слушаю…":"Говори!");
}
function heard(clip){
  /* приходит из обработчика звука: дальше работаем в основном потоке страницы */
  setTimeout(()=>{ const st=ST[cur]; if(!mine()||!st||st.busy||!picked) return; lastClip=clip; reply(st,clip,true); },0);
}
/* «Сказал»: свежая неуслышанная запись, иначе герой говорит сам */
function said(st){
  if(st.busy) return;
  const fresh=lastClip&&!lastClip.used&&performance.now()-lastClip.at<6000;
  reply(st,fresh?lastClip:null,true);
}
function reply(st,clip,count){
  const R=st.root; if(st.busy) return; st.busy=true;
  const el=speaker(R), H=S.heroes[el.dataset.h], s=step(st);
  el.classList.remove("ear","hop","joy"); micText(H.name+" повторяет…");
  R.querySelectorAll(".ng-act").forEach(e=>e.remove());
  bubble(R,el,WAVE);
  const after=()=>{ st.busy=false; if(!st.root.isConnected) return;
    if(!count){ pose(el,"calm"); bubble(R,null); acts(R,st); micText("Говори!"); return; }
    st.got++; stars(R,st);
    const word=s.say&&st.p.lv>0?s.say:"";
    bubble(R,el,word?`<b>${word[0].toUpperCase()+word.slice(1)}!</b>`:'<b class="note">♪</b>');
    pose(el,"joy"); anim(el,"joy"); deaf(1300); chime();
    const r=el.getBoundingClientRect(), rr=R.getBoundingClientRect();
    gxStars(R,((r.left+r.width/2-rr.left)/rr.width*100),((r.top+r.height*.35-rr.top)/rr.height*100),14);
    if(st.got===S.need){ doneQ.add("pv:"+cur+":"+sub); deaf(2200); later(()=>{ burst(R); gxPraise(R); },350); }
    else gxPraise(R);
    if(mode==="both"){ turn++; mark(R); }
    later(()=>{ pose(el,"calm"); bubble(R,null); },1500);
    acts(R,st); micText("Говори!");
  };
  if(clip){ clip.used=true; playClip(clip,H,el,after); }
  else speakText(s.say||"А-а-а!",H,el,after);
}

/* ---------- окно микрофона и настройка ---------- */
const METER='<div class="pv-meter"><i></i><u></u></div>';
function micBox(R){
  const e=h(`<div class="pv-mic"><button type="button" class="pv-micbtn">🎤 Включить микрофон</button>
    <div class="pv-micon">${METER}<div class="pv-microw"><button type="button" data-a="setup">⚙ Настроить</button><button type="button" data-a="hold">${hold?"👂 Слушать":"🙊 Пауза"}</button></div></div><span class="pv-mictext"></span></div>`);
  R.appendChild(e);
  e.querySelector(".pv-micbtn").onclick=ev=>{ ev.stopPropagation(); micOn(); };
  e.querySelectorAll("[data-a]").forEach(b=>b.onclick=ev=>{ ev.stopPropagation();
    if(b.dataset.a==="hold"){ hold=!hold; b.textContent=hold?"👂 Слушать":"🙊 Пауза"; micUI(); return; }
    openSetup(false); });
  micUI();
}
function micText(t){ const e=document.querySelector(".slide.active .pv-mictext"); if(e) e.textContent=t; }
function micUI(){
  const box=document.querySelector(".slide.active .pv-mic"); if(!box) return;
  box.classList.toggle("on",!!M);
  micText(M?(hold?"Пауза: не слушаю":"Говори!"):micFail?"Микрофон не включился. Жмите «Сказал»":"");
}
function openSetup(auto){
  const R=active(); if(!R||!M) return; closeSetup();
  const el=h(`<div class="pv-setup"><div class="pv-sbox" role="dialog" aria-label="Настройка микрофона"><h4>Настроим микрофон</h4><p></p>${METER}
    <label><span>Слышит тихое</span><input type="range" min="0.12" max="0.85" step="0.01" aria-label="Черта чувствительности"><span>Только голос</span></label>
    <div class="pv-sbtns"><button type="button" data-a="again">Подобрать по голосу</button><button type="button" data-a="ok" class="main">Готово</button></div></div></div>`);
  R.appendChild(el);
  setup={el,phase:auto?"voice":"hand",got:[],t:0,wait:0};
  const range=el.querySelector("input"); range.value=cfg.th;
  range.oninput=()=>{ cfg.th=+range.value; cfg.done=true; save(); };
  ["click","pointerdown","keydown"].forEach(n=>el.addEventListener(n,ev=>ev.stopPropagation()));
  el.querySelector('[data-a="again"]').onclick=()=>{ Object.assign(setup,{phase:"voice",got:[],t:0,wait:0}); setupText(); };
  el.querySelector('[data-a="ok"]').onclick=()=>{ cfg.done=true; save(); closeSetup(); deaf(500); };
  setupText();
}
function closeSetup(){ if(!setup) return; setup.el.remove(); setup=null; }
function setupText(){
  if(!setup) return;
  setup.el.querySelector("p").innerHTML=setup.phase==="voice"?"Скажите спокойно, обычным голосом: <b>«А-а-а»</b>":
    setup.phase==="done"?"<b>Готово!</b> От голоса полоска заходит за черту, от шороха нет.":
    "Двигайте черту: от шороха полоска не должна до неё доходить, а от спокойного голоса должна.";
}
/* в окне настройки: подбираем черту по спокойному голосу (как в играх про робота) */
function listenSetup(raw,dt){
  if(setup.phase!=="voice") return;
  setup.wait+=dt;
  if(raw<Math.max(M.noise+.12,setup.wait>6?.2:.34)) return;
  setup.got.push(raw); setup.t+=dt; if(setup.t<1.2) return;
  const q=setup.got.slice().sort((a,b)=>a-b), voice=q[Math.floor(q.length/2)];
  cfg.th=+clamp(voice-.16,Math.max(.12,M.noise+.08),.85).toFixed(2); cfg.done=true; save();
  setup.phase="done"; const el=setup.el; setTimeout(()=>{ if(setup&&setup.el===el){ el.querySelector("input").value=cfg.th; setupText(); } },0);
}

/* ---------- выбор героя: красивый экран в начале ---------- */
function picker(R){
  const card=(k)=>{ const H=S.heroes[k]; return `<button type="button" class="pv-card" data-m="${k}"><span class="pv-cimg"><img src="${H.img.calm}" alt="" draggable="false"></span><b>${H.name}</b><small>${H.voice}</small></button>`; };
  const e=h(`<div class="pv-pick"><h3>Кто будет повторять?</h3><div class="pv-cards">${card("bunny")}${card("bear")}</div>
    <button type="button" class="pv-both" data-m="both">Оба по очереди</button></div>`);
  e.querySelectorAll("[data-m]").forEach(b=>{
    b.onmouseenter=()=>{ const i=b.querySelector("img"); if(i) i.src=S.heroes[b.dataset.m].img.joy; };
    b.onmouseleave=()=>{ const i=b.querySelector("img"); if(i) i.src=S.heroes[b.dataset.m].img.calm; };
    b.onclick=ev=>{ ev.stopPropagation(); setMode(b.dataset.m); picked=true; turn=0; fx("pop"); deaf(600); micOn(); render(); }; });
  if(S.heroes[mode]) e.querySelector(`[data-m="${mode}"]`).classList.add("was");
  R.appendChild(e);
}
/* переключатель в игре: Зайка, Мишка, оба */
function switcher(R){
  const face=k=>`<img src="${S.heroes[k].img.calm}" alt="">`;
  const e=h(`<div class="pv-switch" role="group" aria-label="Кто повторяет">${["bunny","bear"].map(k=>`<button type="button" data-m="${k}" title="${S.heroes[k].name}">${face(k)}</button>`).join("")}<button type="button" data-m="both" title="По очереди">${face("bunny")}${face("bear")}</button></div>`);
  e.querySelectorAll("button").forEach(b=>{ b.classList.toggle("on",b.dataset.m===mode);
    b.onclick=ev=>{ ev.stopPropagation(); if(ST[cur].busy) return; setMode(b.dataset.m); turn=0; e.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); stage(R); SFX.panel(); }; });
  R.appendChild(e);
}

/* ---------- кадр ---------- */
NG.make=(s,p)=>{ if(p.t!=="povt") return base.make(s,p); s.innerHTML='<div class="ng pv-root"></div>'; ST[PICS.indexOf(p)]={root:s.firstChild,p,got:0,busy:false}; };
NG.stop=()=>{ base.stop(); timers.forEach(t=>{ clearTimeout(t); clearInterval(t); }); timers=[]; stopVoice(); const st=ST[cur]; if(st) st.busy=false; deaf(500); };
function render(){
  closeSetup(); NG.stop(); const st=ST[cur]; if(!st) return;
  const R=st.root; R.innerHTML=""; st.got=0; st.busy=false; lastClip=null; R.classList.toggle("pv-both-mode",mode==="both");
  R.appendChild(h(`<img class="ng-bg pv-bg" src="${S.bg}" alt="" draggable="false">`));
  if(!picked){ picker(R); return; }
  stage(R); top(R,step(st)); stars(R,st); switcher(R); micBox(R); acts(R,st);
}
/* объяснение для взрослого: один раз за вход */
let seen=false;
function intro(){
  if(seen||document.querySelector(".pv-intro")) return;
  const e=h(`<div class="pv-intro" role="dialog" aria-modal="true" aria-label="Как играть"><div class="pv-intro-box">
    <h3>Как играть</h3>
    <p>Выберите героя и разрешите микрофон.</p>
    <p>Ребёнок говорит что угодно, а герой <b>тут же повторяет его голосом</b>, только смешнее.</p>
    <p>На слогах и словах сначала скажите образец сами. Герой повторит и вас: это тоже образец.</p>
    <p>Нет микрофона или герой не услышал: нажмите <b>«Сказал»</b>.</p>
    <p class="pv-priv">Голос слышит только ваш браузер: запись никуда не отправляется и не сохраняется.</p>
    <button type="button" class="ng-btn green">Начать ›</button></div></div>`);
  e.querySelector("button").onclick=ev=>{ ev.stopPropagation(); seen=true; e.remove(); };
  e.onclick=ev=>ev.stopPropagation();
  document.body.appendChild(e);
}
NG.render=()=>{ if(mine()){ render(); intro(); return; } micOff(); const e=document.querySelector(".pv-intro"); if(e) e.remove(); return base.render(); };

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur], d=INFO[cur], s=p.steps[Math.max(1,sub)-1];
  const ask=p.lv===0?["Скажи что-нибудь!","Ещё! Как он скажет?","А теперь громко… тихо…"]:["Послушай: «"+s.say+"»","Скажи, как я!","Ещё раз! Пусть "+(mode==="bear"?"мишка":"зайка")+" повторит"];
  let t=`<h3>Отрабатываем</h3><p class="skill">${d.skill}</p><span class="chip where">Задание ${Math.max(1,sub)} из ${p.steps.length}</span>`;
  t+=`<div class="tip"><b>Как играть</b>${p.lv===0?"Ребёнок говорит что угодно: звук, лепет, смех. Герой сразу повторяет его голосом.":"1) Скажите образец сами. 2) Подождите, пока ребёнок попробует. Подойдёт и часть слога или слова. 3) Герой повторит за ребёнком."} За ${S.need} реплики - праздник. Без микрофона нажимайте «Сказал».</div>`;
  t+=`<div class="ask">Что говорить</div>`+ask.map((x,k)=>`<button class="q" data-k="pv:${cur}:${sub}:${k}"><b>${k+1}</b><span>${x}</span></button>`).join("");
  t+=`<div class="tip"><b>Реагирует на шорохи или не слышит</b>Нажмите «Настроить» у микрофона: скажите спокойно «А-а-а» или подвиньте черту. «Пауза» - игра вас не слушает.</div>`;
  t+=`<div class="tip"><b>Запись</b>Голос слышит только ваш браузер: последняя реплика живёт в памяти, пока открыта игра. Никуда не отправляется и не сохраняется.</div>`;
  t+=`<button class="zbtn" id="ngAgain">🔁 Выбрать героя</button>`;
  $("side").innerHTML=t;
  $("ngAgain").onclick=()=>{ picked=false; render(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
