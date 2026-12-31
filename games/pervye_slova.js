/* «Первые слова» l=26 — переделка: глиняные сцены парами «до → после» вместо спрайтов games2.
   Механика прежняя (взрослый подсказывает слово, ребёнок повторяет, взрослый жмёт «Получилось»),
   номер, слаг и группа те же: модуль заменяет 5 старых word-пик группы на 10 сцен в NG.pics при загрузке. */
(() => {
  "use strict";
  const set = window.PS_SET, engine = window.NG;
  if (!set || !engine) return;
  const tag = "ps-slova";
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
  let synAC = null;
  function thump(freq = 150, vol = .25) {
    if (isMuted()) return;
    try {
      synAC = synAC || new (window.AudioContext || window.webkitAudioContext)();
      const t = synAC.currentTime, osc = synAC.createOscillator(), gain = synAC.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(50, freq * .4), t + .16);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .22);
      osc.connect(gain); gain.connect(synAC.destination);
      osc.start(t); osc.stop(t + .24);
    } catch (error) {}
  }
  function crunch() {
    if (isMuted()) return;
    try {
      synAC = synAC || new (window.AudioContext || window.webkitAudioContext)();
      thump(150, .18); // щелчок зубов + сочный хруст ниже
      const t0 = synAC.currentTime;
      [0, .03, .12, .24].forEach((off, k) => {
        const t = t0 + off;
        const len = Math.floor(synAC.sampleRate * .07);
        const buf = synAC.createBuffer(1, len, synAC.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = synAC.createBufferSource(); src.buffer = buf;
        const f = synAC.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1600 + k * 300; f.Q.value = .8;
        const g = synAC.createGain(); g.gain.value = .45 - k * .1;
        src.connect(f); f.connect(g); g.connect(synAC.destination);
        src.start(t);
      });
    } catch (error) {}
  }
  function pop() { thump(420, .3); }
  function creakSound() {
    if (isMuted()) return;
    try {
      synAC = synAC || new (window.AudioContext || window.webkitAudioContext)();
      if (synAC.state === "suspended") synAC.resume();
      const t = synAC.currentTime, osc = synAC.createOscillator(), gain = synAC.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(290, t);
      osc.frequency.exponentialRampToValueAtTime(150, t + .26);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.13, t + .04);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .3);
      osc.connect(gain); gain.connect(synAC.destination);
      osc.start(t); osc.stop(t + .32);
    } catch (error) {}
  }

  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
  function stopFlights() { clearTimers(); }

  /* замена старых word-пик l=26 на 10 сцен; номер группы и порядок не трогаем */
  const gi = engine.groups.findIndex(g => g.name === "Первые слова");
  if (gi > -1) {
    const gnum = 21 + gi;
    const idxs = [];
    engine.pics.forEach((p, i) => { if (p.g === gnum && p.t === "word") idxs.push(i); });
    if (idxs.length) {
      const newPics = set.rounds.map((round, i) => ({
        kind: "ng", t: tag, g: gnum, wide: true, alpha: true,
        title: "Первые слова", level: "Слоги и первые слова",
        thumb: set.folder + round.before, round, number: i + 1, total: set.rounds.length, steps: [{}],
        info: { skill: round.skill, say: round.adult }
      }));
      const at = idxs[0];
      for (let i = idxs.length - 1; i >= 0; i--) engine.pics.splice(idxs[i], 1);
      engine.pics.splice(at, 0, ...newPics);
      engine.titles[gi] = set.title;
      engine.aims[gi] = set.aim;
      engine.plans[gi] = set.plans;
    }
  }

  const active = () => states.get(PICS[cur]);
  const picture = name => { const image = document.createElement("img"); if(name) image.src = set.folder + name; image.alt = ""; image.draggable = false; return image; };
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
    overlay.className = "ps-hint";
    const card = document.createElement("div");
    card.className = "ps-hint-card";
    const label = document.createElement("p"); label.className = "ps-hint-label"; label.textContent = "Подсказка для взрослого";
    const word = document.createElement("div"); word.className = "ps-hint-word"; word.textContent = round.word;
    const note = document.createElement("p"); note.className = "ps-hint-note";
    note.textContent = round.adult + " Принимайте слово, слог, звукоподражание или жест. Нажмите вне карточки, чтобы закрыть.";
    card.append(label, word, note);
    overlay.append(card);
    overlay.addEventListener("click", event => { event.stopPropagation(); if (event.target === overlay) closeHint(state); });
    state.root.append(overlay);
    state.hint = overlay;
  }

  function starBurst(state, x, y) {
    try {
      if (typeof gxStars === "function") { gxStars(state.root, x == null ? 50 : x, y == null ? 45 : y, 16); return; }
    } catch (error) {}
    const box = document.createElement("div"); box.className = "ps-stars";
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("i");
      s.style.left = ((x == null ? 50 : x) - 8 + Math.random() * 16) + "%";
      s.style.top = ((y == null ? 45 : y) - 8 + Math.random() * 16) + "%";
      s.style.setProperty("--s", (1.8 + Math.random() * 2.2).toFixed(1) + "cqw");
      s.style.setProperty("--d", (Math.random() * .25).toFixed(2) + "s");
      s.style.setProperty("--c", ["#ffe27a", "#ffd23f", "#fff1b8"][i % 3]);
      box.append(s);
    }
    state.els.scene.append(box);
    later(() => box.remove(), 1900);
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
    tog(els.steam, after);
    tog(els.glintsAfter, after);
  }

  function buildGrid(state) {
    const grid = document.createElement("div"); grid.className = "ps-grid";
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
    if (round.glowWin) mark("окно", round.glowWin[0], round.glowWin[1]);
    if (round.glintsAfter) mark("блеск", round.glintsAfter[0], round.glintsAfter[1]);
    if (round.steamAfter) mark("пар", round.steamAfter[0], round.steamAfter[1]);
    if (round.eyes) round.eyes.forEach((e, i) => mark("глаз" + (i + 1), e[0], e[1]));
    if (round.eyesBefore) round.eyesBefore.forEach((e, i) => mark("глаз" + (i + 1) + " до", e[0], e[1]));
    return grid;
  }

  function drawDots(state) {
    [...state.els.dots.children].forEach((dot, i) => {
      dot.className = "ps-dot" + (i < state.roundIndex ? " done" : i === state.roundIndex ? " now" : "");
    });
  }

  function draw(state) {
    stopFlights();
    const { root, round } = state;
    root.replaceChildren();
    root.className = "ng ps-root";
    state.hint = null;

    const scene = document.createElement("div"); scene.className = "ps-scene";
    const bg = picture(round.spriteScene ? round.spriteScene.plate : (state.phase === "ready" ? round.before : round.img));
    bg.className = "ps-bg";
    scene.append(bg);

    const fxl = document.createElement("div"); fxl.className = "ps-fxl";
    if (round.rays) {
      const rays = document.createElement("div"); rays.className = "fx rays";
      rays.style.setProperty("--x", round.rays[0]); rays.style.setProperty("--y", round.rays[1]);
      rays.style.setProperty("--s", "13cqw");
      fxl.append(rays);
    }
    const mkGlints = (at, n) => {
      const c = document.createElement("div"); c.className = "ps-glints";
      c.style.left = at[0] + "%"; c.style.top = at[1] + "%";
      const offs = [[30, 35], [55, 22], [72, 48], [42, 62], [64, 74]];
      for (let i = 0; i < n; i++) {
        const s = document.createElement("i");
        s.style.left = offs[i % offs.length][0] + "%"; s.style.top = offs[i % offs.length][1] + "%";
        s.style.animationDelay = (-i * 0.55).toFixed(1) + "s";
        c.append(s);
      }
      fxl.append(c);
      return c;
    };
    if (round.glowWin) {
      const g = document.createElement("div"); g.className = "ps-glowsoft";
      g.style.left = round.glowWin[0] + "%"; g.style.top = round.glowWin[1] + "%";
      g.style.animationDelay = (-Math.random() * 3).toFixed(1) + "s";
      fxl.append(g);
      mkGlints(round.glowWin, 5);
    }
    let steamEl = null, glintsAfterEl = null;
    if (round.steamAfter) {
      steamEl = document.createElement("div"); steamEl.className = "ps-steam";
      steamEl.style.left = round.steamAfter[0] + "%"; steamEl.style.top = round.steamAfter[1] + "%";
      for (let i = 0; i < 5; i++) {
        const w = document.createElement("i");
        w.style.left = (30 + i * 10) + "%";
        w.style.setProperty("--dx", ((i % 2 ? 1 : -1) * (1 + Math.random() * 2)).toFixed(1) + "cqw");
        w.style.animationDelay = (-i * 0.7).toFixed(1) + "s";
        steamEl.append(w);
      }
      fxl.append(steamEl);
    }
    if (round.glintsAfter) glintsAfterEl = mkGlints(round.glintsAfter, 4);
    scene.append(fxl);

    const makeLids = eyes => {
      if (!eyes) return null;
      const box = document.createElement("div"); box.className = "ps-lids";
      eyes.forEach(([x, y, w, h]) => {
        const lid = document.createElement("div"); lid.className = "ps-lid";
        lid.style.left = x + "%"; lid.style.top = y + "%";
        lid.style.width = (w * 1.12) + "%"; lid.style.height = (h * 1.15) + "%";
        box.append(lid);
      });
      scene.append(box);
      return box;
    };
    const lidsAfter = round.spriteScene ? null : makeLids(round.eyes);
    const lidsBefore = round.spriteScene ? null : makeLids(round.eyesBefore);

    let sprEls = null;
    if (round.spriteScene) {
      const ss = round.spriteScene;
      const mkSpr = (src, ax, bottom, h, feet, scaleX, aspect) => {
        const wrap = document.createElement("div"); wrap.className = "ps-spr";
        wrap.style.left = ax + "%";
        wrap.style.bottom = (100 - bottom) + "%";
        wrap.style.height = h + "%";
        wrap.style.width = (h * aspect * 0.5625) + "%";
        wrap.style.transform = "translateX(-" + feet + "%) scaleX(" + (scaleX || 1) + ")";
        wrap.style.transformOrigin = feet + "% 100%";
        const inner = document.createElement("div"); inner.className = "ps-spr-in";
        inner.append(picture(src));
        wrap.append(inner);
        scene.append(wrap);
        return { wrap, inner };
      };
      const addLids = (inner, rects) => {
        (rects || []).forEach(([x, y, w, h]) => {
          const l = document.createElement("div"); l.className = "ps-lid";
          l.style.left = x + "%"; l.style.top = y + "%"; l.style.width = w + "%"; l.style.height = h + "%";
          inner.append(l);
        });
      };
      let temaAsk, temaHold, mamaHold, mamaGive, seqReg = null;
      if (ss.kind === "seq") {
        const reg = { els: {}, poses: {}, pos: {}, actorPose: {} };
        const buildStatics = () => {
          (ss.statics || []).forEach(st => {
            const s = mkSpr(st.src, st.ax, st.bottom, st.h, st.feet, st.scaleX || 1, st.aspect);
            s.inner.classList.add("static");
            reg.els[st.name] = s;
            if (st.hidden) s.wrap.style.display = "none";
          });
        };
        if (ss.staticsBehindActors) buildStatics();
        Object.entries(ss.actors || {}).forEach(([aname, actor]) => {
          reg.poses[aname] = {};
          Object.entries(actor).forEach(([pname, pp]) => {
            reg.poses[aname][pname] = mkSpr(pp.src, pp.ax, pp.bottom, pp.h, pp.feet, pp.scaleX || 1, pp.aspect);
          });
          const first = Object.keys(actor)[0];
          reg.actorPose[aname] = first;
          Object.entries(reg.poses[aname]).forEach(([pn, s]) => { s.wrap.style.display = pn === first ? "" : "none"; });
        });
        if (ss.sweat && reg.poses.tema && reg.poses.tema[ss.sweat.pose]) {
          const host = reg.poses.tema[ss.sweat.pose].inner;
          (ss.sweat.drops || []).forEach(d => {
            const s = document.createElement("span"); s.className = "ps-sweat";
            s.style.left = d.x + "%"; s.style.top = d.y + "%";
            s.style.animationDelay = (d.d || 0) + "s";
            host.append(s);
          });
        }
        if (!ss.staticsBehindActors) buildStatics();
        Object.entries(ss.objects || {}).forEach(([oname, oo]) => {
          const el = document.createElement("div"); el.className = "ps-ball";
          el.style.width = oo.w + "%"; el.style.left = oo.x + "%"; el.style.top = oo.y + "%";
          el.style.transformOrigin = (oo.originX == null ? 50 : oo.originX) + "% " + (oo.originY == null ? 50 : oo.originY) + "%";
          el.append(picture(oo.src)); el.style.display = oo.visible ? "" : "none"; scene.append(el);
          reg.els[oname] = { wrap: el, inner: el };
          reg.pos[oname] = { x: oo.x, y: oo.y, w: oo.w, baseW: oo.w, rot: oo.rot || 0 };
          applyObj(el, reg.pos[oname]);
          if (oo.shadowY) {
            const sh = document.createElement("div"); sh.className = "ps-ballshadow";
            if (oo.shadowW) sh.style.width = oo.shadowW + "%";
            sh.style.left = oo.x + "%"; sh.style.top = oo.shadowY + "%"; sh.style.display = "none"; scene.append(sh);
            reg.els[oname + "Shadow"] = { wrap: sh, inner: sh, shadowY: oo.shadowY };
          }
        });
        if (ss.stream) {
          const stEl = document.createElement("div"); stEl.className = "ps-streamseq";
          stEl.style.left = ss.stream.x + "%"; stEl.style.top = ss.stream.y + "%";
          stEl.style.width = ss.stream.w + "%"; stEl.style.height = ss.stream.h + "%";
          stEl.style.background = ss.stream.color || "#f59e0b"; stEl.style.display = "none"; scene.append(stEl);
          reg.els.__stream = { wrap: stEl, inner: stEl };
        }
        if (ss.perspective) scene.style.perspective = ss.perspective + "px";
        if (state.phase !== "ready" && ss.final) {
          Object.entries(ss.final.poses || {}).forEach(([aname, pn]) => {
            Object.entries(reg.poses[aname] || {}).forEach(([k, s]) => { s.wrap.style.display = k === pn ? "" : "none"; });
            reg.actorPose[aname] = pn;
          });
          (ss.final.show || []).forEach(nm => { if (reg.els[nm]) reg.els[nm].wrap.style.display = ""; });
          (ss.final.hide || []).forEach(nm => { if (reg.els[nm]) reg.els[nm].wrap.style.display = "none"; });
          if (ss.final.doorDeg != null && reg.els.door) {
            const d = (ss.statics || []).find(s => s.name === "door");
            reg.els.door.wrap.style.transform = "translateX(-" + (d ? d.feet : 0) + "%) scaleX(" + (d && d.scaleX ? d.scaleX : 1) + ") rotateY(" + ss.final.doorDeg + "deg)";
            if (reg.els.doorCap) {
              const dc = (ss.statics || []).find(s => s.name === "doorCap");
              reg.els.doorCap.wrap.style.transform = "translateX(-" + (dc ? dc.feet : 100) + "%) rotateY(" + ss.final.doorDeg + "deg) scaleY(0.001)";
            }
          }
        }
        seqReg = reg;
        const firstActor = Object.values(reg.poses)[0] || {};
        const pnames = Object.keys(firstActor);
        temaAsk = firstActor[pnames[0]]; temaHold = firstActor[pnames[1] || pnames[0]];
      } else if (ss.kind === "fly") {
        (ss.static || []).forEach(st => { const s = mkSpr(st.src, st.ax, st.bottom, st.h, st.feet, st.scaleX || 1, st.aspect); s.inner.classList.add("static"); });
        temaAsk = mkSpr(ss.temaAsk.src, ss.temaAsk.ax, ss.temaAsk.bottom, ss.temaAsk.h, ss.temaAsk.feet, 1, ss.temaAsk.aspect);
        temaHold = mkSpr(ss.temaBite.src, ss.temaBite.ax, ss.temaBite.bottom, ss.temaBite.h, ss.temaBite.feet, 1, ss.temaBite.aspect);
        (ss.frontStatic || []).forEach(st => { const s = mkSpr(st.src, st.ax, st.bottom, st.h, st.feet, st.scaleX || 1, st.aspect); s.inner.classList.add("static"); });
      } else {
        temaAsk = mkSpr(ss.temaAsk, ss.tema.ax, ss.tema.bottom, ss.tema.h, ss.tema.feetAsk, 1, ss.tema.aspect);
        temaHold = mkSpr(ss.temaHold, ss.tema.ax, ss.tema.bottom, ss.tema.h, ss.tema.feetHold, 1, ss.tema.aspect);
        mamaHold = mkSpr(ss.mamaHold, ss.mama.ax, ss.mama.bottom, ss.mama.h, ss.mama.feetHold, ss.mama.scaleX || 1, ss.mama.aspect);
        mamaGive = mkSpr(ss.mamaGive, ss.mama.ax, ss.mama.bottom, ss.mama.h, ss.mama.feetGive, ss.mama.scaleX || 1, ss.mama.aspect);
      }
      if (ss.lids && ss.lids.temaAsk) addLids(temaAsk.inner, ss.lids.temaAsk);
      if (mamaHold && ss.lids && ss.lids.mamaHold) addLids(mamaHold.inner, ss.lids.mamaHold);
      const objSpec = ss.kind === "fly" ? ss.object : null;
      const ball = document.createElement("div"); ball.className = "ps-ball";
      ball.style.width = (objSpec ? objSpec.end.w : (ss.ballEnd ? ss.ballEnd.w : 10)) + "%";
      ball.style.left = (objSpec ? objSpec.start.x : (ss.ballStart ? ss.ballStart.x : 50)) + "%"; ball.style.top = (objSpec ? objSpec.start.y : (ss.ballStart ? ss.ballStart.y : 50)) + "%";
      ball.append(picture(objSpec ? objSpec.src : (ss.ball || "")));
      if (objSpec && state.phase === "ready") { ball.style.display = ""; ball.style.transform = "translate(-50%,-50%) scale(" + (objSpec.start.w / objSpec.end.w) + ")"; }
      else ball.style.display = "none";
      scene.append(ball);
      let ballShadow = null;
      const shadowY = objSpec ? objSpec.shadowY : ss.ballShadowY;
      if (shadowY) {
        ballShadow = document.createElement("div"); ballShadow.className = "ps-ballshadow";
        if (objSpec && objSpec.shadowW) ballShadow.style.width = objSpec.shadowW + "%";
        ballShadow.style.left = (objSpec ? objSpec.start.x : ss.ballStart.x) + "%"; ballShadow.style.top = shadowY + "%";
        ballShadow.style.display = "none"; scene.append(ballShadow);
      }
      const after = state.phase !== "ready";
      temaAsk.wrap.style.display = after ? "none" : "";
      temaHold.wrap.style.display = after ? "" : "none";
      if (mamaHold) mamaHold.wrap.style.display = after ? "none" : "";
      if (mamaGive) mamaGive.wrap.style.display = after ? "" : "none";
      sprEls = { temaAsk: temaAsk.wrap, temaHold: temaHold.wrap, temaHoldInner: temaHold.inner, mamaHold: mamaHold ? mamaHold.wrap : null, mamaGive: mamaGive ? mamaGive.wrap : null, mamaGiveInner: mamaGive ? mamaGive.inner : null, ball, ballShadow, fly: objSpec, seq: seqReg };
    }

    const dots = document.createElement("div"); dots.className = "ps-dots";
    set.rounds.forEach(() => dots.append(document.createElement("i")));
    const status = document.createElement("div"); status.className = "ng-top";
    const word = document.createElement("div"); word.className = "ng-word"; word.hidden = true;
    const controls = document.createElement("div"); controls.className = "ng-act";
    const grid = buildGrid(state);

    state.els = { scene, bg, steam: steamEl, glintsAfter: glintsAfterEl, dots, status, word, controls, lidsAfter, lidsBefore, sprite: sprEls };
    state.status = status;
    state.act = act;
    root.append(scene, dots, status, word, controls, grid);
    setLids(state, state.phase === "ready");
    applyAmbient(state);

    if (state.phase === "ready") status.textContent = round.setup;
    else if (state.phase === "result") { status.textContent = round.result; status.classList.add("ps-top-result"); }
    else if (state.phase === "done") { status.textContent = round.praise; word.hidden = false; word.textContent = round.word; }
    drawDots(state);
    act();

    function act() {
      controls.replaceChildren();
      if (state.phase === "ready") {
        controls.append(
          button("Подсказка", "soft", () => openHint(state)),
          button("✓ Получилось", "green", () => {play(state);window.familyDone?.(26)}, true)
        );
      } else if (state.phase === "result") {
        controls.append(button("Дальше ›", "green", () => praisePhase(state)));
      } else if (state.phase === "done") {
        controls.append(
          button("Повторить", "soft", () => reset(state)),
          button("Дальше ›", "green", element => { element.disabled = true; next(); })
        );
      }
    }
  }

  function play(state) {
    if (state.phase !== "ready") return;
    if (state.round.spriteScene) { playSprite(state); return; }
    closeHint(state);
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run, round = state.round, els = state.els;
    els.controls.replaceChildren();
    if (!round.soundAtSwap && !round.synth) sound(round.sound, .35);
    const alive = () => state.run === run && state.phase === "playing";
    els.bg.classList.add("swap");
    later(() => {
      if (!alive()) return;
      els.bg.src = set.folder + round.img;
      els.bg.classList.remove("swap");
      setLids(state, false);
      state.phase = "result";
      state.status.textContent = round.result;
      state.status.classList.add("ps-top-result");
      if (round.soundAtSwap) sound(round.soundAtSwap, .4);
      if (round.synth === "thump") thump(150, .32);
      else if (round.synth === "crunch") crunch();
      else if (round.synth === "pop") pop();
      starBurst(state, round.star[0], round.star[1]);
      applyAmbient(state);
      state.act();
    }, 380);
  }

  let whooshAC = null, whooshBuf = null;
  function whooshSound() {
    if (isMuted()) return;
    try {
      whooshAC = whooshAC || new (window.AudioContext || window.webkitAudioContext)();
      if (whooshAC.state === "suspended") whooshAC.resume();
      if (whooshAC.state === "suspended") whooshAC.resume();
      if (!whooshBuf) {
        whooshBuf = whooshAC.createBuffer(1, Math.floor(whooshAC.sampleRate * .5), whooshAC.sampleRate);
        const d = whooshBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const src = whooshAC.createBufferSource(); src.buffer = whooshBuf;
      const f = whooshAC.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
      const t = whooshAC.currentTime;
      f.frequency.setValueAtTime(400, t);
      f.frequency.exponentialRampToValueAtTime(1300, t + .45);
      const g = whooshAC.createGain();
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.22, t + .08);
      g.gain.exponentialRampToValueAtTime(.0001, t + .5);
      src.connect(f); f.connect(g); g.connect(whooshAC.destination);
      src.start(t); src.stop(t + .55);
    } catch (error) {}
  }

  function setBallPos(spr, p, rot, scale) {
    spr.ball.style.left = p.x + "%";
    spr.ball.style.top = p.y + "%";
    spr.ball.style.transform = "translate(-50%,-50%) rotate(" + (rot || 0) + "deg) scale(" + (scale || 1) + ")";
  }
  function setShadowPos(spr, x, hgt) {
    if (!spr.ballShadow) return;
    spr.ballShadow.style.left = x + "%";
    const sc = 1.15 - .45 * hgt;
    spr.ballShadow.style.transform = "translate(-50%,-50%) scale(" + sc + "," + (sc * .8) + ")";
    spr.ballShadow.style.opacity = (.85 - .4 * hgt).toFixed(2);
  }

  function objTransform(p) {
    const s = p.baseW ? p.w / p.baseW : 1;
    return "translate(-50%,-50%) rotate(" + (p.rot || 0) + "deg) scale(" + s + ")";
  }
  function applyObj(el, p) { el.style.left = p.x + "%"; el.style.top = p.y + "%"; el.style.transform = objTransform(p); }

  function flyObj(state, reg, name, st, run) {
    return new Promise(resolve => {
      const el = reg.els[name].wrap, p = reg.pos[name];
      const from = { x: p.x, y: p.y, w: p.w, rot: p.rot || 0 };
      const toX = st.to.x, toY = st.to.y;
      const ctlX = st.ctl ? st.ctl.x : (from.x + toX) / 2;
      const ctlY = st.ctl ? st.ctl.y : (from.y + toY) / 2 - (st.arc || 0);
      const rot1 = st.rot == null ? from.rot : st.rot;
      const w1 = st.w == null ? from.w : st.w;
      const dur = st.dur || 900, t0 = performance.now();
      const shReg = reg.els[name + "Shadow"];
      el.style.display = "";
      if (shReg) shReg.wrap.style.display = "";
      function fr(now) {
        if (state.run !== run || state.phase !== "playing") { resolve(false); return; }
        const t = Math.min(1, (now - t0) / dur);
        const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        p.x = (1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * ctlX + e * e * toX;
        p.y = (1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * ctlY + e * e * toY;
        p.rot = from.rot + (rot1 - from.rot) * e;
        p.w = from.w + (w1 - from.w) * e;
        applyObj(el, p);
        if (shReg) {
          const hgt = Math.sin(Math.PI * e), sc = 1.15 - .45 * hgt;
          shReg.wrap.style.left = p.x + "%"; shReg.wrap.style.top = shReg.shadowY + "%";
          shReg.wrap.style.transform = "translate(-50%,-50%) scale(" + sc + "," + (sc * .8) + ")";
          shReg.wrap.style.opacity = (.85 - .4 * hgt).toFixed(2);
        }
        if (t < 1) { requestAnimationFrame(fr); return; }
        p.x = toX; p.y = toY; p.rot = rot1; p.w = w1; applyObj(el, p);
        if (shReg && !st.shadowStay) shReg.wrap.style.display = "none";
        resolve(true);
      }
      requestAnimationFrame(fr);
    });
  }

  async function execSeqStep(state, reg, st, run) {
    const alive = () => state.run === run && state.phase === "playing";
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    if (st.t === "wait") { await sleep(st.ms || 300); return; }
    if (st.t === "show" || st.t === "hide") {
      const name = st.el || st.name, entry = reg.els[name];
      if (!entry) return;
      if (st.t === "show") {
        entry.wrap.style.display = "";
        if (reg.pos[name] && st.x != null) { const p = reg.pos[name]; p.x = st.x; if (st.y != null) p.y = st.y; if (st.w != null) p.w = st.w; if (st.rot != null) p.rot = st.rot; applyObj(entry.wrap, p); }
      } else entry.wrap.style.display = "none";
      return;
    }
    if (st.t === "swap") {
      if (reg.els[st.from]) reg.els[st.from].wrap.style.display = "none";
      if (reg.els[st.to]) reg.els[st.to].wrap.style.display = "";
      return;
    }
    if (st.t === "pose") {
      const cur = reg.actorPose[st.actor];
      if (cur !== st.to && reg.poses[st.actor][st.to]) {
        if (reg.poses[st.actor][cur]) reg.poses[st.actor][cur].wrap.style.display = "none";
        const nw = reg.poses[st.actor][st.to];
        nw.wrap.style.display = ""; reg.actorPose[st.actor] = st.to;
        if (st.settle !== false) nw.inner.animate(
          [{ transform: "translateY(0) scale(1,1)" }, { transform: "translateY(-3.5%) scale(1.01,1.02)" }, { transform: "translateY(0) scale(1,1)" }],
          { duration: 450, easing: "ease-out" });
        if (st.laugh) sound("laugh.mp3", st.vol == null ? .3 : st.vol);
      }
      return;
    }
    if (st.t === "settle") {
      const entry = reg.poses[st.actor] && reg.poses[st.actor][reg.actorPose[st.actor]];
      if (entry) {
        const an = entry.inner.animate(
          [{ transform: "translateY(0) scale(1,1)" }, { transform: "translateY(-2%) scale(1.005,1.01)" }, { transform: "translateY(0) scale(1,1)" }],
          { duration: st.dur || 480, easing: "ease-out" });
        try { await an.finished; } catch (e) {}
      }
      return;
    }
    if (st.t === "fly") { await flyObj(state, reg, st.el, st, run); return; }
    if (st.t === "hop") {
      const p = reg.pos[st.el]; if (!p) return;
      const x0 = p.x, y0 = p.y, dy = st.dy == null ? 3 : st.dy;
      await flyObj(state, reg, st.el, { to: { x: x0, y: y0 - dy }, ctl: { x: x0, y: y0 - dy * 1.7 }, dur: st.dur || 170 }, run);
      if (!alive()) return;
      await flyObj(state, reg, st.el, { to: { x: x0, y: y0 }, ctl: { x: x0, y: y0 - dy * 0.4 }, dur: (st.dur || 170) + 60 }, run);
      return;
    }
    if (st.t === "tilt") {
      const el = reg.els[st.el].wrap, p = reg.pos[st.el];
      const an = el.animate([{ transform: objTransform(p) }, { transform: objTransform({ x: p.x, y: p.y, w: p.w, baseW: p.baseW, rot: st.deg || 0 }) }], { duration: st.dur || 450, easing: "ease-in-out", fill: "forwards" });
      try { await an.finished; } catch (e) {}
      if (alive()) { p.rot = st.deg || 0; applyObj(el, p); }
      return;
    }
    if (st.t === "stream") {
      const el = reg.els.__stream && reg.els.__stream.wrap;
      if (!el) return;
      if (st.on) {
        el.style.display = "";
        const an = el.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: st.dur || 250, easing: "ease-out", fill: "forwards" });
        try { await an.finished; } catch (e) {}
      } else el.style.display = "none";
      return;
    }
    if (st.t === "steam") { if (state.els.steam) state.els.steam.style.display = st.on ? "" : "none"; return; }
    if (st.t === "bounce") {
      const entry = reg.els[st.el]; if (!entry) return;
      const dy = st.dy == null ? 8 : st.dy;
      const an = entry.inner.animate(
        [{ transform: "translateY(0) scale(1,1)" }, { transform: "translateY(-" + dy + "%) scale(1.02,1.04)" }, { transform: "translateY(0) scale(1,1)" }],
        { duration: st.dur || 520, easing: "ease-out" });
      try { await an.finished; } catch (e) {}
      return;
    }
    if (st.t === "door") {
      const entry = reg.els[st.el]; if (!entry) return;
      const feet = st.feet == null ? 0 : st.feet;
      const sx = st.sx == null ? 1 : st.sx;
      const from = "translateX(-" + feet + "%) scaleX(" + sx + ") rotateY(0deg)";
      const to = "translateX(-" + feet + "%) scaleX(" + sx + ") rotateY(" + (st.deg || 105) + "deg)";
      const an = entry.wrap.animate([{ transform: from }, { transform: to }], { duration: st.dur || 900, easing: "ease-in-out", fill: "forwards" });
      const capEntry = reg.els.doorCap;
      let capTo = null;
      if (capEntry) {
        capTo = "translateX(-" + feet + "%) rotateY(" + (st.deg || 105) + "deg) scaleY(0.001)";
        capEntry.wrap.animate([{ transform: "translateX(-" + feet + "%) rotateY(0deg) scaleY(1)" }, { transform: capTo }], { duration: st.dur || 900, easing: "ease-in-out", fill: "forwards" });
      }
      try { await an.finished; } catch (e) {}
      if (alive()) { entry.wrap.style.transform = to; if (capTo) capEntry.wrap.style.transform = capTo; }
      return;
    }
    if (st.t === "sound") {
      if (st.name === "whoosh") whooshSound();
      else if (st.name === "thump") thump(150, .32);
      else if (st.name === "crunch") crunch();
      else if (st.name === "pop") pop();
      else if (st.name === "pour") sound("pour.mp3", st.vol == null ? .4 : st.vol);
      else if (st.name === "laugh") sound("laugh.mp3", st.vol == null ? .3 : st.vol);
      else if (st.name === "thud") thump(95, .3);
      else if (st.name === "creak") creakSound();
      else if (st.name === "sweep") sound("sweep.wav", .35);
      else if (st.name === "g_pot") sound("g_pot.mp3", .4);
      else if (st.name === "h_door") sound("h_door.mp3", .4);
      return;
    }
    if (st.t === "star") { starBurst(state, st.x == null ? 50 : st.x, st.y == null ? 45 : st.y); return; }
  }

  function playSeq(state) {
    const round = state.round, reg = state.els.sprite.seq;
    closeHint(state);
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run;
    state.els.controls.replaceChildren();
    (async () => {
      for (const st of (round.spriteScene.steps || [])) {
        if (state.run !== run || state.phase !== "playing") return;
        await execSeqStep(state, reg, st, run);
      }
      if (state.run !== run || state.phase !== "playing") return;
      state.phase = "result";
      state.status.textContent = round.result;
      state.status.classList.add("ps-top-result");
      starBurst(state, round.star ? round.star[0] : 50, round.star ? round.star[1] : 42);
      applyAmbient(state);
      state.act();
    })();
  }

  function playFly(state) {
    const round = state.round, spr = state.els.sprite, spec = spr.fly;
    closeHint(state);
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run;
    state.els.controls.replaceChildren();
    whooshSound();
    spr.ball.style.display = "";
    if (spr.ballShadow) spr.ballShadow.style.display = "";
    setBallPos(spr, spec.start, 0, spec.start.w / spec.end.w);
    setShadowPos(spr, spec.start.x, 0);
    const t0 = performance.now(), DUR = 950;
    function frame(now) {
      if (state.run !== run || state.phase !== "playing") return;
      const t = Math.min(1, (now - t0) / DUR);
      const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const x = (1 - e) * (1 - e) * spec.start.x + 2 * (1 - e) * e * spec.ctl.x + e * e * spec.end.x;
      const y = (1 - e) * (1 - e) * spec.start.y + 2 * (1 - e) * e * spec.ctl.y + e * e * spec.end.y;
      setBallPos(spr, { x, y }, -8 * e, (spec.start.w + (spec.end.w - spec.start.w) * e) / spec.end.w);
      setShadowPos(spr, x, Math.sin(Math.PI * e));
      if (t < 1) { requestAnimationFrame(frame); return; }
      spr.ball.style.display = "none";
      if (spr.ballShadow) spr.ballShadow.style.display = "none";
      spr.temaAsk.style.display = "none";
      spr.temaHold.style.display = "";
      spr.temaHoldInner.animate(
        [{ transform: "translateY(0) scale(1,1)" }, { transform: "translateY(-3.5%) scale(1.01,1.02)" }, { transform: "translateY(0) scale(1,1)" }],
        { duration: 450, easing: "ease-out" }
      );
      if (round.synth === "thump") thump(150, .32);
      else if (round.synth === "crunch") { if (round.biteFile) sound("bite.mp3", .5); else crunch(); }
      else if (round.synth === "pop") pop();
      if (round.soundAtSwap) sound(round.soundAtSwap, .4);
      if (round.laugh) later(() => sound("laugh.mp3", .3), 220);
      state.phase = "result";
      state.status.textContent = round.result;
      state.status.classList.add("ps-top-result");
      starBurst(state, spec.end.x, spec.end.y);
      applyAmbient(state);
      state.act();
    }
    requestAnimationFrame(frame);
  }

  function playSprite(state) {
    const round = state.round, ss = round.spriteScene, spr = state.els.sprite;
    if (spr.seq) { playSeq(state); return; }
    if (spr.fly) { playFly(state); return; }
    closeHint(state);
    state.phase = "playing";
    state.run = (state.run || 0) + 1;
    const run = state.run;
    state.els.controls.replaceChildren();
    whooshSound();
    spr.mamaHold.style.display = "none";
    spr.mamaGive.style.display = "";
    spr.mamaGiveInner.animate(
      [{ transform: "rotate(0deg)" }, { transform: "rotate(-3deg)" }, { transform: "rotate(0deg)" }],
      { duration: 520, easing: "ease-out" }
    );
    spr.ball.style.display = "";
    if (spr.ballShadow) spr.ballShadow.style.display = "";
    setBallPos(spr, ss.ballStart, 0, ss.ballStart.w / ss.ballEnd.w);
    setShadowPos(spr, ss.ballStart.x, 0);
    const t0 = performance.now(), DUR = 950;
    function frame(now) {
      if (state.run !== run || state.phase !== "playing") return;
      const t = Math.min(1, (now - t0) / DUR);
      const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const x = (1 - e) * (1 - e) * ss.ballStart.x + 2 * (1 - e) * e * ss.ballCtl.x + e * e * ss.ballEnd.x;
      const y = (1 - e) * (1 - e) * ss.ballStart.y + 2 * (1 - e) * e * ss.ballCtl.y + e * e * ss.ballEnd.y;
      setBallPos(spr, { x, y }, -8 * e, (ss.ballSnapshotW || (ss.ballStart.w + (ss.ballEnd.w - ss.ballStart.w) * e)) / ss.ballEnd.w);
      setShadowPos(spr, x, Math.sin(Math.PI * e));
      if (t < 1) { requestAnimationFrame(frame); return; }
      spr.ball.style.display = "none";
      if (spr.ballShadow) spr.ballShadow.style.display = "none";
      spr.temaAsk.style.display = "none";
      spr.temaHold.style.display = "";
      spr.temaHoldInner.animate(
        [{ transform: "translateY(0) scale(1,1)" }, { transform: "translateY(-3.5%) scale(1.01,1.02)" }, { transform: "translateY(0) scale(1,1)" }],
        { duration: 450, easing: "ease-out" }
      );
      if (round.synth === "thump") thump(150, .32);
      else if (round.synth === "crunch") crunch();
      else if (round.synth === "pop") pop();
      if (round.soundAtSwap) sound(round.soundAtSwap, .4);
      if (round.laugh) later(() => sound("laugh.mp3", .3), 220);
      state.phase = "result";
      state.status.textContent = round.result;
      state.status.classList.add("ps-top-result");
      starBurst(state, ss.ballEnd.x, ss.ballEnd.y);
      applyAmbient(state);
      state.act();
    }
    requestAnimationFrame(frame);
  }

  function praisePhase(state) {
    if (state.phase !== "result") return;
    closeHint(state);
    state.phase = "done";
    state.status.classList.remove("ps-top-result");
    state.status.textContent = state.round.praise;
    state.els.word.hidden = false;
    state.els.word.textContent = state.round.word;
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
    root.className = "ng ps-root";
    slide.append(root);
    states.set(item, { root, picture: item, round: item.round, roundIndex: item.number - 1, phase: "ready", run: 0, hint: null, els: null });
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    if (state.phase === "playing") { stopFlights(); state.phase = "ready"; state.run = (state.run || 0) + 1; }
    draw(state);
    const params = new URLSearchParams(location.search);
    if (params.get("phase") === "result" && state.phase === "ready") { state.phase = "result"; draw(state); }
    if (params.get("phase") === "done" && state.phase === "result") praisePhase(state);
    if (params.has("grid")) state.root.classList.add("debug");
  };
  engine.side = () => {
    const state = active();
    if (!state) return previous.side();
    const round = state.round, panel = document.getElementById("side");
    panel.replaceChildren();
    const blocks = [
      ["Что делает взрослый", "Покажите картинку и скажите фразу с экрана. Подождите, пока ребёнок повторит слово, слог, звукоподражание или жест, и нажмите «Получилось»."],
      ["Подсказка", round.adult],
      ["Какой ответ принимаем", round.accepts],
      ["Если трудно", "Нажмите «Подсказку»: слово увидите только вы. Скажите его ребёнку и вместе повторите, можно с жестом."],
      ["После слова", round.comment],
      ["Перенос", set.home]
    ];
    blocks.forEach(([heading, body]) => {
      const h = document.createElement("h3"), p = document.createElement("p");
      h.textContent = heading; p.textContent = body; panel.append(h, p);
    });
    panel.scrollTop = 0;
  };
  engine.stop = () => { stopFlights(); soundPlayers.forEach(p => { try { p.pause(); } catch (e) {} }); previous.stop(); };
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Первые слова, сцена " + item.number + " из " + item.total : previous.pos(item);
})();
