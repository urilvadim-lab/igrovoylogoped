/* «Что звучит?» — русская версия английской 011 What's That Sound?
   Дизайн и режимы оригинала: сцена-фон комнаты, матовые карточки, пузырь-реплика,
   подсказка взрослому снизу. Режим: «Слушаем и угадываем» (картинка из трёх с подписью).
   Сначала взрослый выбирает наборы звуков на стартовом экране.
   Данные — в set_sounds.js. Кадр 16:9, без боковой панели. */
(() => {
  "use strict";
  const set = window.SND2_SET, engine = window.NG;
  if (!set || !engine) return;
  const group = 21 + engine.groups.length;
  const tag = "snd2";
  const previous = { make: engine.make, render: engine.render, side: engine.side, stop: engine.stop, order: engine.order, pos: engine.pos };
  const states = new Map();
  const timers = new Set();
  const players = new Set();

  addEventListener("DOMContentLoaded", () => document.getElementById("snd")?.addEventListener("click", () => players.forEach(p => { try { p.pause(); } catch (e) {} })));

  function isMuted() { try { return typeof muted !== "undefined" && muted; } catch (e) { return false; } }
  /* Голосовых ответов в этой игре НЕТ (решение автора): только реальные звуки,
     название показывает взрослый. Файлы *_answer.mp3 на диске не используются. */

  function playFile(file, volume) {
    if (isMuted() || !file) return null;
    try {
      const a = new Audio(file); a.volume = volume == null ? .95 : volume;
      players.add(a); a.onended = () => players.delete(a);
      a.play().catch(() => {});
      return a;
    } catch (e) { return null; }
  }
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); players.forEach(p => { try { p.pause(); } catch (e) {} }); players.clear(); };
  const el = (name, cls, text) => { const d = document.createElement(name); if (cls) d.className = cls; if (text != null) d.textContent = text; return d; };

  function loadSets() {
    try {
      const raw = JSON.parse(localStorage.getItem("snd2sets") || "null");
      if (Array.isArray(raw) && set.sets.every(s => raw.includes(s.id)) && raw.length) return raw;
      if (Array.isArray(raw) && raw.length && raw.every(id => set.sets.some(s => s.id === id))) return raw;
    } catch (e) {}
    return [set.sets[0].id, set.sets[1].id]; /* старт: только 2 набора — сессия короче (UX-аудит) */
  }
  function saveSets(ids) { try { localStorage.setItem("snd2sets", JSON.stringify(ids)); } catch (e) {} }
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; };

  engine.groups.push({ name: set.name });
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push([
    ["Настройки взрослого", "Перед игрой выберите наборы звуков: бытовые приборы, кухня, вода и погода, улица, ферма, транспорт — или все сразу"],
    ["Слушаем и угадываем", "Звук играет сам при входе в раунд; ребёнок показывает картинку из трёх. Ошибка — звук ещё раз, без штрафа"]
  ]);
  window.SND2_LESSON = group + 1;
  engine.pics.push({
    kind: "ng", t: tag, g: group, wide: true, alpha: true,
    title: "Что звучит?", level: "Слушаем и угадываем",
    thumb: set.sets[0].sounds[0].img, steps: [{}],
    info: { skill: set.aim, say: "Выберите наборы звуков. Послушайте и предложите ребёнку показать картинку. Вместе назовите ответ." }
  });

  const active = () => states.get(PICS[cur]);

  function button(label, kind, action, ok) {
    const b = el("button", "ng-btn " + (kind || "soft"), label);
    if (ok) b.dataset.ok = "1";
    b.addEventListener("click", e => { e.stopPropagation(); if (!b.disabled) action(b); });
    return b;
  }
  function chip(label, action) {
    const b = el("button", "snd2-chip", label);
    b.type = "button";
    b.addEventListener("click", e => { e.stopPropagation(); action(b); });
    return b;
  }

  /* ---------- стартовый экран: наборы + режим ---------- */
  function drawSettings(state) {
    const root = state.root;
    root.replaceChildren();
    const screen = el("div", "snd2-screen");
    const panel = el("div", "snd2-panel");
    panel.appendChild(el("div", "snd2-title", "Что звучит?"));
    panel.appendChild(el("div", "snd2-sub", "Взрослый выбирает, какие звуки играть"));
    const grid = el("div", "snd2-sets");
    set.sets.forEach(s => {
      const on = state.selSets.includes(s.id);
      const b = el("button", "snd2-chipbtn" + (on ? " on" : ""), s.label + " · " + s.sounds.length);
      b.type = "button";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", e => {
        e.stopPropagation();
        const i = state.selSets.indexOf(s.id);
        if (i >= 0) { if (state.selSets.length > 1) state.selSets.splice(i, 1); }
        else state.selSets.push(s.id);
        saveSets(state.selSets);
        drawSettings(state);
      });
      grid.appendChild(b);
    });
    panel.appendChild(grid);
    const all = el("button", "snd2-allbtn" + (state.selSets.length === set.sets.length ? " on" : ""), "Все звуки сразу");
    all.type = "button";
    all.addEventListener("click", e => {
      e.stopPropagation();
      state.selSets = state.selSets.length === set.sets.length ? [set.sets[0].id] : set.sets.map(s => s.id);
      saveSets(state.selSets);
      drawSettings(state);
    });
    panel.appendChild(all);
    /* Режима выбора больше нет: один режим «Слушаем и угадываем» (решение автора) */
    panel.appendChild(el("div", "snd2-note", "Для первого раза оставьте один-два набора — играть спокойнее."));
    const playBtn = button("▶ Играть", "green", () => startRounds(state), true);
    playBtn.classList.add("snd2-play");
    panel.appendChild(playBtn);
    screen.appendChild(panel);
    root.appendChild(screen);
  }

  function buildPool(state) {
    const pool = [];
    set.sets.forEach(s => { if (state.selSets.includes(s.id)) s.sounds.forEach(x => pool.push(Object.assign({}, x, { setLabel: s.label }))); });
    return shuffle(pool.length ? pool : set.sets.flatMap(s => s.sounds.map(x => Object.assign({}, x, { setLabel: s.label }))));
  }

  function startRounds(state) {
    state.pool = buildPool(state);
    state.idx = 0;
    state.phase = "round";
    drawRound(state);
  }

  function playTarget(state, bubble, onEnd) {
    const snd = state.pool[state.idx];
    if (!snd) return null;
    const a = playFile(snd.audio, .95);
    if (a && bubble) {
      bubble.classList.add("sounding");
      const prev = a.onended;
      a.onended = () => { if (prev) prev(); bubble.classList.remove("sounding"); if (onEnd) onEnd(); };
    } else if (onEnd) onEnd();
    return a;
  }

  /* общий каркас сцены: компактный чип прогресса, пузырь, кнопки справа внизу.
     Подсказок текстом на экране нет — взрослый и так знает, что делать (решение автора). */
  function stageShell(state, progText) {
    const stage = el("div", "snd2-stage");
    stage.appendChild(el("div", "snd2-prog", progText));

    const bubble = el("div", "snd2-bubble");
    const say = el("span", "snd2-say", "Что это за звук?");
    bubble.appendChild(say);
    stage.appendChild(bubble);

    const bar = el("div", "snd2-adultbar");
    const btns = el("div", "snd2-btns");
    btns.appendChild(chip("⚙", () => { state.phase = "settings"; clearTimers(); drawSettings(state); }));
    bar.appendChild(btns);
    stage.appendChild(bar);
    return { stage, bubble, say, btns };
  }

  function nextAction(state) {
    const last = state.idx >= state.pool.length - 1;
    return button(last ? "Завершить ✓" : "Дальше ›", "green", () => {
      if(window.IGL_GATE?.show && state.idx+1>=window.IGL_GATE.free) return window.IGL_GATE.show();
      if (last) drawDone(state);
      else { state.idx++; drawRound(state); }
    }, true);
  }

  /* ---------- режим 1: слушаем и угадываем ---------- */
  function drawChoose(state) {
    const root = state.root, snd = state.pool[state.idx];
    root.replaceChildren();
    state.solved = false;
    const { stage, bubble, say, btns } = stageShell(state, (state.idx + 1) + " / " + state.pool.length + " · " + (snd.setLabel || ""));
    const others = shuffle(state.pool.filter(x => x.key !== snd.key)).slice(0, 2);
    const opts = shuffle([snd, ...others]);
    const cards = el("div", "snd2-cards");

    function readyBar() {
      btns.replaceChildren();
      btns.appendChild(chip("⚙", () => { state.phase = "settings"; clearTimers(); drawSettings(state); }));
      const hear = button("🔊 Слушать ещё", "soft", () => playTarget(state, bubble));
      hear.classList.add("snd2-listenbtn");
      btns.appendChild(hear);
    }
    function solvedBar() {
      btns.replaceChildren();
      btns.appendChild(chip("⚙", () => { state.phase = "settings"; clearTimers(); drawSettings(state); }));
      btns.appendChild(button("↺ Ещё раз", "soft", () => drawChoose(state)));
      btns.appendChild(nextAction(state));
    }

    opts.forEach(o => {
      const c = el("button", "snd2-card");
      c.type = "button"; c.dataset.key = o.key;
      c.setAttribute("aria-label", "Картинка");
      const im = el("img"); im.src = o.img; im.alt = ""; im.draggable = false;
      c.appendChild(im);
      c.appendChild(el("span", "snd2-clabel", o.name));
      c.addEventListener("click", e => {
        e.stopPropagation();
        if (state.solved) return;
        if (o.key === snd.key) {
          state.solved = true; window.familyDone?.(65);
          c.classList.add("good");
          cards.querySelectorAll(".snd2-card").forEach(x => { if (x !== c) x.classList.add("dim"); });
          try { if (typeof chime === "function" && !isMuted()) chime(); } catch (err) {}
          try { if (typeof gxStars === "function") gxStars(root, 50, 45, 14); } catch (err) {}
          say.textContent = snd.name + "!";
          solvedBar();
        } else {
          c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake");
          try { if (typeof fx === "function") fx("bad"); } catch (err) {}
          say.textContent = "Послушай ещё раз!";
          later(() => playTarget(state, bubble), 500);
        }
      });
      cards.appendChild(c);
    });
    stage.appendChild(cards);
    stage.appendChild(bubble);
    readyBar();
    bubble.addEventListener("click", e => {
      e.stopPropagation();
      playTarget(state, bubble);
    });
    root.appendChild(stage);
    later(() => playTarget(state, bubble), 450);
  }

  function drawRound(state) {
    drawChoose(state);
  }

  function drawDone(state) {
    const root = state.root;
    root.replaceChildren();
    const screen = el("div", "snd2-screen");
    const panel = el("div", "snd2-panel");
    panel.appendChild(el("div", "snd2-big", "Молодец!"));
    panel.appendChild(el("div", "snd2-sub", "Ты узнал все звуки из выбранных наборов."));
    const bar = el("div", "snd2-btns");
    bar.appendChild(button("↺ Играть ещё", "soft", () => startRounds(state)));
    bar.appendChild(button("⚙ Настройки", "soft", () => { state.phase = "settings"; drawSettings(state); }));
    bar.appendChild(button("Завершить ✓", "green", b => { b.disabled = true; try { if (typeof doneQ !== "undefined") doneQ.add(tag + ":" + cur); } catch (e) {} next(); }, true));
    panel.appendChild(bar);
    screen.appendChild(panel);
    root.appendChild(screen);
    try { if (typeof burst === "function") burst(root); } catch (e) {}
  }

  function draw(state) {
    clearTimers();
    state.root.replaceChildren();
    state.root.className = "ng snd2-root";
    if (!state.selSets) state.selSets = loadSets();
    if (!state.mode) state.mode = "choose";
    if (state.phase === "settings" || !state.pool) { state.phase = "settings"; drawSettings(state); }
    else if (state.phase === "done") drawDone(state);
    else drawRound(state);
  }

  engine.make = (slide, item) => {
    if (item.t !== tag) return previous.make(slide, item);
    const root = document.createElement("div");
    root.className = "ng snd2-root";
    slide.append(root);
    states.set(item, { root, picture: item, phase: "settings", selSets: null, mode: null, pool: null, idx: 0, solved: false, revealed: false });
  };
  engine.render = () => {
    const state = active();
    if (!state) return previous.render();
    draw(state);
  };
  engine.side = () => {
    const state = active();
    if (!state) return previous.side();
    const panel = document.getElementById("side");
    panel.innerHTML = "<h3>Что отрабатываем</h3><p class=\"kskill\">" + set.aim + "</p>" +
      "<p class=\"kask\">Взрослый сначала выбирает наборы звуков и режим на стартовом экране.</p>" +
      "<div class=\"ktip\"><b>Как играть</b>Нажмите «Слушать ещё» (звук можно повторять сколько угодно), ребёнок показывает картинку из трёх. Правильно — скажите ответ вместе: «Это дрель!». Ошибка — послушайте звук ещё раз, без упрёка.</div>";
  };
  engine.stop = () => { clearTimers(); previous.stop(); };
  engine.order = item => item.t === tag ? [0] : previous.order(item);
  engine.pos = item => item.t === tag ? "Слушаем звуки" : previous.pos(item);
})();
