/* Что видит тот, у кого уже есть доступ (подписка или служебный): без меток о бесплатном,
   без цен и приглашений купить. Для гостя файл ничего не делает. */
(function () {
  var c = {};
  try { c = JSON.parse(localStorage.getItem("igl_cab") || "{}") || {}; } catch (e) {}
  var has = !!(c.token && ((c.access && c.paidUntil > Date.now()) || (c.full && c.fullUntil > Date.now())));
  if (!has) return;

  function all(s) { return [].slice.call(document.querySelectorAll(s)); }
  function drop(s) { all(s).forEach(function (x) { x.remove(); }); }
  function button(a, text, href) { a.textContent = text; if (href) a.setAttribute("href", href); a.removeAttribute("target"); }
  var path = location.pathname.replace(/index\.html$/, "");

  if (path === "/games/") {
    drop(".gc .badge");
    all(".gc .gb a.btn").forEach(function (a) { a.textContent = "Играть"; a.classList.remove("line"); a.classList.add("main"); });
    var free = document.querySelector('.chip[data-v="free"]');
    if (free) { if (free.classList.contains("on")) free.click(); free.remove(); }
    drop(".today .soon");
    all(".today p").forEach(function (p) { p.textContent = p.textContent.replace(/\s*Начните\sс\sпробного\sзанятия[\s\S]*$/, ""); });
    all(".today a.btn").forEach(function (a) { button(a, "Открыть занятие на сегодня →"); });
  }

  if (path === "/") {
    /* цены, скидки, пробные игры и пробный подбор подписчику не нужны */
    drop(".ny, .nyb, .nymini, #price, #free, #benefits, .buy");
    all(".stage-try").forEach(function (a) { a.textContent = "Открыть занятие"; });
    all(".ticks li").forEach(function (x) { if (x.textContent === "Есть бесплатные занятия") x.remove(); });
    all("header a.btn").forEach(function (a) { button(a, "Занятие на сегодня", "/games/segodnya/"); });
    var welcome = document.querySelector(".cta16 .primary15");
    if (welcome) button(welcome, "Открыть занятие на сегодня", "/games/segodnya/");
    var welcomeAlt = document.querySelector(".cta16 a:not(.primary15)");
    if (welcomeAlt) button(welcomeAlt, "Все занятия", "/games/");
    all(".mbar a, .final a.btn").forEach(function (a) { button(a, "Занятие на сегодня", "/games/segodnya/"); });
    all(".final p").forEach(function (p) { p.textContent = "Сядьте рядом с ребёнком и откройте занятие на сегодня."; });
    all(".faq p, details p").forEach(function (p) { p.textContent = p.textContent.replace(/,\s*и\sначните\sс\sбесплатных\sзаданий/, ""); });
    all(".trial h3").forEach(function (x) { x.textContent = "Занятие на каждый день"; });
    all(".trial p").forEach(function (x) { x.textContent = "Всё в занятии открыто целиком."; });
    all(".trial a.btn").forEach(function (a) { button(a, "Открыть занятие →"); });
    all('a[href="#free"]').forEach(function (a) { a.setAttribute("href", "/games/"); });
    all('a[href="#price"]').forEach(function (a) { a.setAttribute("href", "/games/kabinet/"); });
  }

  /* страница отдельной игры: пометка о бесплатной части и о подписке */
  drop(".hero span.free");
})();
