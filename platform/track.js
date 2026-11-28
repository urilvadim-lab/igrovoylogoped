/* Отметки для Яндекс Метрики: где родитель останавливается.
   Путь: game_open > game_start > game_finish | game_wall > wall_subscribe >
         cab_open > cab_code > cab_login > pay_click > pay_done; отмена: sub_cancel.
   Почта, коды и другие личные данные сюда не передаются: только название игры и срок тарифа.
   Служебный вход и свой полный доступ в отметки не попадают.
   На localhost в Метрику ничего не уходит, отметки видны в window.IGL_GOALS. */
(function () {
  var ID = 114300635, log = window.IGL_GOALS = [];
  function mine() {
    try {
      if (localStorage.getItem("igl_staff")) return true;
      return (JSON.parse(localStorage.getItem("igl_cab") || "{}") || {}).full === true;
    } catch (e) { return false; }
  }
  window.iglGoal = function (name, params) {
    try {
      if (mine()) return;
      log.push([name, params || null]);
      if (location.hostname === "igrovoylogoped.ru" && window.ym) window.ym(ID, "reachGoal", name, params || {});
    } catch (e) {}
  };

  /* дальше только для страницы игры */
  if (typeof PICS === "undefined" || typeof LESSON === "undefined") return;
  var num = LESSON + 1, info = { game: (window.IGL_NAMES || {})[num] || "Игра " + num };
  var seen = {};
  function once(name) { if (!seen[name]) { seen[name] = 1; window.iglGoal(name, info); } }
  once("game_open");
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
