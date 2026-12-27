/* «Автомойка» v2 — неподвижный пустой фон, машина состояниями, инструменты и частицы кодом.
   Ребёнок только говорит, взрослый нажимает «Получилось» и ведёт дальше. */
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

  const isMuted = () => typeof muted !== "undefined" && muted;
  function sound(file, volume = .35) {
    if (isMuted() || !file) return;
    let player = soundPlayers.get(file);
    if (!player) { player = new Audio(set.folder + file); player.preload = "auto"; player.volume = volume; soundPlayers.set(file, player); }
    try { player.currentTime = 0; player.play().catch(() => {}); } catch (error) {}
  }
  const engineAudio = new Audio(set.folder + "am2_engine.mp3");
  engineAudio.loop = true; engineAudio.volume = 0.10;
  const fanAudio = new Audio(set.folder + "am2_fan.mp3");
  fanAudio.loop = true; fanAudio.volume = 0.16;
  let engineStarted = false, fanPlaying = false;
  document.addEventListener("pointerdown", () => {
    if (engineStarted || !active()) return;
    engineStarted = true;
    // звук мотора отключён по требованию владельца 17.12 (был слышен в чужих играх)
  });
  function setFanSound(on) {
    if (on && !fanPlaying && !isMuted()) { fanAudio.play().catch(() => {}); fanPlaying = true; }
    if (!on && fanPlaying) { fanAudio.pause(); fanPlaying = false; }
  }
  function pauseAllSounds() {
    soundPlayers.forEach(p => { try { p.pause(); } catch (e) {} });
    try { engineAudio.pause(); } catch (e) {}
    setFanSound(false);
  }

  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function stopFlights() {
    clearTimers();
    flights.forEach(a => { try { a.cancel(); } catch (error) {} });
    flights.clear();
  }

  engine.groups.push({ name: set.name });
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push([["Мойка машины по шагам", "Грязь, открой, лей, пена, мой, вода, три, дуй: ребёнок называет действие, машина меняется по зонам за инструментом"]]);
  set.rounds.forEach((round, index) => engine.pics.push({
    kind: "ng", t: tag, g: group, wide: true, alpha: true,
    title: round.title, level: "Слоги и первые слова",
    thumb: set.folder + set.assets.bg, round, number: index + 1, total: set.rounds.length, steps: [{}],
    info: { skill: set.aim, say: "Прочитайте подсказку на кадре вслух, подождите отклика ребёнка и только потом нажмите «Получилось». Принимается слово, слог, звук или жест." }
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
    note.textContent = "Скажите ребёнку: «" + round.phrase + "». Принимайте слово, слог, звук или жест. Нажмите вне карточки, чтобы закрыть.";
    card.append(label, word, note);
    overlay.append(card);
    overlay.addEventListener("click", event => { event.stopPropagation(); if (event.target === overlay) closeHint(state); });
    state.root.append(overlay);
    state.hint = overlay;
  }

  /* ---------- частицы (Canvas поверх сцены) ---------- */
  const TOP = [[0.17,0.60],[0.24,0.41],[0.30,0.325],[0.42,0.295],[0.55,0.345],[0.68,0.435],[0.80,0.535],[0.87,0.64]];
  function topY(x) {
    if (x <= TOP[0][0]) return 0.92;
    for (let i = 1; i < TOP.length; i++) {
      if (x <= TOP[i][0]) { const [x0,y0] = TOP[i-1], [x1,y1] = TOP[i]; return y0 + (y1-y0)*(x-x0)/(x1-x0); }
    }
    return 0.92;
  }
  const LEFT = [[0.28,0.24],[0.40,0.20],[0.55,0.19],[0.70,0.21],[0.85,0.25]];
  function leftX(y) {
    if (y <= LEFT[0][0]) return 0.24;
    for (let i = 1; i < LEFT.length; i++) {
      if (y <= LEFT[i][0]) { const [y0,x0] = LEFT[i-1], [y1,x1] = LEFT[i]; return x0 + (x1-x0)*(y-y0)/(y1-y0); }
    }
    return 0.25;
  }

  let fxMode = null;       // shower | foam | rinse | air | null
  let scrubbing = false;
  let wiping = false;
  let parts = [];
  let spawnAcc = 0;
  const R = Math.random;

  function spawnDrop(fx0, fx1, fy, vxR, vy0, vyR, maxR, grav) {
    const x = fx0 + R() * (fx1 - fx0);
    parts.push({ kind:"drop", x, y: fy(x), vx:(R()-0.5)*vxR, vy: vy0 + R()*vyR, r: 2.6 + R()*maxR, grav, life: 3, age: 0, dieX: 0 });
  }
  function spawnBubble() {
    const tx = 0.34 + R() * 0.28;
    const ty = 0.38 + R() * 0.24;
    const ox = 0.30, oy = 0.42;
    const dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy) || 1;
    const sp = 0.35 + R() * 0.2;
    parts.push({ kind:"bubble", x:ox, y:oy, vx:dx/d*sp, vy:dy/d*sp - 0.03, tx, ty, r: 3.2 + R()*2.8, grav: 0.25, grow: 0, life: 4, age: 0, attached:false });
  }
  function spawnFoamOff() {
    const y = 0.36 + R() * 0.34;
    parts.push({ kind:"foff", x: leftX(y) + 0.01 + R()*0.03, y, vx: 0.05 + R()*0.08, vy: 0.05 + R()*0.12, r: 2.5 + R()*3.5, grav: 0.55, life: 0.8, age: 0 });
  }
  function spawnWipeDrop() {
    const y = 0.36 + R() * 0.32;
    parts.push({ kind:"foff", x: leftX(y) + 0.02 + R()*0.22, y, vx: 0.04 + R()*0.07, vy: 0.06 + R()*0.1, r: 2.2 + R()*2.6, grav: 0.55, life: 0.8, age: 0 });
  }
  function spawnAir() {
    parts.push({ kind:"streak", x: 0.284, y: 0.314 + (R()-0.5)*0.024, vx: 0.55 + R()*0.35, vy: 0.02 + (R()-0.5)*0.03, r: 2 + R()*2, grav: 0, life: 0.55, age: 0 });
    if (R() < 0.5) {
      const x = 0.30 + R() * 0.42;
      parts.push({ kind:"off", x, y: topY(x) + 0.015, vx: 0.16 + R()*0.14, vy: -(0.03 + R()*0.06), r: 2 + R()*2.4, grav: 0.2, life: 0.7, age: 0 });
    }
  }
  function spawnMini(x, y) {
    for (let i = 0; i < 3; i++) {
      parts.push({ kind:"mini", x, y, vx:(R()-0.5)*0.13, vy:-(0.1+R()*0.12), r:2.8+R()*2.6, grav: 1.35, life: 0.4, age: 0 });
    }
  }
  function spawnBrushBubble() {
    parts.push({ kind:"bbubble", x: 0.30 + R()*0.12, y: 0.60 + R()*0.09, vx:0, vy:0, r: 2 + R()*2, grav: 0, life: 0.45, age: 0 });
  }

  function stepFx(dt) {
    if (fxMode) {
      const rate = fxMode === "foam" ? 170 : fxMode === "air" ? 170 : fxMode === "tap" ? 70 : fxMode === "shower" ? 150 : 210;
      spawnAcc += dt * rate;
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        if (parts.length >= 650) break;
        if (fxMode === "tap") spawnDrop(0.124, 0.136, () => 0.52, 0.008, 0.05, 0.04, 2.2, 1.35);
        else if (fxMode === "shower") spawnDrop(0.29, 0.39, x => 0.155 - 0.35*Math.abs(x-0.34), 0.03, 0.10, 0.10, 2.4, 1.35);
        else if (fxMode === "rinse") {
          spawnDrop(0.138, 0.15, () => 0.456, 0.7, 0.08, 0.10, 2.2, 0.45);
          const lp = parts[parts.length-1];
          lp.vx = 0.55 + R()*0.3;
          lp.dieX = 0.30 + R()*0.16;
        }
        else if (fxMode === "foam") spawnBubble();
        else if (fxMode === "air") spawnAir();
      }
      if (fxMode === "rinse" && R() < dt * 55) spawnFoamOff();
    }
    if (scrubbing && R() < dt * 26) spawnBrushBubble();
    if (wiping && R() < dt * 34) spawnWipeDrop();

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.kind === "mini" || p.kind === "foff" || p.kind === "off" || p.kind === "bbubble") {
        p.vy += (p.grav || 0.55) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.age >= p.life) parts.splice(i, 1);
        continue;
      }
      if (p.kind === "streak") {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.age >= p.life) parts.splice(i, 1);
        continue;
      }
      if (p.kind === "bubble") {
        if (!p.attached) {
          p.vy += 0.25 * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (Math.hypot(p.x - p.tx, p.y - p.ty) < 0.012 || p.age > 1.6) { p.attached = true; p.x = p.tx; p.y = p.ty; }
        } else {
          p.grow = Math.min(1, p.grow + dt * 2.2);
          const fadeStart = 2.6;
          if (p.age > fadeStart) { p.life -= dt * 1.4; if (p.life <= 0) parts.splice(i, 1); }
        }
        continue;
      }
      // drop: gravity, dies on the car surface (top for shower, dieX plane for rinse)
      p.vy += (p.grav || 1.35) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      let die = false, hx = p.x, hy = p.y;
      if (p.dieX && p.x >= p.dieX) die = true;
      else if (!p.dieX && p.y >= topY(p.x)) { die = true; hy = topY(p.x); }
      if (die || p.y > 0.98) {
        parts.splice(i, 1);
        if (hy < 0.9) spawnMini(hx, hy);
      }
    }
  }

  function drawFx(state) {
    const { ctx, canvas } = state.fx;
    const SW = canvas._w || 0, SH = canvas._h || 0;
    ctx.clearRect(0, 0, SW, SH);
    const s = SW / 1100 || 1;
    for (const p of parts) {
      const px = p.x * SW, py = p.y * SH;
      const fade = p.kind === "bubble" && p.attached ? Math.max(0, Math.min(1, p.life / 1.2)) : 1;
      const lifeFade = (p.kind === "mini" || p.kind === "foff" || p.kind === "off" || p.kind === "bbubble" || p.kind === "streak")
        ? Math.max(0, 1 - p.age / p.life) : 1;
      const alphaRaw = Math.max(0, Math.min(1, fade * (0.35 + 0.65 * lifeFade)));
      const alpha = (p.kind === "bubble" && p.attached) ? alphaRaw * 0.55 : alphaRaw;
      if (p.kind === "bubble" || p.kind === "bbubble" || p.kind === "foff" || p.kind === "mini") {
        const rr = p.kind === "bubble" && p.attached ? p.r * s * (0.6 + p.grow * 1.8) : p.r * s;
        ctx.fillStyle = p.kind === "bbubble" || p.kind === "bubble" ? `rgba(250,253,255,${alpha})` : `rgba(140,210,248,${alpha})`;
        ctx.beginPath(); ctx.arc(px, py, rr, 0, 6.284); ctx.fill();
        ctx.strokeStyle = `rgba(140,190,225,${alpha * 0.8})`; ctx.lineWidth = 1.2 * s; ctx.stroke();
        if (p.kind === "bubble" || p.kind === "bbubble") {
          ctx.fillStyle = `rgba(255,255,255,${alpha})`;
          ctx.beginPath(); ctx.arc(px - rr*0.3, py - rr*0.3, rr*0.35, 0, 6.284); ctx.fill();
        }
      } else if (p.kind === "streak") {
        ctx.save(); ctx.translate(px, py);
        ctx.fillStyle = `rgba(255,255,255,${alpha * 0.95})`;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r * s * 5, p.r * s * 1.05, 0, 0, 6.284); ctx.fill();
        ctx.strokeStyle = `rgba(110,175,220,${alpha * 0.85})`; ctx.lineWidth = 1.4 * s; ctx.stroke();
        ctx.restore();
      } else {
        const ang = Math.atan2(p.vy * SH, p.vx * SW);
        const len = p.r * s * (2.2 + Math.min(1.4, Math.abs(p.vy) * 2.8)), wid = p.r * s * 1.25;
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang);
        ctx.fillStyle = `rgba(70,175,238,${alpha})`;
        ctx.beginPath(); ctx.ellipse(0, 0, len, wid, 0, 0, 6.284); ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath(); ctx.ellipse(-len*0.25, -wid*0.3, len*0.28, wid*0.32, 0, 0, 6.284); ctx.fill();
        ctx.restore();
      }
    }
  }

  function fitCanvas(state) {
    const { canvas, ctx } = state.fx;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const SW = state.root.clientWidth, SH = state.root.clientHeight;
    const nw = Math.round(SW * dpr), nh = Math.round(SH * dpr);
    canvas._w = SW; canvas._h = SH;
    if (canvas.width === nw && canvas.height === nh) return;
    canvas.width = nw; canvas.height = nh;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  let fxRaf = 0, fxLast = 0;
  function fxLoop(now) {
    const st = active();
    if (st) {
      const dt = Math.min(0.05, (now - fxLast) / 1000 || 0.016);
      fxLast = now;
      fitCanvas(st);
      stepFx(dt);
      drawFx(st);
    }
    fxRaf = requestAnimationFrame(fxLoop);
  }

  /* ---------- состояние кадра ---------- */
  function setCar(state, n) {
    // snap without crossfade: the previous state must not ghost through afterwards
    const cars = state.els.cars;
    cars.forEach(c => { c.style.transition = "none"; });
    cars.forEach((c, i) => {
      c.classList.toggle("on", i === n);
      c.style.clipPath = ""; c.style.webkitMaskImage = ""; c.style.maskImage = "";
    });
    void state.root.offsetHeight;
    cars.forEach(c => { c.style.transition = ""; });
  }
  function resultCar(state) { return [0,0,0,1,2,3,4,4,5][state.completed]; }
  async function revealCar(state, target, dir, dur) {
    const my = state.run;
    const el = state.els.cars[target];
    if (!el) return;
    el.style.transition = "none";
    el.classList.add("on");
    const t0 = performance.now();
    await new Promise(res => {
      function fr(now) {
        if (my !== state.run) { el.style.webkitMaskImage = ""; el.style.maskImage = ""; el.style.transition = ""; return res(); }
        const p = Math.min(1, (now - t0) / dur);
        const grad = dir === "down"
          ? `linear-gradient(to bottom, black ${p*100 - 12}%, transparent ${p*100 + 12}%)`
          : `linear-gradient(to right, black ${p*100 - 12}%, transparent ${p*100 + 12}%)`;
        el.style.webkitMaskImage = grad; el.style.maskImage = grad;
        if (p < 1) requestAnimationFrame(fr);
        else { el.style.webkitMaskImage = ""; el.style.maskImage = ""; el.style.transition = ""; res(); }
      }
      requestAnimationFrame(fr);
    });
  }
  function applyFaucets(state) {
    const combined = state.combined || state.completed >= 3;
    state.els.faucetClosed.style.opacity = state.completed === 0 ? "1" : "0";
    state.els.faucetOpen.style.opacity = state.completed >= 1 && !combined ? "1" : "0";
    state.els.faucetHose.style.opacity = combined ? "1" : "0";
  }
  function showTool(state, name) {
    Object.entries(state.els.tools).forEach(([k, el]) => el.classList.toggle("in", k === name));
  }
  function drawDots(state) {
    [...state.els.dots.children].forEach((dot, i) => {
      dot.className = "am-dot" + (i < state.completed ? " done" : i === state.roundIndex ? " now" : "");
    });
  }

  function draw(state) {
    stopFlights();
    fxMode = null; scrubbing = false; wiping = false;
    parts = [];
    const { root, round } = state;
    root.replaceChildren();
    root.className = "ng am-root";
    state.hint = null;

    const bg = picture(set.assets.bg); bg.className = "am-bg";
    // fan overlay removed: the background plate already has a drawn wall fan
    const faucetClosed = document.createElement("div"); faucetClosed.className = "am-faucet closed";
    faucetClosed.append(picture(set.assets.faucetClosed));
    const faucetOpen = document.createElement("div"); faucetOpen.className = "am-faucet open";
    faucetOpen.append(picture(set.assets.faucetOpen));
    const faucetHose = document.createElement("div"); faucetHose.className = "am-faucet hose";
    faucetHose.append(picture(set.assets.faucetHose));
    const puddle = document.createElement("div"); puddle.className = "am-puddle";
    const shadow = document.createElement("div"); shadow.className = "am-shadow";
    const carsWrap = document.createElement("div"); carsWrap.className = "am-cars";
    const carImgs = set.assets.cars.map(src => { const im = picture(src); im.className = "am-carstate"; carsWrap.append(im); return im; });

    const canvas = document.createElement("canvas"); canvas.id = "amCanvas";
    const tools = {};
    const toolDefs = { shower: "#toolShower", foam: "#toolFoam", brush: "#toolBrush", rinse: "#toolRinse", towel: "#toolTowel", blower: "#toolBlower" };
    Object.keys(set.assets.tools).forEach(key => {
      const wrap = document.createElement("div");
      wrap.className = "am-tool";
      wrap.id = "tool" + key[0].toUpperCase() + key.slice(1);
      const inner = document.createElement("div");
      inner.className = "am-tool-inner";
      inner.append(picture(set.assets.tools[key]));
      wrap.append(inner);
      tools[key] = wrap;
      tools[key + "Inner"] = inner;
    });

    const sparkles = document.createElement("div"); sparkles.className = "am-sparkles";
    [[38,44],[52,36],[66,50],[47,60],[73,63],[57,74]].forEach(([x,y], i) => {
      const s = document.createElement("i");
      s.textContent = "✦";
      s.style.left = x + "%"; s.style.top = y + "%";
      s.style.fontSize = (1.6 + (i % 3) * 0.7) + "cqw";
      s.style.animationDelay = (-i * .22) + "s";
      sparkles.append(s);
    });
    const dots = document.createElement("div"); dots.className = "am-dots";
    set.rounds.forEach(() => dots.append(document.createElement("i")));
    const status = document.createElement("div"); status.className = "am-status";
    const controls = document.createElement("div"); controls.className = "ng-act";

    state.fx = { canvas, ctx: canvas.getContext("2d") };
    state.els = { faucetClosed, faucetOpen, faucetHose, puddle, shadow, carsWrap, cars: carImgs, tools, sparkles, dots, status, controls };
    root.append(bg, faucetClosed, faucetOpen, faucetHose, puddle, shadow, carsWrap, canvas,
      tools.shower, tools.foam, tools.brush, tools.rinse, tools.towel, tools.blower, sparkles, dots, status, controls);

    const done = state.phase === "done";
    if (done) status.textContent = round.praise;
    else status.textContent = round.question;
    status.classList.toggle("praise", done);
    state.status = status;
    state.act = act;
    applyFaucets(state);
    setCar(state, resultCar(state));
    puddle.classList.toggle("on", state.completed >= 3);
    sparkles.classList.toggle("on", state.completed >= 8);
    drawDots(state);
    showTool(state, done ? round.tool : round.tool);
    tools.shower.classList.remove("tilt");
    act();

    function act() {
      controls.replaceChildren();
      if (state.phase === "ready") {
        controls.append(
          button("Подсказка", "soft", () => openHint(state)),
          button("✓ Получилось", "green", () => {play(state);window.familyDone?.(53)}, true)
        );
      } else if (state.phase === "done") {
        controls.append(
          button("Повторить", "soft", () => reset(state)),
          button("Дальше", "green", element => { element.disabled = true; next(); })
        );
      }
    }
  }

  function setStatus(state, text, praise) {
    state.status.textContent = text;
    state.status.classList.toggle("praise", !!praise);
  }

  function play(state) {
    if (state.phase !== "ready") return;
    closeHint(state);
    stopFlights();
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run;
    const round = state.round;
    state.els.controls.replaceChildren();
    setStatus(state, "Смотри!", false);
    sound(round.sound, .4);
    const els = state.els;

    const finish = () => {
      if (state.run !== run || state.phase !== "playing") return;
      fxMode = null; scrubbing = false; wiping = false;
      els.tools.brushInner.classList.remove("scrubbing");
      els.tools.towelInner.classList.remove("wiping");
      els.tools.blower.classList.remove("aiming");
      setFanSound(false);
      els.fan?.classList.remove("fast");
      state.phase = "done";
      state.completed = Math.max(state.completed, state.roundIndex + 1);
      setCar(state, resultCar(state));
      applyFaucets(state);
      if (typeof doneQ !== "undefined") doneQ.add(tag + ":" + cur);
      if (state.completed >= 8) els.sparkles.classList.add("on");
      drawDots(state);
      setStatus(state, round.praise, true);
      state.act();
    };
    const alive = () => state.run === run && state.phase === "playing";

    if (round.actionK === "shake") {
      els.carsWrap.classList.add("shake");
      later(() => els.carsWrap.classList.remove("shake"), 650);
      later(finish, 800);
    } else if (round.actionK === "valve") {
      els.faucetClosed.style.opacity = "0";
      els.faucetOpen.style.opacity = "1";
      fxMode = "tap";   // water runs down from the spout to the floor: the tap is open
      later(() => { if (alive()) fxMode = null; }, 1300);
      later(finish, 1500);
    } else if (round.actionK === "pour") {
      state.combined = true;
      applyFaucets(state);
      fxMode = "shower";
      els.tools.showerInner.classList.add("bobbing");
      later(() => { if (alive()) { els.puddle.classList.add("on"); void revealCar(state, 1, "down", 1600); } }, 700);
      later(() => { if (alive()) fxMode = null; }, 3400);
      later(() => { if (alive()) els.tools.showerInner.classList.remove("bobbing"); }, 3400);
      later(finish, 4000);
    } else if (round.actionK === "foam") {
      fxMode = "foam";
      later(() => { if (alive()) void revealCar(state, 2, "right", 2200); }, 1300);
      later(() => { if (alive()) fxMode = null; }, 3500);
      later(() => { if (alive()) parts = parts.filter(p => p.kind !== "bubble"); }, 3600);
      later(finish, 4300);
    } else if (round.actionK === "scrub") {
      scrubbing = true;
      els.tools.brushInner.classList.add("scrubbing");
      const brushEl = els.tools.brush;
      const t0 = performance.now();
      (function traverse(now) {
        if (!alive()) return;
        const p = Math.min(1, ((now || t0) - t0) / 2600);
        brushEl.style.left = (-4 + p * 14) + "%";
        if (p < 1) requestAnimationFrame(traverse);
      })(t0);
      later(() => { if (alive()) void revealCar(state, 3, "right", 2200); }, 900);
      later(() => { if (alive()) { scrubbing = false; els.tools.brushInner.classList.remove("scrubbing"); brushEl.style.left = ""; } }, 3200);
      later(finish, 3400);
    } else if (round.actionK === "rinse") {
      fxMode = "rinse";
      later(() => { if (alive()) void revealCar(state, 4, "right", 2000); }, 1300);
      later(() => { if (alive()) fxMode = null; }, 3500);
      later(finish, 4100);
    } else if (round.actionK === "wipe") {
      wiping = true;
      els.tools.towelInner.classList.add("wiping");
      later(() => { if (alive()) { wiping = false; els.tools.towelInner.classList.remove("wiping"); } }, 2800);
      later(finish, 3000);
    } else if (round.actionK === "blow") {
      fxMode = "air";
      els.tools.blower.classList.add("aiming");
      setFanSound(true);
      els.fan?.classList.add("fast");
      later(() => { if (alive()) { void revealCar(state, 5, "right", 1800); els.sparkles.classList.add("on"); } }, 1500);
      later(() => { if (alive()) { fxMode = null; els.tools.blower.classList.remove("aiming"); setFanSound(false); els.fan?.classList.remove("fast"); } }, 3600);
      later(finish, 4000);
    } else {
      later(finish, 1200);
    }
  }

  function reset(state) {
    stopFlights();
    fxMode = null; scrubbing = false; wiping = false;
    setFanSound(false);
    parts = [];
    state.run = (state.run || 0) + 1;
    state.phase = "ready";
    state.completed = state.roundIndex;
    if (state.roundIndex < 2) state.combined = false;
    draw(state);
  }

  engine.make = (slide, item) => {
    if (item.t !== tag) return previous.make(slide, item);
    const root = document.createElement("div");
    root.className = "ng am-root";
    slide.append(root);
    states.set(item, { root, picture: item, round: item.round, roundIndex: item.number - 1, phase: "ready", completed: item.number - 1, run: 0, hint: null, combined: false, fx: null, els: null });
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    if (state.phase === "playing") { stopFlights(); fxMode = null; scrubbing = false; wiping = false; setFanSound(false); state.phase = "ready"; state.run = (state.run || 0) + 1; }
    draw(state);
    const params = new URLSearchParams(location.search);
    if (params.has("still")) setupStill(state);
  };
  function setupStill(state) {
    const round = state.round;
    state.els.tools.brush.style.transition = "none";
    state.els.cars.forEach(c => { c.style.transition = "none"; });
    state.els.puddle.style.transition = "none";
    if (state.roundIndex >= 1) { state.els.faucetClosed.style.opacity = "0"; state.els.faucetOpen.style.opacity = "1"; }
    if (state.roundIndex >= 2) { state.combined = true; applyFaucets(state); }
    const modeByAction = { pour: "shower", foam: "foam", rinse: "rinse", blow: "air", valve: "tap" };
    fxMode = modeByAction[round.actionK] || null;
    scrubbing = round.actionK === "scrub";
    wiping = round.actionK === "wipe";
    if (scrubbing) state.els.tools.brushInner.classList.add("scrubbing");
    if (wiping) state.els.tools.towelInner.classList.add("wiping");
    if (round.actionK === "blow") { state.els.fan?.classList.add("fast"); state.els.tools.blower.classList.add("aiming"); }
    if (round.actionK === "pour") state.els.puddle.classList.add("on");
    fitCanvas(state);
    for (let i = 0; i < 90; i++) stepFx(1 / 60);
    fxMode = null;
    (function redraw() { const st = active(); if (st === state) { fitCanvas(st); drawFx(st); requestAnimationFrame(redraw); } })();
  }
  engine.side = () => {
    const state = active();
    if (!state) return previous.side();
    const round = state.round, panel = document.getElementById("side");
    panel.replaceChildren();
    const blocks = [
      ["Что делает взрослый", "Прочитайте подсказку на кадре вслух (там уже написано, что сказать). Подождите отклика ребёнка и нажмите «Получилось»."],
      ["Вопрос", round.adult],
      ["Какой ответ принимаем", round.accepts.join(", ") + ". Подойдёт и слог, и звукоподражание — любое «да» ребёнка уже успех."],
      ["Если трудно", "Нажмите «Подсказку»: слово увидите только вы. Скажите его ребёнку и вместе повторите. Если слово пока недоступно, сами назовите действие и нажмите «Получилось»."],
      ["После ответа", round.comment + " Можно спросить ещё: «Какая машина стала?»"],
      ["Перенос", "Дома мойте игрушечную машинку в той же последовательности и просите называть каждый шаг: грязь, открой, лей, пена, мой, вода, три, дуй."]
    ];
    blocks.forEach(([heading, body]) => {
      const h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = heading; p.textContent = body; panel.append(h, p);
    });
    panel.scrollTop = 0;
  };
  engine.stop = () => { stopFlights(); fxMode = null; scrubbing = false; wiping = false; pauseAllSounds(); previous.stop(); };
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Автомойка, шаг " + item.number + " из " + item.total : previous.pos(item);

  document.addEventListener("DOMContentLoaded", () => {
    if (!PICS.some(item => item.t === tag) || window.__amFxLoopStarted) return;
    window.__amFxLoopStarted = true;
    fxLast = performance.now();
    requestAnimationFrame(fxLoop);
  }, {once:true});
})();
