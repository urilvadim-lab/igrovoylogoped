/* «Автомойка» — ребёнок называет простое слово, взрослый нажимает «Получилось»,
   машина меняется на глазах: мокнет, пенится, моется, смывается, вытирается, уезжает чистой. */
(() => {
  "use strict";
  const set = window.AM_SET, engine = window.NG;
  if (!set || !engine) return;
  const group = 21 + engine.groups.length;
  const tag = "am-moyka";
  const previous = { make: engine.make, render: engine.render, side: engine.side, stop: engine.stop, order: engine.order, pos: engine.pos };
  const states = new Map();
  const timers = new Set();
  const soundPlayers = new Map();
  const flights = new Set();

  addEventListener("DOMContentLoaded", () => document.getElementById("snd")?.addEventListener("click", () => { if (muted) soundPlayers.forEach(player => player.pause()); }));
  function sound(file, volume = .35) {
    if (muted || !file) return;
    let player = soundPlayers.get(file);
    if (!player) { player = new Audio(set.folder + file); player.preload = "auto"; player.volume = volume; soundPlayers.set(file, player); }
    try { player.currentTime = 0; player.play().catch(() => {}); } catch (error) {}
  }
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function stopFlights() {
    clearTimers();
    flights.forEach(a => { try { a.cancel(); } catch (error) {} });
    flights.clear();
  }
  function animate(el, frames, opts) {
    const a = el.animate(frames, opts);
    flights.add(a);
    a.onfinish = () => flights.delete(a);
    return a;
  }

  engine.groups.push({ name: set.name });
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push([["Мойка машины по шагам", "Мочить, пена, мыть, вода, тереть, чистая: ребёнок называет следующее действие, машина меняется"]]);
  set.rounds.forEach((round, index) => engine.pics.push({
    kind: "ng", t: tag, g: group, wide: true, alpha: true,
    title: round.title, level: "Слоги и первые слова",
    thumb: set.folder + set.bg, round, number: index + 1, total: set.rounds.length, steps: [{}],
    info: { skill: set.aim, say: "Прочитайте вопрос и подождите ответ ребёнка. «Получилось» запускает действие, «Подсказка» открывает слово для взрослого." }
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

  /* слои по шагам: [готовность, после действия] — грязь уходит постепенно, пена появляется и смывается */
  const DIRT_READY = [1, .45, .45, .3, .12, 0];
  const DIRT_DONE = [.45, .45, .3, .12, 0, 0];
  const FOAM_READY = [0, 0, 1, 1, 0, 0];
  const FOAM_DONE = [0, 1, 1, 0, 0, 0];

  function closeHint(state) {
    if (state.hint) { state.hint.remove(); state.hint = null; }
  }
  function openHint(state) {
    if (state.phase !== "ready") return;
    closeHint(state);
    const round = state.round;
    const overlay = document.createElement("div");
    overlay.className = "am-hint";
    const card = document.createElement("div");
    card.className = "am-hint-card";
    const label = document.createElement("p"); label.className = "am-hint-label"; label.textContent = "Подсказка для взрослого";
    const word = document.createElement("div"); word.className = "am-hint-word"; word.textContent = round.answer;
    const note = document.createElement("p"); note.className = "am-hint-note";
    note.textContent = "Скажите ребёнку: «" + round.phrase + "». Принимайте любое понятное слово, слог или звук. Нажмите вне карточки, чтобы закрыть.";
    card.append(label, word, note);
    overlay.append(card);
    overlay.addEventListener("click", event => { if (event.target === overlay) closeHint(state); });
    state.root.append(overlay);
    state.hint = overlay;
  }

  function drawDots(state) {
    const idx = state.roundIndex;
    [...state.dots.children].forEach((dot, i) => {
      dot.className = "am-dot" + (i < idx || (i === idx && state.phase === "done") ? " done" : i === idx ? " now" : "");
    });
  }

  function draw(state) {
    stopFlights();
    const { root, picture: item } = state, round = item.round, idx = state.roundIndex;
    root.replaceChildren();
    root.className = "ng am-root";
    state.hint = null;

    const bg = picture(set.bg); bg.className = "am-bg";
    const carWrap = document.createElement("div");
    carWrap.className = "am-carwrap" + (idx === 0 && state.phase === "ready" ? " arrive" : "");
    const car = picture("car.webp"); car.className = "am-car-img";
    const dirt = picture("dirt_layer.webp"); dirt.className = "am-layer am-dirt";
    const foam = picture("foam_layer.webp"); foam.className = "am-layer am-foam";
    const shine = document.createElement("div"); shine.className = "am-shine";
    carWrap.append(car, dirt, foam, shine);

    const streams = document.createElement("div");
    streams.className = "am-streams";
    set.streams.forEach(x => {
      const s = document.createElement("i");
      s.style.left = x + "%";
      streams.append(s);
    });
    const spray = document.createElement("div"); spray.className = "am-spray";
    const brush = picture("brush.webp"); brush.className = "am-brush";
    const towel = picture("towel.webp"); towel.className = "am-towel";
    const dots = document.createElement("div"); dots.className = "am-dots";
    set.rounds.forEach(() => dots.append(document.createElement("i")));
    const status = document.createElement("div"); status.className = "am-status";
    const controls = document.createElement("div"); controls.className = "ng-act";

    Object.assign(state, { carWrap, dirtImg: dirt, foamImg: foam, shine, streams, spray, brush, towel, dots, status, controls });
    root.append(bg, carWrap, streams, spray, brush, towel, dots, status, controls);

    const done = state.phase === "done";
    dirt.style.opacity = done ? DIRT_DONE[idx] : DIRT_READY[idx];
    foam.style.opacity = done ? FOAM_DONE[idx] : FOAM_READY[idx];
    if (idx === set.rounds.length - 1 && done) carWrap.style.opacity = "0"; /* машина уехала */
    status.textContent = done ? "Молодец! " + round.praise : round.question;
    drawDots(state);
    state.act = act;
    act();

    function act() {
      controls.replaceChildren();
      if (state.phase === "ready") {
        controls.append(
          button("Подсказка", "soft", () => openHint(state)),
          button("✓ Получилось", "green", () => play(state))
        );
      } else if (state.phase === "done") {
        controls.append(
          button("Повторить", "soft", () => reset(state)),
          button("Дальше", "green", element => { element.disabled = true; next(); })
        );
      }
    }
  }

  function setLayers(state, idx, foamV, dirtV) {
    state.foamImg.style.opacity = foamV;
    state.dirtImg.style.opacity = dirtV;
  }

  function play(state) {
    if (state.phase !== "ready") return;
    closeHint(state);
    stopFlights();
    const round = state.round, idx = state.roundIndex;
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run;
    state.controls.replaceChildren();
    state.status.textContent = "Смотри!";
    sound(round.sound, .4);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finish = () => {
      if (state.run !== run || state.phase !== "playing") return;
      state.streams.classList.remove("on");
      state.spray.classList.remove("on");
      state.brush.style.opacity = "0";
      state.towel.style.opacity = "0";
      state.carWrap.classList.remove("moving");
      if (!muted && typeof chime === "function") chime();
      if (typeof gxStars === "function") gxStars(state.root, 50, 55, 14);
      later(() => {
        if (state.run !== run) return;
        state.phase = "done";
        if (typeof doneQ !== "undefined") doneQ.add(tag + ":" + cur);
        state.status.textContent = "Молодец! " + round.praise;
        drawDots(state);
        state.act();
      }, reduced ? 100 : 650);
    };

    const applyDone = () => { if (state.run === run) setLayers(state, idx, FOAM_DONE[idx], DIRT_DONE[idx]); };

    if (reduced) {
      applyDone();
      later(finish, 800);
      return;
    }

    if (round.actionK === "wet") {
      state.streams.classList.add("on");
      state.carWrap.classList.add("moving");
      applyDone();
      later(finish, 2100);
    } else if (round.actionK === "foam") {
      state.spray.classList.add("on");
      applyDone();
      later(finish, 2100);
    } else if (round.actionK === "scrub") {
      state.brush.style.opacity = "1";
      animate(state.brush, [
        { left: "73%", transform: "translateY(0) rotate(6deg)" },
        { left: "38%", transform: "translateY(3cqh) rotate(-8deg)", offset: .35 },
        { left: "58%", transform: "translateY(-1cqh) rotate(5deg)", offset: .65 },
        { left: "44%", transform: "translateY(2cqh) rotate(-5deg)" }
      ], { duration: 2300, easing: "ease-in-out", fill: "forwards" });
      applyDone();
      later(finish, 2500);
    } else if (round.actionK === "wipe") {
      state.towel.style.opacity = "1";
      animate(state.towel, [
        { left: "31%", transform: "translateY(0) rotate(-4deg)" },
        { left: "66%", transform: "translateY(2cqh) rotate(6deg)", offset: .5 },
        { left: "40%", transform: "translateY(1cqh) rotate(-3deg)" }
      ], { duration: 2200, easing: "ease-in-out", fill: "forwards" });
      later(() => { if (state.run === run) { applyDone(); state.shine.classList.add("on"); sound("sparkle.wav", .25); } }, 1100);
      later(finish, 2500);
    } else if (round.actionK === "exit") {
      state.shine.classList.add("on");
      state.carWrap.classList.add("moving");
      const a = animate(state.carWrap, [
        { transform: "translateX(0)" },
        { transform: "translateX(38cqw)", offset: .55 },
        { transform: "translateX(82cqw)" }
      ], { duration: 2600, easing: "ease-in", fill: "forwards" });
      a.onfinish = () => { flights.delete(a); if (state.run === run) state.carWrap.style.opacity = "0"; };
      later(finish, 2700);
    } else {
      applyDone();
      later(finish, 1200);
    }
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
    root.className = "ng am-root";
    slide.append(root);
    states.set(item, { root, picture: item, round: item.round, roundIndex: item.number - 1, phase: "ready", run: 0, hint: null });
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    if (state.phase === "playing") { stopFlights(); state.phase = "ready"; state.run = (state.run || 0) + 1; }
    draw(state);
  };
  engine.side = () => {
    const state = active();
    if (!state) return previous.side();
    const round = state.round, panel = document.getElementById("side");
    panel.replaceChildren();
    const blocks = [
      ["Что делает взрослый", "Прочитайте вопрос и подождите 5–10 секунд. Принимайте слово, слог, звук или жест. Когда ребёнок ответил, нажмите «Получилось» — машина начнёт действовать."],
      ["Вопрос", round.adult],
      ["Какой ответ принимаем", round.accepts.join(", ") + ". Подойдёт и слог, и звукоподражание — чистота слова здесь не главное."],
      ["Если трудно", "Нажмите «Подсказку»: слово увидите только вы. Скажите его ребёнку и вместе повторите. Если слово пока недоступно, сами назовите действие и нажмите «Получилось»."],
      ["После ответа", round.comment + " Можно спросить ещё: «Что получилось? Какая машина стала?»"],
      ["Перенос", "Дома мойте игрушечную машинку в той же последовательности и просите называть каждый шаг: мочить, пена, мыть, вода, тереть, чистая."]
    ];
    blocks.forEach(([heading, body]) => {
      const h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = heading; p.textContent = body; panel.append(h, p);
    });
    panel.scrollTop = 0;
  };
  engine.stop = () => { stopFlights(); soundPlayers.forEach(player => player.pause()); previous.stop(); };
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Шаг вода и пена " + item.number + " из " + item.total : previous.pos(item);
})();
