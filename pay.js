/* Кнопка «Купить» -> окно покупки: оплата в рублях через ЮKassa или картой зарубежного банка в долларах через Lava.top.
   Сервер: Google-скрипт payments\Code.gs. Почта уходит в теле POST-запроса, не в адресе.
   Где работает: страницы товаров (/products/...), общий список товаров и любые кнопки с data-buy="course|guide-toilet|guide-behavior". */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbyNhGfsa4Ah72qm0I6i31HULQ1FSdf7NzqHstHfnYcHOsebX-GNlVkh1ag0Oc7uVgmF/exec";
  var LIVE = true; // true = кнопки оплаты включены для всех; false = только для проверки (адрес с ?pay=1)

  var test = false;
  try {
    if (location.search.indexOf("pay=1") > -1) localStorage.setItem("payTest", "1");
    if (location.search.indexOf("pay=0") > -1) localStorage.removeItem("payTest");
    test = localStorage.getItem("payTest") === "1";
  } catch (e) {}
  if (!LIVE && !test) return;

  var T = {
    "course": ["Видеокурс «Дефекация сидя»", "3 500 ₽", "54,99 $"],
    "guide-toilet": ["Руководство «Туалетный навык без давления»", "999 ₽", "16,99 $"],
    "guide-behavior": ["Руководство «Как преодолеть истерики и протесты у ребёнка»", "999 ₽", "16,99 $"]
  };
  var m = location.pathname.match(/\/products\/(course|guide-toilet|guide-behavior)\/?/);
  var list = /\/products\/(index\.html)?$/.test(location.pathname);
  var tagged = document.querySelectorAll("[data-buy]");
  if (!m && !list && !tagged.length) return;
  var pageId = m ? m[1] : "course";   // в общем списке товаров кнопка «Купить» одна: курс
  var id = pageId;

  var GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
  var box = document.createElement("div");
  box.className = "paymodal";
  box.hidden = true;
  box.innerHTML =
    '<div class="pm-back"></div><div class="pm-card" role="dialog" aria-modal="true" aria-labelledby="pm-h">' +
    '<button type="button" class="pm-x" aria-label="Закрыть">×</button>' +
    '<h3 id="pm-h"></h3><p class="pm-price"><span class="pm-rub"></span> <span class="pm-usd"></span></p>' +
    '<p class="pm-note">Укажите email: на него придут ссылки на материал. Чек пришлём отдельно.</p>' +
    '<form class="pm-form" novalidate>' +
    '<input type="email" class="pm-email" placeholder="Ваш email" autocomplete="email" required>' +
    '<p class="pm-err" role="alert"></p>' +
    '<button type="submit" class="btn xl pm-go">Оплатить в рублях</button>' +
    '<p class="pm-small" style="margin-top:8px">Российская карта, СБП, SberPay, T-Pay: защищённая страница ЮKassa.</p>' +
    '<div class="pm-or">или</div>' +
    '<button type="button" class="pm-lava">' + GLOBE + '<span><span class="pm-lt"></span><small>Visa, Mastercard не из России · через Lava.top</small></span></button>' +
    '<p class="pm-small pm-legal">Оплачивая заказ, вы принимаете условия <a href="/oferta/" target="_blank">публичной оферты</a>. Как мы обрабатываем данные: <a href="/privacy/" target="_blank">политика конфиденциальности</a>. Данные карты на сайте не сохраняются.</p>' +
    '</form></div>';
  document.body.appendChild(box);

  var form = box.querySelector(".pm-form"), em = box.querySelector(".pm-email"),
      err = box.querySelector(".pm-err"), go = box.querySelector(".pm-go"), lava = box.querySelector(".pm-lava");

  function open(pid) {
    id = T[pid] ? pid : pageId;
    box.querySelector("#pm-h").textContent = T[id][0];
    box.querySelector(".pm-rub").textContent = T[id][1];
    box.querySelector(".pm-usd").textContent = "· " + T[id][2];
    box.querySelector(".pm-lt").textContent = "Картой зарубежного банка · " + T[id][2];
    box.hidden = false; document.documentElement.classList.add("pm-open"); err.textContent = "";
    setTimeout(function () { em.focus(); }, 50);
  }
  function close() { box.hidden = true; document.documentElement.classList.remove("pm-open"); }
  box.querySelector(".pm-x").addEventListener("click", close);
  box.querySelector(".pm-back").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });

  var MSG = {
    email: "Проверьте адрес почты.",
    rate: "Слишком много попыток. Попробуйте позже или напишите нам.",
    payment: "Не получилось создать оплату. Напишите нам в мессенджер, мы поможем.",
    server: "Сервис оплаты сейчас недоступен. Напишите нам в мессенджер, мы поможем."
  };
  function pay(way) {
    var v = em.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.textContent = MSG.email; em.focus(); return; }
    var b = way === "lava" ? lava : go, label = b.innerHTML;
    err.textContent = ""; go.disabled = true; lava.disabled = true;
    if (way !== "lava") go.textContent = "Создаём оплату…";
    function back(e2) { err.textContent = e2; go.disabled = false; lava.disabled = false; b.innerHTML = label; }
    fetch(API, { method: "POST", body: JSON.stringify({ action: "create", product: id, email: v, way: way }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.ok && j.url && /^https:\/\//.test(j.url)) { location.href = j.url; return; }
        back(MSG[(j && j.error)] || MSG.server);
      })
      .catch(function () { back(MSG.server); });
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); pay("yk"); });
  lava.addEventListener("click", function () { pay("lava"); });

  function hook(el, pid) {
    el.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); open(pid); }, true);
  }
  for (var k = 0; k < tagged.length; k++) hook(tagged[k], tagged[k].getAttribute("data-buy"));
  if (m || list) {
    var links = document.querySelectorAll("a.btn");
    for (var i = 0; i < links.length; i++) {
      if (/^\s*Купить/.test(links[i].textContent) && !links[i].hasAttribute("data-buy")) {
        hook(links[i], pageId);
        var note = links[i].parentNode.querySelector("p.note");
        if (note) note.textContent = "Оплата на сайте: в рублях через ЮKassa или картой зарубежного банка в долларах. Ссылки на материал придут на почту.";
      }
    }
  }
})();
