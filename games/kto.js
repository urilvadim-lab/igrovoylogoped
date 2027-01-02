/* «Кто это? Что это?» — живое уходит на луг, неживое на полку. Данные в set_kto.js.
   Порядок раундов перемешивается каждый запуск; отвеченные объекты остаются дома на сцене. */
(() => {
  "use strict";
  const SET = window.KTO_SET, engine = window.NG;
  const group = 21 + engine.groups.length;
  const tag = "kto";
  const previous = {make:engine.make, render:engine.render, side:engine.side, stop:engine.stop, order:engine.order, pos:engine.pos};
  const states = new Map();
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* движок запускает первую картинку при загрузке страницы — до первого жеста браузер блокирует звук,
     но звук не гейтим: каждая фраза пробуется в момент речи, и после первого жеста они звучат сами.
     Сцену НЕ перезапускаем по жесту: иначе первый клик в конце обучения сносил демо в начало и терял клик по «Дальше». */
  const SND = {pop:"audio/ui/pop.mp3", ok:"audio/ui/ok.mp3", bad:"audio/ui/bad.mp3", star:"audio/ui/star.mp3",
    drop:"audio/ui/drop.mp3", slide:"audio/ui/slide.mp3", jump:"audio/ui/jump.mp3", car:"audio/ui/rb_drive.mp3",
    bigwin:"audio/ui/bigwin.mp3", cat:"audio/cat.mp3", dog:"audio/dog.mp3", duck:"audio/duck.mp3", horse:"audio/horse.mp3"};
  const BOY_C = "assets/adjkids/adj_misha.webp", BOY_O = "assets/adjkids/adj_misha_open.webp";
  const BEAR_C = "assets/lib/bear_calm.webp", BEAR_O = "assets/lib/bear_open.webp", BEAR_J = "assets/lib/bear_joy.webp";
  const CAT_C = "assets/kto2/cat_calm.webp", CAT_O = "assets/kto2/cat_open.webp";
  const CAT_IMG = SET.demoCat.img, BALL_IMG = SET.demoBall.img;
  const BEAR_POS = {x:88, y:97}, BOY_POS = {x:8, y:98};
  const CAT0 = {x:50, y:88, w:13.5}, CAT1 = {x:72, y:56.5, w:5.4};
  const BALL_CTR = {x:50, y:90, w:16}, BALL_HOME = {x:18.5, y:82, w:9.5};
  const ROT_ARRIVE = -170, ROT_HOME = -320;
window.lessonWarmups.set(group,()=>{
  const first=[BOY_C,BOY_O,BEAR_C,BEAR_O,BEAR_J,CAT_IMG,BALL_IMG].map(u => { const i = new Image(); i.src = u; return i; });
  SET.rounds.forEach(r => { const i = new Image(); i.src = r.img; });
  return first;
});
  const isMuted = () => { try { return typeof muted !== "undefined" && muted; } catch(e){ return false; } };
  function snd(st, key, vol){
    if (!key || isMuted()) return;
    try { const a = new Audio(SND[key] || key); a.volume = vol == null ? .7 : vol; a.play().catch(()=>{}); st.players.add(a); a.onended = () => st.players.delete(a); } catch(e){}
  }
  const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
  const lerp = (a,b,p) => a + (b-a)*p;
  const easeIO = p => p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p+2,3)/2;

  /* порядок раундов — случайный каждый запуск */
  const playOrder = SET.rounds.map((_,i) => i);
  for (let i = playOrder.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); const t = playOrder[i]; playOrder[i] = playOrder[j]; playOrder[j] = t; }

  engine.groups.push({name:SET.name});
  engine.titles.push(SET.title);
  engine.aims.push(SET.aim);
  engine.plans.push([["Пример","Кошка уходит на луг, мяч — на полку"],["Луг и полка","10 раундов в случайном порядке"],["Дома с котёнком","Семья и рыбка — живые, вещи по местам"],["Океан с Мишкой","Подводные жители плывут домой, снаряжение — в сундук"],["Сад с котёнком","Насекомые и цветы живые, инструменты — на столе"]]);
  const ASK_HTML = "Это <span class='pr'>кто</span> или <span class='pr'>что</span>?";
  const pics = [];
  const CHAPTERS = SET.chapters && SET.chapters.length ? SET.chapters : [];
  const shuffleIdx = n => { const a = Array.from({length:n}, (_,i)=>i); for (let i=n-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; };
  const chapterOf = p => p.chapter || null;
  pics.push({ktoKind:"demo", title:"Пример", level:"Пример", pos:"Пример", number:1, total:0,
    info:{skill:SET.aim, say:"Сначала Миша с Мишкой показывают всю игру на двух картинках.", q:["Мишка спрашивает: «Это кто или что?»","Миша отвечает целой фразой, Мишка хвалит и нажимает кнопку стороны.","Кошка уходит на луг, мяч — на полку. Дальше играет ребёнок сам."]}});
  playOrder.forEach((ri, posIdx) => {
    const r = SET.rounds[ri];
    pics.push({ktoKind:"round", title:r.name, level:"Раунд "+(posIdx+1), pos:"Раунд "+(posIdx+1)+" · "+r.name, round:r, roundIdx:ri, roundPos:posIdx, chapterOrder:playOrder, chapterRounds:SET.rounds, chapter:null, number:0, total:0,
      info:{skill:SET.aim, say:"Мишка спрашивает нейтрально: «Это кто или что?» — категорию не подсказывайте.", q:["Подождите, пусть ребёнок сам скажет «кто/что + название + живой/не живой».","Трудно — дайте образец сами и повторите раунд.","Правильно назвал — нажмите кнопку его стороны прямо на кадре."]}});
  });
  CHAPTERS.forEach(ch => {
    pics.push({ktoKind:"chapter", thumb:"assets/kto2/thumb_"+ch.id+".webp", title:ch.name, level:ch.name, pos:ch.name, chapter:ch, number:0, total:0,
      info:{skill:SET.aim, say:"Новая глава: ведёт "+(ch.host==="cat"?"котёнок":"Мишка")+".", q:["Послушайте вводную реплику ведущего.","Дальше — раунды этой главы."]}});
    const ord = shuffleIdx(ch.rounds.length);
    ord.forEach((ri, posIdx) => {
      const r = ch.rounds[ri];
      pics.push({ktoKind:"round", title:r.name, level:ch.name+" · "+(posIdx+1), pos:ch.name+" · "+(posIdx+1)+"/"+ch.rounds.length+" · "+r.name, round:r, roundIdx:ri, roundPos:posIdx, chapterOrder:ord, chapterRounds:ch.rounds, chapter:ch, number:0, total:0,
        info:{skill:SET.aim, say:"Ведущий спрашивает нейтрально: «Это кто или что?» — категорию не подсказывайте.", q:["Подождите, пусть ребёнок сам скажет «кто/что + название + живой/не живой».","Трудно — дайте образец сами и повторите раунд.","Правильно назвал — нажмите кнопку его стороны прямо на кадре."]}});
    });
  });
  const TOTAL = pics.length;
  pics.forEach((p, i) => { p.number = i + 1; p.total = TOTAL; });
  pics.forEach(p => engine.pics.push(Object.assign({kind:"ng", t:tag, g:group, wide:true, alpha:true, thumb:SET.background, steps:[{}]}, p)));

  const active = () => states.get(PICS[cur]);
  const R = (st,name) => st.root.querySelector('[data-r="'+name+'"]');

  function stopState(st){
    if(!st) return;
    st.runId++;
    st.timers.forEach(clearTimeout); st.timers = [];
    if(st.mouthIv){ clearInterval(st.mouthIv); st.mouthIv = null; }
    st.players.forEach(a => { try{ a.pause(); }catch(e){} }); st.players.clear();
  }
  const stop = () => { states.forEach(stopState); };

  /* Автозвук без жеста браузер запрещает: демо стартует при загрузке страницы,
     и первые фразы (вопрос Мишки, ответ Миши) играли молча. Ждём первого касания
     взрослого (или 6 секунд — тогда дальше как раньше, без звука до касания). */
  let audioGestured = false;
  addEventListener("pointerdown", () => { audioGestured = true; }, { passive: true });
  async function waitGesture(st, tk, ms) {
    if (audioGestured) return;
    setSay(st, "Нажмите на экран — пример будет со звуком");
    await new Promise(res => {
      const t0 = setTimeout(() => { cleanup(); res(); }, ms || 6000);
      const on = () => { cleanup(); res(); };
      function cleanup(){ clearTimeout(t0); removeEventListener("pointerdown", on); }
      addEventListener("pointerdown", on, { once: true });
    });
    if (st.runId === tk) setSay(st, "");
  }

  /* ---------- звук речи с ожиданием конца ---------- */
  function playAudioWait(st, file, minDur){
    return new Promise(res => {
      if (isMuted()) { setTimeout(res, minDur); return; }
      let done = false;
      const finish = () => { if(!done){ done = true; res(); } };
      try {
        const au = new Audio(file); au.volume = .95;
        st.players.add(au); au.onended = () => { st.players.delete(au); finish(); };
        au.addEventListener("loadedmetadata", () => { setTimeout(finish, (au.duration*1000||minDur) + 250); }, {once:true});
        au.play().catch(()=> setTimeout(finish, minDur));
        setTimeout(finish, Math.max(minDur, 6000));
      } catch(e){ setTimeout(finish, minDur); }
    });
  }
  const DIVE_C="assets/kto2/diver_calm.webp", DIVE_O="assets/kto2/diver_open.webp";
  function setDiver(st,ch){
    const wrap=R(st,"bearWrap"),img=R(st,"bearImg");
    st.diving=ch?.id==="ocean";
    wrap.style.left=st.diving?"86%":"88%";
    wrap.style.width=st.diving?"18.2%":"23.7%";
    img.src=st.diving?DIVE_C:BEAR_C;
    if(st.diving){
      const stream=document.createElement("div");
      stream.className="diver-air";stream.setAttribute("aria-hidden","true");
      for(const [size,delay,drift] of [[1.1,0,2],[1.65,0.42,3.8],[.72,.8,1.3],[1.25,1.85,4.6],[.85,2.1,2.7],[1.45,3.1,3.4]]){
        const bubble=document.createElement("i");
        bubble.style.cssText="width:"+size+"cqw;--drift:"+drift+"cqw;animation-delay:"+(delay-4.2)+"s";
        stream.append(bubble);
      }
      wrap.append(stream);
    }
    if(st.diving && !st.diverVoice){st.diverVoice=new Image();st.diverVoice.src=DIVE_O;}
  }
  function mouthFlap(st, who){
    const img = R(st, who==="boy" ? "boyImg" : who==="cat" ? "catHostImg" : "bearImg");
    const openSrc = who==="boy" ? BOY_O : who==="cat" ? CAT_O : st.diving ? DIVE_O : BEAR_O, closedSrc = who==="boy" ? BOY_C : who==="cat" ? CAT_C : st.diving ? DIVE_C : BEAR_C;
    if(st.mouthIv) clearInterval(st.mouthIv);
    img.src = openSrc;
    st.mouthIv = setInterval(() => { img.src = (img.src.indexOf(openSrc.split("/").pop()) >= 0) ? closedSrc : openSrc; }, 175);
  }
  function mouthStop(st, who){
    if(st.mouthIv){ clearInterval(st.mouthIv); st.mouthIv = null; }
    R(st, who==="boy" ? "boyImg" : who==="cat" ? "catHostImg" : "bearImg").src = who==="boy" ? BOY_C : who==="cat" ? CAT_C : st.diving ? DIVE_C : BEAR_C;
  }
  function setSay(st, html){
    const say = R(st,"say");
    /* Пузырь следует за говорящим: мальчик слева, остальные справа (у котёнка реплика больше не висит по центру). */
    try { say.style.left = st._speaker === "boy" ? "20%" : "64%"; } catch(e){}
    say.style.visibility = html ? "visible" : "hidden";
    if(!html) return;
    say.innerHTML = html;
    say.style.transform = "translateX(-50%) scale(1)";
    say.style.opacity = "1";
  }
  async function talk(st, tk, who, html, file, minDur){
    st._speaker = who;
    setSay(st, html);
    setSpeakers(st, who==="boy", who==="bear", who==="cat");
    /* Без файла — реплика только текстом (пузырь), без звука и без хлопанья рта:
       клоны голосов убраны, звучат только оригинальные голоса сайта (Мишка). */
    if (!file) { await new Promise(res => setTimeout(res, minDur || 1500)); if (st.runId !== tk) return; setSpeakers(st, false, false, false); return; }
    if (!isMuted()) mouthFlap(st, who);
    await playAudioWait(st, "audio/kto/"+file, minDur);
    if (st.runId !== tk) return;
    mouthStop(st, who);
    if (who==="boy") R(st,"boyWrap").style.transform = "translate(-50%,-100%)";
    setSpeakers(st, false, false);
  }
  function setSpeakers(st, boyOn, bearOn, catOn){
    R(st,"boyHalo").style.opacity = boyOn ? "1" : "0";
    R(st,"bearHalo").style.opacity = bearOn ? "1" : "0";
    const ch = R(st,"catHalo"); if (ch) ch.style.opacity = catOn ? "1" : "0";
  }
  function setBtn(st, name, opts){
    const el = R(st,name); if(!el) return;
    const o = opts || {};
    el.classList.toggle("pulse", !!o.pulse && !o.pressed);
    el.classList.toggle("pressed", !!o.pressed);
    el.classList.toggle("shake", !!o.shake);
  }
  function animate(st, tk, durMs, fn){
    return new Promise(res => {
      const t0 = performance.now();
      (function step(t){
        if (st.runId !== tk) { res(false); return; }
        const k = clamp((t - t0)/durMs, 0, 1);
        fn(k, (t - t0)/1000);
        if (k < 1) requestAnimationFrame(step); else res(true);
      })(t0);
    });
  }
  function triggerPraiseFX(st){
    snd(st, "bigwin", .6);
    const fx = document.createElement("div"); fx.className = "burst";
    const cols = ["#ff6b6b","#ffd23f","#4ecdc4","#5aa9ff","#b784f7","#7ed957","#ff9ff3"];
    for (let i = 0; i < 46; i++) {
      const c = document.createElement("i"); c.className = "cf";
      const a = Math.random()*Math.PI*2, r = 120 + Math.random()*340;
      c.style.cssText = "background:"+cols[i%cols.length]+";--dx:"+(Math.cos(a)*r)+"px;--dy:"+(Math.sin(a)*r*.8-60)+"px;--r:"+((Math.random()-.5)*900)+"deg;animation-delay:"+(Math.random()*.12)+"s"+(i%3?"":";border-radius:50%");
      fx.appendChild(c);
    }
    const s = document.createElement("div"); s.className = "bigstar"; fx.appendChild(s);
    st.root.appendChild(fx);
    setTimeout(() => fx.remove(), 1900);
  }
  function praiseFXLater(st, tk, delayMs){
    const t = setTimeout(() => { if (st.runId === tk) triggerPraiseFX(st); }, delayMs);
    st.timers.push(t);
  }
  function bearJoyBounce(st, tk, durMs){
    const wrap = R(st,"bearWrap"), img = R(st,"bearImg");
    img.src = st.diving ? DIVE_O : BEAR_J;
    return animate(st, tk, durMs, (k, age) => {
      const bounce = Math.abs(Math.sin(age*7))*3.5*(1 - Math.min(1, age/1.4));
      const sq = 1 - 0.06*Math.sin(age*14)*(1 - Math.min(1, age/1.4));
      wrap.style.top = (BEAR_POS.y - bounce) + "%";
      img.style.transform = st.diving ? "" : "scale(1,"+sq+")";
    }).then(() => {
      if (st.runId === tk) { wrap.style.top = BEAR_POS.y + "%"; img.style.transform = ""; }
    });
  }
  function bearCalm(st){
    const wrap = R(st,"bearWrap"), img = R(st,"bearImg");
    wrap.style.top = BEAR_POS.y + "%"; img.style.transform = ""; img.src = st.diving ? DIVE_C : BEAR_C;
  }

  /* ---------- отрисовки объектов (координаты пилота, % кадра) ---------- */
  function drawCatDemo(st, cp, phase, settleAge){
    const wrap = R(st,"objWrap"), img = R(st,"objImg"), sh = R(st,"objShadow");
    const cx = lerp(CAT0.x, CAT1.x, cp), cy = lerp(CAT0.y, CAT1.y, cp);
    let jump = 0, sx = 1, sy = 1;
    if (phase != null && phase < 1) {
      const ph = phase*5, frac = ph - Math.floor(ph);
      jump = Math.sin(Math.PI*frac);
      sy = 0.87 + 0.16*jump; sx = 1.10 - 0.13*jump;
    } else if (settleAge != null && settleAge < 0.35) {
      const lt = settleAge/0.35; sy = 1 - 0.11*Math.sin(lt*Math.PI); sx = 1 + 0.09*Math.sin(lt*Math.PI);
    }
    const jumpH = lerp(6.0, 4.2, cp)*jump;
    wrap.style.left = cx+"%"; wrap.style.top = (cy - jumpH)+"%"; wrap.style.width = lerp(CAT0.w, CAT1.w, cp)+"%";
    img.src = CAT_IMG;
    img.style.transform = "scale("+sx+","+sy+")"; img.style.transformOrigin = "50% 100%";
    const w = lerp(CAT0.w, CAT1.w, cp)*(1.15 - 0.42*jump);
    sh.style.left = cx+"%"; sh.style.top = cy+"%"; sh.style.width = w+"%"; sh.style.height = (w*0.38)+"%"; sh.style.opacity = 1 - 0.5*jump;
  }
  function drawBallAt(st, x, gy, w, rot){
    const wrap = R(st,"ballWrap"), img = R(st,"ballImg"), sh = R(st,"ballShadow");
    wrap.style.left = x+"%"; wrap.style.top = gy+"%"; wrap.style.width = w+"%";
    img.style.transform = "rotate("+rot+"deg)";
    sh.style.left = x+"%"; sh.style.top = gy+"%"; sh.style.width = (w*0.95)+"%"; sh.style.height = (w*0.28)+"%"; sh.style.opacity = "0.95";
  }
  function drawBallLot(st, a, b, p, rot0, rot1, settleAge){
    let rot = lerp(rot0, rot1, p);
    if (settleAge != null && settleAge < 0.8) rot += Math.sin(settleAge*10)*3*Math.exp(-settleAge*3.2);
    drawBallAt(st, lerp(a.x,b.x,p), lerp(a.y,b.y,p), lerp(a.w,b.w,p), rot);
  }
  function drawObjCenter(st, r, ep){
    const wrap = R(st,"objWrap"), img = R(st,"objImg"), sh = R(st,"objShadow");
    const drop = (1-ep)*(1-ep)*9;
    const sc = 0.45 + 0.55*ep;
    const sq = ep > 0.78 ? Math.sin((ep-0.78)/0.22*Math.PI) : 0;
    wrap.style.left = "50%"; wrap.style.top = (r.cy - drop)+"%"; wrap.style.width = (r.cw*(0.72 + 0.28*ep))+"%";
    img.src = r.img;
    img.style.transform = "scale("+(sc*(1+0.08*sq))+","+(sc*(1-0.1*sq))+")";
    img.style.transformOrigin = "50% 100%";
    sh.style.left = "50%"; sh.style.top = r.cy+"%"; sh.style.width = (r.cw*0.95*ep)+"%"; sh.style.height = (r.cw*0.3)+"%"; sh.style.opacity = ep;
  }
  function drawObjMove(st, r, raw, settleAge){
    const wrap = R(st,"objWrap"), img = R(st,"objImg"), sh = R(st,"objShadow");
    const p = easeIO(raw);
    const cx = lerp(50, r.hx, p), cy = lerp(r.cy, r.hy, p), w = lerp(r.cw, r.hw, p);
    let jump = 0, sx = 1, sy = 1, rot = 0;
    if (r.move==="hop" || r.move==="hopbig" || r.move==="fly") {
      const hops = r.move==="hopbig" ? 4 : 5, ph = raw*hops, frac = ph - Math.floor(ph);
      jump = Math.sin(Math.PI*frac);
      sy = 0.87 + 0.16*jump; sx = 1.10 - 0.13*jump;
      if (r.move==="fly") rot = Math.sin(Math.PI*frac*2)*6;
    } else if (r.move==="glide") {
      jump = Math.abs(Math.sin(raw*Math.PI*6))*0.18; rot = Math.sin(raw*Math.PI*6)*3;
    } else if (r.move==="rollsmall") {
      rot = -Math.sin(p*Math.PI)*45; jump = Math.abs(Math.sin(raw*Math.PI*5))*0.12;
    }
    if (raw >= 1 && settleAge != null && settleAge < 0.35) {
      const lt = settleAge/0.35; sy = 1 - 0.11*Math.sin(lt*Math.PI); sx = 1 + 0.09*Math.sin(lt*Math.PI);
    }
    if(raw>=1 && settleAge!=null && settleAge>=.35){sx=sy=1;rot=0;}
    const jumpH = (r.move==="fly" ? 7.5 : r.move==="hopbig" ? 8.5 : r.move==="hop" ? 5.5 : 1)*jump*(1 - p*0.25);
    wrap.style.left = cx+"%"; wrap.style.top = (cy - jumpH)+"%"; wrap.style.width = w+"%";
    img.src = r.img;
    img.style.transform = "rotate("+rot+"deg) scale("+sx+","+sy+")";
    img.style.transformOrigin = (r.move==="rollsmall") ? "50% 50%" : "50% 100%";
    const sw = w*(1.15 - 0.42*jump);
    sh.style.left = cx+"%"; sh.style.top = cy+"%"; sh.style.width = sw+"%"; sh.style.height = (sw*0.38)+"%"; sh.style.opacity = 1 - 0.5*jump;
  }
  function spawnAcc(st, r, hx, hy, hw, pond){
    const d = document.createElement("div"); d.className = "spr";
    d.style.left = hx+"%"; d.style.top = hy+"%"; d.style.width = hw+"%"; d.style.zIndex = Math.round(hy*10);
    d.dataset.item=r.key||r.name;
    if(!["fish2","turtle","octopus","butterfly","bee"].includes(r.key))d.classList.add("grounded");
    const im = document.createElement("img"); im.src = r.img; im.alt = r.name || "";
    d.appendChild(im);
    R(st,"accBox").appendChild(d);
  }
  function spawnDemoAcc(st){
    spawnAcc(st, SET.demoCat, SET.demoCat.homeX, SET.demoCat.homeY, SET.demoCat.hw, false);
    spawnAcc(st, SET.demoBall, SET.demoBall.hx, SET.demoBall.hy, SET.demoBall.hw, false);
  }

  /* ---------- панель вопросов ---------- */
  function sideTemplate(st){
    if (st.sideHTML) return st.sideHTML;
    const p = st.picture;
    if (p.ktoKind === "demo") return sideDemoHTML("show");
    if (p.ktoKind === "chapter" || !p.round) return '<h3>Новая глава</h3><p class="kskill">' + SET.aim + '</p><p class="kask">Послушайте вводную реплику ведущего и нажмите «Дальше».</p>';
    return sideWaitHTML(p.round);
  }
  function updateSide(st, html){
    st.sideHTML = html;
    const act = active();
    if (act === st) { const panel = document.getElementById("side"); if (panel) panel.innerHTML = html; }
  }
  function sideDemoHTML(phase){
    if (phase === "show")
      return '<h3>Отрабатываем</h3><p class="kskill">Понимание слов «кто» (живые) и «что» (неживые) и ответ целой фразой.</p><p class="kask">Мишка спрашивает «Это кто или что?», Миша отвечает…</p><div class="kq"><b>1</b><span>«Это кто! Это кошка. Она живая.»</span></div><div class="kq"><b>2</b><span>«Это что! Это мяч. Он не живой.»</span></div><div class="ktip"><b>Что говорить взрослому</b>Сначала Мишка хвалит («Правильно. Молодец!»), потом вы нажимаете кнопку стороны — и объект уходит в свой дом.</div>';
    if (phase === "afterCat")
      return '<h3>Отрабатываем</h3><p class="kskill">Ответ получен — дополнительные вопросы специалиста.</p><p class="kask">Кто это? Что он делает? Как говорит?</p><div class="kq"><b>1</b><span>Кто это? — Это кошка.</span></div><div class="kq"><b>2</b><span>Что делает? — Сидит, мурлычет. Как говорит? — Мяу.</span></div><div class="ktip"><b>Подсказка</b>Похвалите ребёнка кнопкой «⭐ Молодец!» в навигации.</div>';
    return '<h3>Отрабатываем</h3><p class="kskill">Ответ получен — дополнительные вопросы специалиста.</p><p class="kask">Что это? Какой он?</p><div class="kq"><b>1</b><span>Что это? — Это мяч.</span></div><div class="kq"><b>2</b><span>Какой он? — Круглый, резиновый, полосатый.</span></div><div class="ktip"><b>Подсказка</b>Похвалите ребёнка кнопкой «⭐ Молодец!» в навигации.</div>';
  }
  function sideWaitHTML(r){
    if (!r) return "";
    const ans = r.extraAns || (r.kind === "who" ? r.extraAns : (SET.whatAns[r.name] || ("Это "+r.name+". Неживое.")));
    return '<h3>Отрабатываем</h3><p class="kskill">Ребёнок отвечает сам — категорию не подсказываем. Всего 10 раундов, порядок каждый раз разный.</p><p class="kask">Спросите нейтрально: «Это кто или что?»</p><div class="kq"><b>1</b><span>Подождите, пусть ребёнок сам скажет «кто/что + название».</span></div><div class="kq"><b>2</b><span>Если трудно — дайте образец сами: «'+ans+'»</span></div><div class="ktip"><b>Что говорить</b>Правильно назвал — нажмите кнопку его стороны прямо на кадре (слева «Это что!», справа «Это кто!»). Ошибся — не поправляйте резко, похвалите за попытку («⭐ Молодец!») и дайте образец ещё раз.</div>';
  }
  function sideAfterHTML(r){
    const ask = r.kind === "who" ? r.extraAsk : "Что это? Какой он?";
    const ans = r.extraAns || (SET.whatAns[r.name] || ("Это "+r.name+"."));
    return '<h3>Отрабатываем</h3><p class="kskill">Ответ получен — дополнительные вопросы специалиста.</p><p class="kask">'+ask+'</p><div class="kq"><b>1</b><span>'+ans+'</span></div><div class="kq"><b>2</b><span>'+(r.kind==="who" ? "Кто это? Что он делает?" : "Что это? Какой он?")+'</span></div><div class="ktip"><b>Подсказка</b>Похвалите ребёнка кнопкой «⭐ Молодец!» в навигации.</div>';
  }

  function acts(st, list){
    const box = R(st,"acts"); box.replaceChildren();
    st.actBtns = {};
    list.forEach(([label,kind,action,ref]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ng-btn " + (kind || "soft"); b.textContent = label;
      if (ref) st.actBtns[ref] = b;
      b.addEventListener("click", e => { e.stopPropagation(); action && action(); });
      box.appendChild(b);
    });
  }

  function sceneHTML(bg){
    return ''+
    '<img class="bg" src="'+(bg||SET.background)+'" alt="">'+
    '<div class="fx cloud" style="left:6%;top:5.5%"></div>'+
    '<div class="fx cloud c2" style="left:47%;top:12%"></div>'+
    '<div class="fx rays" style="left:72%;top:-6%"></div>'+
    '<div class="fx sunGlow" style="left:90%;top:-5%"></div>'+
    '<div class="fx ripple" style="left:91%;top:67%"></div>'+
    '<div class="fx ripple r2" style="left:96%;top:62%"></div>'+
    '<div class="centerGlow" data-r="glow"></div>'+
    '<div class="zone zoneWhat">📦 Неживое</div>'+
    '<div class="zone zoneWho">🐾 Живое</div>'+
    '<div class="halo" data-r="boyHalo" style="left:8%;top:70%;width:17%;height:58%"></div>'+
    '<div class="halo" data-r="bearHalo" style="left:88%;top:74%;width:30%;height:50%"></div>'+
    '<div class="halo" data-r="catHalo" style="left:88%;top:74%;width:30%;height:50%"></div>'+
    '<div class="shadow" data-r="boyShadow" style="left:8%;top:98.5%;width:12%;height:2.8%"></div>'+
    '<div class="shadow" style="left:88%;top:97.5%;width:24%;height:3.2%"></div>'+
    '<div class="shadow" data-r="objShadow"></div>'+
    '<div class="shadow" data-r="ballShadow"></div>'+
    '<div data-r="accBox"></div>'+
    '<div class="spr" data-r="boyWrap" style="left:8%;top:98%;width:11.4%;z-index:5"><img data-r="boyImg" class="boyBreath" src="'+BOY_C+'" alt="Миша"></div>'+
    '<div class="spr" data-r="objWrap" style="left:50%;top:88%;width:13.5%;z-index:5"><img data-r="objImg" src="'+CAT_IMG+'" alt=""></div>'+
    '<div class="spr" data-r="ballWrap" style="left:64%;top:92%;width:11%;z-index:6;display:none"><img data-r="ballImg" src="'+BALL_IMG+'" alt="Мяч"></div>'+
    '<div class="spr" data-r="bearWrap" style="left:88%;top:97%;width:23.7%;z-index:7"><img data-r="bearImg" src="'+BEAR_C+'" alt="Мишка"></div>'+
    '<div class="shadow" data-r="catShadow" style="left:88%;top:97.5%;width:19%;height:3%"></div>'+
    '<div class="spr" data-r="catHostWrap" style="left:88%;top:97%;width:22%;z-index:7;display:none"><img data-r="catHostImg" src="'+CAT_C+'" alt="Котёнок"></div>'+
    '<div class="say" data-r="say"></div>'+
    '<button type="button" class="ng-btn soft sidebtn left dimmed" data-r="btnWhat">📦 Это что!</button>'+
    '<button type="button" class="ng-btn green sidebtn right dimmed" data-r="btnWho">🐾 Это кто!</button>'+
    '<div class="acts" data-r="acts"></div>';
  }

  function clearAcc(st){ const b = R(st,"accBox"); if (b) b.replaceChildren(); }
  function finishDemoInstant(st){
    R(st,"boyWrap").style.display = "none";
    R(st,"boyShadow").style.display = "none";
    R(st,"ballWrap").style.display = "block";
    drawCatDemo(st, 1, null, null);
    drawBallAt(st, BALL_HOME.x, BALL_HOME.y, BALL_HOME.w, ROT_HOME);
    bearCalm(st);
    setSay(st, "");
    setSpeakers(st, false, false);
    R(st,"glow").style.opacity = "0";
    R(st,"btnWho").classList.remove("dimmed","pulse","pressed");
    R(st,"btnWhat").classList.remove("dimmed","pulse","pressed");
    updateSide(st, sideDemoHTML("afterBall"));
    acts(st, [["Дальше ›","green",() => next(),"next"]]);
    st.actBtns.next.dataset.ok = "1";
  }

  async function runDemo(st, tk){
    st.phase = "demo";
    R(st,"boyWrap").style.display = "block";
    R(st,"ballWrap").style.display = "none";
    drawCatDemo(st, 0, null, null);
    bearCalm(st);
    setSay(st, "");
    R(st,"glow").style.opacity = "1";
    updateSide(st, sideDemoHTML("show"));
    acts(st, [["Пропустить пример","soft",() => {
      if (st.runId !== tk) return;
      stopState(st);
      finishDemoInstant(st);
    },"skip"]]);

    await waitGesture(st, tk, 6000);
    if (st.runId !== tk) return;
    /* кошка: вопрос → ответ Миши → похвала → нажатие → уход на луг */
    await talk(st, tk, "bear", ASK_HTML, "bear_ask.mp3", 2200);
    if (st.runId !== tk) return;
    await wait(700); if (st.runId !== tk) return;
    setBtn(st,"btnWho",{pulse:true});
    R(st,"boyWrap").style.transform = "translate(-50%,-100%) scale(1.09)";
    R(st,"boyHalo").style.opacity = "1";
    await talk(st, tk, "boy", "Это <span class='pr'>кто</span>! <em>Это кошка. Она живая.</em>", "boy_cat.mp3", 2000);
    if (st.runId !== tk) return;
    setBtn(st,"btnWho",{});
    await wait(800); if (st.runId !== tk) return;
    praiseFXLater(st, tk, 1400);
    await talk(st, tk, "bear", "Правильно. <em>Молодец!</em>", "bear_praise_demo.mp3", 1800);
    if (st.runId !== tk) return;
    updateSide(st, sideDemoHTML("afterCat"));
    setBtn(st,"btnWho",{pressed:true});
    snd(st, "pop", .6);
    await wait(500); if (st.runId !== tk) return;
    setBtn(st,"btnWho",{}) ;
    await animate(st, tk, 3600, (k) => drawCatDemo(st, easeIO(k), k, null));
    if (st.runId !== tk) return;
    await animate(st, tk, 350, (k) => drawCatDemo(st, 1, null, k*0.9));
    if (st.runId !== tk) return;
    setSay(st, "");
    updateSide(st, sideDemoHTML("show"));

    /* мяч: закатывается во время вопроса → ответ → похвала → нажатие → уходит на полку */
    R(st,"ballWrap").style.display = "block";
    drawBallAt(st, 108, 92, 11, 0);
    const rollIn = animate(st, tk, 1600, k => drawBallLot(st, {x:108,y:92,w:11}, BALL_CTR, easeIO(k), 0, ROT_ARRIVE, null));
    snd(st, "cat", .3);
    await talk(st, tk, "bear", ASK_HTML, "bear_ask.mp3", 2200);
    await rollIn;
    if (st.runId !== tk) return;
    setBtn(st,"btnWhat",{pulse:true});
    R(st,"boyWrap").style.transform = "translate(-50%,-100%) scale(1.09)";
    await talk(st, tk, "boy", "Это <span class='pr'>что</span>! <em>Это мяч. Он не живой.</em>", "boy_ball.mp3", 2000);
    if (st.runId !== tk) return;
    setBtn(st,"btnWhat",{});
    await wait(700); if (st.runId !== tk) return;
    praiseFXLater(st, tk, 1400);
    await talk(st, tk, "bear", "Правильно. <em>Молодец!</em>", "bear_praise_demo.mp3", 1800);
    if (st.runId !== tk) return;
    updateSide(st, sideDemoHTML("afterBall"));
    clearAcc(st); /* демо-кошка и мяч не едут в следующие раунды */
    setBtn(st,"btnWhat",{pressed:true});
    snd(st, "pop", .6);
    await wait(500); if (st.runId !== tk) return;
    setBtn(st,"btnWhat",{});
    await animate(st, tk, 4000, (k) => drawBallLot(st, BALL_CTR, BALL_HOME, easeIO(k), ROT_ARRIVE, ROT_HOME, null));
    if (st.runId !== tk) return;
    await animate(st, tk, 700, (k) => drawBallLot(st, BALL_HOME, BALL_HOME, 1, ROT_HOME, ROT_HOME, k*1.8));
    if (st.runId !== tk) return;
    snd(st, "pop", .7);
    await bearJoyBounce(st, tk, 1200);
    if (st.runId !== tk) return;
    bearCalm(st);
    setSay(st, "");

    /* Миша: «Теперь ты!» — и уходит */
    R(st,"boyWrap").style.transform = "translate(-50%,-100%) scale(1.09)";
    await talk(st, tk, "boy", "Теперь <em>ты!</em>", "boy_now.mp3", 1100);
    if (st.runId !== tk) return;
    const boyWrap = R(st,"boyWrap");
    R(st,"ballWrap").style.display = "none"; /* демо-мяч не висит в финале примера */
    await animate(st, tk, 1200, (k) => {
      const p = easeIO(k);
      boyWrap.style.left = lerp(BOY_POS.x, -20, p) + "%";
      boyWrap.style.top = (BOY_POS.y - Math.abs(Math.sin(p*Math.PI*4))*1.1*(1 - p*0.3)) + "%";
    });
    if (st.runId !== tk) return;
    boyWrap.style.display = "none";
    R(st,"boyShadow").style.display = "none";
    R(st,"glow").style.opacity = "0";
    R(st,"btnWho").classList.remove("dimmed");
    R(st,"btnWhat").classList.remove("dimmed");
    acts(st, [["Дальше ›","green",() => next(),"next"]]);
    st.actBtns.next.dataset.ok = "1";
    st.phase = "done";
  }

  async function runChapterIntro(st, tk){
    const ch = st.picture.chapter;
    st.phase = "enter";
    R(st,"boyWrap").style.display = "none";
    R(st,"boyShadow").style.display = "none";
    R(st,"ballWrap").style.display = "none";
    R(st,"bearWrap").style.display = ch.host === "cat" ? "none" : "block";
    const cw = R(st,"catHostWrap"); if (cw) cw.style.display = ch.host === "cat" ? "block" : "none";
    const cs = R(st,"catShadow"); if (cs) cs.style.display = ch.host === "cat" ? "block" : "none";
    /* Демо-кошка по центру кадра — только для луга/примера; в главах её нет. Маска медведя — только в океане. */
    { const ow=R(st,"objWrap"); if(ow) ow.style.display="none"; const osh=R(st,"objShadow"); if(osh) osh.style.display="none"; setDiver(st,ch); }
    bearCalm(st);
    setSay(st, "");
    await talk(st, tk, ch.host, ch.introText, ch.intro, 2000);
    if (st.runId !== tk) return;
    setSay(st, "");
    acts(st, [["Дальше ›","green",() => next(),"next"]]);
    st.actBtns.next.dataset.ok = "1";
    st.phase = "done";
  }

  async function runRound(st, tk){
    const p = st.picture, r = p.round, ch = p.chapter || null;
    const host = ch ? ch.host : "bear";
    st.phase = "enter";
    R(st,"boyWrap").style.display = "none";
    R(st,"boyShadow").style.display = "none";
    R(st,"ballWrap").style.display = "none";
    R(st,"bearWrap").style.display = host === "cat" ? "none" : "block";
    const cw = R(st,"catHostWrap"); if (cw) cw.style.display = host === "cat" ? "block" : "none";
    const cs = R(st,"catShadow"); if (cs) cs.style.display = host === "cat" ? "block" : "none";
    /* objWrap в раундах НЕ прячем: там предмет вопроса (drawObjCenter ставит его по центру).
       Демо-кошка по центру была только во вводных кадрах — там она спрятана в runChapterIntro. */
    { setDiver(st,ch); }
    bearCalm(st);
    setSay(st, "");
    R(st,"glow").style.opacity = "1";
    if (!ch) spawnDemoAcc(st);
    for (let i = 0; i < p.roundPos; i++) {
      const pr = p.chapterRounds[p.chapterOrder[i]];
      spawnAcc(st, pr, pr.hx, pr.hy, pr.hw, !!pr.pond);
    }
    const btnWho = R(st,"btnWho"), btnWhat = R(st,"btnWhat");
    btnWho.classList.remove("dimmed"); btnWhat.classList.remove("dimmed");
    const pressSide = async (which) => {
      if (st.runId !== tk || st.phase !== "wait") return;
      if (r.kind === which) {
        st.phase = "leave";
        setBtn(st,"btnWho",{pressed:which==="who"});
        setBtn(st,"btnWhat",{pressed:which==="what"});
        /* Мишка хвалит голосом; звезда и фанфары — через 1,9 с */
        setSay(st, "<em>Молодец!</em> Правильно!");
        setSpeakers(st, false, host === "bear", host === "cat");
        if (!isMuted()) mouthFlap(st, host);
        playAudioWait(st, host === "cat" ? "audio/kto/cat_praise.mp3" : "audio/kto/bear_praise.mp3", 2200).then(() => {
          if (st.runId === tk) { mouthStop(st, host); setSpeakers(st, false, false, false); }
        });
        praiseFXLater(st, tk, 1900);
        await wait(500);
        if (st.runId !== tk) return;
        setBtn(st,"btnWho",{}); setBtn(st,"btnWhat",{});
        btnWho.hidden=btnWhat.hidden=true;
        const dur = r.move==="hopbig" ? 3800 : r.move==="hop" ? 3600 : 3400;
        await animate(st, tk, dur, (k) => drawObjMove(st, r, k, null));
        if (st.runId !== tk) return;
        await animate(st, tk, 350, (k) => drawObjMove(st, r, 1, k*0.9));
        if (st.runId !== tk) return;
        spawnAcc(st,r,r.hx,r.hy,r.hw,!!r.pond);
        R(st,"objWrap").style.display="none";
        R(st,"objShadow").style.display="none";
        if (r.sfx) snd(st, r.sfx, .45);
        setSay(st, "");
        updateSide(st, sideAfterHTML(r));
        const joyP = host === "cat" ? animate(st, tk, 900, (k, age) => {
          const w = R(st,"catHostWrap"); if (w) w.style.top = (97 - Math.abs(Math.sin(age*7))*2.2*(1-Math.min(1,age))) + "%";
        }).then(() => { const w = R(st,"catHostWrap"); if (w) w.style.top = "97%"; }) : bearJoyBounce(st, tk, 1400);
        await joyP;
        if (st.runId !== tk) return;
        bearCalm(st);
        if (r.modelText) {
          st._speaker = host;
          setSay(st, r.modelText);
          await wait(1800);
          if (st.runId !== tk) return;
          setSay(st, "");
        }
        st.phase = "done";
        acts(st, [[p.number < p.total ? "Дальше ›" : "Завершить ✓", "green", () => next(), "next"]]);
        st.actBtns.next.dataset.ok = "1";
      } else {
        const wrong = which === "who" ? btnWho : btnWhat;
        wrong.classList.add("shake","pressed");
        snd(st, "bad", .6);
        setSpeakers(st, false, host === "bear", host === "cat");
        if (!isMuted()) mouthFlap(st, host);
        playAudioWait(st, host === "cat" ? "audio/kto/cat_retry.mp3" : "audio/kto/bear_retry.mp3", 1600).then(() => {
          if (st.runId === tk) { mouthStop(st, host); setSpeakers(st, st.phase==="wait", false, false); }
        });
        setTimeout(() => wrong.classList.remove("shake","pressed"), 450);
      }
    };
    st.pressSide = pressSide;
    btnWho.onclick = () => pressSide("who");
    btnWhat.onclick = () => pressSide("what");

    await animate(st, tk, 700, (k) => drawObjCenter(st, r, k));
    if (st.runId !== tk) return;
    st.phase = "wait";
    setBtn(st,"btnWho",{pulse:true});
    setBtn(st,"btnWhat",{pulse:true});
    await talk(st, tk, host, ASK_HTML, host === "cat" ? "cat_ask.mp3" : "bear_ask.mp3", 2200);
    if (st.runId !== tk) return;
    /* во время ожидания обе кнопки пульсируют — взрослый жмёт по ответу ребёнка */
    if (st.phase === "wait") { setBtn(st,"btnWho",{pulse:true}); setBtn(st,"btnWhat",{pulse:true}); }
  }

  function draw(st){
    stopState(st);
    const tk = ++st.runId;
    st.root.replaceChildren();
    st.root.className = "ng kto-root";
    const scene = document.createElement("div");
    scene.style.cssText = "position:absolute;inset:0";
    scene.dataset.kind=st.picture.ktoKind;
    scene.dataset.chapter = st.picture.chapter?.id || "meadow";
    scene.innerHTML = sceneHTML(st.picture.chapter ? st.picture.chapter.bg : SET.background);
    st.root.appendChild(scene);
    if (st.picture.ktoKind !== "demo") {
      for(const role of ["boyWrap","boyShadow","boyHalo"]) R(st,role).hidden=true;
    }
    st.phase = "";
    st.sideHTML = null;
    if (st.picture.ktoKind === "demo") runDemo(st, tk);
    else if (st.picture.ktoKind === "chapter") runChapterIntro(st, tk);
    else runRound(st, tk);
  }

  engine.make = (slide, picture) => {
    if (picture.t !== tag) return previous.make(slide, picture);
    const root = document.createElement("div"); root.className = "ng kto-root";
    slide.append(root);
    states.set(picture, {root, picture, runId:0, timers:[], players:new Set(), mouthIv:null, phase:"", actBtns:{}, sideHTML:null, pressSide:null, _testJumped:false});
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    draw(state);
  };
  engine.side = () => {
    const state = active(); if (!state) return previous.side();
    const panel = document.getElementById("side");
    panel.innerHTML = sideTemplate(state);
    panel.scrollTop = 0;
  };
  engine.stop = () => { stop(); previous.stop(); };
  engine.order = picture => picture.t === tag ? [0] : previous.order(picture);
  engine.pos = picture => picture.t === tag ? picture.pos : previous.pos(picture);

  /* панель вопросов: свои классы поверх штатных стилей lesson */
  const style = document.createElement("style");
  style.textContent =
    "#side .kskill{font-size:14px;line-height:1.4;margin:0 0 8px;font-weight:600}"+
    "#side .kask{font-size:19px;font-weight:800;margin:8px 0 8px}"+
    "#side .kq{display:flex;gap:10px;align-items:center;background:#fbf3e6;border-radius:14px;padding:10px 12px;margin-bottom:8px;font-weight:700;font-size:15px;line-height:1.3}"+
    "#side .kq b{flex:none;width:26px;height:26px;border-radius:50%;background:#f0a62b;color:#fff;display:grid;place-items:center;font-size:13px}"+
    "#side .ktip{background:#f5e6cf;border-radius:14px;padding:10px 12px;font-size:14px;line-height:1.45;margin-top:10px}"+
    "#side .ktip b{display:block;margin-bottom:2px}";
  document.head.appendChild(style);
})();
