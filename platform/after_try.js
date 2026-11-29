/* Путь гостя после бесплатного занятия (30.11.2026):
   сначала список остальных бесплатных по группам, после двух пройденных - проба платных своего этапа.
   Гостю не показывается реклама консультации. Подписчику и служебному доступу ничего не меняется.
   Пройденное помнится только в этом браузере. */
(function () {
  if (typeof LESSON === "undefined") return;
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  var c = {};
  try { c = JSON.parse(get("igl_cab") || "{}") || {}; } catch (e) {}
  if (get("igl_staff") || (c.token && ((c.access && c.paidUntil > Date.now()) || (c.full && c.fullUntil > Date.now())))) return;

  var FREE = [
    { n: 11, name: "Что звучит?", who: "Пока не говорит или говорит мало", stage: "launch" },
    { n: 26, name: "Первые слова", who: "Первые слова и просьбы", stage: "syllables" },
    { n: 2, name: "Где мячик?", who: "Простые фразы и предлоги", stage: "develop" },
    { n: 1, name: "Рассказываем по картинкам", who: "Учится составлять рассказ", stage: "develop" },
    { n: 32, name: "Разминка для язычка", who: "Гимнастика для губ и языка", stage: "gym" }
  ];
  /* платные для пробы: открывается только начало (lock.js) */
  var PAID = {
    launch: [{ n: 10, name: "Хочу!" }, { n: 7, name: "Голосовой зверёк" }, { n: 5, name: "Дуем и плывём" }],
    syllables: [{ n: 28, name: "Ой! Бах! Ням!" }, { n: 29, name: "Барабанчик" }, { n: 27, name: "Ку-ку! Кто там?" }],
    develop: [{ n: 14, name: "Кто что чувствует?" }, { n: 20, name: "Кто что делает?" }, { n: 12, name: "Один день в детском саду" }],
    mixed: [{ n: 10, name: "Хочу!" }, { n: 28, name: "Ой! Бах! Ням!" }, { n: 14, name: "Кто что чувствует?" }]
  };
  var num = LESSON + 1;

  function tried() { try { var a = JSON.parse(get("igl_tried") || "[]"); return a.join ? a : []; } catch (e) { return []; } }
  function remember(n) {
    var a = tried().filter(function (x) { return x !== n; });
    a.push(n);
    try { localStorage.setItem("igl_tried", JSON.stringify(a)); } catch (e) {}
    return a;
  }
  /* этап ребёнка: по последнему пройденному занятию, кроме разминки */
  function stageOf(a) {
    for (var i = a.length - 1; i >= 0; i--) {
      var f = FREE.filter(function (x) { return x.n === a[i]; })[0];
      if (f && f.stage !== "gym") return f.stage;
    }
    return "mixed";
  }
  function row(href, mark, name, note, action, cls) {
    return "<a class='wn-row " + (cls || "") + "' href='" + href + "' target='_top'><i>" + mark + "</i><span><b>" + name + "</b>" + (note ? "<small>" + note + "</small>" : "") + "</span><em>" + action + "</em></a>";
  }
  function freeRows(a, onlyLeft) {
    return FREE.filter(function (f) { return !onlyLeft || a.indexOf(f.n) < 0; }).map(function (f) {
      var did = a.indexOf(f.n) > -1;
      return row("lesson.html?l=" + f.n, did ? "✓" : "▶", f.name, f.who, did ? "пройдено" : "бесплатно", did ? "did" : "");
    }).join("");
  }
  function whatNext() {
    var a = remember(num);
    if (a.filter(function (n) { return FREE.some(function (f) { return f.n === n; }); }).length < 2) {
      return "<h3>Что попробовать дальше?</h3><p>Выберите то, что подходит вашему ребёнку.</p>" + freeRows(a, false) +
        "<a class='wn-all' href='kabinet/' target='_top'>Уже хочу все занятия</a>";
    }
    var st = stageOf(a), left = freeRows(a, true);
    return "<h3>Вам понравилось? Попробуйте, что ещё есть</h3><p>" + (st === "mixed" ? "Занятия разных этапов." : "Занятия вашего этапа.") + " Здесь открыто только начало.</p>" +
      PAID[st].map(function (p) { return row("lesson.html?l=" + p.n, "▶", p.name, "", "Попробовать начало"); }).join("") +
      "<a class='wn-buy' href='kabinet/' target='_top'>Открыть всё по подписке</a>" +
      (left ? "<h4>Ещё бесплатно</h4>" + left : "");
  }
  window.iglWhatNext = whatNext;

  var css = document.createElement("style");
  css.textContent = "#promo,#modal .hotbox,#modal .hlinks,#modal .hnote{display:none!important}" +
    ".wn{margin:14px 0;background:#dfeee9;border-radius:18px;padding:16px;color:#14443f;line-height:1.4;text-align:left}" +
    ".wn h3{margin:0 0 4px;font-size:20px;text-align:center}.wn>p{margin:0 0 12px;text-align:center;font-size:15px}.wn h4{margin:16px 0 8px;font-size:15px;text-align:center}" +
    ".wn-row{display:grid;grid-template-columns:30px 1fr auto;gap:10px;align-items:center;background:#fff;border-radius:14px;padding:9px 12px;margin-top:8px;color:#193449;text-decoration:none}" +
    ".wn-row i{font-style:normal;width:30px;height:30px;border-radius:50%;background:#1d726a;color:#fff;display:grid;place-items:center;font-size:13px}" +
    ".wn-row b{display:block;font-size:16px}.wn-row small{display:block;font-size:13px;color:#4f6475}.wn-row em{font-style:normal;font-weight:800;font-size:13px;color:#1d726a;text-align:right}" +
    ".wn-row.did{opacity:.65}.wn-row.did i{background:#9db8b1}.wn-row:hover{box-shadow:0 0 0 3px #1d726a}" +
    ".wn-buy{display:block;margin-top:14px;background:#1d726a;color:#fff;border-radius:999px;padding:13px;text-align:center;font-weight:800;text-decoration:none}" +
    ".wn-all{display:block;margin-top:12px;text-align:center;color:#14443f;font-weight:700;font-size:14px}" +
    "@media (max-width:520px){.wn-row{grid-template-columns:30px 1fr}.wn-row em{grid-column:2;text-align:left}}";
  document.head.appendChild(css);

  /* в занятии на сегодня и в разминке перед ним свой путь */
  if (new URLSearchParams(location.search).get("today")) return;
  function check() {
    var link = document.querySelector('#modal.show #mcard .mnav a[href="index.html"]');
    if (!link) return;
    var card = document.getElementById("mcard");
    if (card.querySelector(".wn")) return;
    var box = document.createElement("div");
    box.className = "wn";
    box.innerHTML = whatNext();
    var top = card.querySelector(".nbox");
    if (top) top.insertAdjacentElement("afterend", box); else link.closest(".mnav").parentNode.insertBefore(box, link.closest(".mnav"));
    var tip = card.querySelector(".tip");
    if (tip) tip.innerHTML = tip.innerHTML.replace(" Можно выбрать другое занятие.", "");
  }
  new MutationObserver(check).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  check();
})();
