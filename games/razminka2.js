/* «Разминка для язычка» v4 (l=32 короткая дневная пятёрка + l=33 полная 14):
   нормализованные лица (assets/razminka/n_*.webp, канонический бокс на персонажа, холст
   1200x1040) на абстрактных фонах серии (bg_abs*.webp — свой мягкий вариант на упражнение).
   Логика — как в старой живой игре (gym.js): взрослый жмёт «▶ Начать», дальше упражнение
   идёт само по таймеру (подготовка → движение со словом → удержание со счётом / чередование
   поз → отдых, повторов — reps/count); кнопка: Пауза / Дальше (продолжить) / Отпустили (в
   свободном удержании) / Ещё раз. Темп и сколько держать (3/5/10/по кнопке) — в панели взрослого.
   Сцена строится один раз: тики счёта и смены поз только меняют src/текст (без пересборки DOM —
   лица не мигают). Модуль заменяет старые gym-пики splice-ом; номера уроков не сдвигаются, gym.js не тронут. */
(() => {
  "use strict";
  const set = window.RZ_SET, engine = window.NG;
  if (!set || !engine) return;
  const tag = "rz-razminka2";
  const previous = { make: engine.make, render: engine.render, side: engine.side, stop: engine.stop, order: engine.order, pos: engine.pos };
  const states = new Map();
  const timers = new Set();
  let tempo = 1, holdN = 5;

  /* поля старого сценария (gym.js EX) + фон упражнения */
  const EXTRA = {
    hippo:    { type: "hold", reps: 3, ready: { girl: "girl_5", animal: "hippo_2" }, joy: { girl: "girl_10", animal: "hippo_4" }, off: "Закрыли", bg: "bg_abs1.webp" },
    frog:     { type: "hold", reps: 3, joy: { girl: "girl_10", animal: "frog_3" }, off: "Отдыхаем", bg: "bg_abs2.webp" },
    elephant: { type: "hold", reps: 3, ready: { girl: "girl_1", animal: "elephant_2" }, joy: { girl: "girl_10", animal: "elephant_4" }, off: "Отдыхаем", bg: "bg_abs3.webp" },
    duo:      { type: "alt", count: 8, wa: "Лягушка!", wb: "Слоник!", bg: "bg_abstract.webp" },
    hamster:  { type: "alt", count: 8, mid: { girl: "girl_1", animal: "hamster_1" }, wa: "Пуф! Щёчка", wb: "Пуф! Другая", joy: { girl: "girl_10", animal: "hamster_4" }, bg: "bg_abs4.webp" },
    pancake:  { type: "hold", reps: 3, ready: { girl: "girl_5", animal: "bear_2" }, joy: { girl: "girl_10", animal: "bear_4" }, off: "Спрятали", bg: "bg_abs1.webp" },
    snake:    { type: "alt", count: 8, half: true, ready: { girl: "girl_5", animal: "snake_2" }, wa: "Выглянул!", wb: "Спрятался", joy: { girl: "girl_10", animal: "snake_4" }, bg: "bg_abs2.webp" },
    clock:    { type: "alt", count: 8, ready: { girl: "girl_5", animal: "puppy_1" }, mid: { girl: "girl_5", animal: "puppy_1" }, wa: "Тик", wb: "Так", lean: 2.4, bg: "bg_abs5.webp" },
    swing:    { type: "alt", count: 8, ready: { girl: "girl_5", animal: "squirrel_1" }, mid: { girl: "girl_5", animal: "squirrel_1" }, wa: "Вверх!", wb: "Вниз!", lean: 4.5, bg: "bg_abs2.webp" },
    jam:      { type: "alt", count: 6, ready: { girl: "girl_5", animal: "cat_1" }, mid: { girl: "girl_8", animal: "cat_2" }, wa: "Ням!", wb: "Ещё!", joy: { girl: "girl_10", animal: "cat_4" }, endWord: "Чисто!", bg: "bg_abs1.webp" },
    brush:    { type: "circle", count: 6, ready: { girl: "girl_5", animal: "beaver_1" }, joy: { girl: "girl_10", animal: "beaver_4" }, endWord: "Блестят!", bg: "bg_abs5.webp" },
    cup:      { type: "hold", reps: 3, ready: { girl: "girl_5", animal: "mouse_2" }, joy: { girl: "girl_10", animal: "mouse_3" }, off: "Отдыхаем", bg: "bg_abstract.webp" },
    horse:    { type: "alt", count: 10, fast: true, ready: { girl: "girl_5", animal: "horse_1" }, wa: "Цок!", wb: "Цок!", joy: { girl: "girl_10", animal: "horse_4" }, bg: "bg_abs2.webp" },
    mushroom: { type: "hold", reps: 3, ready: { girl: "girl_5", animal: "hedgehog_2" }, joy: { girl: "girl_10", animal: "hedgehog_3" }, off: "Отклеили", bg: "bg_abs3.webp" }
  };

  function daySet() {
    const d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
    const pick = ["hippo", set.lips[d % set.lips.length]];
    for (let i = 0; i < 3; i++) pick.push(set.tongue[(d * 3 + i) % set.tongue.length]);
    return set.order.filter(k => pick.includes(k));
  }

  [{ name: "Разминка для язычка", keys: daySet() },
   { name: "Артикуляционная гимнастика", keys: set.order }].forEach(gr => {
    const gi = engine.groups.findIndex(g => g.name === gr.name);
    if (gi < 0) return;
    const gnum = 21 + gi;
    const idxs = [];
    engine.pics.forEach((p, i) => { if (p.g === gnum && p.kind === "gym") idxs.push(i); });
    if (!idxs.length) return;
    const newPics = gr.keys.map((key, index) => {
      const ex = set.exercises[key];
      return {
        kind: "ng", t: tag, g: gnum, wide: true, alpha: true,
        title: ex.title, level: "Артикуляционная гимнастика",
        thumb: "assets/razminka/n_" + ex.poses[0].girl + ".webp", round: ex, number: index + 1, total: gr.keys.length, steps: [{}],
        info: { skill: ex.skill, say: "Сядьте рядом, лучше перед зеркалом. Прочитайте фразу, покажите движение сами и только потом нажмите «Начать»." }
      };
    });
    const at = idxs[0];
    for (let i = idxs.length - 1; i >= 0; i--) engine.pics.splice(idxs[i], 1);
    engine.pics.splice(at, 0, ...newPics);
  });

  const active = () => states.get(PICS[cur]);
  const picture = src => { const image = document.createElement("img"); image.src = src; image.alt = ""; image.draggable = false; return image; };
  function button(label, kind, action, success) {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "ng-btn " + kind;
    element.textContent = label;
    if (success) element.dataset.ok = "1";
    element.addEventListener("click", event => { event.stopPropagation(); if (element.disabled) return; action(element); });
    return element;
  }

  const isMuted = () => typeof muted !== "undefined" && muted;
  let toneAC = null;
  function beep(pair, type) {
    if (isMuted() || !pair) return;
    try {
      toneAC = toneAC || new (window.AudioContext || window.webkitAudioContext)();
      if (toneAC.state === "suspended") toneAC.resume();
      const t = toneAC.currentTime, osc = toneAC.createOscillator(), gain = toneAC.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(pair[0], t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, pair[1]), t + .16);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.06, t + .02);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .2);
      osc.connect(gain); gain.connect(toneAC.destination);
      osc.start(t); osc.stop(t + .22);
    } catch (error) {}
  }
  function fxSound(name, arg) { try { if (typeof fx === "function") fx(name, arg); } catch (error) {} }
  /* Сочные звуки рта (синтез WebAudio, без файлов): короткий поп губ / чок лошадки. */
  function mouthPop(scale) {
    if (isMuted()) return;
    try {
      toneAC = toneAC || new (window.AudioContext || window.webkitAudioContext)();
      if (toneAC.state === "suspended") toneAC.resume();
      const ctx = toneAC, t = ctx.currentTime;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      const f0 = 480 * (scale || 1);
      osc.type = "sine";
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(60, f0 * 0.22), t + .09);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.5, t + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .13);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + .15);
      // шумовой щелчок поверх — «живость» звука губ
      const len = Math.floor(ctx.sampleRate * .05);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1600 * (scale || 1); bp.Q.value = 1.1;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(.28, t);
      ng.gain.exponentialRampToValueAtTime(.0001, t + .06);
      src.connect(bp); bp.connect(ng); ng.connect(ctx.destination);
      src.start(t);
    } catch (error) {}
  }
  function cluck() {
    mouthPop(1.25);
    setTimeout(() => mouthPop(0.95), 70);
  }
  function celebrate() { try { if (typeof chime === "function") chime(); } catch (error) {} }

  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function clearRunTimers(state) {
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    if (state.interval) { clearInterval(state.interval); state.interval = null; }
  }

  function closeHint(state) { if (state.hint) { state.hint.remove(); state.hint = null; } }
  function openHint(state) {
    closeHint(state);
    const ex = state.ex;
    const overlay = document.createElement("div"); overlay.className = "rz-hint";
    const card = document.createElement("div"); card.className = "rz-hint-card";
    const label = document.createElement("p"); label.className = "rz-hint-label"; label.textContent = "Подсказка для взрослого";
    const word = document.createElement("div"); word.className = "rz-hint-word"; word.textContent = "«" + ex.say + "»";
    const note = document.createElement("p"); note.className = "rz-hint-note";
    note.textContent = ex.how + " " + ex.repsText + " Нажмите вне карточки, чтобы закрыть.";
    card.append(label, word, note);
    overlay.append(card);
    overlay.addEventListener("click", event => { event.stopPropagation(); if (event.target === overlay) closeHint(state); });
    state.root.append(overlay);
    state.hint = overlay;
  }
  function starBurst(state, x, y) {
    const sx = x == null ? 50 : x, sy = y == null ? 45 : y;
    try { if (typeof gxStars === "function") { gxStars(state.root, sx, sy, 16); return; } } catch (error) {}
    const box = document.createElement("div"); box.className = "rz-stars";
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

  const LAYOUT = set.layout || { animalCx: 29, girlCx: 70, elemH: 62, bboxBottom: 87, canvasW: 1200, canvasH: 1040, bboxH: 880, bboxMarginBottom: 80 };

  function faceStack(keys, cx, curKey) {
    const wrap = document.createElement("div"); wrap.className = "rz-face";
    wrap.style.left = cx + "%";
    wrap.style.height = LAYOUT.elemH + "%";
    wrap.style.aspectRatio = LAYOUT.canvasW + " / " + LAYOUT.canvasH;
    wrap.style.bottom = ((100 - LAYOUT.bboxBottom) - (LAYOUT.bboxMarginBottom / LAYOUT.canvasH) * LAYOUT.elemH) + "%";
    wrap.style.transformOrigin = "50% 100%";
    const inner = document.createElement("div"); inner.className = "rz-face-in";
    const imgs = {};
    keys.forEach(k => {
      const im = picture("assets/razminka/n_" + k + ".webp");
      im.dataset.k = k;
      if (k === curKey) im.classList.add("on");
      im.style.opacity = k === curKey ? "1" : "0";
      inner.append(im);
      imgs[k] = im;
    });
    wrap.append(inner);
    return { wrap, imgs };
  }
  function haloEl(cx) {
    const el = document.createElement("div"); el.className = "rz-halo";
    el.style.left = cx + "%";
    el.style.top = (LAYOUT.bboxBottom - (LAYOUT.bboxH / LAYOUT.canvasH) * LAYOUT.elemH / 2) + "%";
    return el;
  }

  function mainLabel(state) {
    const free = state.phase === "run" && state.steps && state.steps[state.i] && state.steps[state.i].hold;
    return free ? "Отпустили ✓" : state.phase === "run" ? "❚❚ Пауза" : state.phase === "pause" ? "▶ Дальше" : state.phase === "done" ? "↻ Ещё раз" : "▶ Начать";
  }
  function renderButtons(state) {
    const label = mainLabel(state);
    if (state.btnLabel === label) return;
    state.btnLabel = label;
    const controls = state.els.controls;
    controls.replaceChildren();
    controls.append(button("Подсказка", "soft", () => openHint(state)));
    controls.append(button(label, "green", ev => toggle(state, ev), state.phase === "done"));
  }
  function drawDots(state) {
    [...state.els.dots.children].forEach((dot, i) => {
      dot.className = "rz-dot" + (i < state.dotsDone ? " done" : i === state.dotsDone && state.phase === "run" ? " now" : "");
    });
  }
  function updateBig(state) {
    const b = state.els.big;
    if (b.textContent !== (state.bigText || "")) {
      b.textContent = state.bigText || "";
      b.className = "rz-big" + (state.bigNum ? " num" : "");
      if (state.bigText) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
    }
  }
  function applyUpdates(state) {
    const pairKey = state.cur.girl + "|" + state.cur.animal;
    if (state.lastPairKey !== pairKey) {
      state.lastPairKey = pairKey;
      const xtra = EXTRA[state.ex.key] || {};
      const leanA = xtra.lean ? state.leanSide * xtra.lean : 0;
      const leanG = xtra.lean ? state.leanSide * xtra.lean * 0.5 : 0;
      state.els.animalWrap.style.transform = "translateX(-50%) rotate(" + leanA + "deg)";
      state.els.girlWrap.style.transform = "translateX(-50%) rotate(" + leanG + "deg)";
      for (const k in state.els.animalImgs) state.els.animalImgs[k].style.opacity = k === state.cur.animal ? "1" : "0";
      for (const k in state.els.girlImgs) state.els.girlImgs[k].style.opacity = k === state.cur.girl ? "1" : "0";
    }
    updateBig(state);
    drawDots(state);
    const st = state.phase === "done" ? state.ex.praise : state.ex.say;
    if (state.els.status.textContent !== st) state.els.status.textContent = st;
    state.els.word.hidden = state.phase !== "done";
    if (state.phase === "done") state.els.word.textContent = state.ex.word;
    renderButtons(state);
  }

  function buildScene(state) {
    const { root, ex } = state;
    root.replaceChildren();
    root.className = "ng rz-root";
    const x = EXTRA[ex.key] || {};
    const girlKeys = [...new Set([ex.rest, x.ready, ...(ex.poses || []), x.mid, x.joy, { girl: "girl_10" }].filter(Boolean).map(p => p.girl))];
    const animalKeys = [...new Set([ex.rest, x.ready, ...(ex.poses || []), x.mid, x.joy].filter(Boolean).map(p => p.animal))];
    const scene = document.createElement("div"); scene.className = "rz-scene";
    const bg = picture("assets/razminka/" + (x.bg || set.bg || "bg_abstract.webp"));
    bg.className = "rz-bg";
    scene.append(bg);
    scene.append(haloEl(LAYOUT.animalCx));
    scene.append(haloEl(LAYOUT.girlCx));
    const aSt = faceStack(animalKeys, LAYOUT.animalCx, state.cur.animal);
    const gSt = faceStack(girlKeys, LAYOUT.girlCx, state.cur.girl);
    scene.append(aSt.wrap, gSt.wrap);
    const big = document.createElement("div"); big.className = "rz-big";
    scene.append(big);
    const dots = document.createElement("div"); dots.className = "rz-dots";
    for (let i = 0; i < (state.dotsTotal || 0); i++) dots.append(document.createElement("i"));
    const status = document.createElement("div"); status.className = "ng-top";
    const word = document.createElement("div"); word.className = "ng-word"; word.hidden = true;
    const controls = document.createElement("div"); controls.className = "ng-act";
    state.els = { scene, bg, dots, status, word, controls, big, animalWrap: aSt.wrap, girlWrap: gSt.wrap, animalImgs: aSt.imgs, girlImgs: gSt.imgs };
    state.btnLabel = null;
    state.lastPairKey = state.cur.girl + "|" + state.cur.animal;
    root.append(scene, dots, status, word, controls);
    applyUpdates(state);
  }

  function plan(state) {
    const ex = state.ex, x = EXTRA[ex.key] || {}, steps = [];
    const add = (d, run) => steps.push({ d: d * tempo, run });
    const go = pair => { state.cur = pair; };
    const lean = side => { state.leanSide = side || 0; };
    const big = (text, num) => { state.bigText = text; state.bigNum = !!num; };
    const dots = n => { state.dotsDone = n; };

    if (x.type === "hold") {
      state.dotsTotal = x.reps;
      for (let r = 0; r < x.reps; r++) {
        if (x.ready) add(.55, () => { go(x.ready); lean(0); big(""); });
        add(.8, () => { go(ex.poses[0]); lean(0); big(ex.word); mouthPop(0.95); beep(ex.toneA); });
        if (holdN === 0) {
          steps.push({ d: Infinity, hold: true, run: () => { big("1", true); state.count = 1; } });
        } else {
          for (let n = 1; n <= holdN; n++) add(.82, () => {
            big(String(n), true); fxSound("tick");
            if (n === holdN && x.joy) go(x.joy);
          });
        }
        add(.9, () => { go(ex.rest); lean(0); big(x.off || "Отдыхаем"); dots(r + 1); beep(ex.toneB); });
        add(.55, () => big(""));
      }
    } else if (x.type === "circle") {
      state.dotsTotal = x.count;
      add(.8, () => { go(x.ready || ex.rest); lean(0); big("Приготовились"); });
      for (let r = 0; r < x.count; r++) {
        const back = r >= x.count / 2;
        for (let i = 0; i < 6; i++) {
          const n = back ? (6 - i) % 6 : i;
          add(.46, () => {
            go(ex.poses[n]); lean(0);
            if (i === 0) { big(back ? "Обратно" : "По кругу"); beep(back ? [420, 520] : [520, 660], "triangle"); }
          });
        }
        add(.05, () => dots(r + 1));
      }
      add(.7, () => { go(x.ready || ex.rest); lean(0); big(""); });
      add(.7, () => { go(ex.rest); lean(0); });
    } else {
      const k = x.fast ? .62 : 1;
      state.dotsTotal = x.count;
      add(.8, () => { go(x.ready || ex.rest); lean(0); big("Приготовились"); });
      const total = x.half ? x.count * 2 : x.count;
      for (let i = 0; i < total; i++) {
        const first = i % 2 === 0, pair = first ? ex.poses[0] : ex.poses[1];
        if (x.mid && i > 0) add(.22 * k, () => { go(x.mid); lean(0); });
        add((x.mid ? .82 : 1) * k, () => {
          go(pair); lean(first ? -1 : 1); big(first ? x.wa : x.wb);
          if (ex.key === "horse") cluck();
          else if (first) mouthPop(1.15);
          else mouthPop(0.8);
          if (ex.tick) fxSound("gymtick", first ? 1 : .85);
          else { const f = first ? ex.toneA[0] : ex.toneB[0]; beep([f, f * 1.1], "triangle"); }
          dots(x.half ? Math.floor(i / 2) + 1 : i + 1);
        });
      }
      add(.7, () => { go(x.mid || x.ready || ex.rest); lean(0); big(""); });
      add(.7, () => { go(ex.rest); lean(0); });
    }
    return steps;
  }

  function stepRun(state) {
    clearTimeout(state.timer); state.timer = null;
    if (active() !== state || state.phase !== "run") return;
    const s = state.steps[state.i];
    if (!s) { finish(state); return; }
    s.run();
    applyUpdates(state);
    if (s.hold) {
      clearInterval(state.interval);
      state.interval = setInterval(() => {
        if (state.phase !== "run") return;
        state.count++;
        state.bigText = String(state.count); state.bigNum = true;
        updateBig(state);
        fxSound("tick");
      }, 900 * tempo);
      renderButtons(state);
      return;
    }
    state.timer = setTimeout(() => { state.i++; stepRun(state); }, s.d * 1000);
  }

  function startPlan(state) {
    clearRunTimers(state);
    closeHint(state);
    state.steps = plan(state);
    state.i = 0;
    state.phase = "run";
    state.dotsDone = 0;
    state.count = 0;
    state.btnLabel = null;
    stepRun(state);
  }

  function finish(state) {window.familyDone?.(32);
    clearRunTimers(state);
    state.phase = "done";
    const x = EXTRA[state.ex.key] || {};
    state.cur = x.joy || state.ex.poses[state.ex.poses.length - 1];
    state.leanSide = 0;
    state.bigText = x.endWord || "Молодец!";
    state.bigNum = false;
    state.dotsDone = state.dotsTotal;
    state.btnLabel = null;
    applyUpdates(state);
    celebrate();
    let usedBurst = false;
    try { if (typeof burst === "function") { burst(state.root); usedBurst = true; } } catch (error) {}
    if (!usedBurst) starBurst(state, 50, 45);
    try { if (typeof doneQ !== "undefined") doneQ(tag + ":" + cur); } catch (error) {}
  }

  function toggle(state, el) {
    if (el) el.disabled = true;
    closeHint(state);
    if (state.phase === "idle" || state.phase === "done") { startPlan(state); return; }
    if (state.phase === "run") {
      if (state.steps[state.i] && state.steps[state.i].hold) {
        clearInterval(state.interval); state.interval = null;
        state.i++; stepRun(state); return;
      }
      clearRunTimers(state);
      state.phase = "pause";
      state.btnLabel = null;
      applyUpdates(state);
      return;
    }
    if (state.phase === "pause") {
      state.phase = "run";
      stepRun(state);
    }
  }

  function resetToIdle(state) {
    clearRunTimers(state);
    state.phase = "idle";
    state.steps = null; state.i = 0;
    state.cur = state.ex.rest;
    state.leanSide = 0;
    state.bigText = ""; state.bigNum = false;
    state.dotsDone = 0;
    state.btnLabel = null;
    const x = EXTRA[state.ex.key] || {};
    applyUpdates(state);
  }

  function sidePanel(state) {
    const ex = state.ex, x = EXTRA[ex.key] || {};
    const panel = document.getElementById("side");
    if (!panel) return;
    const btn = (v, t, now, attr) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn" + (now === v ? " on" : ""); b.dataset[attr] = v; b.textContent = t;
      return b;
    };
    const blocks = [
      ["Что делает взрослый", "Прочитайте фразу «" + ex.say + "»: девочка и зверёк сами покажут движение и будут держать позу со счётом. Вместе повторяйте перед зеркалом; пауза — кнопкой «❚❚ Пауза»."],
      ["Отрабатываем", ex.title + ". " + ex.skill],
      ["Как выполнять", ex.how + " " + ex.repsText],
      ["Перенос", set.home]
    ];
    panel.replaceChildren();
    blocks.forEach(([heading, body]) => {
      const h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = heading; p.textContent = body; panel.append(h, p);
    });
    const askT = document.createElement("div"); askT.className = "ask"; askT.textContent = "Темп";
    const optsT = document.createElement("div"); optsT.className = "gy-opts";
    optsT.append(btn(1.35, "Медленно", tempo, "t"), btn(1, "Средне", tempo, "t"), btn(.72, "Быстро", tempo, "t"));
    panel.append(askT, optsT);
    if (x.type === "hold") {
      const askH = document.createElement("div"); askH.className = "ask"; askH.textContent = "Сколько держать";
      const optsH = document.createElement("div"); optsH.className = "gy-opts";
      optsH.append(btn(3, "До 3", holdN, "h"), btn(5, "До 5", holdN, "h"), btn(10, "До 10", holdN, "h"), btn(0, "По кнопке", holdN, "h"));
      const tip = document.createElement("div"); tip.className = "tip";
      tip.textContent = "«По кнопке»: счёт идёт, пока вы не нажмёте «Отпустили».";
      panel.append(askH, optsH, tip);
    }
    const re = document.createElement("button");
    re.type = "button"; re.className = "btn"; re.textContent = "🔁 Заново";
    re.style.marginTop = "12px";
    re.onclick = () => { resetToIdle(state); try { SFX.all(); } catch (e) {} };
    panel.append(re);
    panel.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tempo = +b.dataset.t; resetToIdle(state); sidePanel(state); });
    panel.querySelectorAll("[data-h]").forEach(b => b.onclick = () => { holdN = +b.dataset.h; resetToIdle(state); sidePanel(state); });
    panel.scrollTop = 0;
  }

  engine.make = (slide, item) => {
    if (item.t !== tag) return previous.make(slide, item);
    const root = document.createElement("div");
    root.className = "ng rz-root";
    slide.append(root);
    const st = { root, picture: item, ex: item.round, index: item.number - 1, phase: "idle", cur: item.round.rest, steps: null, i: 0, count: 0, timer: null, interval: null, leanSide: 0, bigText: "", bigNum: false, dotsTotal: 0, dotsDone: 0, hint: null, els: null, btnLabel: null, lastPairKey: null, sceneBuilt: false };
    const x = EXTRA[item.round.key] || {};
    st.dotsTotal = x.type === "hold" ? x.reps : (x.count || 0);
    states.set(item, st);
    // предзагрузка всех поз (декодирование до первой смены — без белых вспышек)
    const preloadKeys = new Set();
    [item.round.rest, x.ready, ...(item.round.poses || []), x.mid, x.joy, { girl: "girl_10" }].filter(Boolean).forEach(p => { preloadKeys.add(p.girl); preloadKeys.add(p.animal); });
    preloadKeys.forEach(k => {
      if (!k) return;
      const im = new Image();
      im.src = "assets/razminka/n_" + k + ".webp";
      if (im.decode) im.decode().catch(() => {});
    });
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    if (!state.sceneBuilt) { buildScene(state); state.sceneBuilt = true; }
    if (state.phase === "run" && !state.timer && !state.interval) stepRun(state);
  };
  engine.side = () => {
    const state = active();
    if (!state) return previous.side();
    sidePanel(state);
  };
  engine.stop = () => {
    const state = active();
    if (state) clearRunTimers(state);
    clearTimers();
    previous.stop();
  };
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Разминка, упражнение " + item.number + " из " + item.total : previous.pos(item);
})();
