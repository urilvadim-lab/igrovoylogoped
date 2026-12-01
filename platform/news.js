/* Плашка о новинке: только тем, у кого есть доступ (подписка или служебный).
   Закрыли или перешли по ссылке - больше не показывается на этом устройстве. */
(function () {
  var KEY = "igl_news_test", UNTIL = Date.parse("2027-01-31T23:59:59+03:00");
  var c = {};
  try {
    if (localStorage.getItem(KEY)) return;
    c = JSON.parse(localStorage.getItem("igl_cab") || "{}") || {};
  } catch (e) { return; }
  var has = !!(c.token && ((c.access && c.paidUntil > Date.now()) || (c.full && c.fullUntil > Date.now())));
  var head = document.querySelector("header");
  if (!has || !head || Date.now() > UNTIL) return;

  var st = document.createElement("style");
  st.textContent =
    ".iglnews{box-sizing:border-box;width:calc(100% - 32px);max-width:760px;margin:30px auto 6px;position:relative;z-index:5;display:flex;align-items:center;gap:14px;padding:10px 10px 10px 16px;background:#fff;border:1px solid #cfe3dd;border-radius:18px;box-shadow:0 8px 22px rgba(25,52,73,.08);font:400 15px/1.45 Inter,system-ui,sans-serif;color:#193449;text-align:left}" +
    ".iglnews i{flex:none;font:800 12px/1 Onest,sans-serif;font-style:normal;color:#14534d;background:#d9ece6;border-radius:999px;padding:7px 10px}" +
    ".iglnews p{flex:1;margin:0;text-wrap:pretty}.iglnews p b{font-family:Onest,sans-serif}" +
    ".iglnews a{flex:none;font:700 14px/1 Onest,sans-serif;color:#fff;background:#1d726a;border-radius:999px;padding:11px 16px;text-decoration:none;white-space:nowrap}" +
    ".iglnews button{flex:none;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:transparent;color:#4f6475;font:400 26px/1 Inter,sans-serif;cursor:pointer}" +
    ".iglnews button:hover{background:#f1ece0}" +
    "@media(max-width:640px){.iglnews{display:grid;grid-template-columns:1fr 40px;gap:6px 8px;padding:12px 8px 14px 16px}.iglnews i{justify-self:start;grid-column:1;grid-row:1}.iglnews button{grid-column:2;grid-row:1}.iglnews p{grid-column:1/3;padding-right:8px}.iglnews a{grid-column:1/3;justify-self:start;margin-top:4px}}" +
    "@media print{.iglnews{display:none}}";
  document.head.appendChild(st);

  var box = document.createElement("aside");
  box.className = "iglnews";
  box.setAttribute("aria-label", "Новое на сайте");
  box.innerHTML = '<i>Новое</i><p><b>Добавили тесты речи</b> для детей до 6 лет: что уже получается и что стоит развивать.</p>' +
    '<a href="/test-rechi/">Пройти тест</a><button type="button" aria-label="Закрыть">×</button>';
  function seen() { try { localStorage.setItem(KEY, "1"); } catch (e) {} }
  box.querySelector("a").addEventListener("click", seen);
  box.querySelector("button").addEventListener("click", function () { seen(); box.remove(); });
  head.parentNode.insertBefore(box, head.nextSibling);
})();
