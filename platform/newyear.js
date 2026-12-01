/* Новогодний декор главной и раздела игр: гирлянда под шапкой, шапочка на птичке, редкий снег.
   Одна настройка: NY_ON = false убирает всё. Иначе декор сам показывается в даты FROM..TO.
   Посмотреть вне дат: добавить к адресу ?ny=1. В самих играх (lesson.html) файл не подключается. */
(function () {
  var NY_ON = true, FROM = "2026-12-01T00:00:00+03:00", TO = "2027-01-14T23:59:59+03:00";
  var preview = /[?&]ny=1(&|$)/.test(location.search), now = Date.now();
  if (!NY_ON || (!preview && (now < Date.parse(FROM) || now > Date.parse(TO)))) return;
  var head = document.querySelector("header"), logo = document.getElementById("logoImg") || document.querySelector("header .logo img");
  if (!head) return;

  var css = document.createElement("style");
  css.textContent =
    ".nyg{position:absolute;left:0;top:100%;width:100%;height:34px;pointer-events:none;overflow:hidden}" +
    ".nyg svg{display:block}.nyg .lamp{animation:nyg 3.6s ease-in-out infinite}" +
    "@keyframes nyg{0%,100%{opacity:1}50%{opacity:.55}}" +
    ".nyhat{position:absolute;pointer-events:none;overflow:visible;z-index:2}" +
    ".nysnow{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:40}" +
    ".nysnow i{position:absolute;top:-14px;border-radius:50%;background:#9fc3cf;animation:nyfall linear infinite}" +
    "@keyframes nyfall{0%{transform:translate3d(0,0,0)}50%{transform:translate3d(22px,52vh,0)}100%{transform:translate3d(-6px,106vh,0)}}" +
    "@media (prefers-reduced-motion:reduce){.nysnow{display:none}.nyg .lamp{animation:none}}" +
    "@media print{.nyg,.nysnow,.nyhat{display:none}}" +
    (/^\/(index\.html)?$/.test(location.pathname) ? "@media (max-width:700px){header{margin-bottom:18px}}" : "");
  document.head.appendChild(css);

  /* гирлянда: мягкие провисающие дуги и тёплые лампочки по всей ширине */
  if (getComputedStyle(head).position === "static") head.style.position = "relative";
  var box = document.createElement("div"); box.className = "nyg"; box.setAttribute("aria-hidden", "true"); head.appendChild(box);
  var COL = ["#e9b44c", "#cf6a43", "#3f948b", "#f0d08a"];
  var drawn = 0;
  function garland() {
    var w = head.clientWidth;
    if (!w || w === drawn) return;
    drawn = w;
    var n = Math.max(2, Math.round(w / 170)), step = w / n, wire = "", lamps = "", c = 0;
    for (var i = 0; i < n; i++) {
      var x = i * step;
      wire += "M" + x + " 1Q" + (x + step / 2) + " 26 " + (x + step) + " 1";
      [.2, .5, .8].forEach(function (t) {
        var lx = x + step * t, ly = (1 - t) * (1 - t) + 2 * (1 - t) * t * 26 + t * t, col = COL[c % COL.length];
        lamps += '<g class="lamp" style="animation-delay:-' + (c % 4) * .9 + 's">' +
          '<circle cx="' + lx + '" cy="' + (ly + 8) + '" r="8" fill="' + col + '" opacity=".18"/>' +
          '<rect x="' + (lx - 2) + '" y="' + ly + '" width="4" height="4" rx="1" fill="#2f5d58"/>' +
          '<ellipse cx="' + lx + '" cy="' + (ly + 8.5) + '" rx="3.6" ry="5" fill="' + col + '"/></g>';
        c++;
      });
    }
    box.innerHTML = '<svg width="' + w + '" height="34" viewBox="0 0 ' + w + ' 34"><path d="' + wire + '" fill="none" stroke="#2f5d58" stroke-width="1.4" opacity=".75"/>' + lamps + "</svg>";
  }
  garland();
  window.addEventListener("resize", garland);

  /* на главной гирлянда видна только у верха страницы, чтобы при прокрутке не лежать на тексте */
  if (/^\/(index\.html)?$/.test(location.pathname)) {
    box.style.transition = "opacity .3s";
    var fade = function () { box.style.opacity = window.pageYOffset > 40 ? "0" : "1"; };
    fade();
    window.addEventListener("scroll", fade, { passive: true });
  }

  /* шапочка: сидит на голове птички (координаты в долях картинки логотипа) */
  if (logo) {
    var link = logo.parentNode;
    if (getComputedStyle(link).position === "static") link.style.position = "relative";
    var hat = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    hat.setAttribute("class", "nyhat"); hat.setAttribute("viewBox", "0 0 40 32"); hat.setAttribute("aria-hidden", "true");
    hat.innerHTML = '<path d="M9 25C11 11 20 3 29 5c-8 1-6 11-1 19z" fill="#c4473a"/>' +
      '<path d="M29 5C21 3 13 8 10 19c4-8 11-12 19-14z" fill="#d95f4c"/>' +
      '<rect x="6" y="22" width="26" height="7.5" rx="3.75" fill="#fffaf0"/><circle cx="31" cy="6.5" r="4.6" fill="#fffaf0"/>';
    link.appendChild(hat);
    var place = function () {
      var s = logo.offsetWidth, W = s * .46;
      hat.style.width = W + "px"; hat.style.height = W * .8 + "px";
      hat.style.left = logo.offsetLeft + s * .585 - W * .47 + "px";
      hat.style.top = logo.offsetTop + s * .295 - W * .8 * .86 + "px";
      hat.style.transform = "rotate(-8deg)";
    };
    if (logo.complete) place(); else logo.addEventListener("load", place);
    window.addEventListener("resize", place);
  }

  /* редкий снег: нажатиям не мешает */
  var snow = document.createElement("div"); snow.className = "nysnow"; snow.setAttribute("aria-hidden", "true");
  var count = window.innerWidth < 700 ? 10 : 22, html = "";
  for (var k = 0; k < count; k++) {
    var size = 3 + (k % 4) * 1.4, dur = 14 + (k * 7) % 13;
    html += '<i style="left:' + ((k + .5) / count * 100 + ((k * 37) % 7 - 3)) + "%;width:" + size + "px;height:" + size +
      "px;opacity:" + (.35 + (k % 3) * .15) + ";animation-duration:" + dur + "s;animation-delay:-" + (k * 5.3 % dur).toFixed(1) + 's"></i>';
  }
  snow.innerHTML = html;
  document.body.appendChild(snow);
})();
