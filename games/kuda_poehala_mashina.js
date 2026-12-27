/* «Куда поехала машина?» — шесть движений: взрослый запускает движение, машина
   останавливается в конечной позиции, ребёнок называет действие одним глаголом.
   Траектории и тексты — в set_kuda_poehala_mashina.js. */
(() => {
  "use strict";
  const set = window.KP_SET, engine = window.NG;
  if (!set || !engine) return;
  const group = 21 + engine.groups.length;
  const tag = "kp-mashina";
  const previous = { make: engine.make, render: engine.render, side: engine.side, stop: engine.stop, order: engine.order, pos: engine.pos };
  const states = new Map();
  const timers = new Set();
  const soundPlayers = new Map();
  let flight = null;
  let reflFlight = null;
  let enginePlayer = null;

  addEventListener("DOMContentLoaded", () => document.getElementById("snd")?.addEventListener("click", () => { if (muted) { soundPlayers.forEach(player => player.pause()); engineStop(); } }));
  function sound(file, volume = .3) {
    if (muted || !file) return;
    let player = soundPlayers.get(file);
    if (!player) { player = new Audio("assets/oy_smotri/" + file); player.preload = "auto"; player.volume = volume; soundPlayers.set(file, player); }
    try { player.currentTime = 0; player.play().catch(() => {}); } catch (error) {}
  }
  function engineStart() {
    if (muted) return;
    if (!enginePlayer) { enginePlayer = new Audio("assets/kuda_poehala_mashina/engine.mp3"); enginePlayer.preload = "auto"; enginePlayer.volume = .5; }
    try { enginePlayer.currentTime = 0; enginePlayer.play().catch(() => {}); } catch (error) {}
  }
  function engineStop() {
    if (!enginePlayer) return;
    try { enginePlayer.pause(); enginePlayer.currentTime = 0; } catch (error) {}
  }
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function stopFlight() {
    engineStop();
    clearTimers();
    if (flight) { try { flight.cancel(); } catch (error) {} flight = null; }
    if (reflFlight) { try { reflFlight.cancel(); } catch (error) {} reflFlight = null; }
  }

  engine.groups.push({ name: set.name });
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push([["Девять движений машины", "Заехала в гараж, выехала из гаража, проехала возле дома, по мосту, на горку, с горки, через туннель, остановилась у светофора и поехала на зелёный свет: ребёнок называет действие одним простым глаголом"]]);
  set.rounds.forEach((round, index) => engine.pics.push({
    kind: "ng", t: tag, g: group, wide: true, alpha: true,
    title: round.title, level: "Развитие речи",
    thumb: round.bg, round, number: index + 1, total: set.rounds.length, steps: [{}],
    info: { skill: set.aim, say: "Нажмите «Показать движение» и дайте ребёнку досмотреть до конца. Потом спросите: «Что сделала машина?»" }
  }));

  /* Траектория: углы по направлению пути (в пикселях кадра), смещения по длине пути. */
  const ASPECT = 1672 / 941;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function track(round) {
    const pts = round.path, facing = round.facing || 1;
    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const dx = (pts[i][0] - pts[i - 1][0]) * ASPECT, dy = pts[i][1] - pts[i - 1][1];
      segs.push({ dx, dy, len: Math.hypot(dx, dy) || 1 });
    }
    const total = segs.reduce((s, v) => s + v.len, 0);
    const offsets = [0];
    let acc = 0;
    segs.forEach(seg => { acc += seg.len; offsets.push(acc / total); });
    const angles = pts.map((pt, i) => {
      if (round.straight) return 0;
      const before = segs[Math.max(0, i - 1)], after = segs[Math.min(segs.length - 1, i)];
      let dx = before.dx + after.dx, dy = before.dy + after.dy;
      if (!dx && !dy) { dx = after.dx; dy = after.dy; }
      const a = facing > 0 ? Math.atan2(dy, dx) : Math.atan2(-dy, -dx);
      return clamp(a * 180 / Math.PI, -24, 24);
    });
    const mid = offsets.findIndex(v => v >= .5);
    return { offsets, angles, mid: mid < 0 ? pts.length - 1 : mid };
  }
  const frameAt = (round, tr, i, pts) => {
    const pt = (pts || round.path)[i];
    return {
      left: pt[0] + "%", top: pt[1] + "%", width: pt[2] + "%",
      transform: `translate(-50%,-100%) rotate(${tr.angles[i].toFixed(1)}deg) scaleX(${round.facing || 1})`
    };
  };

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

  function closeHint(state) {
    if (state.hint) { state.hint.remove(); state.hint = null; }
  }
  function openHint(state) {
    if (state.phase !== "ready" && state.phase !== "waited") return;
    closeHint(state);
    const round = state.round;
    const overlay = document.createElement("div");
    overlay.className = "kp-hint";
    const card = document.createElement("div");
    card.className = "kp-hint-card";
    const label = document.createElement("p"); label.className = "kp-hint-label"; label.textContent = "Подсказка для взрослого";
    const word = document.createElement("div"); word.className = "kp-hint-word"; word.textContent = round.answer;
    const note = document.createElement("p"); note.className = "kp-hint-note";
    note.textContent = `Достаточно одного глагола: «${round.verb}». После ответа спросите: «${round.extra}» Нажмите вне карточки, чтобы закрыть.`;
    card.append(label, word, note);
    overlay.append(card);
    overlay.addEventListener("click", event => { if (event.target === overlay) closeHint(state); });
    state.root.append(overlay);
    state.hint = overlay;
  }

  function frontVisibleAt(state, index) {
    const round = state.round;
    if (!round.front) return false;
    if (round.frontFrom != null) return index >= round.frontFrom;
    if (round.frontUntil != null) return index <= round.frontUntil;
    return false;
  }
  function setFront(state, on) {
    if (state.frontImg) state.frontImg.style.opacity = on ? "1" : "0";
  }
  function reflAt(pt) {
    const x = pt[0], w = pt[2];
    const op = x < 32 ? 0 : x < 38 ? .3 * (x - 32) / 6 : x <= 57 ? .3 : x <= 65 ? .3 * (65 - x) / 8 : 0;
    return { left: ((x - 34) / 27 * 100) + "%", width: (w / 27 * 100) + "%", opacity: op };
  }
  function syncReflection(state, pt) {
    if (!state.reflImg || !pt) return;
    const r = reflAt(pt);
    state.reflImg.style.left = r.left;
    state.reflImg.style.width = r.width;
    state.reflImg.style.opacity = r.opacity;
  }
  function setLamp(state, color) {
    if (!state.lamps) return;
    Object.entries(state.lamps).forEach(([name, el]) => el.classList.toggle("on", name === color));
  }
  function setCar(state, index) {
    const round = state.round;
    let st, pts = round.path;
    if (round.tunnel2) {
      pts = state.tunnelPhase === 2 ? round.pathB : round.path;
      if (state.carImg) state.carImg.src = state.tunnelPhase === 2 ? round.car2 : round.car;
      st = frameAt(round, state.track, index, pts);
    } else {
      st = frameAt(round, state.track, index);
    }
    Object.assign(state.car.style, st);
    state.carIndex = index;
    setFront(state, frontVisibleAt(state, index));
    syncReflection(state, pts[index]);
  }

  function draw(state) {
    stopFlight();
    const { root, picture: item } = state, round = item.round;
    root.replaceChildren();
    root.className = "ng kp-root";
    state.hint = null;
    state.track = track(round);

    const bg = picture(round.bg); bg.className = "kp-bg";
    const carWrap = document.createElement("div");
    carWrap.className = "kp-car" + (round.straight ? " view" : "") + (round.splash ? " splash" : "");
    const carImg = picture(round.car || set.car); carImg.className = "kp-car-img";
    const dust = document.createElement("div"); dust.className = "kp-dust";
    for (let i = 0; i < 3; i++) dust.append(document.createElement("i"));
    carWrap.append(carImg, dust);
    let frontImg = null;
    if (round.front) { frontImg = picture(round.front); frontImg.className = "kp-front"; }
    const status = document.createElement("div"); status.className = "kp-status";
    const controls = document.createElement("div"); controls.className = "ng-act";

    state.car = carWrap; state.carImg = carImg; state.frontImg = frontImg; state.status = status; state.controls = controls; state.reflImg = null; state.lamps = null;
    root.append(bg);
    if (round.splash) {
      const puddle = document.createElement("div");
      puddle.className = "kp-puddle";
      const sheen = document.createElement("div"); sheen.className = "kp-sheen";
      const reflImg = picture(set.car); reflImg.className = "kp-refl";
      puddle.append(sheen, reflImg);
      root.append(puddle);
      state.reflImg = reflImg;
    }
    root.append(carWrap);
    if (frontImg) root.append(frontImg);
    if (round.splash) {
      const ripples = document.createElement("div");
      ripples.className = "kp-ripples";
      ripples.append(document.createElement("i"), document.createElement("i"));
      root.append(ripples);
    }
    if (round.lamp) {
      const lamps = document.createElement("div");
      lamps.className = "kp-lamps";
      const mk = cls => { const el = document.createElement("i"); el.className = cls; lamps.append(el); return el; };
      state.lamps = { red: mk("lr"), yellow: mk("ly"), green: mk("lg") };
      root.append(lamps);
      setLamp(state, "red");
    }
    root.append(status, controls);

    if (state.phase === "done" || state.phase === "waited") {
      setCar(state, round.tunnel2 && state.tunnelPhase === 2 ? round.pathB.length - 1 : round.path.length - 1);
      status.textContent = state.phase === "done" ? "Молодец! " + round.extra : round.question;
    } else {
      setCar(state, 0);
      status.textContent = round.startText;
    }
    state.act = act;
    act();

    function act() {
      controls.replaceChildren();
      if (state.phase === "ready") {
        controls.append(
          button("Подсказка", "soft", () => openHint(state)),
          button("Показать движение", "green", () => play(state))
        );
      } else if (state.phase === "waited") {
        controls.append(
          button("Подсказка", "soft", () => openHint(state)),
          button("Повторить движение", "soft", () => repeat(state)),
          button("✓ Получилось", "green", () => mark(state), true)
        );
      } else if (state.phase === "done") {
        controls.append(
          button("Повторить движение", "soft", () => repeat(state)),
          button("Дальше", "green", element => { element.disabled = true; next(); })
        );
      }
    }
  }

  function finishPlay(state, run) {
    if (state.run !== run || state.phase !== "playing") return;
    engineStop();
    if (state.round.tunnel2) state.tunnelPhase = 2;
    state.car.classList.remove("moving");
    sound(state.round.finish, .22);
    state.phase = "waited";
    state.status.textContent = state.round.question;
    state.act();
  }

  function repeat(state) {
    if (state.phase === "playing") return;
    closeHint(state);
    stopFlight();
    state.run = (state.run || 0) + 1;
    state.phase = "ready";
    setCar(state, 0);
    play(state);
  }

  function playTunnel(state, run) {
    const round = state.round;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const seq = [[1, 0], [1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [2, 2], [2, 3]];
      seq.forEach(([phase, idx], n) => later(() => {
        if (state.run !== run) return;
        state.tunnelPhase = phase;
        setCar(state, idx);
        state.car.style.opacity = (phase === 1 && idx === 3) ? "0" : "1";
        if (n === seq.length - 1) finishPlay(state, run);
      }, 350 + n * 650));
      return;
    }
    const trB = track({ path: round.pathB, straight: true, facing: 1 });
    const framesA = round.path.map((pt, i) => ({ ...frameAt(round, state.track, i), offset: state.track.offsets[i], opacity: i === round.path.length - 1 ? 0 : 1 }));
    flight = state.car.animate(framesA, { duration: round.duration * .45, easing: "ease-in-out", fill: "forwards" });
    flight.onfinish = () => {
      const anim1 = flight; flight = null;
      if (state.run !== run) return;
      try { anim1.cancel(); } catch (error) {}
      state.tunnelPhase = 2;
      setCar(state, 0);
      state.car.style.opacity = "0";
      const framesB = round.pathB.map((pt, i) => ({ ...frameAt(round, trB, i, round.pathB), offset: trB.offsets[i], opacity: i === 0 ? 0 : 1 }));
      flight = state.car.animate(framesB, { duration: round.duration * .55, easing: "ease-in-out", fill: "forwards" });
      flight.onfinish = () => {
        const anim2 = flight; flight = null;
        if (state.run !== run) return;
        setCar(state, round.pathB.length - 1);
        state.car.style.opacity = "1";
        try { anim2.cancel(); } catch (error) {}
        finishPlay(state, run);
      };
    };
  }

  function play(state) {
    if (state.phase === "playing") return;
    closeHint(state);
    stopFlight();
    const round = state.round, tr = state.track;
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run;
    state.controls.replaceChildren();
    state.status.textContent = "Смотри!";
    state.car.classList.add("moving");
    if (round.tunnel2) { engineStart(); playTunnel(state, run); return; }

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      /* стоп-кадры: начало → середина пути → конец, без непрерывного движения */
      if (round.trafficGo) {
        later(() => { if (state.run === run) setLamp(state, "yellow"); }, 700);
        later(() => { if (state.run === run) { setLamp(state, "green"); engineStart(); } }, 1500);
        [[0, 350], [0, 1500], [3, 2400]].forEach(([index, ms]) => later(() => {
          if (state.run !== run) return;
          setCar(state, index);
          if (index === 3) finishPlay(state, run);
        }, ms));
        return;
      }
      engineStart();
      const steps = [...new Set([0, tr.mid, round.path.length - 1])];
      steps.forEach((index, n) => later(() => {
        if (state.run !== run) return;
        setCar(state, index);
        if (n === steps.length - 1) finishPlay(state, run);
      }, 350 + n * 1100));
      return;
    }

    if (round.trafficGo) {
      later(() => { if (state.run === run) setLamp(state, "yellow"); }, 700);
      later(() => { if (state.run === run) setLamp(state, "green"); }, 1500);
      later(() => { if (state.run === run) engineStart(); }, 1700);
    } else {
      engineStart();
    }
    const frames = round.path.map((pt, i) => ({ ...frameAt(round, tr, i), offset: tr.offsets[i] }));
    /* слои: передний слой включается у порога (въезд) и снимается после него (выезд) */
    if (round.frontFrom != null) later(() => { if (state.run === run) setFront(state, true); }, Math.max(0, tr.offsets[round.frontFrom] * round.duration - 180));
    if (round.frontUntil != null) later(() => { if (state.run === run) setFront(state, false); }, tr.offsets[round.frontUntil] * round.duration + 120);
    flight = state.car.animate(frames, { duration: round.duration, delay: round.trafficGo ? 1700 : 0, easing: "ease-in-out", fill: round.trafficGo ? "both" : "forwards" });
    if (state.reflImg) {
      const reflFrames = round.path.map((pt, i) => { const r = reflAt(pt); return { left: r.left, width: r.width, opacity: r.opacity, offset: tr.offsets[i] }; });
      reflFlight = state.reflImg.animate(reflFrames, { duration: round.duration, delay: round.trafficGo ? 1700 : 0, easing: "ease-in-out", fill: "both" });
    }
    flight.onfinish = () => {
      const animation = flight; flight = null;
      if (state.run !== run) return;
      setCar(state, round.path.length - 1);
      try { animation.cancel(); } catch (error) {}
      finishPlay(state, run);
    };
  }

  function mark(state) {window.familyDone?.(52);
    if (state.phase !== "waited") return;
    closeHint(state);
    state.phase = "done";
    if (typeof doneQ !== "undefined") doneQ.add(tag + ":" + cur);
    state.status.textContent = "Молодец! " + state.round.extra;
    if (!muted && typeof chime === "function") chime();
    if (typeof gxStars === "function") {
      const end = state.round.path[state.round.path.length - 1];
      gxStars(state.root, end[0], Math.max(8, end[1] - 12), 14);
    }
    state.act();
  }

  engine.make = (slide, item) => {
    if (item.t !== tag) return previous.make(slide, item);
    const root = document.createElement("div");
    root.className = "ng kp-root";
    slide.append(root);
    states.set(item, { root, picture: item, round: item.round, phase: "ready", run: 0, hint: null, carIndex: 0, track: null, tunnelPhase: 1, carImg: null, reflImg: null, lamps: null });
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
      ["Что делает взрослый", "Нажмите «Показать движение» и дайте ребёнку досмотреть до конца: машина остановится в новом месте. Потом спросите: «Что сделала машина?» Достаточно одного глагола. Ещё вопрос задайте только после ответа ребёнка."],
      ["Вопрос", round.adult],
      ["Какой ответ принимаем", round.accepts.join(", ") + ". Ребёнок может сказать только глагол («въехала») — этого достаточно."],
      ["Если трудно", "Сначала нажмите «Повторить движение» и посмотрите ещё раз. Если ещё трудно, откройте «Подсказку»: образец увидите только вы, ребёнку на экране он не показывается."],
      ["После ответа", round.comment + " Можно спросить ещё: «" + round.extra + "»"],
      ["Перенос", "Дома покатите игрушечную машинку к коробке, внутрь неё и наружу, в другом порядке. Ребёнок называет каждое движение."]
    ];
    blocks.forEach(([heading, body]) => {
      const h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = heading; p.textContent = body; panel.append(h, p);
    });
    panel.scrollTop = 0;
  };
  engine.stop = () => { stopFlight(); soundPlayers.forEach(player => player.pause()); previous.stop(); };
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Эпизод " + item.number + " из " + item.total : previous.pos(item);
})();
