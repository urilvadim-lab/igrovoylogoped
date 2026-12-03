/* Окно «Что нам добавить для вас?»: только подписчику. Когда показывать, решает сервер (askFeedback:
   через 3 дня после первой оплаты, пока не ответил). «Не сейчас» один раз откладывает на неделю, второй раз убирает. */
(function () {
  var API = "https://script.google.com/macros/s/AKfycbwZ8Jdt7uZmugQ5z6xnE65OTWZKBIsvM2k2c0Yx2FtzrAUR632k-S2-y-SNgLjzvFAH/exec", KEY = "igl_fb", DAY = 864e5;
  var c = {}, st = {};
  try {
    c = JSON.parse(localStorage.getItem("igl_cab") || "{}") || {};
    st = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch (e) { return; }
  var has = !!(c.token && ((c.access && c.paidUntil > Date.now()) || (c.full && c.fullUntil > Date.now())));
  if (!has || !window.fetch) return;
  if (st.who !== c.email) st = { who: c.email };
  if (st.done || (st.next && Date.now() < st.next)) return;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function call(body) {
    body.email = c.email; body.token = c.token;
    return fetch(API, { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  if (st.ask) show();
  else if (!st.checked || Date.now() - st.checked > DAY / 2) {
    call({ action: "me" }).then(function (r) {
      if (!r.ok) return;
      st.checked = Date.now(); st.ask = r.askFeedback === true; save();
      if (st.ask) show();
    }).catch(function () {});
  }

  function show() {
    var css = document.createElement("style");
    css.textContent =
      ".iglfb{position:fixed;z-index:9000;right:22px;bottom:22px;width:372px;max-height:calc(100% - 24px);overflow:auto;box-sizing:border-box;background:#FAF5EB;color:#193449;border-radius:20px;padding:22px 22px 12px;box-shadow:0 14px 44px rgba(18,40,55,.28);border:1px solid rgba(25,52,73,.12);font-family:Inter,system-ui,sans-serif;text-align:left}" +
      ".iglfb h3{margin:0 40px 8px 0;font:800 20px/1.25 Onest,system-ui,sans-serif;color:#193449}.iglfb p{margin:0 0 12px;font-size:14.5px;line-height:1.45}" +
      ".iglfb textarea{display:block;width:100%;box-sizing:border-box;height:84px;resize:vertical;background:#fff;border:1.5px solid rgba(25,52,73,.25);border-radius:12px;padding:10px 12px;font:400 16px/1.4 Inter,system-ui,sans-serif;color:#193449}" +
      ".iglfb .go{display:block;width:100%;margin-top:10px;background:#194F52;color:#fff;border:0;border-radius:12px;padding:13px;font:800 16px/1.2 Onest,system-ui,sans-serif;cursor:pointer}.iglfb .go:disabled{opacity:.6;cursor:default}" +
      ".iglfb .no{display:block;margin:2px auto 0;background:none;border:0;padding:10px 12px;font:700 13.5px/1.2 Inter,system-ui,sans-serif;color:#5b6b76;text-decoration:underline;cursor:pointer}" +
      ".iglfb .x{position:absolute;right:12px;top:12px;width:34px;height:34px;padding:0;border:0;border-radius:50%;background:rgba(25,52,73,.08);color:#193449;font:400 22px/1 Inter,sans-serif;cursor:pointer}" +
      ".iglfb .err{margin:8px 0 0;color:#9b2c1f;font-size:13.5px}" +
      "@media(max-width:600px){.iglfb{left:0;right:0;bottom:0;width:auto;border-radius:20px 20px 0 0;padding:18px 16px 8px}.iglfb h3{font-size:18px}.iglfb textarea{height:68px}}" +
      "@media print{.iglfb{display:none}}";
    document.head.appendChild(css);
    var box = document.createElement("aside");
    box.className = "iglfb";
    box.setAttribute("aria-label", "Что нам добавить для вас");
    box.innerHTML = '<button type="button" class="x" aria-label="Закрыть">×</button><h3>Что нам добавить для вас? 💛</h3>' +
      '<p>Спасибо, что занимаетесь с нами! 👋 Мы хотим, чтобы вам было еще удобнее. Напишите, какие игры или темы вы хотели бы видеть и что улучшить ✨</p>' +
      '<textarea class="ym-disable-keys" maxlength="800" aria-label="Ваш ответ" placeholder="Например: больше игр про животных…"></textarea>' +
      '<button type="button" class="go">Отправить</button><button type="button" class="no">Не сейчас</button>';
    var area = box.querySelector("textarea"), go = box.querySelector(".go");
    function later() {
      st.skips = (st.skips || 0) + 1;
      if (st.skips > 1) st.done = 1; else st.next = Date.now() + 7 * DAY;
      save(); box.remove();
    }
    function fail(msg) {
      var e = box.querySelector(".err") || box.insertBefore(document.createElement("p"), box.querySelector(".no"));
      e.className = "err"; e.textContent = msg; go.disabled = false;
    }
    box.querySelector(".x").onclick = later;
    box.querySelector(".no").onclick = later;
    go.onclick = function () {
      var text = area.value.trim();
      if (text.length < 2) { fail("Напишите пару слов."); area.focus(); return; }
      go.disabled = true;
      call({ action: "feedback", text: text }).then(function (r) {
        if (!r.ok && r.error !== "limit") return fail("Не получилось отправить. Попробуйте еще раз.");
        st.done = 1; save();
        box.innerHTML = '<h3 style="margin:0 0 8px">Спасибо! 💛</h3><p>Мы все прочитаем и подумаем, что добавить.</p>';
        setTimeout(function () { box.remove(); }, 5000);
      }).catch(function () { fail("Нет связи. Попробуйте еще раз."); });
    };
    document.body.appendChild(box);
  }
})();