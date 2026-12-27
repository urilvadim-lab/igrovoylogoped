/* Пробная часть игр и доступ подписчика. Оплата оформляется только в кабинете (kabinet/).
   SALES (apply_lock.py): false = для гостей «подписка в разработке», true = подписка продаётся всем.
   Список бесплатного: GAMES_TRIAL_PLAN.md (согласован 2026-11-26). */
(function () {
  var STAFF_HASH = "ed6050309e534b91dea4ac6e5175f74d14f9f0f0249c66354939b296fc835522", API = "https://script.google.com/macros/s/AKfycbwZ8Jdt7uZmugQ5z6xnE65OTWZKBIsvM2k2c0Yx2FtzrAUR632k-S2-y-SNgLjzvFAH/exec", SALES = true;
  var FULL = { 2: 1, 11: 1, 26: 1, 32: 1, 56: 1 };   /* 32 = «Разминка для язычка» (2026-11-28), 56 = «По щучьему велению» — бесплатна для всех (решение владельца 25.12.2026) */
  var FREE = { 1: 1, 3: 1, 4: 1, 5: 2, 6: 1, 7: 3, 8: 1, 9: 1, 10: 1, 11: 1, 12: 3, 13: 6, 14: 7, 15: 2, 16: 2, 17: 5, 18: 3, 19: 4, 20: 3, 21: 4, 22: 2, 23: 4, 24: 1, 25: 2, 26: 2, 27: 1, 28: 1, 29: 2, 30: 2, 31: 1, 32: 5, 33: 2, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 42: 1, 43: 3, 44: 3, 45: 3, 46: 3, 47: 1, 48: 1, 49: 3 , 50: 2, 51: 2, 52: 2, 53: 4, 55: 2, 63: 6, 64: 5};
  var isLesson = typeof PICS !== "undefined" && typeof LESSON !== "undefined";

  function read(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  var staff = read("localStorage", "igl_staff") === STAFF_HASH;

  /* служебный вход: ключ из ссылки уже убран из адреса скриптом в начале страницы */
  var pending = read("sessionStorage", "igl_staff_try");
  if (pending) {
    try { sessionStorage.removeItem("igl_staff_try"); } catch (e) {}
    if (pending === "off") { write("igl_staff", null); if (staff) location.reload(); }
    else if (window.crypto && crypto.subtle) crypto.subtle.digest("SHA-256", new TextEncoder().encode(pending)).then(function (d) {
      var h = [].map.call(new Uint8Array(d), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      if (h === STAFF_HASH) { write("igl_staff", h); location.reload(); }
    });
  }
  if (staff) return;
  var cab = {};
  try { cab = JSON.parse(read("localStorage", "igl_cab") || "{}") || {}; } catch (e) {}
  /* свой аккаунт: вошли в кабинете, сервер подтвердил полный доступ */
  if (cab.token && cab.full && cab.fullUntil > Date.now()) return;

  /* подписчик: доступ до конца оплаченного срока, который сообщил сервер */
  function paidNow(c) { return !!(c.token && c.access && c.paidUntil > Date.now()); }
  var subscriber = paidNow(cab);
  refresh();
  /* раз в час (а когда срок вышел, раз в минуту) спрашиваем сервер: продление, новый отказ, отключённое устройство */
  function refresh() {
    if (!cab.token || !window.fetch) return;
    var age = Date.now() - (cab.checkedAt || 0);
    if (age < (cab.access && cab.paidUntil <= Date.now() ? 60e3 : 3600e3)) return;
    fetch(API, { method: "POST", body: JSON.stringify({ action: "me", email: cab.email, token: cab.token }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        var now = {}; try { now = JSON.parse(read("localStorage", "igl_cab") || "{}") || {}; } catch (e) {}
        if (now.token !== cab.token) return;                       /* пока ждали, вышли или вошли заново */
        if (r.ok) { now.access = r.access === true; now.paidUntil = r.paidUntil || 0; now.canPay = r.canPay === true; }
        else if (r.error === "auth") { delete now.token; now.access = false; now.full = false; }
        else return;
        now.checkedAt = Date.now();
        write("igl_cab", JSON.stringify(now));
        var saved = {}; try { saved = JSON.parse(read("localStorage", "igl_cab") || "{}") || {}; } catch (e) {}
        if (saved.checkedAt === now.checkedAt && paidNow(saved) !== subscriber) location.reload();
      }).catch(function () {});
  }
  if (subscriber) return cleanView();

  /* подписчику: без рекламы и соцсетей, без имени в приветствиях */
  function cleanView() {
    var css = document.createElement("style");
    css.textContent = "#promo,#author,.hotbox,.hlinks,.hnote,.homebtn,.about,a[href*='t.me/'],a[href*='instagram.com'],a[href*='vk.ru'],a[href*='youtube.com']{display:none!important}";
    document.head.appendChild(css);
    function greet() {
      [].forEach.call(document.querySelectorAll("#mcard .nsay,.bubble"), function (e) {
        var t = e.innerHTML.replace(/Меня зовут\s*<b>Александра Карачинцева<\/b>\.\s*/, "").replace(/Я Александра\.\s*/, "");
        if (t !== e.innerHTML) e.innerHTML = t;
      });
    }
    var card = document.getElementById("mcard");
    if (card && window.MutationObserver) new MutationObserver(greet).observe(card, { childList: true, subtree: true });
    greet();
    if (isLesson) {
      var h1 = document.querySelector("h1");
      if (h1) { h1.textContent = "Игровой логопед"; if (h1.nextElementSibling) h1.nextElementSibling.textContent = "Интерактивные занятия и игры"; }
    } else {
      var about = document.querySelector(".about");
      if (about && about.previousElementSibling && about.previousElementSibling.tagName === "H2") about.previousElementSibling.style.display = "none";
    }
    function rename() { var s = document.querySelector(".cab-btn span"); if (s) s.textContent = "Моя подписка"; }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", rename); else rename();
  }
  var selling = SALES || cab.canPay === true;

  var st = document.createElement("style");
  st.textContent =
    ".sub-mark{display:inline-block;margin:6px 12px;border-radius:999px;padding:5px 12px;font:800 13px Nunito,system-ui,sans-serif;background:#EEF5F3;color:#194F52}.sub-mark.full{background:#FFF1CF;color:#7a4b00}" +
    ".sub-note{max-width:900px;margin:62px auto 14px;box-sizing:border-box;background:#fffaf0;border-radius:16px;box-shadow:0 6px 16px rgba(90,60,20,.12);padding:12px 18px;text-align:center;font:700 15px/1.5 Nunito,system-ui,sans-serif;color:#4a3b2c}" +
    ".dots>*.locked{opacity:.3}" +
    ".gate{position:fixed;inset:0;z-index:200;background:rgba(25,52,73,.6);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}" +
    ".gate>div{background:#FAF5EB;border-radius:18px;max-width:440px;width:100%;max-height:100%;overflow:auto;padding:24px;text-align:center;font-family:Nunito,system-ui,sans-serif;color:#193449}" +
    ".gate h2{margin:0 0 10px;font-size:22px;line-height:1.25}.gate p{margin:0 0 12px;font-size:16px;line-height:1.5}.gate small{display:block;font-size:13px;color:#5b6b76;margin-top:12px}.gate small a{color:#194F52}" +
    ".gate .gny{margin:12px 0 0;background:#FFF1CF;color:#5a3a00;border-radius:12px;padding:10px 12px;font-size:14.5px;line-height:1.5}.gate .gny s{opacity:.65}.gate .gny small{color:#7a5a20;margin-top:4px;font-size:12.5px}" +
    ".gate .gfoot{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 22px;margin-top:12px}.gate .gfoot a,.gate .gfoot .gback{color:#194F52;font:800 15px Nunito,system-ui,sans-serif;padding:8px 2px}.gate .gfoot .gback{background:none;border:0;cursor:pointer;text-decoration:underline}" +
    /* телефон горизонтально и другие низкие экраны: две колонки, чтобы кнопка была видна без прокрутки */
    "@media (max-height:560px) and (min-width:600px){.gate{padding:8px}.gate>div{max-width:700px;padding:14px 20px}.gate h2{font-size:20px;margin-bottom:8px}.gate p{font-size:14.5px;margin-bottom:8px}.gate .gcols{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:center}.gate .gcols .gb{margin-top:0}.gate .gny{margin-top:8px}.gate .gfoot{margin-top:2px}.gate small{margin-top:2px}.gate h2 br{display:none}.gate .gcols .gb.main{padding:12px}.gate .gcols .gb.ln{margin-top:8px;padding:9px}.gate .gcols p.gsub{margin-top:5px}}" +
    ".gate .gb{display:block;width:100%;box-sizing:border-box;border-radius:12px;padding:13px;font:800 16px Nunito,system-ui,sans-serif;text-decoration:none;cursor:pointer;margin-top:10px;border:0}" +
    ".gate .gb.main{background:#194F52;color:#fff;font-size:19px;padding:16px 12px}.gate .gb.ln{background:#fff;color:#193449;border:1.5px solid rgba(25,52,73,.3)}" +
    ".gate p.gsub{margin:8px 0 0;font-size:13.5px;line-height:1.45;color:#5b6b76}.gate .gny span{display:inline-block;margin:0 6px}";
  document.head.appendChild(st);

  /* в собранном каталоге ссылки ведут на страницы игр, а не на lesson.html */
  function slugNum(a) { var h = a.getAttribute("href") || ""; return /tualetnye-dela-tyomy/.test(h) ? 3 : /(^|\/)ferma\//.test(h) ? 4 : 0; }
  if (!isLesson) { /* каталог */
    if (!document.querySelector("a.lcard")) return;   /* новый каталог сам подписывает карточки */
    var main = document.querySelector("main");
    if (main) {
      var note = document.createElement("div");
      note.className = "sub-note";
      note.textContent = "Несколько игр бесплатны полностью, остальные можно только попробовать. " + (selling ? "Подписка на все интерактивные занятия и игры: первый месяц 299 ₽ для новых подписчиков, дальше 490 ₽ в месяц. Оформляется в кабинете." : "Подписка на все интерактивные занятия и игры сейчас в разработке.");
      main.insertBefore(note, main.firstChild);
    }
    [].forEach.call(document.querySelectorAll("a.lcard"), function (a) {
      var m = document.createElement("span"); m.className = "sub-mark"; var num = +((a.getAttribute("href") || "").match(/[?&]l=(\d+)/) || [])[1] || slugNum(a);
      m.textContent = FULL[num] ? "💛 Бесплатно полностью" : "✨ Часть заданий доступна по подписке"; if (FULL[num]) m.className += " full"; a.appendChild(m);
    });
    return;
  }

  var num = LESSON + 1, n = FREE[num] || 1;
  if (FULL[num]) return;
  var bySteps = PICS.length === 1, first = num === 3 && PICS.length > 1 ? 1 : 0;   /* в туалетной истории пробная часть: «Тёма моет руки» */
  var okPic = function (i) { return bySteps || (i >= first && i < first + n); };
  var steps = bySteps ? orderOf(0) : [];
  var okStep = function (s) { return !bySteps || s === 0 || steps.indexOf(s) < n; };

  /* Проба в закрытой игре (решение 2026-11-28): всего 2 действия, без ощущения пройденного задания.
     Действие = выполненное задание (звук успеха, звёздочки, похвала) или переход дальше. Окно не закрывается. */
  var LIMIT = 2, MAX_TAPS = 12, MAX_MS = 90000;
  var box = null, over = false, acts = 0, fresh = false, lastWin = 0, touched = false, taps = 0, wallTimer = 0;
  /* «Рассказываем по картинкам» (30.11.2026): первая история открыта целиком, остальные по подписке */
  var STORY = num === 1;
  /* «Разбуди робота» (02.12.2026): гостю открыта только первая часть, «Проснись», целиком, без счётчика пробных действий.
     Число = сколько заданий уровня открыто. */
  /* «Повторюшка» l=47 (07.12.2026): так же открыт первый уровень «Любой звук» целиком, слоги и слова по подписке */
  /* «Тянем-потянем» l=48 (07.12.2026): так же открыт первый уровень «Репка поменьше» целиком, «Огромная репка» по подписке */
  var PARTLY = num === 40 || num === 47 || num === 48 || num === 54 || num === 57 || num === 58, OPEN = num === 57 ? [99,99,99,99,99,99,99,99,99] : num === 58 ? [99,99,99,99,99] : [99];
  var GIVES = "Запуск речи, первые слова, развитие речи и&nbsp;гимнастика. Новые занятия без&nbsp;доплаты.";
  /* адрес этой игры без служебных частей; метка utm видна в Метрике */
  function sendLink(btn) {
    var l = (location.search.match(/[?&]l=\d+/) || [""])[0].slice(1);
    var url = location.origin + location.pathname + "?" + (l ? l + "&" : "") + "utm_source=phone_link";
    var done = function (text) { btn.textContent = text; };
    var copy = function () {
      var fail = function () { window.prompt("Скопируйте ссылку", url); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { done("Ссылка скопирована"); }, fail);
      else fail();
    };
    if (navigator.share) navigator.share({ title: "Игровой логопед", text: "Открыть игру на компьютере", url: url })
      .catch(function (e) { if (!e || e.name !== "AbortError") copy(); });
    else copy();
  }
  function wall() {
    over = true;
    clearTimeout(wallTimer);
    if (box) return;
    box = document.createElement("div");
    box.className = "gate";
    var back2 = PARTLY ? "‹ Вернуться к открытым заданиям" : "‹ Вернуться к первой истории";
    var title = STORY ? "Эта история открывается по подписке" : "Продолжите игру и откройте все остальные";
    var head = STORY ? title : "Продолжите игру <br>и&nbsp;откройте все остальные";
    var ny = Date.now() <= Date.parse("2026-12-31T23:59:59+03:00");   /* новогодняя скидка: после 31.12 блок пропадает сам */
    /* телефон: игры сделаны для компьютера, поэтому даём отправить себе ссылку */
    var phone = window.matchMedia && matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) < 600;
    box.innerHTML = "<div role='dialog' aria-modal='true' aria-label='" + title + "'><h2>" + head + "</h2>" +
      (selling
        ? "<div class='gcols'><div><p>" + GIVES + "</p></div>" +
          "<div><a class='gb main' href='kabinet/?from=wall' target='_top'>Открыть все за 299&nbsp;₽</a>" +
          "<p class='gsub'>Первый месяц для новых подписчиков,<br>дальше 490&nbsp;₽ в&nbsp;месяц" + (ny ? "" : ". На&nbsp;3&nbsp;и&nbsp;12&nbsp;месяцев выгоднее") + "</p>" +
          (phone ? "<button type='button' class='gb ln gsend'>Отправить ссылку на&nbsp;компьютер</button>" : "") +
          (ny ? "<p class='gny'>🎄 До&nbsp;31&nbsp;декабря<br><span>3&nbsp;месяца <s>1290</s> <b>799&nbsp;₽</b></span> <span>год <s>3990</s> <b>2390&nbsp;₽</b></span><small>Скидка на&nbsp;первую оплату, дальше обычная цена.</small></p>" : "") + "</div></div>"
        : "<p>Остальное открывается по подписке. <b>Подписка сейчас в разработке</b>, оформить её пока нельзя.</p>") +
      "<div class='gfoot'>" + (selling ? "<a class='gin' href='kabinet/?from=wall_login' target='_top'>Уже подписаны? Войти</a>" : "") +
      "<a href='index.html' target='_top'>Другие игры</a></div>" +
      "<small>Вопросы: <a href='mailto:igrovoylogoped@gmail.com'>igrovoylogoped@gmail.com</a></small></div>";
    if (STORY || PARTLY) {
      var holder = box.firstChild;
      var back = document.createElement("button"); back.type = "button"; back.className = "gback"; back.textContent = back2;
      back.onclick = function () { box.remove(); box = null; over = false; if (PARTLY) window.go(0); };
      holder.querySelector(".gfoot").appendChild(back);   /* в одной строке со ссылками: помещается и на низком экране */
    }
    var send = box.querySelector(".gsend");
    if (send) send.onclick = function () { sendLink(send); };
    document.body.appendChild(box);
    try { if (window.stopMic) window.stopMic(); } catch (e) {}
  }
  function wallSoon() { over = true; if (!box && !wallTimer) wallTimer = setTimeout(wall, 1800); }

  if (PARTLY) {
    var opened = function (i, s) { return i < OPEN.length && !(s > OPEN[i]); };
    var goP = window.go, setP = window.setSub;
    window.go = function (i, s, quiet) {
      var j = Math.max(0, Math.min(PICS.length - 1, i));
      return opened(j, s) ? goP(j, s, quiet) : wall();
    };
    window.setSub = function (s) { return opened(cur, s) ? setP(s) : wall(); };
    window.addEventListener("keydown", function (e) { if (box) e.stopImmediatePropagation(); }, true);
    var marks = document.getElementById("dots");
    if (marks) [].forEach.call(marks.children, function (d, i) { if (i >= OPEN.length) d.classList.add("locked"); });
    window.showFinale = function () { return wall(); };
    window.IGL_GATE = { total: PICS.length, free: OPEN.length, first: 0, partly: OPEN };
    return;
  }

  /* выполненное задание: несколько реакций подряд считаются за одну */
  function success() {
    if (!touched || over) return;
    var now = Date.now();
    if (now - lastWin < 3000) return;
    lastWin = now; fresh = true; acts += 1;
    if (acts >= LIMIT) wallSoon();
  }
  ["chime", "gxPraise", "miniStars", "burst"].forEach(function (name) {
    var f = window[name];
    if (typeof f !== "function") return;
    window[name] = function () {
      success();
      if (name === "burst" && (over || acts >= LIMIT)) return;      /* без праздника на последнем пробном действии */
      return f.apply(this, arguments);
    };
  });
  /* переход дальше: если он сразу после выполненного задания, второй раз не считаем */
  function step() {
    if (over) { wall(); return false; }
    if (!touched) return true;
    if (fresh) { fresh = false; return true; }
    if (acts >= LIMIT) { wall(); return false; }
    acts += 1;
    return true;
  }
  function gameArea(t) { return t && t.closest && !t.closest("#iglbig, .gate, .cab-btn, header, .topbar, a, #modal") && t.closest("button, .frame, #frame, #side, .gx, .ng"); }
  window.addEventListener("pointerdown", function (e) {
    if (box) return;
    if (!gameArea(e.target)) return;
    if (!touched) { touched = true; setTimeout(wall, MAX_MS); }
    if (++taps > MAX_TAPS) wall();
  }, true);

  var go0 = window.go, set0 = window.setSub;
  if (STORY) {
    /* первая история = законченное мини-занятие: такой же финал, как в остальных бесплатных */
    var storyFinale = function () {
      openModal('<div class="nbox"><img class="nimg" src="assets/narrator_thumbs.png" alt="Александра"><div class="nsay"><b>Отлично! Занятие пройдено.</b><br>Вы большие молодцы. Спросите ребёнка, что ему понравилось больше всего, и похвалите за старание.</div></div>' +
        '<div class="tip"><b>Совет</b>Повторите занятие через пару дней: так навык закрепляется.</div>' +
        '<div class="mnav"><span></span><div><button class="btn" id="fa">Ещё раз</button> <a class="btn primary" href="index.html" style="text-decoration:none;display:inline-block">К другим упражнениям ›</a></div></div>');
      try { burst(document.getElementById("modal")); } catch (e) {}
      document.getElementById("fa").onclick = function () { closeModal(); go0(0); };
    };
    window.go = function (i, s, quiet) {
      if (i <= 0) return go0(i, s, quiet);
      var o = orderOf(0);
      if (i === 1 && cur === 0 && sub === o[o.length - 1]) return storyFinale();   /* «Дальше» после последнего шага */
      return wall();
    };
    window.showFinale = storyFinale;
    var thumbs = document.getElementById("dots");
    if (thumbs) [].forEach.call(thumbs.children, function (d, i) { if (i > 0) d.classList.add("locked"); });
    window.IGL_GATE = { total: PICS.length, free: 1, first: 0, story: true };
    return;
  }
  window.go = function (i, s, quiet) {
    var j = Math.max(0, Math.min(PICS.length - 1, i));
    if (!okPic(j)) return wall();
    if (!quiet && !step()) return;
    return go0(i, s, quiet);
  };
  var inSet = false;
  window.setSub = function (s) {
    if (!okStep(s)) return wall();
    if (!inSet && !step()) return;
    inSet = true;
    try { return set0(s); } finally { inSet = false; }
  };
  window.addEventListener("keydown", function (e) {
    if (box) { e.stopImmediatePropagation(); return; }
    if (!touched && /Arrow|Enter| /.test(e.key)) touched = true;
  }, true);

  if (first > 0) go0(first, undefined, true);
  var dots = document.getElementById("dots");
  if (dots && !bySteps) [].forEach.call(dots.children, function (d, i) { if (!okPic(i)) d.classList.add("locked"); });
  /* в пробной части нет финала с похвалой */
  window.showFinale = function () { return wall(); };
  if (window.meetFinale) window.meetFinale = function () { return wall(); };
  window.IGL_GATE = { total: bySteps ? steps.length : PICS.length, free: n, first: first, bySteps: bySteps , show: wall };
})();
