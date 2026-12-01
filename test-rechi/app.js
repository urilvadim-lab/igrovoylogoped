/* Тест речи. Всё считается в браузере, никуда не отправляется. Вопросы и таблица игр - в data.js. */
(function () {
  var box = document.getElementById("test");
  var ANSWERS = [["y", "Да", "обычно получается самостоятельно"], ["m", "Иногда", "получается не всегда или только с подсказкой"], ["n", "Нет", "ребёнок этого не делает"], ["x", "Не знаю", "не было возможности это заметить"]];
  var s = fresh();
  /* Статистика: только шаги «начали / получили результат / открыли занятие». Ответы, возраст и итог не передаются. */
  var sent = {};
  function stat(step) {
    try {
      if (sent[step] || location.hostname !== "igrovoylogoped.ru" || !window.ym) return;
      if (localStorage.getItem("igl_staff") || (JSON.parse(localStorage.getItem("igl_cab") || "{}") || {}).full === true) return;
      sent[step] = 1; window.ym(114300635, "params", { "Тест речи": step });
    } catch (e) {}
  }
  function fresh() { return { step: "start", age: "", stage: "", two: false, i: 0, a: [], sig: [] }; }

  /* ссылка с результатом: ответы лежат после # и на сервер не уходят */
  (function () {
    var m = /^#r=(a[23456])\.(launch|syllables|develop)\.([ymnx]{12,16})\.([01]{8})\.([01])$/.exec(window.TR_HASH || location.hash);
    if (!m || m[3].length !== AGES[m[1]].list.length) return;
    s.age = m[1]; s.stage = m[2]; s.a = m[3].split(""); s.two = m[5] === "1";
    s.sig = m[4].split("").map(function (v) { return v === "1"; }); s.step = "result";
  })();

  function areaName(k) { var own = AGES[s.age].names; return own && own[k] ? own[k] : AREAS[k][s.age === "a2" ? 1 : 0]; }
  function stagesFor(age) { return age === "a2" || age === "a3" ? STAGES : STAGES_OLDER; }
  /* один вариант ответа: строка с кружком, как в бумажном опроснике */
  function row(attr, val, title, small, sel) {
    return '<button type="button" role="radio" aria-checked="' + !!sel + '" class="choice' + (sel ? " sel" : "") + '" data-' + attr + '="' + val + '"><i></i><span>' + title + (small ? "<small>" + small + "</small>" : "") + "</span></button>";
  }
  function choices(items, label) { return '<div class="choices" role="radiogroup" aria-label="' + label + '">' + items + "</div>"; }
  function nav(back, next, ready, text) {
    return '<div class="nav2"><button type="button" class="back" data-go="' + back + '">‹ Назад</button><button type="button" class="btn main" data-go="' + next + '"' + (ready ? "" : " disabled") + ">" + (text || "Далее") + "</button></div>";
  }
  function head(done, left, right) {
    return '<div class="meta"><span>' + left + "</span><span>" + right + '</span></div><div class="bar"><i style="width:' + done + '%"></i></div>';
  }

  function draw(move) {
    var h = "";
    if (s.step === "start") {
      var P = [
        ["Кто заполняет", "Родитель или близкий взрослый."],
        ["Возраст ребёнка", "От 2 до 6 лет."],
        ["Время", "Около 5 минут, 12–15 вопросов."],
        ["Результат", "Что получается, чему уделить внимание и нужна ли консультация специалиста."]
      ];
      h = '<div class="start"><div class="brand"><h2>Опросник речевого развития дошкольника</h2><p class="abbr">ОРР-Д</p></div>' +
        '<p class="intro">Помогает оценить, как ребёнок понимает речь, говорит и общается.</p>' +
        '<dl class="passport">' + P.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") + "</dl>" +
        '<div class="limits"><p><b>Важно:</b> опросник не ставит диагноз и не заменяет консультацию специалиста.</p></div>' +
        '<button type="button" class="btn main big" data-go="guide">Начать опрос</button>' +
        '<p class="free">Регистрация и оплата не требуются. Ответы никуда не отправляются.</p></div>';
    } else if (s.step === "guide") {
      h = '<h2>Как отвечать на вопросы</h2><p class="lede big">Чтобы результат был точнее, отвечайте о том, как ребёнок ведёт себя обычно.</p><ul class="rules">' +
        "<li>Отвечает взрослый, который много общается с ребёнком и хорошо знает его речь.</li>" +
        "<li>Оценивайте то, что ребёнок делает сейчас в обычной жизни. Специально проверять его и устраивать экзамен не нужно.</li>" +
        "<li>Примеры под вопросами только поясняют смысл. У ребёнка это могут быть другие слова и ситуации.</li>" +
        "<li>Если ребёнок растёт с несколькими языками, учитывайте то, что он умеет на любом из них.</li>" +
        '</ul><h3 class="lh">Что означают варианты ответа</h3><dl class="legend">' +
        ANSWERS.map(function (a) { return "<div><dt>" + a[1] + "</dt><dd>" + a[2] + "</dd></div>"; }).join("") +
        "</dl>" + nav("start", "age", true, "Продолжить");
    } else if (s.step === "age") {
      h = "<h2>Сколько лет ребёнку?</h2><p class=\"hint\">От возраста зависит набор вопросов.</p>" +
        choices(Object.keys(AGES).map(function (k) { return row("age", k, AGES[k].label, AGES[k].sub, s.age === k); }).join(""), "Возраст ребёнка") +
        '<p class="hint left">Ребёнку меньше двух лет? <a href="/articles/rebenok-ne-govorit-v-1-2-goda/" target="_blank">Прочитайте о речи в 1–2 года</a>.</p>' +
        nav("guide", "stage", !!s.age);
    } else if (s.step === "stage") {
      h = '<h2>Как ребёнок говорит сейчас?</h2><p class="hint">Это нужно, чтобы подобрать занятия по силам.</p>' +
        choices(Object.keys(STAGES).map(function (k) { return row("stage", k, stagesFor(s.age)[k][0], stagesFor(s.age)[k][1], s.stage === k); }).join(""), "Речь ребёнка сейчас") +
        '<label class="check two"><input type="checkbox" id="two"' + (s.two ? " checked" : "") + "><span>Ребёнок растёт с двумя языками или больше</span></label>" +
        nav("age", "q", !!s.stage, "Перейти к вопросам");
    } else if (s.step === "q") {
      var list = AGES[s.age].list, item = list[s.i];
      h = head(Math.round(s.i / (list.length + 1) * 100), areaName(item.area), "Вопрос " + (s.i + 1) + " из " + list.length) +
        '<h2 class="qt">' + item.text + '</h2><p class="ex">' + item.ex + "</p>" +
        choices(ANSWERS.map(function (a) { return row("ans", a[0], a[1], a[2], s.a[s.i] === a[0]); }).join(""), "Ответ") +
        nav("prev", "nextq", !!s.a[s.i]);
    } else if (s.step === "signals") {
      h = head(94, "Последний шаг", "Тревожные признаки") +
        '<h2 class="qt">Замечаете ли вы у ребёнка что-то из перечисленного?</h2><p class="ex">Отметьте всё, что есть. Если ничего из этого нет, нажмите «Показать результат».</p><div class="choices">' +
        SIGNALS.map(function (x, i) { return '<label class="check"><input type="checkbox" data-sig="' + i + '"' + (s.sig[i] ? " checked" : "") + "><span>" + x.text + "</span></label>"; }).join("") +
        "</div>" + nav("lastq", "result", true, "Показать результат");
    } else h = result();
    box.innerHTML = h;
    if (move) box.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function score() {
    var list = AGES[s.age].list;
    return Object.keys(AREAS).filter(function (k) { return list.some(function (item) { return item.area === k; }); }).map(function (k) {
      var sum = 0, known = 0, missed = [], keyNo = [];
      list.forEach(function (item, i) {
        if (item.area !== k) return;
        var a = s.a[i];
        if (a === "x") return;
        known++; sum += a === "y" ? 2 : (a === "m" ? 1 : 0);
        if (a !== "y") missed.push(item);
        if (a === "n" && item.key) keyNo.push(item);
      });
      var ratio = known ? sum / (known * 2) : null, st;
      if (keyNo.length) st = "spec";
      else if (known < 2) st = "watch";
      else st = ratio >= 0.8 ? "ok" : "play";
      return { k: k, st: st, ratio: ratio, missed: missed, keyNo: keyNo };
    });
  }

  /* три игры: по очереди из самых слабых разделов; одна по возможности бесплатная */
  function pick(res) {
    var weak = res.filter(function (r) { return r.st === "spec" || r.st === "play"; })
      .sort(function (a, b) { return (a.ratio === null ? 1 : a.ratio) - (b.ratio === null ? 1 : b.ratio); });
    var areas = weak.length ? weak.map(function (r) { return r.k; }) : ["t", "g", "w"];
    var out = [], turn = 0;
    while (out.length < 3 && turn < 30) {
      var k = areas[turn % areas.length], cand = MAP[s.stage][k].filter(function (g) { return !out.some(function (o) { return o.slug === g; }); })[0];
      if (cand) out.push({ slug: cand, area: k });
      turn++;
    }
    var all = Object.keys(AREAS);
    all.forEach(function (k) {
      MAP[s.stage][k].forEach(function (g) { if (out.length < 3 && !out.some(function (o) { return o.slug === g; })) out.push({ slug: g, area: k }); });
    });
    if (!out.some(function (o) { return GAMES[o.slug][1]; })) out[2] = { slug: FREE_BY_STAGE[s.stage], area: "" };
    return out;
  }

  function result() {
    var res = score(), flags = SIGNALS.filter(function (x, i) { return s.sig[i]; });
    var spec = res.filter(function (r) { return r.st === "spec"; });
    var low = res.filter(function (r) { return r.st === "play" && r.ratio < 0.5; });
    var unknown = s.a.filter(function (a) { return a === "x"; }).length;
    var slow = STAGE_ALARM[s.age].indexOf(s.stage) > -1;
    var alarm = slow || flags.length > 0 || spec.length > 0 || low.length >= 3;
    var h = '<div class="rhead"><h2>Итоги опросника ОРР-Д</h2><p>Возрастная форма: ' + AGES[s.age].label + " · Речь сейчас: " + stagesFor(s.age)[s.stage][0].toLowerCase() +
      " · Дата заполнения: " + new Date().toLocaleDateString("ru-RU") + " · Заполнил родитель · Ответы «не знаю»: " + s.a.filter(function (a) { return a === "x"; }).length + " из " + s.a.length + "</p></div>";

    var weakNames = res.filter(function (r) { return r.st === "play" || r.st === "spec"; }).map(function (r) { return areaName(r.k).toLowerCase(); });
    var noData = res.filter(function (r) { return r.st === "watch"; }).map(function (r) { return areaName(r.k).toLowerCase(); });
    h += '<h3 class="part">Общий вывод</h3>';
    if (alarm) {
      var why = flags.map(function (f) { return f.text; });
      if (slow) why.unshift("Речь сейчас: «" + stagesFor(s.age)[s.stage][0].toLowerCase() + "». В этом возрасте от детей обычно ждут большего.");
      spec.forEach(function (r) { r.keyNo.forEach(function (q) { why.push("Ответ «нет» на вопрос: «" + q.text + "»"); }); });
      if (low.length >= 3) why.push("Трудности отмечены сразу в нескольких разделах");
      h += '<div class="alert"><h3>Рекомендуется очная консультация специалиста</h3><p>Это не диагноз. Но по вашим ответам консультацию лучше не откладывать.</p><p class="why-t"><b>Почему мы это советуем:</b></p><ul>' +
        why.map(function (w) { return "<li>" + w + "</li>"; }).join("") + "</ul></div>";
    } else if (weakNames.length) {
      h += '<p class="summary">Признаков, при которых нужно срочно идти к специалисту, по ответам нет. Обратите внимание на разделы: <b>' + weakNames.join(", ") + "</b>.</p>";
    } else if (noData.length) {
      h += '<p class="summary">По некоторым разделам мало ответов: ' + noData.join(", ") + ". Понаблюдайте за ребёнком и заполните опросник повторно.</p>";
    } else {
      h += '<p class="summary">По вашим ответам заметных трудностей нет. Если речь ребёнка всё же вызывает у вас беспокойство, обратитесь к специалисту.</p>';
    }

    var LABEL = { ok: "Заметных трудностей нет", play: "Требует внимания", spec: "Рекомендуется консультация", watch: "Мало ответов" };
    h += '<h3 class="part">Результаты по разделам</h3><div class="rows">' + res.map(function (r) {
      var n = { y: 0, m: 0, n: 0, x: 0 };
      AGES[s.age].list.forEach(function (q, i) { if (q.area === r.k) n[s.a[i]]++; });
      var counts = '<p class="counts">Ответы: «да» - ' + n.y + ", «иногда» - " + n.m + ", «нет» - " + n.n + (n.x ? ", «не знаю» - " + n.x : "") + "</p>";
      var note = r.st === "watch" ? "<p>Понаблюдайте за ребёнком несколько дней и ответьте повторно.</p>" :
        (r.missed.length ? "<p>Не получается или получается не всегда:</p><ul>" + r.missed.map(function (q) { return "<li>" + q.text + "</li>"; }).join("") + "</ul>" : "");
      return '<div class="row"><b>' + areaName(r.k) + '</b><span class="tag ' + r.st + '">' + LABEL[r.st] + "</span>" + counts + note + "</div>";
    }).join("") + "</div>";

    var rec = [];
    if (alarm) {
      rec.push("Запишитесь на консультацию: начните с педиатра или логопеда. Возьмите с собой протокол опросника.");
      if (flags.some(function (f) { return f.src[0] === "nidcd"; })) rec.push("Проверьте слух ребёнка у ЛОР-врача или сурдолога.");
      if (flags.some(function (f) { return f.src[0] === "cdcsoc" || f.src[0] === "cdc2"; })) rec.push("Сообщите педиатру об отмеченных особенностях общения или утрате навыков и спросите, к каким ещё специалистам обратиться. Не откладывайте это.");
      rec.push("Не ждите повторного заполнения опросника, чтобы обратиться за помощью.");
    } else {
      if (weakNames.length) rec.push("Уделяйте внимание отмеченным разделам в повседневном общении и на занятиях.");
      rec.push("Через 2–3 месяца заполните опросник повторно и сравните ответы.");
      rec.push("Если появятся новые сомнения или ребёнок утратит навыки, обратитесь к специалисту, не дожидаясь повторного заполнения.");
    }
    h += '<h3 class="part">Рекомендации</h3><ol class="rec">' + rec.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>";

    if (unknown >= 4) h += '<p class="hint">Ответов «не знаю» много, поэтому результат неполный.</p>';
    if (s.two) h += '<p class="hint">Ребёнок растёт с несколькими языками: читайте результат осторожнее и учитывайте всё, что он умеет на каждом из них.</p>';
    if (res.some(function (r) { return r.k === "s" && r.st !== "ok"; }) && (s.age === "a4" || s.age === "a5"))
      h += '<p class="hint">Звуки и понятность речи лучше проверить у логопеда: онлайн-занятия не заменяют постановку звуков.</p>';

    if (s.age === "a6") h += '<p class="hint">Занятия на сайте рассчитаны в основном на дошкольников: первокласснику часть из них может показаться простой.</p>';

    var games = pick(res);
    if (alarm) games = games.filter(function (g) { return GAMES[g.slug][1]; });
    if (alarm && !games.length) games = [{ slug: FREE_BY_STAGE[s.stage], area: "" }];
    h += '<h3 class="sub">' + (alarm ? "До приёма специалиста: бесплатное занятие" : "Рекомендуемые занятия для развития речи") + "</h3>" +
      (alarm ? '<p class="lede">Оно не заменяет приём и не откладывает его.</p>' : '<p class="lede">Подобраны по разделам, которым стоит уделить внимание, и по тому, как ребёнок говорит сейчас.</p>') +
      '<ol class="plan">' + games.map(function (g) {
        var G = GAMES[g.slug];
        return '<li class="game"><img src="/platform/img/g/' + g.slug + '.jpg" alt=""><div><span>' + (g.area ? "Направление: " + areaName(g.area).toLowerCase() : "По уровню речи ребёнка") + "</span><b>" + G[0] + "</b><span>" + (G[1] ? "Доступно бесплатно" : "Часть занятия открыта бесплатно, полностью - по подписке") +
          '</span></div><a class="btn ' + (G[1] ? "main" : "line") + ' small" href="/games/' + g.slug + '/" target="_blank" rel="noopener">Открыть занятие</a></li>';
      }).join("") + "</ol>";

    if (!alarm) {
      h += '<div class="offer"><p><b>Регулярные занятия.</b> Раздел «Занятие на сегодня» составляет набор из трёх занятий под выбранные навыки. По подписке они открыты полностью. Занятия рассчитаны на компьютер.</p><a class="btn main" href="/games/segodnya/" target="_blank">Перейти к занятию на сегодня</a></div>' +
        '<p class="hint concern" style="margin-top:26px">Что ещё беспокоит?</p><div class="more"><a class="btn line small" target="_blank" href="/aleksandra-karachintseva/products/guide-toilet/">Горшок и туалет</a><a class="btn line small" target="_blank" href="/aleksandra-karachintseva/products/guide-behavior/">Истерики и протесты</a></div>';
    }
    var word = { y: "Да", m: "Иногда", n: "Пока нет", x: "Не знаю" };
    h += '<details class="answers"><summary>Все ответы (для специалиста)</summary><table>' +
      AGES[s.age].list.map(function (q, i) { return "<tr><td>" + (i + 1) + ". " + q.text + "</td><td>" + word[s.a[i]] + "</td></tr>"; }).join("") +
      "<tr><td>Отмеченные тревожные признаки: " + (flags.length ? flags.map(function (f) { return f.text.toLowerCase(); }).join("; ") : "нет") + "</td><td></td></tr></table></details>";
    h += '<div class="tools"><button type="button" class="btn line small" data-act="copy">Скопировать ссылку на результат</button><button type="button" class="btn line small" data-act="print">Распечатать для специалиста</button><button type="button" class="btn line small" data-act="again">Заполнить заново</button></div>' +
      '<p class="hint">Откройте скопированную ссылку на компьютере, чтобы заниматься с большого экрана. Опросник информационный: он не является диагностической методикой и не ставит диагноз.</p>';
    return h;
  }

  function link() {
    return location.href.split("#")[0] + "#r=" + s.age + "." + s.stage + "." + s.a.join("") + "." +
      SIGNALS.map(function (x, i) { return s.sig[i] ? 1 : 0; }).join("") + "." + (s.two ? 1 : 0);
  }

  box.addEventListener("change", function (e) {
    if (e.target.id === "two") s.two = e.target.checked;
    if (e.target.dataset.sig !== undefined) s.sig[+e.target.dataset.sig] = e.target.checked;
  });
  /* выбор отмечается на месте, дальше - только по кнопке «Далее» */
  function mark(b) {
    box.querySelectorAll(".choice").forEach(function (x) { var on = x === b; x.classList.toggle("sel", on); x.setAttribute("aria-checked", on); });
    box.querySelector(".nav2 .btn").disabled = false;
  }
  box.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (a && a.closest && a.closest(".plan")) stat("3) открыли занятие");
    var b = e.target.closest("button");
    if (!b || b.disabled) return;
    var d = b.dataset, last = s.age ? AGES[s.age].list.length - 1 : 0;
    if (d.age) { if (s.age !== d.age) { s.a = []; s.i = 0; s.stage = ""; } s.age = d.age; mark(b); }
    else if (d.stage) { s.stage = d.stage; mark(b); }
    else if (d.ans) { s.a[s.i] = d.ans; mark(b); }
    else if (d.go === "guide") { stat("1) начали"); s.step = "guide"; draw(true); }
    else if (d.go === "result") { stat("2) получили результат"); s.step = "result"; draw(true); }
    else if (d.go === "nextq") { if (s.i < last) s.i++; else s.step = "signals"; draw(false); }
    else if (d.go === "prev") { if (s.i > 0) s.i--; else s.step = "stage"; draw(false); }
    else if (d.go === "lastq") { s.step = "q"; s.i = last; draw(false); }
    else if (d.go) { s.step = d.go; draw(true); }
    else if (d.act === "again") { s = fresh(); history.replaceState(null, "", location.pathname); draw(true); }
    else if (d.act === "print") { var det = box.querySelector(".answers"); if (det) det.open = true; window.print(); }
    else if (d.act === "copy") {
      var done = function () { b.textContent = "Ссылка скопирована ✓"; };
      if (navigator.clipboard) navigator.clipboard.writeText(link()).then(done, function () { prompt("Скопируйте ссылку:", link()); });
    }
  });
  window.addEventListener && window.addEventListener("hashchange", function () { if (location.hash.indexOf("#r=") === 0) location.reload(); });
  draw(false);
  if (s.step === "result") box.scrollIntoView({ block: "start" });
})();
