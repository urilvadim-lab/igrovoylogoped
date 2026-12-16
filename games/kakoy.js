/* «Какой?» — глиняная сцена, взрослый запускает событие, ребёнок называет признак.
   Кадры целиком; эффекты и моргание — по измеренным якорям (set_kakoy.js, ANCHORS.md).
   Смена кадра и вопроса — только по кнопке взрослого, без таймеров ожидания. */
(() => {
  "use strict";
  const set = window.KK_SET, engine = window.NG;
  if (!set || !engine) return;
  const group = 21 + engine.groups.length;
  const tag = "kk-kakoy";
  const previous = { make: engine.make, render: engine.render, side: engine.side, stop: engine.stop, order: engine.order, pos: engine.pos };
  const states = new Map();
  const timers = new Set();
  const soundPlayers = new Map();

  const isMuted = () => typeof muted !== "undefined" && muted;
  function sound(file, volume = .35) {
    if (isMuted() || !file) return;
    let player = soundPlayers.get(file);
    if (!player) { player = new Audio(set.folder + file); player.preload = "auto"; player.volume = volume; soundPlayers.set(file, player); }
    try { player.currentTime = 0; player.play().catch(() => {}); } catch (error) {}
  }
  function celebrate() {
    try { if (typeof chime === "function") { chime(); return; } } catch (error) {}
    sound("sparkle.wav", .3);
  }
  let drumAC = null;
  function thump() {
    if (isMuted()) return;
    try {
      drumAC = drumAC || new (window.AudioContext || window.webkitAudioContext)();
      const t = drumAC.currentTime, osc = drumAC.createOscillator(), gain = drumAC.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(62, t + .18);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.3, t + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .24);
      osc.connect(gain); gain.connect(drumAC.destination);
      osc.start(t); osc.stop(t + .26);
    } catch (error) {}
  }

  let crunchAC = null;
  function crunch() {
    if (isMuted()) return;
    try {
      crunchAC = crunchAC || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = crunchAC.currentTime;
      [0, .09, .21].forEach((off, k) => {
        const t = t0 + off;
        const len = Math.floor(crunchAC.sampleRate * .07);
        const buf = crunchAC.createBuffer(1, len, crunchAC.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = crunchAC.createBufferSource(); src.buffer = buf;
        const f = crunchAC.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1600 + k * 300; f.Q.value = .8;
        const g = crunchAC.createGain(); g.gain.value = .5 - k * .12;
        src.connect(f); f.connect(g); g.connect(crunchAC.destination);
        src.start(t);
      });
    } catch (error) {}
  }

  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function stopFlights() { clearTimers(); }

  engine.groups.push({ name: set.name });
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push([["Что произошло", "Кастрюля закипела, карандаш стал коротким, дождь намочил одежду: ребёнок называет признак после события"], ["Какой? Какая? Какое?", "Вопрос по роду предмета, простое слово-признак и похвала"]]);
  set.rounds.forEach((round, index) => engine.pics.push({
    kind: "ng", t: tag, g: group, wide: true, alpha: true,
    title: round.title, level: "Развитие речи",
    thumb: set.folder + round.img, round, number: index + 1, total: set.rounds.length, steps: [{}],
    info: { skill: set.aim, say: "Прочитайте подсказку на кадре вслух, подождите ответа ребёнка и только потом нажмите «Получилось»." }
  }));

  const active = () => states.get(PICS[cur]);
  const picture = name => { const image = document.createElement("img"); image.src = set.folder + name; image.alt = ""; image.draggable = false; return image; };
  function button(label, kind, action, success) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "ng-btn " + kind;
    element.textContent = label;
    if (success) element.dataset.ok = "1";
    element.addEventListener("click", event => { event.stopPropagation(); if (element.disabled) return; action(element); });
    return element;
  }

  function closeHint(state) {
    if (state.hint) { state.hint.remove(); state.hint = null; }
  }
  function openHint(state) {
    if (state.phase !== "question") return;
    closeHint(state);
    const round = state.round;
    const overlay = document.createElement("div");
    overlay.className = "kr-hint";
    const card = document.createElement("div");
    card.className = "kr-hint-card";
    const label = document.createElement("p"); label.className = "kr-hint-label"; label.textContent = "Подсказка для взрослого";
    const word = document.createElement("div"); word.className = "kr-hint-word"; word.textContent = round.phrase;
    const opts = document.createElement("div"); opts.className = "kr-hint-opts";
    round.hints.forEach((h, i) => { const s = document.createElement("span"); if (i) s.className = "alt"; s.textContent = h; opts.append(s); });
    const note = document.createElement("p"); note.className = "kr-hint-note";
    note.textContent = "Скажите ребёнку: «" + round.question + "» Принимайте слово, слог или жест. Нажмите вне карточки, чтобы закрыть.";
    card.append(label, word, opts, note);
    overlay.append(card);
    overlay.addEventListener("click", event => { event.stopPropagation(); if (event.target === overlay) closeHint(state); });
    state.root.append(overlay);
    state.hint = overlay;
  }

  function starBurst(state, x, y) {
    const sx = x == null ? 50 : x, sy = y == null ? 45 : y;
    try {
      if (typeof gxStars === "function") { gxStars(state.root, sx, sy, 16); return; }
    } catch (error) {}
    const box = document.createElement("div"); box.className = "kr-stars";
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("i");
      s.style.left = (sx - 8 + Math.random() * 16) + "%";
      s.style.top = (sy - 8 + Math.random() * 16) + "%";
      s.style.setProperty("--s", (1.8 + Math.random() * 2.2).toFixed(1) + "cqw");
      s.style.setProperty("--d", (Math.random() * .25).toFixed(2) + "s");
      s.style.setProperty("--c", ["#ffe27a", "#ffd23f", "#fff1b8"][i % 3]);
      box.append(s);
    }
    state.els.scene.append(box);
    later(() => box.remove(), 1900);
  }

  function buildGrid(state) {
    const grid = document.createElement("div"); grid.className = "kr-grid";
    for (let p = 10; p < 100; p += 10) {
      const lx = document.createElement("span"); lx.className = "lbl"; lx.textContent = p + "%";
      lx.style.left = p + "%"; lx.style.top = "2px"; grid.append(lx);
      const ly = document.createElement("span"); ly.className = "lbl"; ly.textContent = p + "%";
      ly.style.top = p + "%"; ly.style.left = "2px"; grid.append(ly);
    }
    const round = state.round;
    const mark = (name, x, y) => {
      const m = document.createElement("span"); m.className = "mark"; m.dataset.name = name;
      m.style.left = x + "%"; m.style.top = y + "%"; grid.append(m);
    };
    if (round.rays) mark("солнце", round.rays[0], round.rays[1]);
    if (round.star) mark("эффект", round.star[0], round.star[1]);
    if (round.eyes) round.eyes.forEach((e, i) => mark("глаз" + (i + 1), e[0], e[1]));
    if (round.eyesBefore) round.eyesBefore.forEach((e, i) => mark("глаз" + (i + 1) + " до", e[0], e[1]));
    return grid;
  }

  function setLids(state, isBefore) {
    const els = state.els; if (!els) return;
    if (els.lidsBefore) els.lidsBefore.classList.toggle("off", !isBefore);
    if (els.lidsAfter) els.lidsAfter.classList.toggle("off", isBefore && !!els.lidsBefore);
  }

  function applyAmbient(state) {
    const els = state.els, round = state.round;
    if (!els || !round) return;
    const after = state.phase !== "ready";
    const tog = (el, on) => { if (el) el.style.display = on ? "" : "none"; };
    tog(els.raysBefore, !after);
    tog(els.steam, after);
    if (els.breath) tog(els.breath, round.breath && ((round.breath.phase === "after" && after) || (round.breath.phase === "before" && !after)));
    tog(els.snowFull, !!round.snowFull || (!!round.snowFullBefore && !after));
    tog(els.snowWin, !!round.snowWin && after);
    if (els.ripples) els.ripples.forEach(el => tog(el, after));
    tog(els.flame, after);
    tog(els.glintsAfter, after);
    if (els.waves) els.waves.forEach(el => tog(el, after));
  }

  function drawDots(state) {
    [...state.els.dots.children].forEach((dot, i) => {
      dot.className = "kr-dot" + (i < state.roundIndex ? " done" : i === state.roundIndex ? " now" : "");
    });
  }

  function draw(state) {
    stopFlights();
    const { root, round } = state;
    root.replaceChildren();
    root.className = "ng kr-root";
    state.hint = null;

    const scene = document.createElement("div"); scene.className = "kr-scene";
    const bg = picture(round.before && state.phase === "ready" ? round.before : round.img);
    bg.className = "kr-bg";
    scene.append(bg);

    const fxl = document.createElement("div"); fxl.className = "kr-fxl";
    if (round.rays) {
      const rays = document.createElement("div"); rays.className = "fx rays";
      rays.style.setProperty("--x", round.rays[0]); rays.style.setProperty("--y", round.rays[1]);
      rays.style.setProperty("--s", "13cqw");
      fxl.append(rays);
    }
    const glow = document.createElement("div"); glow.className = "kr-glow";
    const rain = document.createElement("div"); rain.className = "kr-rain";
    for (let i = 0; i < 22; i++) {
      const r = document.createElement("i"); r.className = "rn";
      r.style.left = (Math.random() * 100).toFixed(1) + "%";
      r.style.animationDuration = (0.7 + Math.random() * 0.7).toFixed(2) + "s";
      r.style.animationDelay = (-Math.random() * 1.2).toFixed(2) + "s";
      rain.append(r);
    }
    fxl.append(glow, rain);

    /* живой фон по смыслу кадра; видимость по фазам — в applyAmbient */
    const ambient = {};
    const mkFlakes = (host, n) => { for (let i = 0; i < n; i++) { const f = document.createElement("i"); const s = (0.7 + Math.random() * 0.9).toFixed(2); f.style.width = s + "cqw"; f.style.height = s + "cqw"; f.style.left = (Math.random() * 98).toFixed(1) + "%"; f.style.animationDuration = (6 + Math.random() * 5).toFixed(1) + "s"; f.style.animationDelay = (-Math.random() * 8).toFixed(1) + "s"; f.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2); host.append(f); } };
    const mkWisps = (cls, n, at) => { const c = document.createElement("div"); c.className = cls; c.style.left = at[0] + "%"; c.style.top = at[1] + "%"; for (let i = 0; i < n; i++) { const w = document.createElement("i"); w.style.left = (30 + i * 40 / Math.max(1, n - 1)) + "%"; w.style.setProperty("--dx", ((i % 2 ? 1 : -1) * (1 + Math.random() * 2)).toFixed(1) + "cqw"); w.style.animationDelay = (-i * 0.7).toFixed(1) + "s"; c.append(w); } fxl.append(c); return c; };
    if (round.raysBefore) { const rb = document.createElement("div"); rb.className = "fx rays"; rb.style.setProperty("--x", round.raysBefore[0]); rb.style.setProperty("--y", round.raysBefore[1]); rb.style.setProperty("--s", "13cqw"); ambient.raysBefore = rb; fxl.append(rb); }
    if (round.glowWin) { const g = document.createElement("div"); g.className = "kr-glowsoft"; g.style.left = round.glowWin[0] + "%"; g.style.top = round.glowWin[1] + "%"; g.style.animationDelay = (-Math.random() * 3).toFixed(1) + "s"; fxl.append(g); }
    const mkGlints = (at, n) => { const c = document.createElement("div"); c.className = "kr-glints"; c.style.left = at[0] + "%"; c.style.top = at[1] + "%"; const offs = [[30, 35], [55, 22], [72, 48], [42, 62], [64, 74]]; for (let i = 0; i < n; i++) { const s = document.createElement("i"); s.style.left = offs[i % offs.length][0] + "%"; s.style.top = offs[i % offs.length][1] + "%"; s.style.animationDelay = (-i * 0.55).toFixed(1) + "s"; c.append(s); } fxl.append(c); return c; };
    if (round.glowWin) mkGlints(round.glowWin, 5);
    if (round.flameAfter) { const f = document.createElement("div"); f.className = "kr-flame"; f.style.left = round.flameAfter[0] + "%"; f.style.top = round.flameAfter[1] + "%"; ambient.flame = f; fxl.append(f); }
    if (round.glintsAfter) ambient.glintsAfter = mkGlints(round.glintsAfter, 4);
    if (round.wavesAfter) { ambient.waves = []; for (let i = 0; i < 3; i++) { const w = document.createElement("div"); w.className = "kr-ripple"; w.style.left = round.wavesAfter[0] + "%"; w.style.top = round.wavesAfter[1] + "%"; w.style.width = "13cqw"; w.style.aspectRatio = "1"; w.style.animationDelay = (i * 0.9).toFixed(1) + "s"; ambient.waves.push(w); fxl.append(w); } }
    if (round.steamAfter) ambient.steam = mkWisps("kr-steam", 5, round.steamAfter);
    if (round.breath) ambient.breath = mkWisps("kr-steam kr-breath", 4, round.breath.at);
    if (round.snowFull || round.snowFullBefore) { const s = document.createElement("div"); s.className = "kr-snow"; mkFlakes(s, 24); ambient.snowFull = s; fxl.append(s); }
    if (round.snowWin) { const w = document.createElement("div"); w.className = "kr-snowwin"; const r = round.snowWin.rect; w.style.left = r[0] + "%"; w.style.top = r[1] + "%"; w.style.width = r[2] + "%"; w.style.height = r[3] + "%"; const inner = document.createElement("div"); inner.className = "kr-snow"; mkFlakes(inner, 14); w.append(inner); ambient.snowWin = w; fxl.append(w); }
    if (round.ripples) { ambient.ripples = round.ripples.map(([x, y], i) => { const p = document.createElement("div"); p.className = "kr-ripple"; p.style.left = x + "%"; p.style.top = y + "%"; p.style.animationDelay = (i * 0.8).toFixed(1) + "s"; fxl.append(p); return p; }); }

    scene.append(fxl);

    const makeLids = eyes => {
      if (!eyes) return null;
      const box = document.createElement("div"); box.className = "kr-lids";
      eyes.forEach(([x, y, w, h]) => {
        const lid = document.createElement("div"); lid.className = "kr-lid";
        lid.style.left = x + "%"; lid.style.top = y + "%";
        lid.style.width = (w * 1.12) + "%"; lid.style.height = (h * 1.15) + "%";
        box.append(lid);
      });
      scene.append(box);
      return box;
    };
    const lidsAfter = makeLids(round.eyes);
    const lidsBefore = makeLids(round.eyesBefore);

    const dots = document.createElement("div"); dots.className = "kr-dots";
    set.rounds.forEach(() => dots.append(document.createElement("i")));
    const status = document.createElement("div"); status.className = "ng-top";
    const word = document.createElement("div"); word.className = "ng-word"; word.hidden = true;
    const controls = document.createElement("div"); controls.className = "ng-act";
    const grid = buildGrid(state);

    state.els = { scene, bg, glow, rain, dots, status, word, controls, lidsAfter, lidsBefore, raysBefore: ambient.raysBefore, steam: ambient.steam, breath: ambient.breath, snowFull: ambient.snowFull, snowWin: ambient.snowWin, ripples: ambient.ripples, flame: ambient.flame, glintsAfter: ambient.glintsAfter, waves: ambient.waves };
    state.status = status;
    state.act = act;
    root.append(scene, dots, status, word, controls, grid);
    setLids(state, state.phase === "ready" && !!round.before);
    applyAmbient(state);

    const fxOn = state.phase === "result" || state.phase === "question" || state.phase === "done";
    glow.classList.toggle("on", fxOn && round.fx === "glow");
    rain.classList.toggle("on", fxOn && (round.fx === "rain" || round.rainOnAfter));

    if (state.phase === "ready") status.textContent = round.setup;
    else if (state.phase === "result") { status.textContent = round.result || round.question; status.classList.add("kr-top-result"); }
    else if (state.phase === "question") status.textContent = round.question;
    else if (state.phase === "done") { status.textContent = round.praise; word.hidden = false; word.textContent = round.word; }
    drawDots(state);
    act();

    function act() {
      controls.replaceChildren();
      if (state.phase === "ready") {
        controls.append(button(round.eventLabel, "green", () => play(state)));
      } else if (state.phase === "result") {
        controls.append(button(round.eventLabel, "green", () => askPhase(state)));
      } else if (state.phase === "question") {
        controls.append(
          button("Подсказка", "soft", () => openHint(state)),
          button("✓ Получилось", "green", () => success(state), true)
        );
      } else if (state.phase === "done") {
        controls.append(
          button("Повторить", "soft", () => reset(state)),
          button("Дальше", "green", element => { element.disabled = true; next(); })
        );
      }
    }
  }

  function askPhase(state) {
    if (state.phase !== "playing" && state.phase !== "result") return;
    state.phase = "question";
    state.status.classList.remove("kr-top-result");
    state.status.textContent = state.round.question;
    applyAmbient(state);
    state.act();
  }

  function play(state) {
    if (state.phase !== "ready") return;
    closeHint(state);
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run, round = state.round, els = state.els;
    els.controls.replaceChildren();
    if (!round.drum && !round.soundAtSwap && !round.rainSound) sound(round.sound, .35);

    const alive = () => state.run === run && state.phase === "playing";
    const punch = () => { els.scene.classList.add("punch"); later(() => els.scene.classList.remove("punch"), 950); };

    if (round.fx === "boil" && round.before) {
      els.bg.classList.add("swap");
      later(() => {
        if (!alive()) return;
        els.bg.src = set.folder + round.img;
        els.bg.classList.remove("swap");
        setLids(state, false);
        state.phase = "result";
        state.status.textContent = round.result || round.question;
        state.status.classList.add("kr-top-result");
        applyAmbient(state);
        state.act();
        if (round.rainOnAfter) els.rain.classList.add("on");
        if (round.drum) { sound("g_drum.mp3", .55); later(() => { if (alive()) sound("g_drum.mp3", .35); }, 420); }
        if (round.soundAtSwap) sound(round.soundAtSwap, .4);
        if (round.rainSound) sound(round.rainSound, .3);
        if (round.crunch) crunch();
        starBurst(state, round.star[0], round.star[1]);
      }, 380);
      // вопрос — только по второй кнопке «Дальше» на кадре «после», без таймера
    } else if (round.fx === "rain") {
      els.rain.classList.add("on");
      later(() => { if (alive()) askPhase(state); }, 1300);
    } else if (round.fx === "glow") {
      els.glow.classList.add("on");
      punch();
      later(() => { if (alive()) { starBurst(state, round.star[0], round.star[1]); askPhase(state); } }, 1000);
    } else if (round.fx === "drum") {
      punch();
      thump();
      later(() => { if (alive()) thump(); }, 420);
      later(() => { if (alive()) { starBurst(state, round.star[0], round.star[1]); askPhase(state); } }, 1100);
    } else {
      punch();
      later(() => { if (alive()) { starBurst(state, round.star[0], round.star[1]); askPhase(state); } }, 1000);
    }
  }

  function success(state) {
    if (state.phase !== "question") return;
    closeHint(state);
    state.phase = "done";
    state.els.word.hidden = false;
    state.els.word.textContent = state.round.word;
    state.status.classList.remove("kr-top-result");
    state.status.textContent = state.round.praise;
    if (typeof doneQ !== "undefined") { try { doneQ(tag + ":" + cur); } catch (error) {} }
    let usedBurst = false;
    try { if (typeof burst === "function") { burst(state.root); usedBurst = true; } } catch (error) {}
    if (!usedBurst) { starBurst(state, 50, 42); celebrate(); }
    drawDots(state);
    state.act();
  }

  function reset(state) {
    stopFlights();
    state.run = (state.run || 0) + 1;
    state.phase = "ready";
    draw(state);
  }

  engine.make = (slide, item) => {
    if (item.t !== tag) return previous.make(slide, item);
    const root = document.createElement("div");
    root.className = "ng kr-root";
    slide.append(root);
    states.set(item, { root, picture: item, round: item.round, roundIndex: item.number - 1, phase: "ready", run: 0, hint: null, els: null });
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    if (state.phase === "playing") { stopFlights(); state.phase = "ready"; state.run = (state.run || 0) + 1; }
    draw(state);
    const params = new URLSearchParams(location.search);
    if (params.get("phase") === "question" && state.phase === "ready") { state.phase = "question"; draw(state); }
    if (params.get("phase") === "done" && state.phase === "question") success(state);
    if (params.has("grid")) state.root.classList.add("debug");
  };
  engine.side = () => {
    const state = active();
    if (!state) return previous.side();
    const round = state.round, panel = document.getElementById("side");
    panel.replaceChildren();
    const blocks = [
      ["Что делает взрослый", "Сначала нажмите кнопку события и досмотрите короткое действие. Потом спросите ребёнка и подождите ответа."],
      ["Вопрос", round.adult],
      ["Какой ответ принимаем", round.accepts + " Потом можно повторить правильно целиком: «" + round.phrase + "»."],
      ["Если трудно", "Нажмите «Подсказку»: точный ответ увидите только вы. Скажите его ребёнку и вместе повторите."],
      ["После ответа", round.comment],
      ["Перенос", round.home || set.home]
    ];
    blocks.forEach(([heading, body]) => {
      const h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = heading; p.textContent = body; panel.append(h, p);
    });
    panel.scrollTop = 0;
  };
  engine.stop = () => { stopFlights(); soundPlayers.forEach(p => { try { p.pause(); } catch (e) {} }); previous.stop(); };
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Какой?, раунд " + item.number + " из " + item.total : previous.pos(item);
})();
