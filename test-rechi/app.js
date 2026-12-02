/* Тест речи. Всё считается в браузере, никуда не отправляется. Вопросы и таблица игр - в data.js. */
(function () {
  var box = document.getElementById("test");
  var BABY = window.TR_GROUP === "baby";   /* страница /test-rechi/do-2-let/ */
  var ANSWERS = [["y", "Да", "обычно получается самостоятельно"], ["m", "Иногда", "получается не всегда или только с подсказкой"], ["n", "Нет", "ребёнок этого не делает"], ["x", "Не знаю", "не было возможности это заметить"]];
  var s = fresh();
  /* Статистика: только шаги «начали / получили результат / открыли занятие». Ответы и итог не передаются; возраст уходит только в нашу таблицу (ageStat ниже). */
  var sent = {};
  function stat(step) {
    try {
      if (sent[step] || location.hostname !== "igrovoylogoped.ru" || !window.ym) return;
      if (localStorage.getItem("igl_staff") || (JSON.parse(localStorage.getItem("igl_cab") || "{}") || {}).full === true) return;
      sent[step] = 1; window.ym(114300635, "params", { "Тест речи": BABY ? step + " (до 2 лет)" : step });
    } catch (e) {}
  }
  /* Счётчик возраста: когда человек дошёл до результата, в нашу таблицу уходит одна строка:
     раздел («до 2 лет» или «2-6 лет») и возраст ребёнка. Ни ответов, ни итога, ни имён, ни почты.
     Ссылку на таблицу-скрипт дать в STATS_URL (см. stats\README.md); пока она пуста, ничего не отправляется. */
  var STATS_URL = "https://script.google.com/macros/s/AKfycbyfb0v-fUxu_h9cc5lSMkUl-vB1egxDNwq5Qxz5X0uRPJ9vSVFooCyk2gu8M6DRtLOVoA/exec";
  var statSent = false;
  function ageStat() {
    try {
      if (statSent || !STATS_URL || location.hostname !== "igrovoylogoped.ru" || !s.age || !AGES[s.age]) return;
      if (localStorage.getItem("igl_staff") || (JSON.parse(localStorage.getItem("igl_cab") || "{}") || {}).full === true) return;
      statSent = true;
      fetch(STATS_URL, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ g: BABY ? "до 2 лет" : "2-6 лет", a: AGES[s.age].label }) });
    } catch (e) {}
  }
  function fresh() { return { step: "start", age: "", stage: "", two: false, i: 0, a: [], sig: [] }; }

  /* ссылка с результатом: ответы лежат после # и на сервер не уходят */
  (function () {
    var m = /^#r=(a[23456])\.(launch|syllables|develop)\.([ymnx]{12,16})\.([01]{8})\.([01])$/.exec(window.TR_HASH || location.hash);
    if (BABY || !m || m[3].length !== AGES[m[1]].list.length) return;
    s.age = m[1]; s.stage = m[2]; s.a = m[3].split(""); s.two = m[5] === "1";
    s.sig = m[4].split("").map(function (v) { return v === "1"; }); s.step = "result";
  })();

  /* ссылка с результатом у малышей: без уровня речи */
  (function () {
    var m = /^#r=(b(?:2|4|6|9|12|15|18))\.([ymnx]{6,12})\.([01]{1,10})\.([01])$/.exec(window.TR_HASH || location.hash);
    if (!BABY || !m || m[2].length !== AGES[m[1]].list.length || m[3].length !== signalsFor(m[1]).length) return;
    s.age = m[1]; s.a = m[2].split(""); s.pre = m[4] === "1";
    s.sig = m[3].split("").map(function (v) { return v === "1"; }); s.step = "result";
  })();
  function signalsFor(age) { return BABY ? SIGNALS_BABY.filter(function (x) { return AGES[age].months >= x.from; }) : SIGNALS; }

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
      var P = BABY ? [
        ["Кто заполняет", "Родитель или близкий взрослый."],
        ["Возраст ребёнка", "От 2 месяцев до 2 лет."],
        ["Время", "Около 3 минут, 7–9 вопросов."],
        ["Результат", "Что вы отметили, за чем понаблюдать и что обсудить с педиатром."]
      ] : [
        ["Кто заполняет", "Родитель или близкий взрослый."],
        ["Возраст ребёнка", "От 2 до 6 лет."],
        ["Время", "Около 5 минут, 12–15 вопросов."],
        ["Результат", "Что получается, чему уделить внимание и нужна ли консультация специалиста."]
      ];
      h = '<div class="start"><div class="brand"><h2>Опросник речевого развития ребёнка</h2><p class="abbr">ОРР</p></div>' +
        '<p class="intro">' + (BABY ? "Помогает заметить, как малыш слышит, подаёт голос и общается с вами." : "Помогает оценить, как ребёнок понимает речь, говорит и общается.") + "</p>" +
        '<dl class="passport">' + P.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") + "</dl>" +
        '<div class="limits"><p><b>Важно:</b> опросник не ставит диагноз и не заменяет консультацию специалиста.</p></div>' +
        '<button type="button" class="btn main big" data-go="guide">Начать опрос</button>' +
        '<p class="free">Регистрация и оплата не требуются. Ответы никуда не отправляются.</p></div>';
    } else if (s.step === "guide") {
      h = '<h2>Как отвечать на вопросы</h2><p class="lede big">Чтобы результат был точнее, отвечайте о том, как ребёнок ведёт себя обычно.</p><ul class="rules">' +
        "<li>Отвечает взрослый, который много общается с ребёнком и хорошо его знает.</li>" +
        "<li>Оценивайте то, что ребёнок делает сейчас в обычной жизни. Специально проверять его и устраивать экзамен не нужно.</li>" +
        "<li>Примеры под вопросами только поясняют смысл. У ребёнка это могут быть другие слова и ситуации.</li>" +
        (BABY ? "" : "<li>Если ребёнок растёт с несколькими языками, учитывайте то, что он умеет на любом из них.</li>") +
        (BABY ? "<li>Вспомните последние одну-две недели. Сонный, голодный или нездоровый малыш может вести себя иначе.</li>" : "") +
        '</ul><h3 class="lh">Что означают варианты ответа</h3><dl class="legend">' +
        ANSWERS.map(function (a) { return "<div><dt>" + a[1] + "</dt><dd>" + a[2] + "</dd></div>"; }).join("") +
        "</dl>" + nav("start", "age", true, "Продолжить");
    } else if (s.step === "age") {
      var young = BABY ? row("age", "b0", "Младше 2 месяцев", "новорождённый", s.age === "b0") : "";
      h = "<h2>Сколько лет ребёнку?</h2><p class=\"hint\">" + (BABY ? "Выберите полный возраст сегодня. От него зависят вопросы." : "От возраста зависит набор вопросов.") + "</p>" +
        choices(young + Object.keys(AGES).map(function (k) { return row("age", k, AGES[k].label, AGES[k].sub, s.age === k); }).join(""), "Возраст ребёнка") +
        (BABY ? '<label class="check two"><input type="checkbox" id="pre"' + (s.pre ? " checked" : "") + "><span>Ребёнок родился раньше срока</span></label>" +
                '<p class="hint left">Ребёнку 2 года или больше? <a href="/test-rechi/">Опросник для детей 2–6 лет</a>.</p>'
              : '<p class="hint left">Ребёнку меньше двух лет? <a href="/test-rechi/do-2-let/">Опросник для малышей до 2 лет</a>.</p>') +
        nav("guide", BABY ? "babyage" : "stage", !!s.age);
    } else if (s.step === "young") {
      h = '<h2>Для малыша младше 2 месяцев опросника нет</h2><p class="summary">Ориентиры, на которых построены вопросы, начинаются с 2 месяцев.</p>' +
        '<ul class="rules"><li>Узнайте результат проверки слуха, которую проводят новорождённым. Если проверки не было или есть вопросы, обсудите это с педиатром.</li>' +
        "<li>Разговаривайте с малышом, смотрите на него, отвечайте на его звуки.</li>" +
        "<li>Если вас что-то беспокоит, не ждите: обратитесь к педиатру.</li><li>Вернитесь к опроснику, когда малышу исполнится 2 месяца.</li></ul>" +
        '<div class="nav2"><button type="button" class="back" data-go="age">‹ Назад</button></div>';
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
        signalsFor(s.age).map(function (x, i) { return '<label class="check"><input type="checkbox" data-sig="' + i + '"' + (s.sig[i] ? " checked" : "") + "><span>" + x.text + "</span></label>"; }).join("") +
        "</div>" + nav("lastq", "result", true, "Показать результат");
    } else h = BABY ? babyResult() : result();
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

  var WORD = { y: "Да", m: "Иногда", n: "Нет", x: "Не знаю" };
  function answersTable(flags) {
    return '<details class="answers"><summary>Все ответы (для специалиста)</summary><table>' +
      AGES[s.age].list.map(function (q, i) { return "<tr><td>" + (i + 1) + ". " + q.text + "</td><td>" + WORD[s.a[i]] + "</td></tr>"; }).join("") +
      "<tr><td>Отмеченные тревожные признаки: " + (flags.length ? flags.map(function (f) { return f.text.toLowerCase(); }).join("; ") : "нет") + "</td><td></td></tr></table></details>";
  }
  function tools() {
    return '<div class="tools"><button type="button" class="btn line small" data-act="copy">Скопировать ссылку на результат</button><button type="button" class="btn line small" data-act="print">Распечатать для специалиста</button><button type="button" class="btn line small" data-act="again">Заполнить заново</button></div>';
  }

  /* что стоит за ответами: функции с пунктами «нет»/«иногда» и отмеченными признаками */
  function analyse() {
    var tags = TAGS[s.age].split(" "), has = {}, sides = {}, order = [];
    function add(f, level, what) {
      if (!has[f]) { has[f] = { level: 0, items: [] }; order.push(f); }
      has[f].level = Math.max(has[f].level, level); has[f].items.push(what);
    }
    signalsFor(s.age).forEach(function (x, i) {
      if (!s.sig[i]) return;
      var all = BABY ? SIGNALS_BABY : SIGNALS, tag = (BABY ? SIGNAL_TAGS_BABY : SIGNAL_TAGS)[all.indexOf(x)];
      add(tag, 3, "отмечен тревожный признак");
    });
    AGES[s.age].list.forEach(function (q, i) {
      var a = s.a[i];
      if (a === "n") add(tags[i], q.key ? 2 : 1.5, "нет");
      else if (a === "m") add(tags[i], 1, "иногда");
    });
    var hit = {};
    Object.keys(SIDES).forEach(function (side) {
      var weight = 0, known = 0, flag = false;
      AGES[s.age].list.forEach(function (q, i) {
        if (SIDES[side].indexOf(tags[i]) < 0 || s.a[i] === "x") return;
        known++; weight += s.a[i] === "n" ? 1 : (s.a[i] === "m" ? 0.5 : 0);
        if (s.a[i] === "n" && q.key) flag = true;
      });
      SIDES[side].forEach(function (f) { if (has[f] && has[f].level === 3) flag = true; });
      hit[side] = flag || (known > 0 && weight / known >= 0.34);
    });
    order.sort(function (a, b) { return has[b].level - has[a].level; });
    return { has: has, hit: hit, order: order };
  }

  function interpretation(A) {
    var h = "", pic = picture(A.hit, A.has, BABY);
    if (pic.length) h += '<h3 class="part">Интерпретация: общая картина</h3><div class="pic">' +
      pic.map(function (x) { return "<div><b>" + x[0] + "</b><p>" + x[1] + "</p></div>"; }).join("") + "</div>";
    if (A.order.length) {
      h += '<h3 class="part">На что обратить внимание</h3><p class="lede">О чём могут говорить ваши ответы. Это предположения, а не выводы о причине: их проверяет специалист.</p><div class="cards">' +
        A.order.map(function (f) {
          var F = FN[f], L = A.has[f].level;
          var tag = L === 3 ? ["spec", "тревожный признак"] : (L >= 2 && BABY ? ["spec", "ответ «нет»"] : (L >= 1.5 ? ["play", "ответ «нет»"] : ["watch", "бывает не всегда"]));
          return '<section class="card"><div class="ch"><h4>' + F[0] + '</h4><span class="tag ' + tag[0] + '">' + tag[1] + '</span></div><p class="what">' + F[1] + "</p><p><b>О чём это может говорить.</b> " + F[2] + "</p><p><b>На что обратить внимание.</b> " + F[3] + '</p><p class="who"><b>Кто поможет:</b> ' + F[4] + ".</p></section>";
        }).join("") + "</div>";
    }
    return h;
  }
  function names(A) { return A.order.filter(function (f) { return A.has[f].level >= 1.5; }).map(function (f) { return FN[f][0].toLowerCase(); }); }

  /* малыши: без занятий и без продажи; пункт по CDC, которого нет, - повод обсудить с педиатром */
  function babyResult() {
    var list = AGES[s.age].list, flags = signalsFor(s.age).filter(function (x, i) { return s.sig[i]; });
    var res = Object.keys(AREAS).filter(function (k) { return list.some(function (q) { return q.area === k; }); }).map(function (k) {
      var r = { k: k, n: { y: 0, m: 0, n: 0, x: 0 }, no: [], watch: [] };
      list.forEach(function (q, i) {
        if (q.area !== k) return;
        var a = s.a[i]; r.n[a]++;
        if (a === "n" && q.key) r.no.push(q); else if (a !== "y") r.watch.push(q);
      });
      r.st = r.no.length ? "spec" : (r.watch.length ? "watch" : "ok");
      return r;
    });
    var talk = flags.length > 0 || res.some(function (r) { return r.st === "spec"; });
    var look = res.some(function (r) { return r.st === "watch"; });
    var h = '<div class="rhead"><h2>Итоги опросника ОРР: малыши до 2 лет</h2><p>Возраст: ' + AGES[s.age].label + (s.pre ? " · Родился раньше срока" : "") +
      " · Дата заполнения: " + new Date().toLocaleDateString("ru-RU") + " · Заполнил родитель · Ответы «не знаю»: " + s.a.filter(function (a) { return a === "x"; }).length + " из " + s.a.length + "</p></div>";
    h += '<h3 class="part">Общий вывод</h3>';
    var A = analyse();
    if (talk) {
      var where = names(A);
      h += '<div class="alert"><h3>Обсудите это с педиатром</h3><p>Это не диагноз: дети развиваются с разной скоростью. Но по вашим ответам с разговором лучше не откладывать.' + (where.length ? " Особого внимания требуют: <b>" + where.join(", ") + "</b>. Ниже объяснено, что это значит." : "") + "</p></div>";
    } else if (look) {
      h += '<p class="summary">Тревожных признаков по ответам нет. Часть навыков проявляется не всегда или вы пока не успели их заметить: понаблюдайте и заполните опросник снова через 2–3 недели.</p>';
    } else {
      h += '<p class="summary">Все навыки из опросника вы отметили. Если что-то всё же вызывает беспокойство, обратитесь к педиатру.</p>';
    }
    var LABEL = { ok: "Навыки отмечены", watch: "Понаблюдайте", spec: "Обсудите с педиатром" };
    h += interpretation(A);
    h += '<h3 class="part">Сводка по разделам</h3><div class="rows">' + res.map(function (r) {
      return '<div class="row"><b>' + areaName(r.k) + '</b><span class="tag ' + r.st + '">' + LABEL[r.st] + '</span><p class="counts">Ответы: «да» - ' + r.n.y + ", «иногда» - " + r.n.m + ", «нет» - " + r.n.n + (r.n.x ? ", «не знаю» - " + r.n.x : "") + "</p></div>";
    }).join("") + "</div>";
    var rec = [];
    if (talk) {
      rec.push("Расскажите педиатру об отмеченном и возьмите с собой этот протокол. Спросите, нужны ли консультации других специалистов.");
      if (flags.some(function (f) { return f.src[0] === "nidcd"; }) || res.some(function (r) { return r.k === "h" && r.st === "spec"; })) rec.push("Спросите о проверке слуха: её проводит ЛОР-врач или сурдолог.");
      rec.push("Не ждите повторного заполнения опросника, чтобы обратиться за помощью.");
    } else {
      rec.push(look ? "Заполните опросник снова через 2–3 недели." : "Вернитесь к опроснику, когда ребёнок перейдёт в следующий возраст.");
      rec.push("Если ребёнок перестанет делать то, что раньше умел, сразу обратитесь к педиатру.");
    }
    h += '<h3 class="part">Рекомендации</h3><ol class="rec">' + rec.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>";
    if (s.pre) h += '<p class="hint">Ребёнок родился раньше срока: спросите педиатра, на какой возраст ориентироваться. От этого зависит, как читать результат.</p>';
    h += '<h3 class="part">Что помогает речи дома</h3><ul class="rules"><li>Разговаривайте с малышом, когда кормите, одеваете, гуляете: называйте то, что он видит.</li><li>Отвечайте на его звуки, взгляды и жесты и оставляйте паузу, чтобы он мог «ответить».</li><li>Играйте лицом к лицу, пойте, рассматривайте вместе книжки.</li></ul>';
    if (AGES[s.age].months >= 12) h += '<p class="hint">Подробнее: <a href="/articles/rebenok-ne-govorit-v-1-2-goda/" target="_blank">ребёнок в год или в 2 года не говорит</a>.</p>';
    return h + answersTable(flags) + tools() + '<p class="hint">Опросник информационный: он не является диагностической методикой и не ставит диагноз.</p>';
  }

  function result() {
    var res = score(), flags = SIGNALS.filter(function (x, i) { return s.sig[i]; });
    var spec = res.filter(function (r) { return r.st === "spec"; });
    var low = res.filter(function (r) { return r.st === "play" && r.ratio < 0.5; });
    var unknown = s.a.filter(function (a) { return a === "x"; }).length;
    var slow = STAGE_ALARM[s.age].indexOf(s.stage) > -1;
    var alarm = slow || flags.length > 0 || spec.length > 0 || low.length >= 3;
    var h = '<div class="rhead"><h2>Итоги опросника ОРР</h2><p>Возрастная форма: ' + AGES[s.age].label + " · Речь сейчас: " + stagesFor(s.age)[s.stage][0].toLowerCase() +
      " · Дата заполнения: " + new Date().toLocaleDateString("ru-RU") + " · Заполнил родитель · Ответы «не знаю»: " + s.a.filter(function (a) { return a === "x"; }).length + " из " + s.a.length + "</p></div>";

    var weakNames = res.filter(function (r) { return r.st === "play" || r.st === "spec"; }).map(function (r) { return areaName(r.k).toLowerCase(); });
    var noData = res.filter(function (r) { return r.st === "watch"; }).map(function (r) { return areaName(r.k).toLowerCase(); });
    h += '<h3 class="part">Общий вывод</h3>';
    var A = analyse();
    if (alarm) {
      var where = names(A);
      var because = slow ? " Речь сейчас («" + stagesFor(s.age)[s.stage][0].toLowerCase() + "») заметно проще, чем обычно ожидают в этом возрасте." : "";
      h += '<div class="alert"><h3>Рекомендуется очная консультация специалиста</h3><p>Это не диагноз. Но по вашим ответам консультацию лучше не откладывать.' + because +
        (where.length ? " Особого внимания требуют: <b>" + where.join(", ") + "</b>. Ниже объяснено, о чём это может говорить." : "") + "</p></div>";
    } else if (weakNames.length) {
      h += '<p class="summary">Признаков, при которых нужно срочно идти к специалисту, по ответам нет. Обратите внимание на разделы: <b>' + weakNames.join(", ") + "</b>.</p>";
    } else if (noData.length) {
      h += '<p class="summary">По некоторым разделам мало ответов: ' + noData.join(", ") + ". Понаблюдайте за ребёнком и заполните опросник повторно.</p>";
    } else {
      h += '<p class="summary">По вашим ответам заметных трудностей нет. Если речь ребёнка всё же вызывает у вас беспокойство, обратитесь к специалисту.</p>';
    }

    var LABEL = { ok: "Заметных трудностей нет", play: "Требует внимания", spec: "Рекомендуется консультация", watch: "Мало ответов" };
    h += interpretation(A);
    h += '<h3 class="part">Сводка по разделам</h3><div class="rows">' + res.map(function (r) {
      var n = { y: 0, m: 0, n: 0, x: 0 };
      AGES[s.age].list.forEach(function (q, i) { if (q.area === r.k) n[s.a[i]]++; });
      var counts = '<p class="counts">Ответы: «да» - ' + n.y + ", «иногда» - " + n.m + ", «нет» - " + n.n + (n.x ? ", «не знаю» - " + n.x : "") + "</p>";
      return '<div class="row"><b>' + areaName(r.k) + '</b><span class="tag ' + r.st + '">' + LABEL[r.st] + "</span>" + counts + "</div>";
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
    h += answersTable(flags);
    h += '<div class="tools"><button type="button" class="btn line small" data-act="copy">Скопировать ссылку на результат</button><button type="button" class="btn line small" data-act="print">Распечатать для специалиста</button><button type="button" class="btn line small" data-act="again">Заполнить заново</button></div>' +
      '<p class="hint">Откройте скопированную ссылку на компьютере, чтобы заниматься с большого экрана. Опросник информационный: он не является диагностической методикой и не ставит диагноз.</p>';
    return h;
  }

  function link() {
    var bits = signalsFor(s.age).map(function (x, i) { return s.sig[i] ? 1 : 0; }).join("");
    if (BABY) return location.href.split("#")[0] + "#r=" + s.age + "." + s.a.join("") + "." + bits + "." + (s.pre ? 1 : 0);
    return location.href.split("#")[0] + "#r=" + s.age + "." + s.stage + "." + s.a.join("") + "." +
      SIGNALS.map(function (x, i) { return s.sig[i] ? 1 : 0; }).join("") + "." + (s.two ? 1 : 0);
  }

  box.addEventListener("change", function (e) {
    if (e.target.id === "two") s.two = e.target.checked;
    if (e.target.id === "pre") s.pre = e.target.checked;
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
    var d = b.dataset, last = AGES[s.age] ? AGES[s.age].list.length - 1 : 0;
    if (d.age) { if (s.age !== d.age) { s.a = []; s.sig = []; s.i = 0; s.stage = ""; } s.age = d.age; mark(b); }
    else if (d.stage) { s.stage = d.stage; mark(b); }
    else if (d.ans) { s.a[s.i] = d.ans; mark(b); }
    else if (d.go === "guide") { stat("1) начали"); s.step = "guide"; draw(true); }
    else if (d.go === "result") { stat("2) получили результат"); ageStat(); s.step = "result"; draw(true); }
    else if (d.go === "babyage") { s.i = 0; s.step = s.age === "b0" ? "young" : "q"; draw(true); }
    else if (d.go === "nextq") { if (s.i < last) s.i++; else s.step = "signals"; draw(false); }
    else if (d.go === "prev") { if (s.i > 0) s.i--; else s.step = BABY ? "age" : "stage"; draw(false); }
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
