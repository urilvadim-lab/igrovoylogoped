/* «Что дать Мишке?» — четыре дела: ребёнок называет предмет, взрослый отмечает ответ,
   предмет появляется и Мишка им пользуется. Данные и тексты — в set_chto_dat_mishke.js. */
(() => {
  "use strict";
  const set = window.CD_SET, engine = window.NG;
  if (!set || !engine) return;
  const group = 21 + engine.groups.length;
  const tag = "cd-mishke";
  const previous = { make: engine.make, render: engine.render, side: engine.side, stop: engine.stop, order: engine.order, pos: engine.pos };
  const states = new Map();
  const timers = new Set();
  const soundPlayers = new Map();
  let flight = null;

  addEventListener("DOMContentLoaded", () => document.getElementById("snd")?.addEventListener("click", () => { if (muted) soundPlayers.forEach(player => player.pause()); }));
  let voiceOn = true;
  function playVoice(file) {
    if (!voiceOn || muted || !file) return null;
    try { const a = new Audio("assets/oy_smotri/" + file); a.volume = .95; a.play().catch(() => {}); return a; } catch (error) { return null; }
  }
  function sound(file, volume = .36) {
    if (muted || !file) return;
    let player = soundPlayers.get(file);
    if (!player) { player = new Audio("assets/oy_smotri/" + file); player.preload = "auto"; player.volume = volume; soundPlayers.set(file, player); }
    try { player.currentTime = 0; player.play().catch(() => {}); } catch (error) {}
  }
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function stopFlight() {
    clearTimers();
    if (flight) { try { flight.cancel(); } catch (error) {} flight = null; }
  }

  engine.groups.push({ name: set.name });
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push([["Девять дел", "Кисть и краски, ложка и каша, мяч и ворота, ключ и шкатулка, зонтик в дождь, зубная щётка, лейка для цветка, расчёска и полотенце: ребёнок называет нужный предмет"], ["Пикник", "Солнечная шляпа, вода, одеяло, салфетки, фотоаппарат, бинокль, пузыри, пакет для мусора и фонарик: Мишка в парке"]]);
  set.rounds.forEach((round, index) => engine.pics.push({
    kind: "ng", t: tag, g: group, wide: true, alpha: true,
    title: round.title, level: "Первые слова",
    thumb: set.folder + round.done, round, number: index + 1, total: set.rounds.length, steps: [{}],
    info: { skill: set.aim, say: "Прочитайте вопрос и подождите ответ ребёнка. «Получилось» показывает действие, Слово для взрослого — маленькая плашка слева внизу; нажатие скрывает его." }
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

  function draw(state) {
    stopFlight();
    const { root, picture: item } = state, round = item.round;
    root.replaceChildren();
    root.className = "ng cd-root";
    state.hint = null;

    const start = picture(round.start); start.className = "cd-img cd-start";
    const done = picture(round.done); done.className = "cd-img cd-done";
    done.style.opacity = state.phase === "done" ? "1" : "0";
    const world = document.createElement("div"); world.className = "cd-world";
    const blinkImg = round.blinkStart ? picture(round.blinkStart) : null;
    if (blinkImg) { blinkImg.className = "cd-blinkimg"; blinkImg.style.opacity = "0"; world.append(blinkImg); }
    state.blinkStartImg = blinkImg;
    const eyePatch = (file, rect, cls) => {
      const el = document.createElement("div");
      el.className = "cd-eye " + cls;
      el.style.backgroundColor = rect[4] || "#cf7a44";
      el.style.left = rect[0] + "%"; el.style.top = rect[1] + "%";
      el.style.width = rect[2] + "%"; el.style.height = rect[3] + "%";
      return el;
    };
    state.patchesStart = round.eyes ? round.eyes.start.map(rect => eyePatch(round.start, rect, "cd-eye-s")) : [];
    state.patchesDone = round.eyes ? round.eyes.done.map(rect => eyePatch(round.done, rect, "cd-eye-d")) : [];
    state.patchesDone.forEach(el => el.style.opacity = state.phase === "done" ? "1" : "0");
    if (round.steam) {
      const steam = document.createElement("div");
      steam.className = "cd-steam";
      steam.style.left = round.steam[0] + "%";
      steam.style.top = round.steam[1] + "%";
      for (let i = 0; i < 3; i++) steam.append(document.createElement("i"));
      world.append(steam);
    }
    if (round.sun) {
      const sun = document.createElement("div");
      sun.className = "cd-sun";
      sun.style.setProperty("--sx", round.sun[0] + "%");
      sun.style.setProperty("--sy", round.sun[1] + "%");
      world.append(sun);
    }
    if (round.chest) {
      const glowBox = document.createElement("div");
      glowBox.className = "cd-chest";
      glowBox.style.left = round.chest[0] + "%";
      glowBox.style.top = round.chest[1] + "%";
      glowBox.style.opacity = state.phase === "done" ? "1" : "0";
      for (let i = 0; i < 4; i++) glowBox.append(document.createElement("i"));
      world.append(glowBox);
      state.chestGlow = glowBox;
    }
    if (round.rain) {
      const rain = document.createElement("div");
      rain.className = "cd-rain";
      world.append(rain);
    }
    const thing = picture(round.item); thing.className = "cd-item";
    thing.style.width = round.itemWidth + "%";
    thing.style.left = round.from[0] + "%";
    thing.style.top = round.from[1] + "%";
    thing.style.opacity = "0";
    const glow = document.createElement("div"); glow.className = "cd-glow";
    glow.style.left = round.to[0] + "%"; glow.style.top = round.to[1] + "%";
    const status = document.createElement("div"); status.className = "cd-status";
    const controls = document.createElement("div"); controls.className = "ng-act";

    state.item = thing; state.doneImage = done; state.glow = glow; state.status = status; state.controls = controls;
    world.append(start, ...state.patchesStart, done, ...state.patchesDone);
    const wordChip = document.createElement("button");
    wordChip.type = "button"; wordChip.className = "cd-wordchip";
    const wordText = (round.answer || "").split(".")[0].trim();
    wordChip.textContent = wordText;
    wordChip.title = "Слово для взрослого. Нажмите, чтобы скрыть";
    wordChip.addEventListener("click", event => { event.stopPropagation(); wordChip.classList.toggle("off"); wordChip.textContent = wordChip.classList.contains("off") ? "•••" : wordText; });
    const voiceBtn = document.createElement("button");
    voiceBtn.type = "button"; voiceBtn.className = "cd-voicebtn";
    voiceBtn.textContent = voiceOn ? "🔊" : "🔇";
    voiceBtn.title = "Речь Мишки: вкл/выкл";
    voiceBtn.addEventListener("click", event => { event.stopPropagation(); voiceOn = !voiceOn; voiceBtn.textContent = voiceOn ? "🔊" : "🔇"; });
    root.append(world, thing, glow, status, controls);
    wordChip && root.append(wordChip, voiceBtn);
    if (state.phase === "done") {
      thing.style.opacity = "0";
      status.textContent = "Молодец!";
    } else {
      status.textContent = round.question;
    }
    state.act = act;
    act();
    /* Прелоад следующей сцены: без него быстрый переход показывал пустой кадр (UX-аудит, сцена 18). */
    try {
      const ni = set.rounds.indexOf(round) + 1;
      if (ni < set.rounds.length) { const nr = set.rounds[ni]; [["start", nr.start], ["done", nr.done], ["item", nr.item]].forEach(([, f]) => { if (f) { const im = new Image(); im.src = set.folder + f; } }); }
    } catch (e) {}
    /* Верхняя фраза сцены («Мишка рисует. Что дать Мишке?») играет сама при входе.
       Подсказок голосом нет совсем (решение автора). Одна кнопка «Получилось» — в кадре (дубль в навигации убран). */
    if (state.phase === "ready" && round.voice && (!state._voiced || state._voiced.key !== round.key + "#" + state.run)) {
      state._voiced = { key: round.key + "#" + state.run };
      later(() => playVoice(round.voice), 350);
    }

    function act() {
      controls.replaceChildren();
      if (state.phase === "ready") {
        controls.append(button("✓ Получилось", "green", () => {play(state, false);window.familyDone?.(51)}));
      } else if (state.phase === "done") {
        controls.append(
          button("Повторить", "soft", () => reset(state)),
          button("Дальше", "green", element => { element.disabled = true; next(); })
        );
      }
    }
  }

  function play(state, fromHint) {
    if (state.phase !== "ready") return;
    stopFlight();
    const round = state.round;
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run;
    state.controls.replaceChildren();
    state.status.textContent = fromHint ? "Смотри, что получится" : "Смотри!";
    sound(round.sound);

    const reveal = () => {
      if (state.run !== run || state.phase !== "playing") return;
      state.glow.classList.add("on");
      sound(round.finish, .3);
      later(() => {
        if (state.run !== run || state.phase !== "playing") return;
        state.doneImage.style.opacity = "1";
        if (round.voiceResult) playVoice(round.voiceResult);
        if (state.patchesDone) state.patchesDone.forEach(el => el.style.opacity = "1");
        if (state.patchesStart) state.patchesStart.forEach(el => el.style.opacity = "0");
        if (state.chestGlow) state.chestGlow.style.opacity = "1";
        state.item.style.opacity = "0";
        if (!muted && typeof chime === "function") chime();
        if (typeof gxStars === "function") gxStars(state.root, round.to[0], round.to[1], 14);
        later(() => {
          if (state.run !== run) return;
          state.phase = "done";
          if (typeof doneQ !== "undefined") doneQ.add(tag + ":" + cur);
          state.status.textContent = "Молодец!";
          state.act();
        }, 620);
      }, 300);
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      state.item.style.left = round.to[0] + "%";
      state.item.style.top = round.to[1] + "%";
      state.item.style.opacity = "1";
      later(reveal, 900);
    } else {
      state.item.style.opacity = "1";
      flight = state.item.animate([
        { left: round.from[0] + "%", top: round.from[1] + "%", opacity: 0, transform: "translate(-50%,-50%) scale(.5) rotate(-14deg)" },
        { left: round.from[0] + "%", top: round.from[1] + "%", opacity: 1, transform: "translate(-50%,-50%) scale(1) rotate(2deg)", offset: .22 },
        { left: round.to[0] + "%", top: round.to[1] + "%", opacity: 1, transform: "translate(-50%,-50%) scale(1.06) rotate(10deg)" }
      ], { duration: 900, easing: "ease-in-out", fill: "forwards" });
      flight.onfinish = () => {
        const animation = flight; flight = null;
        state.item.style.left = round.to[0] + "%";
        state.item.style.top = round.to[1] + "%";
        try { animation.cancel(); } catch (error) {}
        reveal();
      };
    }
  }

  function reset(state) {
    stopFlight();
    state.run = (state.run || 0) + 1;
    state.phase = "ready";
    state.doneImage.style.opacity = "0";
    if (state.patchesDone) state.patchesDone.forEach(el => el.style.opacity = "0");
    if (state.patchesStart) state.patchesStart.forEach(el => el.style.opacity = "1");
    if (state.chestGlow) state.chestGlow.style.opacity = "0";
    state.item.style.opacity = "0";
    state.item.style.left = state.round.from[0] + "%";
    state.item.style.top = state.round.from[1] + "%";
    state.glow.classList.remove("on");
    state.status.textContent = state.round.question;
    state.act();
  }

  engine.make = (slide, item) => {
    if (item.t !== tag) return previous.make(slide, item);
    const root = document.createElement("div");
    root.className = "ng cd-root";
    slide.append(root);
    states.set(item, { root, picture: item, round: item.round, phase: "ready", run: 0, hint: null });
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    if (state.phase === "playing") { stopFlight(); state.phase = "ready"; state.run = (state.run || 0) + 1; }
    draw(state);
  };
  engine.side = () => {
    const state = active();
    if (!state) return previous.side();
    const round = state.round, panel = document.getElementById("side");
    panel.replaceChildren();
    const blocks = [
      ["Что делает взрослый", "Прочитайте вопрос и подождите 5–10 секунд. Принимайте слово, слог, жест или взгляд. Когда ребёнок ответил, нажмите «Получилось»."],
      ["Вопрос", round.adult],
      ["Какой ответ принимаем", round.accepts.join(", ") + "."],
      ["Если трудно", "Сами назовите предмет (слово для взрослого — плашка слева внизу; нажатие её скрывает) и нажмите «Получилось» — Мишка покажет действие."],
      ["После ответа", round.comment],
      ["Перенос", "Дома оставьте нужный предмет у себя и подождите, пока ребёнок попросит его словом, слогом или жестом. Сразу отдайте предмет."]
    ];
    blocks.forEach(([heading, body]) => {
      const h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = heading; p.textContent = body; panel.append(h, p);
    });
    panel.scrollTop = 0;
  };
  engine.stop = () => { stopFlight(); previous.stop(); };
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Эпизод " + item.number + " из " + item.total : previous.pos(item);

  /* Пассивное моргание: патчи-копии глаз сжимаются на долю секунды, пока ребёнок думает. */
  (function blinkLoop() {
    setTimeout(() => {
      try {
        const state = active();
        if (state && !matchMedia("(prefers-reduced-motion: reduce)").matches && (state.phase === "ready" || state.phase === "done") && !(state.phase === "done" && state.round.noBlinkDone)) {
          const patches = state.phase === "done" ? state.patchesDone : state.patchesStart;
          if (patches && patches.length) {
            patches.forEach(el => { el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); });
            setTimeout(() => patches.forEach(el => el.classList.remove("on")), 270);
          } else if (state.phase === "ready" && state.blinkStartImg) {
            state.blinkStartImg.style.opacity = "1";
            setTimeout(() => { if (state.blinkStartImg) state.blinkStartImg.style.opacity = "0"; }, 180);
          }
        }
      } catch (error) {}
      blinkLoop();
    }, 2400 + Math.random() * 2800);
  })();
})();
