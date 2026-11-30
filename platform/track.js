/* Отметки для Яндекс Метрики: где родитель останавливается.
   Путь: game_open > game_start > game_finish | game_wall > wall_subscribe >
         cab_open > cab_code > cab_login > pay_click > pay_done; отмена: sub_cancel.
   Почта, коды и другие личные данные сюда не передаются: только название игры и срок тарифа.
   Служебный вход и свой полный доступ в отметки не попадают.
   На localhost в Метрику ничего не уходит, отметки видны в window.IGL_GOALS. */
(function () {
  var ID = 114300635, log = window.IGL_GOALS = [], params = window.IGL_PARAMS = [];
  function mine() {
    try {
      if (localStorage.getItem("igl_staff")) return true;
      return (JSON.parse(localStorage.getItem("igl_cab") || "{}") || {}).full === true;
    } catch (e) { return false; }
  }
  function ym_(method, a, b) {
    if (location.hostname !== "igrovoylogoped.ru" || !window.ym) return;
    if (b === undefined) window.ym(ID, method, a); else window.ym(ID, method, a, b);
  }
  function send(method, data) {
    try { if (mine()) return; params.push([method, data]); ym_(method, data); } catch (e) {}
  }
  window.iglGoal = function (name, data) {
    try {
      if (mine()) return;
      log.push([name, data || null]);
      ym_("reachGoal", name, data || {});
      if (name === "cab_login" || name === "pay_done") setTimeout(sendStatus, 800);  /* кабинет уже запомнил вход */
    } catch (e) {}
  };

  /* кто это: гость, вошёл без подписки или подписчик (по тому, что запомнил кабинет на этом устройстве) */
  function status() {
    try {
      var c = JSON.parse(localStorage.getItem("igl_cab") || "{}") || {};
      if (!c.token) return "гость";
      return c.access && c.paidUntil > Date.now() ? "подписчик" : "вошёл без подписки";
    } catch (e) { return "гость"; }
  }
  var sent = "";
  function sendStatus() {
    var s = status();
    if (s === sent) return;
    sent = s;
    send("params", { "Кто": s });
    send("userParams", { "Статус": s });
  }
  sendStatus();

  /* дальше только для страницы игры */
  if (typeof PICS === "undefined" || typeof LESSON === "undefined") return;
  var num = LESSON + 1, info = { game: (window.IGL_NAMES || {})[num] || "Игра " + num };
  var seen = {};
  function once(name) { if (!seen[name]) { seen[name] = 1; window.iglGoal(name, info); if (name === "game_start") started(); } }
  once("game_open");

  /* --- сколько играли и докуда дошли (отчёт «Параметры визитов», новые цели не нужны) --- */
  var FREE_FULL = { 2: 1, 11: 1, 26: 1, 32: 1 };   /* тот же список, что FULL в lock.js */
  var going = false, active = 0, last = 0, furthest = 0;
  var TIMES = [[30, "1) от 30 секунд"], [60, "2) от 1 минуты"], [180, "3) от 3 минут"], [300, "4) от 5 минут"], [600, "5) от 10 минут"], [1200, "6) от 20 минут"]];
  var DEPTHS = [[.25, "1) четверть"], [.5, "2) половина"], [.75, "3) три четверти"], [1, "4) последний шаг"]];
  var timeAt = 0, depthAt = 0;
  function mark(group, value) {
    var inner = {}, byGame = {}, top = {};
    inner[value] = 1; byGame[info.game] = inner; top[group] = byGame;
    send("params", top);
  }
  function started() {
    going = true; last = Date.now();
    var how = status() === "подписчик" ? "по подписке" : (FREE_FULL[num] ? "бесплатная игра" : "проба закрытой игры");
    mark("Как играли", how);
    /* первый раз эта игра на этом устройстве, снова в тот же день или в другой день */
    try {
      var all = JSON.parse(localStorage.getItem("igl_played") || "{}") || {}, today = new Date().toDateString(), was = all[num];
      mark("Повтор игры", !was ? "первый раз" : (was === today ? "снова в тот же день" : "вернулись в другой день"));
      all[num] = today; localStorage.setItem("igl_played", JSON.stringify(all));
    } catch (e) {}
  }
  /* номер текущего шага среди всех шагов игры; если шаг один, глубину не считаем */
  function depth() {
    try {
      var total = 0, at = 0;
      for (var i = 0; i < PICS.length; i++) {
        var o = orderOf(i);
        if (i === cur) at = total + Math.max(0, o.indexOf(sub)) + 1;
        total += o.length;
      }
      return total > 1 ? at / total : 0;
    } catch (e) { return 0; }
  }
  /* Время считается, только пока вкладка видна и за последние полторы минуты что-то нажимали
     (взрослый может долго ждать ответа ребёнка). Поэтому оно примерное. */
  function touch() { last = Date.now(); }
  window.addEventListener("pointerdown", touch, true);
  window.addEventListener("keydown", touch, true);
  setInterval(function () {
    if (!going || document.hidden || document.querySelector(".gate") || Date.now() - last > 90000) return;
    active += 5;
    while (timeAt < TIMES.length && active >= TIMES[timeAt][0]) mark("Время в игре", TIMES[timeAt++][1]);
    furthest = Math.max(furthest, depth());
    while (depthAt < DEPTHS.length && furthest >= DEPTHS[depthAt][0] - 1e-9) mark("Докуда дошли", DEPTHS[depthAt++][1]);
  }, 5000);
  window.addEventListener("pointerdown", function (e) {
    var t = e.target;
    if (!t || !t.closest || t.closest("#iglbig, .gate, .cab-btn, header, .topbar, a, #modal")) return;
    if (t.closest("button, .frame, #frame, #side, .gx, .ng")) once("game_start");
  }, true);
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest('.gate a[href="kabinet/"]');
    if (a) window.iglGoal("wall_subscribe", info);
  }, true);
  function check() {
    if (document.querySelector(".gate")) once("game_wall");
    if (document.querySelector("#modal.show #fa")) once("game_finish");
  }
  new MutationObserver(check).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  check();
})();
