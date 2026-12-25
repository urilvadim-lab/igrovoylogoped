/* «Это что? Что там?» — волшебный карандаш и что в банке, мешке, коробке. Данные в set_etochto.js. */
(() => {
  "use strict";
  const SET = window.ETO_SET, engine = window.NG;
  const group = 21 + engine.groups.length;
  const tag = "eto";
  const previous = {make:engine.make, render:engine.render, side:engine.side, stop:engine.stop, order:engine.order, pos:engine.pos};
  const states = new Map();
  const wait = ms => new Promise(r => setTimeout(r, ms));

  let audioUnlocked = false;
  /* движок запускает первую картинку при загрузке страницы — до первого жеста браузер блокирует звук.
     Звук не гейтим (пробуем играть всегда), а сцена, стартовавшая молча, перезапускается по первому жесту. */
  function unlockAudio(){
    if (audioUnlocked) return;
    audioUnlocked = true;
    try {
      const st = active();
      if (st && st.startedLocked) draw(st);
    } catch(e){}
  }
  addEventListener("pointerdown", unlockAudio);
  addEventListener("click", unlockAudio);
  addEventListener("keydown", unlockAudio);
  const SND = {pop:"audio/ui/pop.mp3", tap:"audio/ui/tap.mp3", star:"audio/ui/star.mp3", drop:"audio/ui/drop.mp3",
    pot:"audio/g_pot.mp3", bell:"audio/g_bell.mp3", cat:"audio/cat.mp3", dog:"audio/dog.mp3",
    duck:"audio/duck.mp3", car:"audio/car.mp3", bigwin:"audio/ui/bigwin.mp3", crinkle:"audio/eto/bag_crinkle.mp3"};
  const ITEM_SND = {"мяч":"pop","кошка":"cat","собачка":"dog","уточка":"duck","яблоко":"drop","машинка":"car","бабочка":"star","зайчик":"pop","цветок":"star"};
  const DRAW_SND = {"мяч":"pop","солнце":"star","машина":"car","рыбка":"drop","цветок":"star","яблоко":"drop","бабочка":"star","самолётик":"pop","шарик":"pop"};
  const DRAW_ANS = {"мяч":"audio/eto/bearF_ans_ball.mp3","солнце":"audio/eto/bearF_ans_sun.mp3","машина":"audio/eto/bearF_ans_car.mp3","рыбка":"audio/eto/bearF_ans_fish.mp3","цветок":"audio/eto/bearF_ans_flower.mp3","яблоко":"audio/eto/bearF_ans_apple.mp3","бабочка":"audio/eto/bearF_ans_butterfly.mp3","самолётик":"audio/eto/bearF_ans_plane.mp3","шарик":"audio/eto/bearF_ans_balloon.mp3"};
  const CONT_ANS = {"мяч":"audio/eto/bearF_ans_ball.mp3","кошка":"audio/eto/bearF_ans_cat.mp3","собачка":"audio/eto/bearF_ans_dog.mp3","уточка":"audio/eto/bearF_ans_duck.mp3","яблоко":"audio/eto/bearF_ans_apple.mp3","машинка":"audio/eto/bearF_ans_caritem.mp3","бабочка":"audio/eto/bearF_ans_butterfly.mp3","зайчик":"audio/eto/bearF_ans_bunny.mp3","цветок":"audio/eto/bearF_ans_flower.mp3"};
  const OLYA_C = "assets/adjkids/adj_olya.webp", OLYA_O = "assets/adjkids/adj_olya_open.webp";
  const BEAR_T = "assets/lib/bear_think.webp", BEAR_C = "assets/lib/bear_calm.webp",
        BEAR_O = "assets/lib/bear_open.webp", BEAR_J = "assets/lib/bear_joy.webp";
  [OLYA_C,OLYA_O,BEAR_T,BEAR_C,BEAR_O,BEAR_J].forEach(u => { const i = new Image(); i.src = u; });
  const isMuted = () => { try { return typeof muted !== "undefined" && muted; } catch(e){ return false; } };
  function snd(st, key, vol){
    if (isMuted()) return;
    try { const a = new Audio(SND[key] || key); a.volume = vol == null ? .7 : vol; a.play().catch(()=>{}); st.players.add(a); a.onended = () => st.players.delete(a); } catch(e){}
  }
  function playSoundFile(st, file){
    if (isMuted()) return;
    try { const a = new Audio(file); a.play().catch(()=>{}); st.players.add(a); a.onended = () => st.players.delete(a); } catch(e){}
  }
  /* проиграть голос и дождаться конца файла — переход дальше только после полной фразы */
  function playVoiceWait(st, file, minDur){
    return new Promise(res => {
      if (isMuted()) { setTimeout(res, minDur || 1200); return; }
      let done = false;
      const finish = () => { if(!done){ done = true; res(); } };
      try {
        const au = new Audio(file); au.volume = .95;
        st.players.add(au); au.onended = () => { st.players.delete(au); finish(); };
        au.addEventListener("loadedmetadata", () => { setTimeout(finish, (au.duration*1000 || minDur || 2000) + 300); }, {once:true});
        au.play().catch(()=> setTimeout(finish, minDur || 2000));
        setTimeout(finish, 8000);
      } catch(e){ setTimeout(finish, minDur || 2000); }
    });
  }

  engine.groups.push({name:SET.name});
  engine.titles.push(SET.title);
  engine.aims.push(SET.aim);
  engine.plans.push([["Пример","Мяч карандашом"],["Рисовка","8 картинок"],["Что там?","Банка, мешок, коробка"]]);
  const TOTAL = 1 + (SET.rounds.length - 1) + 1 + SET.containers.length;
  const DRAW_Q = ["Спросите ребёнка: «[Имя], это что?» — с удивлением, подождите 3 секунды.","Показывает жестом или звуком — это тоже вопрос: нажимайте «Спросил!».","Трудно — скажите фразу сами, пусть ребёнок повторит.","Свой вопрос про предмет — кнопка «⭐ Молодец» в навигации."];
  const DRAW_DONE_Q = ["Мишка назвал предмет. Пусть он повторит название.","Свой вопрос про предмет — кнопка «⭐ Молодец» в навигации."];
  const CONT_Q = ["Слушайте шум: спросите «[Имя], что там?» и подождите.","Ребёнок спросил (также жестом) — нажимайте «Спросил!», контейнер откроется."];
  const CONT_DONE_Q = ["Мишка назвал предмет. Пусть он повторит название.","Свой вопрос про предмет — кнопка «⭐ Молодец» в навигации."];
  const DEMO_Q = ["Сначала Оля показывает, потом играет ребёнок.","Образец для взрослого: «[Имя], это что?»"];
  const DEMO_CONT_Q = ["Пример: Оля спрашивает, что в мешке. Дальше играет ребёнок сам.","Образец: «[Имя], что там?»"];
  const pics = [];
  pics.push({etoKind:"demoDraw", title:"Пример · мяч", level:"Пример", pos:"Пример · мяч", round:SET.rounds[0], number:1, total:TOTAL,
    info:{skill:SET.aim, say:"Сначала Оля показывает, потом играет ребёнок.", q:DEMO_Q}});
  SET.rounds.slice(1).forEach((r,i) => pics.push({etoKind:"draw", title:r.name, level:"Рисовка", pos:"Рисовка · "+r.name+" · шаг "+(i+1)+" из 8", round:r, number:i+2, total:TOTAL,
    info:{skill:SET.aim, say:"Карандаш рисует непонятные штрихи и останавливается.", q:DRAW_Q.concat(DRAW_DONE_Q)}}));
  pics.push({etoKind:"demoCont", title:"Пример · что там?", level:"Пример", pos:"Пример · что там?", round:SET.demoCont, number:2+SET.rounds.length-1, total:TOTAL,
    info:{skill:SET.aim, say:"Пример: Оля спрашивает, что в мешке.", q:DEMO_CONT_Q}});
  SET.containers.forEach((c,i) => pics.push({etoKind:"cont", title:c.itemName, level:"Что там?", pos:"Что там? · шаг "+(i+1)+" из 8", round:c, number:3+SET.rounds.length-1+i, total:TOTAL,
    info:{skill:SET.aim, say:"Банка, мешок или коробка шумит и трясётся.", q:CONT_Q.concat(CONT_DONE_Q)}}));
  pics.forEach(p => engine.pics.push(Object.assign({kind:"ng", t:tag, g:group, wide:true, alpha:true, thumb:SET.background, steps:[{}]}, p)));

  const active = () => states.get(PICS[cur]);
  const R = (st,name) => st.root.querySelector('[data-r="'+name+'"]');

  function stopState(st){
    if(!st) return;
    st.runId++;
    st.timers.forEach(clearTimeout); st.timers=[];
    if(st.mouthIv){ clearInterval(st.mouthIv); st.mouthIv=null; }
    if(st.pencilAu){ try{ st.pencilAu.pause(); }catch(e){} st.pencilAu=null; }
    st.players.forEach(a => { try{ a.pause(); }catch(e){} }); st.players.clear();
  }
  const stop = () => { states.forEach(stopState); };

  function pencilStart(st){
    if(st.pencilAu || isMuted()) return;
    try { st.pencilAu = new Audio("audio/eto/pencil_loop.mp3"); st.pencilAu.loop = true; st.pencilAu.volume = .85;
      st.pencilAu.play().catch(()=>{ st.pencilAu = null; }); st.players.add(st.pencilAu); } catch(e){}
  }
  function pencilStop(st){ if(st.pencilAu){ try{ st.pencilAu.pause(); }catch(e){} st.players.delete(st.pencilAu); st.pencilAu = null; } }

  function setPencil(st,x,y,rot,lift){
    const pencil = R(st,"pencil");
    if(pencil) pencil.setAttribute("transform","translate("+x+","+(y-(lift||0))+") rotate("+rot+") scale(.72)");
  }
  function look(st,x){
    const k = (x/600-.5);
    const ol = R(st,"olyaLook"), bl = R(st,"bearLook");
    if(ol){ ol.style.setProperty("--tilt",(k*3)+"deg"); ol.style.setProperty("--lx",(k*8)+"px"); }
    if(bl){ bl.style.setProperty("--tilt",(k*-3)+"deg"); bl.style.setProperty("--lx",(k*8)+"px"); }
  }
  function prep(p){ const L=p.getTotalLength(); p.style.strokeDasharray=L; p.style.strokeDashoffset=L; p._len=L; return p; }
  function drawEl(st,p,dur,tk){
    pencilStart(st);
    return new Promise(res => {
      const t0 = performance.now();
      (function step(t){
        if(st.runId!==tk){ pencilStop(st); res(); return; }
        const k = Math.min(1,(t-t0)/dur), e = k<.5 ? 2*k*k : 1-Math.pow(-2*k+2,2)/2;
        p.style.strokeDashoffset = p._len*(1-e);
        const q = p.getPointAtLength(Math.max(0,Math.min(p._len,p._len*e)));
        const q2 = p.getPointAtLength(Math.min(p._len,p._len*e+3)), q0 = p.getPointAtLength(Math.max(0,p._len*e-3));
        const ang = Math.atan2(q2.y-q0.y,q2.x-q0.x)*180/Math.PI;
        setPencil(st,q.x,q.y,Math.max(8,Math.min(56,30-Math.sin(ang*Math.PI/180)*24)),0); look(st,q.x);
        if(k<1) requestAnimationFrame(step); else { pencilStop(st); res(); }
      })(t0);
    });
  }
  function movePencilTo(st,x,y,dur,rot,lift,tk){
    dur = Math.round(dur*0.55);
    return new Promise(res => {
      const pencil = R(st,"pencil");
      const m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(pencil ? pencil.getAttribute("transform")||"" : "") || [0,0,0];
      const x0=+m[1], y0=+m[2], t0=performance.now();
      (function s(t){
        if(st.runId!==tk){ res(); return; }
        const k = Math.min(1,(t-t0)/dur), e = 1-Math.pow(1-k,3);
        const cx = x0+(x-x0)*e; setPencil(st,cx,y0+(y-y0)*e,rot,(lift||0)*Math.sin(Math.PI*e)); look(st,cx);
        if(k<1) requestAnimationFrame(s); else res();
      })(t0);
    });
  }
  async function talk(st,who,text,dur,audioFile){
    const wrap = R(st, who==="olya"?"olyaWrap":"bearWrap"),
          bub = R(st, who==="olya"?"bOlya":"bBear"),
          img = R(st, who==="olya"?"olyaImg":"bearImg");
    const openSrc = who==="olya" ? OLYA_O : BEAR_O, closedSrc = who==="olya" ? OLYA_C : BEAR_C;
    wrap.classList.add("talking"); bub.textContent = text; bub.classList.add("on");
    if(st.mouthIv) clearInterval(st.mouthIv);
    st.mouthIv = setInterval(()=>{ img.src = (img.src.indexOf(openSrc.split("/").pop())>=0) ? closedSrc : openSrc; },175);
    img.src = openSrc;
    const t0 = performance.now(); let realDur = dur;
    if(audioFile && !isMuted()){
      const au = new Audio(audioFile); st.players.add(au); au.onended = () => st.players.delete(au);
      try{ await au.play(); }catch(e){}
      const md = await Promise.race([
        new Promise(r => au.addEventListener("loadedmetadata",()=>r(au.duration*1000),{once:true})),
        wait(900).then(()=>null)
      ]);
      if(md) realDur = Math.max(dur, md+180);
    }
    const left = realDur-(performance.now()-t0);
    if(left>0) await wait(left);
    if(st.mouthIv){ clearInterval(st.mouthIv); st.mouthIv=null; }
    img.src = closedSrc; wrap.classList.remove("talking");
    await wait(280); bub.classList.remove("on");
  }
  function bearCalmTalkSetup(st){
    const bearImg = R(st,"bearImg"), bearWrap = R(st,"bearWrap");
    bearImg.src = BEAR_C; bearWrap.classList.add("hop"); setTimeout(()=>bearWrap.classList.remove("hop"),400);
  }
  function exitOlya(st){
    const w = R(st,"olyaWrap");
    w.classList.remove("entering"); void w.offsetWidth; w.classList.add("exiting");
    setTimeout(()=>{ if(w.classList.contains("exiting")){ w.style.display="none"; w.classList.remove("exiting"); } },1560);
  }
  function enterOlya(st,instant){
    const w = R(st,"olyaWrap");
    w.style.display=""; w.classList.remove("exiting");
    if(instant){ w.classList.remove("entering"); return; }
    void w.offsetWidth; w.classList.add("entering");
    setTimeout(()=>w.classList.remove("entering"),1560);
  }
  function resetChars(st){
    const bOlya=R(st,"bOlya"), bBear=R(st,"bBear"), olyaImg=R(st,"olyaImg"), bearImg=R(st,"bearImg");
    bOlya.classList.remove("on"); bBear.classList.remove("on");
    olyaImg.src = OLYA_C; bearImg.src = BEAR_T;
  }
  function praiseBurst(st){
    const fx = R(st,"praiseFx"), stage = st.root, r = stage.getBoundingClientRect();
    fx.innerHTML = '<div class="praiseStar">⭐</div>';
    for(let i=0;i<36;i++){
      const el = document.createElement("i"); el.className = "confettiPiece";
      el.style.left = "calc(50% + "+((Math.random()-0.5)*8)+"px)";
      el.style.background = ["#ffd166","#ef476f","#06d6a0","#118ab2","#ff9f1c"][i%5];
      el.style.setProperty("--dx",((Math.random()-0.5)*r.width*0.72)+"px");
      el.style.setProperty("--dy",(120+Math.random()*220)+"px");
      el.style.setProperty("--rot",(Math.random()*720-360)+"deg");
      el.style.animationDelay = (Math.random()*0.15)+"s";
      fx.appendChild(el);
    }
    fx.classList.add("on");
    snd(st,"bigwin",.6);
    setTimeout(()=>{ fx.classList.remove("on"); fx.innerHTML=""; },1300);
  }
  async function praiseNow(st, tk){
    praiseBurst(st);
    const bearImg=R(st,"bearImg"), bearWrap=R(st,"bearWrap"), bBear=R(st,"bBear");
    bearImg.src = BEAR_J; bearWrap.classList.add("hop"); setTimeout(()=>bearWrap.classList.remove("hop"),400);
    await wait(650);
    if (st.runId !== tk) return;
    bBear.textContent = "Молодец! Правильно!"; bBear.classList.add("on");
    await playVoiceWait(st, "audio/eto/bearF_praise.mp3", 2000);
    if (st.runId !== tk) return;
    await wait(300);
    bBear.classList.remove("on");
    if(st.phase==="wait"||st.phase==="cwait") bearImg.src = BEAR_T;
  }
  function pulsePlaque(st){
    const hint = R(st,"hint");
    hint.classList.remove("plaquePulseInf"); hint.classList.add("plaquePulse");
    setTimeout(()=>hint.classList.remove("plaquePulse"),480);
  }
  function acts(st,list){
    const box = R(st,"acts"); box.replaceChildren();
    st.actBtns = {};
    list.forEach(([label,kind,action,ref]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ng-btn " + (kind||"soft"); b.textContent = label;
      if(ref) st.actBtns[ref] = b;
      b.addEventListener("click",e => { e.stopPropagation(); action && action(); });
      box.appendChild(b);
    });
  }
  function pulsePlaque(st){
    const hint = R(st,"hint");
    hint.classList.remove("plaquePulseInf"); hint.classList.add("plaquePulse");
    setTimeout(()=>hint.classList.remove("plaquePulse"),480);
  }
  async function pressBtn(st,btn){
    if(!btn) return;
    snd(st,"tap",.8);
    btn.classList.remove("pulse"); btn.classList.add("pressed");
    await wait(300); btn.classList.remove("pressed");
  }
  function sparks(st){
    const contStage = R(st,"contStage"), r = contStage.getBoundingClientRect();
    for(let i=0;i<14;i++){
      const el = document.createElement("i"); el.className = "spark";
      const a = i/14*Math.PI*2, rad = Math.min(r.width,r.height)*(.3+((i*37)%10)/36);
      el.style.left = "50%"; el.style.bottom = "62%";
      el.style.setProperty("--dx",(Math.cos(a)*rad)+"px"); el.style.setProperty("--dy",(Math.sin(a)*rad)+"px");
      el.style.background = ["#ffd166","#ef476f","#06d6a0","#118ab2"][i%4];
      contStage.appendChild(el); requestAnimationFrame(()=>el.classList.add("go")); setTimeout(()=>el.remove(),900);
    }
  }
  async function shakeContainer(st,type){
    const sf = type==="jar" ? "pot" : type==="gift" ? "bell" : "crinkle";
    const contStage = R(st,"contStage");
    contStage.classList.add("shake"); if(sf) snd(st,sf,.5); await wait(560); contStage.classList.remove("shake");
    await wait(980);
    contStage.classList.add("shake"); if(sf) snd(st,sf,.4); await wait(430); contStage.classList.remove("shake");
  }
  async function openContainer(st,round){
    st.phase = "complete";
    R(st,"hint").textContent = "Открываем…";
    snd(st,"pop",.6); setTimeout(()=>snd(st,"star",.22),250);
    if(round.type==="jar") st.root.classList.add("jarOpen");
    if(round.type==="bag"){ const bag=R(st,"bagImg"); bag.classList.add("bagOpen"); snd(st,"crinkle",.9); }
    if(round.type==="gift") R(st,"giftImg").classList.add("giftOpen");
    const contItem = R(st,"contItem");
    contItem.classList.add("out"); sparks(st);
    await wait(780);
    snd(st, ITEM_SND[round.itemName]||"pop", .55);
    contItem.style.zIndex = 4; contItem.classList.remove("out"); contItem.classList.add(round.alive);
  }
  function showContainer(st,type){
    R(st,"jarBox").style.display = type==="jar" ? "block" : "none";
    R(st,"bagImg").style.display = type==="bag" ? "block" : "none";
    R(st,"giftImg").style.display = type==="gift" ? "block" : "none";
    const cs = R(st,"contStage");
    cs.style.aspectRatio = type==="jar" ? "911 / 1098" : "1 / 1";
    cs.classList.remove("shake");
  }
  function setItem(st,round){
    const contItem = R(st,"contItem");
    contItem.src = round.img; contItem.className = "contItem"; contItem.style.zIndex = 1; contItem.style.opacity = "";
  }

  const PENCIL_SVG = '<polygon points="0,0 -12,-34 12,-34" fill="#f3d9b0" stroke="#6b4a35" stroke-width="3" stroke-linejoin="round"/><polygon points="0,0 -4.5,-15 4.5,-15" fill="#3c3c3c"/><rect x="-12" y="-150" width="24" height="116" rx="4" fill="#f6b73c" stroke="#6b4a35" stroke-width="3"/><path d="M-12,-128 H12 M-12,-104 H12" stroke="#d98a1f" stroke-width="4"/><rect x="-12" y="-168" width="24" height="18" fill="#b8c4cc" stroke="#6b4a35" stroke-width="3"/><rect x="-12" y="-190" width="24" height="22" rx="8" fill="#f28ba8" stroke="#6b4a35" stroke-width="3"/>';
  function sceneHTML(){
    return ''+
    '<img class="bg" src="'+SET.background+'" alt="">'+
    '<div class="wallGlow"></div>'+
    '<div class="char olya" data-r="olyaWrap"><div class="idle"><div class="look" data-r="olyaLook"><img data-r="olyaImg" src="'+OLYA_C+'" alt=""></div></div></div>'+
    '<div class="paper" data-r="paper"><img class="easelImg" src="assets/eto/easel.webp" alt=""><div class="sheet">'+
      '<svg class="draw" data-r="svg" viewBox="0 0 600 430"><g data-r="fig" class="figgroup fig"></g><g data-r="pencil">'+PENCIL_SVG+'</g></svg>'+
    '</div></div>'+
    '<div class="contStage" data-r="contStage">'+
      '<img class="contItem" data-r="contItem" src="" alt="">'+
      '<div class="jarBox" data-r="jarBox"><img data-r="jarBody" src="assets/eto/jar_body2.webp" alt=""><div class="jarRim"></div><img data-r="jarLid" src="assets/eto/jar_lid2.webp" alt=""></div>'+
      '<img class="contWhole" data-r="bagImg" src="assets/ny/ny_sack.webp" alt="" style="display:none">'+
      '<img class="contWhole" data-r="giftImg" src="assets/ny_room/ny_gift_red.webp" alt="" style="display:none">'+
    '</div>'+
    '<img class="poufImg" src="assets/eto/pouf.webp" alt="">'+
    '<div class="char bearc" data-r="bearWrap"><div class="idle"><div class="look" data-r="bearLook"><img data-r="bearImg" src="'+BEAR_T+'" alt=""></div></div></div>'+
    '<div class="hint plaque" data-r="hint">Смотри, Оля и Мишка играют</div>'+
    '<div class="praiseFx" data-r="praiseFx"></div>'+
    '<div class="bubble b-olya" data-r="bOlya" style="white-space:nowrap"></div>'+
    '<div class="bubble b-bear" data-r="bBear" style="white-space:nowrap"></div>'+
    '<div class="ng-act" data-r="acts"></div>';
  }

  async function runDemoDraw(st,tk){
    const round = st.picture.round, fig = R(st,"fig"), hint = R(st,"hint");
    st.phase = "demo";
    fig.classList.add("on"); fig.classList.remove("filled"); fig.innerHTML = round.svg;
    resetChars(st); enterOlya(st,true);
    acts(st,[["✓ Спросил!","green",null,"asked"]]);
    const askedBtn = st.actBtns.asked; askedBtn.classList.add("dimmed");
    hint.textContent = "Смотри, Оля и Мишка играют";
    fig.querySelectorAll(".ln").forEach(prep);
    const a = fig.querySelector(".init").getPointAtLength(0); setPencil(st,a.x,a.y,24,0); look(st,300);
    for(const p of fig.querySelectorAll(".init")){ await drawEl(st,p,round.initDur,tk); if(st.runId!==tk) return; await movePencilTo(st,438,125,380,42,26,tk); if(st.runId!==tk) return; }
    await movePencilTo(st,458,108,450,44,30,tk); if(st.runId!==tk) return;
    bearCalmTalkSetup(st);
    await talk(st,"bear","Оля, спроси, что это?",1800,"audio/eto/bearF_prompt_draw.mp3"); if(st.runId!==tk) return;
    R(st,"bearImg").src = BEAR_T;
    hint.textContent = "Образец для взрослого: «[Имя], это что?»";
    pulsePlaque(st); await wait(340); if(st.runId!==tk) return;
    await talk(st,"olya","Мишка, это что?",1400,"audio/eto/olya_ask_draw.mp3"); if(st.runId!==tk) return;
    askedBtn.classList.remove("dimmed");
    await pressBtn(st,askedBtn); if(st.runId!==tk) return;
    hint.textContent = "Теперь карандаш дорисует";
    const doneEls = [...fig.querySelectorAll(".donep")];
    const fp = doneEls[0].getPointAtLength(0);
    await movePencilTo(st,fp.x,fp.y,380,30,24,tk); if(st.runId!==tk) return;
    for(let di=0;di<doneEls.length;di++){ const p=doneEls[di];
      if(di>=2){ p.style.strokeDashoffset=0; continue; }
      await drawEl(st,p,round.doneDur,tk); if(st.runId!==tk) return; await movePencilTo(st,438,125,260,42,22,tk); if(st.runId!==tk) return; }
    fig.classList.add("filled");
    snd(st,"pop",.7); setTimeout(()=>snd(st,"star",.22),220); setTimeout(()=>snd(st,"pop",.5),700);
    await wait(650); if(st.runId!==tk) return;
    bearCalmTalkSetup(st);
    await talk(st,"bear","Это мяч!",1100,"audio/eto/bearF_ans_ball.mp3"); if(st.runId!==tk) return;
    await talk(st,"olya","Мяч!",700,"audio/eto/olya_ball.mp3"); if(st.runId!==tk) return;
    const bearImg=R(st,"bearImg"), bearWrap=R(st,"bearWrap"), bBear=R(st,"bBear");
    bearImg.src = BEAR_J; bearWrap.classList.add("hop"); setTimeout(()=>bearWrap.classList.remove("hop"),400);
    bBear.textContent = "Молодец! Правильно!"; bBear.classList.add("on");
    hint.textContent = "В игре ты спросишь взрослого так же сам";
    await playVoiceWait(st,"audio/eto/bearF_praise.mp3",2000); if(st.runId!==tk) return;
    await movePencilTo(st,472,335,700,30,34,tk); if(st.runId!==tk) return;
    await wait(300); if(st.runId!==tk) return;
    bBear.classList.remove("on");
    await talk(st,"olya","Теперь ты, малыш!",1100,"audio/eto/olya_now.mp3"); if(st.runId!==tk) return;
    exitOlya(st);
    acts(st,[["Дальше ›","green",()=>next(),"next"]]);
    st.actBtns.next.dataset.ok = "1";
  }

  async function runDraw(st,tk){
    const round = st.picture.round, fig = R(st,"fig"), hint = R(st,"hint");
    st.phase = "wait";
    R(st,"olyaWrap").style.display = "none";
    fig.classList.add("on"); fig.classList.remove("filled"); fig.innerHTML = round.svg;
    resetChars(st);
    acts(st,[["✓ Спросил!","green",null,"asked"]]);
    const askedBtn = st.actBtns.asked; askedBtn.classList.add("dimmed");
    askedBtn.addEventListener("click", async () => {
      if(st.phase!=="wait"&&st.phase!=="cwait") return;
      askedBtn.classList.remove("dimmed");
      await pressBtn(st,askedBtn);
      if(st.onAsked){ const r=st.onAsked; st.onAsked=null; r(); } else st.askedQueued = true;
    });
    hint.textContent = "Смотри: карандаш что-то рисует…";
    fig.querySelectorAll(".ln").forEach(prep);
    const a = fig.querySelector(".init").getPointAtLength(0); setPencil(st,a.x,a.y,24,0); look(st,300);
    for(const p of fig.querySelectorAll(".init")){ await drawEl(st,p,round.initDur,tk); if(st.runId!==tk) return; await movePencilTo(st,438,125,380,42,26,tk); if(st.runId!==tk) return; }
    hint.textContent = "Скажите ребёнку: «[Имя], это что?»";
    askedBtn.classList.remove("dimmed"); askedBtn.classList.add("pulse");
    st.askedQueued = false;
    setTimeout(()=>{ if(st.runId===tk&&st.phase==="wait") hint.classList.add("plaquePulseInf"); },2600);
    await new Promise(res => { st.onAsked = res; if(st.askedQueued) res(); });
    if(st.runId!==tk) return;
    st.phase = "complete";
    hint.classList.remove("plaquePulseInf");
    hint.textContent = "Теперь карандаш дорисует";
    const doneEls = [...fig.querySelectorAll(".donep")];
    const fp = doneEls[0].getPointAtLength(0);
    await movePencilTo(st,fp.x,fp.y,380,30,24,tk); if(st.runId!==tk) return;
    for(let di=0;di<doneEls.length;di++){ const p=doneEls[di];
      if(di>=2){ p.style.strokeDashoffset=0; continue; }
      await drawEl(st,p,round.doneDur,tk); if(st.runId!==tk) return; await movePencilTo(st,438,125,260,42,22,tk); if(st.runId!==tk) return; }
    fig.classList.add("filled");
    snd(st,DRAW_SND[round.name]||"pop",.7);
    setTimeout(()=>snd(st,"star",.22),220);
    if(round.name==="машина") setTimeout(()=>snd(st,"car",.6),650);
    await movePencilTo(st,472,335,650,30,34,tk); if(st.runId!==tk) return;
    bearCalmTalkSetup(st);
    await talk(st,"bear","Это "+round.name+"!",1150,DRAW_ANS[round.name]); if(st.runId!==tk) return;
    hint.textContent = "Пусть он повторит: «"+round.name+"»";
    st.phase = "done";
    acts(st,[["Дальше ›","green",()=>{
      if(st._advanced) return; st._advanced = true;
      praiseNow(st, tk).then(()=>{ if(st.runId===tk) next(); });
    },"next"]]);
    st.actBtns.next.dataset.ok = "1";
  }

  async function runDemoCont(st,tk){
    const round = st.picture.round, hint = R(st,"hint");
    st.phase = "cdemo";
    st.root.classList.add("containers");
    st.root.classList.remove("jarOpen");
    R(st,"giftImg").classList.remove("giftOpen"); R(st,"bagImg").classList.remove("bagOpen");
    showContainer(st,round.type); setItem(st,round); resetChars(st); enterOlya(st,false);
    acts(st,[["✓ Спросил!","green",null,"asked"]]);
    const askedBtn = st.actBtns.asked; askedBtn.classList.add("dimmed");
    hint.textContent = "Смотри, Оля и Мишка играют";
    const cs = R(st,"contStage");
    cs.classList.remove("enter"); void cs.offsetWidth; cs.classList.add("enter");
    await wait(650); if(st.runId!==tk) return;
    await shakeContainer(st,round.type); if(st.runId!==tk) return;
    bearCalmTalkSetup(st);
    await talk(st,"bear","Оля, спроси, что там?",1700,"audio/eto/bearF_prompt_cont.mp3"); if(st.runId!==tk) return;
    R(st,"bearImg").src = BEAR_T;
    hint.textContent = "Образец для взрослого: «[Имя], что там?»";
    pulsePlaque(st); await wait(340); if(st.runId!==tk) return;
    await talk(st,"olya","Мишка, что там?",1300,"audio/eto/olya_ask_cont.mp3"); if(st.runId!==tk) return;
    askedBtn.classList.remove("dimmed");
    await pressBtn(st,askedBtn); if(st.runId!==tk) return;
    await openContainer(st,round); if(st.runId!==tk) return;
    bearCalmTalkSetup(st);
    await talk(st,"bear","Это "+round.itemName+"!",1150,"audio/eto/bearF_ans_duck.mp3"); if(st.runId!==tk) return;
    await talk(st,"olya",round.say,750,"audio/eto/olya_duck.mp3"); if(st.runId!==tk) return;
    const bearImg=R(st,"bearImg"), bearWrap=R(st,"bearWrap"), bBear=R(st,"bBear");
    bearImg.src = BEAR_J; bearWrap.classList.add("hop"); setTimeout(()=>bearWrap.classList.remove("hop"),400);
    bBear.textContent = "Молодец! Правильно!"; bBear.classList.add("on");
    await playVoiceWait(st,"audio/eto/bearF_praise.mp3",2000); if(st.runId!==tk) return;
    await wait(300); if(st.runId!==tk) return;
    bBear.classList.remove("on");
    await talk(st,"olya","Теперь ты, малыш!",1100,"audio/eto/olya_now.mp3"); if(st.runId!==tk) return;
    exitOlya(st);
    acts(st,[["Дальше ›","green",()=>next(),"next"]]);
    st.actBtns.next.dataset.ok = "1";
    st.phase = "cdone";
  }

  async function runCont(st,tk){
    const round = st.picture.round, hint = R(st,"hint");
    st.phase = "cwait";
    st.root.classList.add("containers");
    st.root.classList.remove("jarOpen");
    R(st,"giftImg").classList.remove("giftOpen"); R(st,"bagImg").classList.remove("bagOpen");
    showContainer(st,round.type); setItem(st,round); resetChars(st);
    R(st,"olyaWrap").style.display = "none";
    acts(st,[["✓ Спросил!","green",null,"asked"]]);
    const askedBtn = st.actBtns.asked; askedBtn.classList.add("dimmed");
    askedBtn.addEventListener("click", async () => {
      if(st.phase!=="wait"&&st.phase!=="cwait") return;
      askedBtn.classList.remove("dimmed");
      await pressBtn(st,askedBtn);
      if(st.onAsked){ const r=st.onAsked; st.onAsked=null; r(); } else st.askedQueued = true;
    });
    st.askedQueued = false;
    hint.textContent = "Что-то шумит…";
    const cs = R(st,"contStage");
    cs.classList.remove("enter"); void cs.offsetWidth; cs.classList.add("enter");
    await wait(650); if(st.runId!==tk) return;
    await shakeContainer(st,round.type); if(st.runId!==tk) return;
    hint.textContent = "Скажите ребёнку: «[Имя], что там?»";
    askedBtn.classList.remove("dimmed"); askedBtn.classList.add("pulse");
    setTimeout(()=>{ if(st.runId===tk&&st.phase==="cwait") hint.classList.add("plaquePulseInf"); },2600);
    await new Promise(res => { st.onAsked = res; if(st.askedQueued) res(); });
    if(st.runId!==tk) return;
    await openContainer(st,round); if(st.runId!==tk) return;
    bearCalmTalkSetup(st);
    await talk(st,"bear","Это "+round.itemName+"!",1150,CONT_ANS[round.itemName]); if(st.runId!==tk) return;
    hint.textContent = "Пусть он повторит: «"+round.itemName+"»";
    st.phase = "cdone";
    acts(st,[["Дальше ›","green",()=>{
      if(st._advanced) return; st._advanced = true;
      praiseNow(st, tk).then(()=>{ if(st.runId===tk) next(); });
    },"next"]]);
    st.actBtns.next.dataset.ok = "1";
  }

  function draw(st){
    stopState(st);
    const tk = ++st.runId;
    st.startedLocked = !audioUnlocked;
    st.root.replaceChildren();
    st.root.className = "ng eto-root";
    const scene = document.createElement("div");
    scene.style.cssText = "position:absolute;inset:0";
    scene.innerHTML = sceneHTML();
    st.root.appendChild(scene);
    // сцену позиционируем относительно корня через обёртку на весь кадр
    scene.querySelectorAll(".bg,.wallGlow,.char,.paper,.contStage,.poufImg,.hint,.bubble,.praiseFx,.ng-act").forEach(()=>{});
    st.phase = "";
    const kind = st.picture.etoKind;
    if(kind==="demoDraw") runDemoDraw(st,tk);
    else if(kind==="draw") runDraw(st,tk);
    else if(kind==="demoCont") runDemoCont(st,tk);
    else runCont(st,tk);
    // тестовый переход к нужной картинке: ?etoPic=N (номер внутри группы, 0-based)
    if(!st._testJumped){
      st._testJumped = true;
      const ep = new URLSearchParams(location.search).get("etoPic");
      if(ep!==null) setTimeout(()=>{
        const modal = document.getElementById("modal"); if(modal) modal.style.display = "none";
        const n = +ep || 0;
        if(n>0){ const idx = PICS.findIndex(p=>p.t===tag); if(idx>=0 && typeof go==="function") go(idx+n); }
      },400);
    }
  }

  engine.make = (slide,picture) => {
    if(picture.t!==tag) return previous.make(slide,picture);
    const root = document.createElement("div"); root.className = "ng eto-root";
    slide.append(root);
    states.set(picture,{root,picture,runId:0,timers:[],players:new Set(),mouthIv:null,pencilAu:null,phase:"",actBtns:{},askedQueued:false,onAsked:null,_advanced:false});
  };
  engine.render = () => {
    const state = active();
    if(!state) return previous.render();
    draw(state);
  };
  engine.side = () => {
    const state = active(); if(!state) return previous.side();
    const panel = document.getElementById("side");
    panel.replaceChildren();
    const kind = state.picture.etoKind;
    const tip = kind==="demoDraw" ? "Сначала Оля показывает, потом играет ребёнок." :
                kind==="demoCont" ? "Пример с мешком: Оля спрашивает, Мишка отвечает, Оля повторяет и уходит." :
                kind==="cont" ? "Ребёнок должен сам спросить: «[Имя], что там?» Нажимайте «Спросил!» после его вопроса, жеста или звука." :
                "Ребёнок должен сам спросить: «[Имя], это что?» Нажимайте «Спросил!» после его вопроса, жеста или звука.";
    for(const [heading,body] of [["Отрабатываем",SET.aim],["Что говорить",state.picture.info.say],["Вопросы",state.picture.info.q],["Подсказка",tip]]){
      const h=document.createElement("h3"),p=document.createElement("p");
      h.textContent=heading;
      if(Array.isArray(body)){ const ol=document.createElement("ol"); body.forEach(t=>{ const li=document.createElement("li"); li.textContent=t; ol.appendChild(li); }); panel.append(h,ol); }
      else { p.textContent=body; panel.append(h,p); }
    }
    panel.scrollTop = 0;
  };
  engine.stop = () => { stop(); previous.stop(); };
  engine.order = picture => picture.t===tag ? [0] : previous.order(picture);
  engine.pos = picture => picture.t===tag ? picture.pos : previous.pos(picture);

  // кнопка «Спросил!» из acts: перехват клика в acts() задан через action=null — повесим делегирование на корне
  document.addEventListener("click",e=>{
    const btn = e.target.closest && e.target.closest(".ng-btn");
    if(!btn) return;
    // клик по кнопкам внутри нашей сцены обрабатывается их собственными слушателями acts(); здесь только звук нажатия для ng-act вне acts
  });
})();
