/* «Птичка за голосом» — долгая игра на запуск речи: ребёнок тянет любой звук,
   птичка летит за высотой голоса (выше звук — выше птичка), собирает искры.
   Птичка из кадров Codex (вверх/середина/вниз) и всегда машет крыльями: чаще от голоса, реже в покое.
   Молчит — птичка парит и ждёт. Разбиваться невозможно. Звук не записывается. */
(() => {
  "use strict";
  const set = window.PT_SET, engine = window.NG;
  if (!set || !engine) return;
  const group = 21 + engine.groups.length;
  const tag = "pt-ptichka";
  const previous = { make: engine.make, render: engine.render, side: engine.side, stop: engine.stop, order: engine.order, pos: engine.pos };
  const states = new Map();
  const timers = new Set();
  const soundPlayers = new Map();
  let raf = null;
  const BIRD_X = 22;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function sound(file, volume = .3) {
    if (muted || !file) return;
    let player = soundPlayers.get(file);
    if (!player) { player = new Audio(set.folder + file); player.preload = "auto"; player.volume = volume; soundPlayers.set(file, player); }
    try { player.currentTime = 0; player.play().catch(() => {}); } catch (error) {}
  }
  addEventListener("DOMContentLoaded", () => document.getElementById("snd")?.addEventListener("click", () => { if (muted) soundPlayers.forEach(player => player.pause()); }));

  engine.groups.push({ name: set.name });
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push([["Четыре полёта", "Лужайка, Облака, Закат и Лесная поляна: птичка летит за высотой голоса и собирает искры, скорость растёт от уровня к уровню"]]);
  set.levels.forEach((level, index) => engine.pics.push({
    kind: "ng", t: tag, g: group, wide: true, alpha: true,
    title: level.title, level: "Запуск речи",
    thumb: set.folder + (level.bg || set.bg), round: level, number: index + 1, total: set.levels.length, steps: [{}],
    info: { skill: set.aim, say: "Включите микрофон. Ребёнок тянет любой звук — птичка летит выше или ниже за высотой голоса." }
  }));

  const active = () => states.get(PICS[cur]);
  function button(label, kind, action, success) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "ng-btn " + kind;
    element.textContent = label;
    if (success) element.dataset.ok = "1";
    element.addEventListener("click", event => { event.stopPropagation(); if (element.disabled) return; action(element); });
    return element;
  }

  /* ---------- птичка: кадры взмаха из Codex, крылья машут сами ---------- */
  const FRAMES = ["bird_up.webp", "bird_mid.webp", "bird_down.webp", "bird_mid.webp"];
window.lessonWarmups.set(group,()=>{
  return FRAMES.map(file => { const img = new Image(); img.src = set.folder + file; return img; });
});
  let noiseBuf = null;
  function whoosh() {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (!noiseBuf) {
        noiseBuf = AC.createBuffer(1, Math.floor(AC.sampleRate * .12), AC.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
      }
      const src = AC.createBufferSource(); src.buffer = noiseBuf;
      const f = AC.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 850; f.Q.value = .7;
      const g = AC.createGain(); g.gain.value = .05;
      src.connect(f); f.connect(g); g.connect(AC.destination);
      src.start();
    } catch (error) {}
  }
  let AC = null;
  function boing() {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const osc = AC.createOscillator(), gain = AC.createGain(), t = AC.currentTime;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + .18);
      gain.gain.setValueAtTime(.16, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + .22);
      osc.connect(gain).connect(AC.destination);
      osc.start(t); osc.stop(t + .22);
    } catch (error) {}
  }

  /* ---------- микрофон: высота голоса (pitch), общая калибровка чувствительности с играми про робота ---------- */
  const cfg = { th: .42, done: false };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem("rbmic") || "{}")); } catch (error) {}
  const saveCfg = () => { try { localStorage.setItem("rbmic", JSON.stringify({ th: cfg.th, gap: .34, done: cfg.done })); } catch (error) {} };
  const scaleLvl = rms => clamp((20 * Math.log10(rms + 1e-6) + 60) / 50, 0, 1);
  let M = null, holdDeaf = false, deafUntil = 0;
  const thr = () => Math.max(cfg.th, (M && M.noise || 0) + .06);

  async function micOn(state) {
    if (M) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser();
      an.fftSize = 2048;
      ac.createMediaStreamSource(stream).connect(an);
      M = { stream, ac, an, buf: new Float32Array(an.fftSize), cal: [], noise: 0, lvl: 0, hz: 0, voiced: false, last: performance.now() };
    } catch (error) {
      if (state) state.status.textContent = "Микрофон не включился. Нажмите «Летим без микрофона».";
      return;
    }
    micUI(state);
    startFlight(state, false);
  }
  function micOff() {
    if (!M) return;
    try { M.stream.getTracks().forEach(t => t.stop()); M.ac.close(); } catch (error) {}
    M = null;
  }
  /* нормализованная автокорреляция: берём первый уверенный пик, чтобы не прыгать на октаву */
  function autoPitch(buf, sr) {
    const n = Math.min(buf.length, 1400);
    let mean = 0;
    for (let i = 0; i < n; i++) mean += buf[i];
    mean /= n;
    let energy = 0;
    for (let i = 0; i < n; i++) { const v = buf[i] - mean; energy += v * v; }
    if (energy < 1e-7) return 0;
    const minT = Math.max(2, Math.floor(sr / 700)), maxT = Math.min(n - 2, Math.floor(sr / 110));
    const corr = new Float32Array(maxT + 2);
    let best = 0;
    for (let t = minT; t <= maxT; t++) {
      let s = 0, e1 = 0, e2 = 0;
      for (let i = 0; i < n - t; i += 2) {
        const a = buf[i] - mean, b = buf[i + t] - mean;
        s += a * b; e1 += a * a; e2 += b * b;
      }
      const c = s / Math.sqrt(e1 * e2 + 1e-9);
      corr[t] = c;
      if (c > best) best = c;
    }
    if (best < .35) return 0;
    for (let t = minT + 2; t < maxT; t++) {
      if (corr[t] > best * .85 && corr[t] >= corr[t - 1] && corr[t] >= corr[t + 1]) return sr / t;
    }
    return 0;
  }
  function micTick(state, now) {
    if (!M) return { voiced: false, hz: 0, lvl: 0 };
    const dt = Math.max(.001, Math.min(.06, (now - M.last) / 1000));
    M.last = now;
    M.an.getFloatTimeDomainData(M.buf);
    let sum = 0;
    for (let i = 0; i < M.buf.length; i++) sum += M.buf[i] * M.buf[i];
    const rms = Math.sqrt(sum / M.buf.length);
    if (M.cal.length < 30) {
      M.cal.push(rms);
      if (M.cal.length === 30) {
        const q = M.cal.slice().sort((a, b) => a - b);
        M.noise = Math.min(.6, scaleLvl(q[15]));
        micUI(state);
      }
      return { voiced: false, hz: 0, lvl: 0, cal: true };
    }
    const quiet = holdDeaf || now < deafUntil;
    const lvl = quiet ? 0 : scaleLvl(rms);
    M.lvl += (lvl - M.lvl) * Math.min(1, dt * 24);
    let voiced = false, hz = 0;
    if (!quiet && M.lvl > thr()) {
      hz = autoPitch(M.buf, M.ac.sampleRate);
      voiced = hz > 0;
    }
    M.voiced = voiced;
    if (voiced) {
      M.hz = hz;
      M.hzs = M.hzs || [];
      M.hzs.push(hz); if (M.hzs.length > 5) M.hzs.shift();
    }
    paintMeter(state);
    let median = M.hz;
    if (M.hzs && M.hzs.length) { const q = M.hzs.slice().sort((a, b) => a - b); median = q[Math.floor(q.length / 2)]; }
    return { voiced, hz: voiced ? median : median, lvl: M.lvl };
  }

  /* ---------- интерфейс микрофона в кадре ---------- */
  function micUI(state) {
    if (!state || !state.micBox) return;
    const btn = state.micBox.querySelector(".pt-micbtn");
    const on = state.micBox.querySelector(".pt-micon");
    if (btn) btn.hidden = !!M;
    if (on) on.hidden = !M;
  }
  function paintMeter(state) {
    if (!state || !state.meterFill) return;
    state.meterFill.style.width = (M ? M.lvl * 100 : 0) + "%";
    if (state.meterMark) state.meterMark.style.left = (thr() * 100) + "%";
    if (state.micBox) state.micBox.classList.toggle("pt-hearing", !!(M && M.voiced));
    if (state.root) state.root.classList.toggle("voiced", !!(M && M.voiced));
  }
  function openTune(state) {
    if (!M) return;
    closeTune(state);
    const el = document.createElement("div");
    el.className = "pt-tune";
    el.innerHTML = '<div class="pt-tune-card"><h4>Настроим микрофон</h4><p>Потяните звук — птичка полетит. Если не слышит, двигайте ползунок влево, к «Слышит тихое».</p>' +
      '<div class="pt-meter"><s></s><i></i></div>' +
      '<label><span>Слышит тихое</span><input type="range" min="0.12" max="0.85" step="0.01" aria-label="Черта чувствительности"><span>Только голос</span></label>' +
      '<div class="pt-tune-btns"><button type="button" class="main">Готово</button></div></div>';
    const range = el.querySelector("input");
    range.value = cfg.th;
    const fill = el.querySelector(".pt-meter i"), mark = el.querySelector(".pt-meter s");
    if (state._tunePaint) clearInterval(state._tunePaint);
    state._tunePaint = setInterval(() => {
      if (!M) return;
      fill.style.width = (M.lvl * 100) + "%";
      mark.style.left = (thr() * 100) + "%";
    }, 120);
    range.oninput = () => { cfg.th = +range.value; cfg.done = true; saveCfg(); };
    el.querySelector(".main").onclick = () => { cfg.done = true; saveCfg(); closeTune(state); };
    ["click", "pointerdown", "keydown"].forEach(n => el.addEventListener(n, ev => ev.stopPropagation()));
    state.root.append(el);
    state.tuneEl = el;
  }
  function closeTune(state) {
    if (state._tunePaint) { clearInterval(state._tunePaint); state._tunePaint = null; }
    if (state.tuneEl) { state.tuneEl.remove(); state.tuneEl = null; }
  }

  /* ---------- сцена ---------- */
  const CLOUD = '<img class="pt-cloudimg" src="' + set.folder + 'cloud.webp" alt="" draggable="false">';
  const SPARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 C22.2 13.4 26.6 17.8 39 20 C26.6 22.2 22.2 26.6 20 39 C17.8 26.6 13.4 22.2 1 20 C13.4 17.8 17.8 13.4 20 1 Z" fill="currentColor" opacity=".45"/><path d="M20 8 C21.4 15.9 24.1 18.6 32 20 C24.1 21.4 21.4 24.1 20 32 C18.6 24.1 15.9 21.4 8 20 C15.9 18.6 18.6 15.9 20 8 Z" fill="currentColor"/><circle cx="20" cy="20" r="2.4" fill="#fffdf3"/></svg>';

  /* цветочная лента: две одинаковые половины, поэтому стык незаметен */
  function flowersHtml(level) {
    const plants = level.plants && level.plants.length ? level.plants : ["flower.webp"];
    let half = "";
    for (let i = 0; i < 6; i++) {
      const file = plants[i % plants.length];
      const h = 78 + ((i * 37) % 23);
      const sway = (4.2 + (i % 3) * .6).toFixed(1);
      const delay = (-(i * .9)).toFixed(1);
      half += '<div class="pt-flower" style="--h:' + h + '%;--sway:' + sway + 's;--delay:' + delay + 's">' +
        '<img src="' + set.folder + file + '" alt="" draggable="false"><i class="pt-pollen"></i></div>';
    }
    return half + half;
  }

  /* птичка машет крыльями и до старта */
  let idleTimer = null;
  function stopIdle() { if (idleTimer) { clearInterval(idleTimer); idleTimer = null; } }
  function startIdle(state) {
    stopIdle();
    let i = 1;
    idleTimer = setInterval(() => {
      if (active() !== state || state.phase === "playing") { stopIdle(); return; }
      i = (i + 1) % FRAMES.length;
      if (state.birdImg) state.birdImg.src = set.folder + FRAMES[i];
    }, 170);
  }

  function draw(state) {
    cancelFlight();
    closeTune(state);
    const { root, picture: item } = state, level = item.round;
    root.replaceChildren();
    root.className = "ng pt-root tint-" + (level.tint || "day");
    state.hint = null;

    const bgStrip = document.createElement("div"); bgStrip.className = "pt-bgstrip";
    bgStrip.style.animationDuration = (400 / level.speed).toFixed(0) + "s";
    const bgSrc = set.folder + (level.bg || set.bg);
    for (let k = 0; k < 4; k++) {
      const bi = document.createElement("img");
      bi.src = bgSrc; bi.alt = ""; bi.draggable = false;
      bi.className = "pt-bg" + (k % 2 ? " flip" : "");
      bgStrip.append(bi);
    }
    const world = document.createElement("div"); world.className = "pt-world";
    const birdWrap = document.createElement("div"); birdWrap.className = "pt-birdwrap";
    birdWrap.style.left = BIRD_X + "%";
    birdWrap.innerHTML = '<img class="pt-birdimg" src="' + set.folder + 'bird_mid.webp" alt="" draggable="false">';
    const puff = document.createElement("div"); puff.className = "pt-puff";
    puff.innerHTML = "<i></i><i></i><i></i><i></i>";
    const flowers = document.createElement("div"); flowers.className = "pt-flowers";
    const track = document.createElement("div"); track.className = "pt-flowtrack";
    track.style.animationDuration = (108 / (level.speed * 1.7)).toFixed(1) + "s";
    track.innerHTML = flowersHtml(level);
    flowers.append(track);
    const noMic = document.createElement("button");
    noMic.type = "button"; noMic.className = "pt-nomic"; noMic.textContent = "без микрофона";
    noMic.addEventListener("click", ev => { ev.stopPropagation(); startFlight(state, true); });
    const hud = document.createElement("div"); hud.className = "pt-hud";
    for (let i = 0; i < level.stars; i++) { const s = document.createElement("i"); hud.append(s); }
    const status = document.createElement("div"); status.className = "pt-status";
    const controls = document.createElement("div"); controls.className = "ng-act";

    const micBox = document.createElement("div");
    micBox.className = "pt-mic";
    micBox.innerHTML = '<button type="button" class="pt-micbtn" title="Включить микрофон" aria-label="Включить микрофон">🎤</button>' +
      '<div class="pt-micon" hidden><div class="pt-meter"><s></s><i></i></div>' +
      '<div class="pt-microw"><button type="button" data-a="tune" title="Настроить микрофон" aria-label="Настроить микрофон">⚙</button><button type="button" data-a="hold" title="Пауза: говорит взрослый" aria-label="Слушать взрослого">👂</button></div></div>';
    const meterFill = micBox.querySelector(".pt-meter i"), meterMark = micBox.querySelector(".pt-meter s");
    micBox.querySelector(".pt-micbtn").addEventListener("click", ev => { ev.stopPropagation(); micOn(state); });
    micBox.querySelectorAll("[data-a]").forEach(b => b.addEventListener("click", ev => {
      ev.stopPropagation();
      if (b.dataset.a === "hold") {
        holdDeaf = !holdDeaf;
        b.classList.toggle("on", holdDeaf);
        micUI(state);
      } else openTune(state);
    }));

    Object.assign(state, {
      world, birdWrap, birdImg: birdWrap.querySelector("img"), puff, flowers, track, noMic, bgStrip,
      hud, status, controls, micBox, meterFill, meterMark,
      alt: 52, altVel: 0, hzLo: null, hzHi: null, stars: [], clouds: [], bubbles: [], got: 0,
      spawnT: 1.2, cloudT: 0, bubbleT: 1.2, tGlobal: 0, flap: .16, voice: 0, waveI: 0, dist: 0,
      framePhase: 0, frameI: 1, bendUntil: 0, bumpUntil: 0, armed: true, lastWhoosh: 0,
      sparkColors: level.sparks || ["#ffd76a"], sparkI: 0
    });
    world.append(flowers);
    root.append(bgStrip, world, birdWrap, puff, hud, micBox, status, controls);
    if (state.phase === "setup") { micBox.style.display = "none"; root.append(noMic); }
    if (state.phase === "done") micBox.style.display = "none";
    positionBird(state);
    state.act = act;
    act();
    micUI(state);
    if (state.phase === "playing") startFlight(state, state.demo);
    if (state.phase === "done") {
      status.textContent = level.name + ": птичка долетела, собрала все искры!";
      hud.classList.add("full");
      [...hud.children].forEach(el => el.classList.add("got"));
      state.birdWrap.classList.add("done");
    }
    if (state.phase !== "playing") startIdle(state);
    function act() {
      controls.replaceChildren();
      if (state.phase === "setup") {
        controls.append(button("Летим! 🎤", "green", () => micOn(state)));
        status.textContent = "Нажми «Летим» и протяни любой звук: «у-у-у», «а-а-а».";
      } else if (state.phase === "playing") {
        controls.append(button(state.paused ? "▶ Летим дальше" : "⏸ Пауза", "soft", () => {
          state.paused = !state.paused;
          if (state.track) state.track.style.animationPlayState = state.paused ? "paused" : "running";
          if (state.bgStrip) state.bgStrip.style.animationPlayState = state.paused ? "paused" : "running";
          status.textContent = state.paused ? "Пауза. Отдохнём и полетим дальше." : level.say;
          act();
        }));
      } else if (state.phase === "done") {
        controls.append(
          button("Повторить полёт", "soft", () => reset(state)),
          button("Дальше", "green", element => { element.disabled = true; next(); })
        );
      }
    }
    state.act = act;
  }

  function positionBird(state) {
    const tilt = clamp(state.altVel * 1.6, -18, 18);
    state.birdWrap.style.top = state.alt + "%";
    state.birdWrap.style.transform = "translate(-50%,-50%) rotate(" + tilt.toFixed(1) + "deg)";
    state.birdWrap.style.setProperty("--flap", state.flap.toFixed(2) + "s");
    state.root.style.setProperty("--voice", state.voice.toFixed(2));
  }

  function spawnStar(state) {
    const i = state.waveI++;
    const alt = clamp(52 + Math.sin(i * 1.05) * 26 + (i % 3 - 1) * 4, 20, 78);
    const el = document.createElement("span");
    el.className = "pt-spark";
    el.style.color = state.sparkColors[(state.sparkI++) % state.sparkColors.length];
    el.innerHTML = SPARK;
    el.style.top = alt + "%";
    const x = state.stars.length === 0 && state.got === 0 ? 62 : 106;
    el.style.left = x + "%";
    state.world.append(el);
    state.stars.push({ el, x, alt, got: false, spin: Math.random() * 360 });
  }
  function spawnCloud(state) {
    const el = document.createElement("div");
    el.className = "pt-cloud";
    el.innerHTML = CLOUD;
    el.style.top = (6 + Math.random() * 32) + "%";
    el.style.width = (11 + Math.random() * 12) + "cqw";
    el.style.opacity = (.55 + Math.random() * .35).toFixed(2);
    state.world.append(el);
    state.clouds.push({ el, x: 108 + Math.random() * 20 });
  }
  function spawnBubble(state) {
    const el = document.createElement("span");
    el.className = "pt-bubble";
    el.style.setProperty("--hue", [200, 320, 275, 150, 45][Math.floor(Math.random() * 5)]);
    const alt = 48 + Math.random() * 30;
    el.style.top = alt + "%";
    el.style.left = "106%";
    el.style.width = (1.6 + Math.random() * 2.2).toFixed(1) + "cqw";
    state.world.append(el);
    state.bubbles.push({ el, x: 106, alt, rise: .45 + Math.random(), seed: Math.random() * 6, pop: false, t0: 0 });
  }

  function startFlight(state, demo) {
    if (!demo && !M) return;
    stopIdle();
    state.phase = "playing";
    state.demo = !!demo;
    state.paused = false;
    if (state.noMic) state.noMic.remove();
    if (state.micBox) state.micBox.style.display = "";
    if (state.track) state.track.style.animationPlayState = "running";
    if (state.status) { state.status.classList.add("hide"); state.status.textContent = ""; }
    state.act();
    if (M) micUI(state);
    loop(state);
  }

  function loop(state) {
    cancelFlight();
    let last = performance.now();
    const step = now => {
      const cur = active();
      if (cur !== state || state.phase !== "playing") { raf = null; return; }
      raf = requestAnimationFrame(step);
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      if (state.paused) return;
      state.tGlobal += dt;

      let voiced = false, hz = 0, lvl = 0;
      const test = state.test || window.__ilBirdTestState;
      if (test) { voiced = !!test.on; hz = +test.hz || 300; lvl = voiced ? .8 : 0; }
      else if (state.demo) { hz = 300 + Math.sin(state.tGlobal * .9) * 140; voiced = true; lvl = .7; }
      else {
        const m = micTick(state, now);
        voiced = m.voiced && !m.cal;
        hz = m.hz || 0; lvl = m.lvl || 0;
      }

      /* высота: голос выше — птичка выше; свой диапазон ребёнка подстраивается */
      let target = state.alt;
      if (voiced && hz > 60) {
        if (state.hzLo == null) { state.hzLo = hz; state.hzHi = hz; }
        else {
          state.hzLo += (Math.min(hz, state.hzLo) - state.hzLo) * .18;
          state.hzHi += (Math.max(hz, state.hzHi) - state.hzHi) * .18;
        }
        const lo = Math.max(90, Math.min(state.hzLo, state.hzHi / 1.6));
        const hi = Math.min(800, Math.max(state.hzHi, lo * 1.6));
        const t = clamp((Math.log(hz) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)), 0, 1);
        target = 74 - t * 50;
      } else {
        /* без голоса птичка опускается к цветам; громкий звук поднимает её */
        const loud = clamp((lvl - .25) / .75, 0, 1);
        target = 78 - loud * 42 + Math.sin(state.tGlobal * 1.4) * 1.2;
      }
      state.voice += ((voiced ? clamp(.35 + lvl, 0, 1) : 0) - state.voice) * Math.min(1, dt * 8);
      state.altVel += (target - state.alt) * (voiced ? 130 : 18) * dt;
      state.altVel *= Math.exp(-(voiced ? 9 : 5) * dt);
      state.alt = clamp(state.alt + state.altVel * dt, 27, 82);
      positionBird(state);

      /* взмахи: частые всегда, от голоса ещё чаще */
      const wantFlap = voiced ? .09 + (1 - clamp(lvl, 0, 1)) * .03 : .16;
      state.flap += (wantFlap - state.flap) * Math.min(1, dt * 6);

      /* кадры взмаха: вверх → середина → вниз → середина */
      state.framePhase += dt / Math.max(.07, state.flap);
      const fi = Math.floor(state.framePhase) % FRAMES.length;
      if (fi !== state.frameI) {
        state.frameI = fi;
        state.birdImg.src = set.folder + FRAMES[fi];
        if (fi === 2 && now - state.lastWhoosh > 300) { state.lastWhoosh = now; whoosh(); }
      }

      /* ровная бодрая скорость мира; голос управляет только высотой */
      const base = state.round.speed;
      const v = base * 1.7 * dt;
      state.dist += v;
      state.root.style.setProperty("--flap", state.flap.toFixed(2) + "s");

      /* цветочки: птичка низко — они гнутся и щекочут её, птичка смешно подлетает */
      if (state.alt > 76 && now > state.bendUntil && state.armed !== false) {
        state.armed = false;
        state.bendUntil = now + 1100;
        state.bumpUntil = now + 560;
        state.altVel = Math.min(state.altVel, -6) - 4;
        const fr = state.world.getBoundingClientRect();
        const bx = fr.left + fr.width * BIRD_X / 100;
        [...state.track.children].forEach(f => {
          const r = f.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          if (Math.abs(cx - bx) > fr.width * .12) return;
          f.classList.remove("bendL", "bendR", "bump");
          void f.offsetWidth;
          f.classList.add(cx < bx ? "bendR" : "bendL", "bump");
        });
        state.puff.classList.remove("show");
        void state.puff.offsetWidth;
        state.puff.classList.add("show");
        boing();
      }
      if (now > state.bendUntil + 500) state.armed = true;
      if (now > state.bendUntil) {
        [...state.track.children].forEach(f => f.classList.remove("bendL", "bendR"));
        state.puff.classList.remove("show");
      }
      state.birdWrap.classList.toggle("bump", now < state.bumpUntil);

      state.spawnT -= dt;
      if (state.spawnT <= 0 && state.stars.length < 7) { spawnStar(state); state.spawnT = .8 + Math.random() * .6; }
      state.cloudT -= dt;
      if (state.cloudT <= 0) { spawnCloud(state); state.cloudT = 1.4 + Math.random() * 1.8; }
      state.bubbleT -= dt;
      if (state.bubbleT <= 0) { spawnBubble(state); state.bubbleT = 1.7 + Math.random() * 1.9; }

      state.stars.forEach(s => {
        s.x -= v;
        s.spin += dt * 24;
        s.el.style.left = s.x + "%";
        s.el.style.transform = "translate(-50%,-50%) rotate(" + s.spin.toFixed(0) + "deg)";
      });
      state.stars = state.stars.filter(s => {
        if (s.got) return false;
        if (s.x > BIRD_X - 6 && s.x < BIRD_X + 3 && Math.abs(s.alt - state.alt) < 11) {
          s.got = true;
          s.el.remove();
          state.got++;
          const dot = state.hud.children[state.got - 1];
          if (dot) dot.classList.add("got");
          deafUntil = performance.now() + 420;
          sound("sparkle.wav", .22);
          if (typeof gxStars === "function") gxStars(state.root, BIRD_X + 8, state.alt, 10);
          if (state.got >= state.round.stars) finishLevel(state);
          return false;
        }
        if (s.x < -8) { s.el.remove(); return false; }
        return true;
      });
      state.clouds.forEach(c => { c.x -= v * .35; c.el.style.left = c.x + "%"; });
      state.clouds = state.clouds.filter(c => { if (c.x < -20) { c.el.remove(); return false; } return true; });

      /* пузыри: летят навстречу, лопаются, если птичка их задела */
      state.bubbles.forEach(b => {
        b.x -= v * .85;
        b.alt -= dt * b.rise * 3.2;
        b.el.style.left = b.x + "%";
        b.el.style.top = b.alt + "%";
        if (!b.pop) b.el.style.transform = "translate(-50%,-50%) scale(" + (1 + Math.sin((state.tGlobal + b.seed) * 3.2) * .07).toFixed(2) + ")";
        if (!b.pop && b.x > BIRD_X - 5 && b.x < BIRD_X + 4 && Math.abs(b.alt - state.alt) < 9) {
          b.pop = true; b.t0 = now; b.el.classList.add("pop");
          sound("sparkle.wav", .12);
        }
      });
      state.bubbles = state.bubbles.filter(b => {
        if (b.pop) { if (now - b.t0 > 320) { b.el.remove(); return false; } return true; }
        if (b.x < -5 || b.alt < 8) { b.el.remove(); return false; }
        return true;
      });
    };
    raf = requestAnimationFrame(step);
  }

  function cancelFlight() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    clearTimers();
  }

  function finishLevel(state) {window.familyDone?.(54);
    cancelFlight();
    state.phase = "done";
    if (typeof doneQ !== "undefined") doneQ.add(tag + ":" + cur);
    sound("chirp.wav", .35);
    if (!muted && typeof chime === "function") chime();
    if (typeof gxStars === "function") gxStars(state.root, 30, Math.max(16, state.alt - 8), 18);
    state.status.textContent = "Молодец! Птичка собрала все звёздочки!";
    if (state.micBox) state.micBox.style.display = "none";
    state.hud.classList.add("full");
    state.birdWrap.classList.add("done");
    state.act();
  }

  function reset(state) {
    cancelFlight();
    state.phase = state.demo ? "playing" : (M ? "playing" : "setup");
    Object.assign(state, { got: 0, alt: 52, altVel: 0, hzLo: null, hzHi: null, stars: [], clouds: [], bubbles: [], waveI: 0, voice: 0, flap: .16, framePhase: 0, frameI: 1, bendUntil: 0, bumpUntil: 0, bubbleT: 1.2, lastWhoosh: 0 });
    draw(state);
    if (state.phase === "playing") startFlight(state, state.demo);
  }

  /* тестовый крючок для снимков без микрофона */
  window.__ilBirdTest = (hz, on) => {
    const state = active();
    if (!state) return;
    state.test = { hz: hz || 300, on: on !== false };
    if (state.phase === "setup") startFlight(state, true);
  };

  engine.make = (slide, item) => {
    if (item.t !== tag) return previous.make(slide, item);
    const root = document.createElement("div");
    root.className = "ng pt-root";
    slide.append(root);
    states.set(item, { root, picture: item, round: item.round, phase: "setup", run: 0, hint: null, test: null, demo: false, paused: false });
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    if (state.phase === "playing") state.phase = M || state.demo ? "playing" : "setup";
    draw(state);
  };
  engine.side = () => {
    const state = active();
    if (!state) return previous.side();
    const level = state.round, panel = document.getElementById("side");
    panel.replaceChildren();
    const blocks = [
      ["Что делает ребёнок", "Тянет любой звук — «у-у-у», «а-а-а», гудит или агукает. Слов не нужно: птичка слушает высоту голоса. Выше голос — выше птичка, ниже — ниже. Молчит — птичка спокойно парит и ждёт."],
      ["Что делает взрослый", level.say + " Сначала протяните звук сами, покажите птичку, потом пусть тянет ребёнок. Если птичка не слышит, нажмите «Настроить» и двигайте ползунок влево."],
      ["Если трудно", "Сами тяните звук рядом с ребёнком — птичка полетит за вашим голосом, а ребёнок подхватит. Кнопка «Летим без микрофона» показывает птичку в демо-режиме."],
      ["После полёта", "Птичка не разбивается и не наказывается: пропустила звёздочку — впереди ещё. Полетайте ещё круг, меняя высоту голоса вслед за птичкой."],
      ["Перенос", "Дома играйте голосом: «у-у» — дождик, «о-о» — большой дом. Ребёнок тянет звук, а вы показываете руками, куда «летит» голос: выше и ниже."]
    ];
    blocks.forEach(([heading, body]) => {
      const h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = heading; p.textContent = body; panel.append(h, p);
    });
    panel.scrollTop = 0;
  };
  engine.stop = () => { cancelFlight(); closeTuneSilent(states); micOff(); soundPlayers.forEach(player => player.pause()); previous.stop(); };
  function closeTuneSilent(map) { map.forEach(s => closeTune(s)); }
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Полёт " + item.number + " из " + item.total : previous.pos(item);
})();
